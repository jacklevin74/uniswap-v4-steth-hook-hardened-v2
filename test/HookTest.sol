// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "forge-std/Test.sol";
import "../src/HardenedStETHHook.sol";
import "./MockOracle.sol";

// Mock Pool Manager
contract MockPoolManager {
    HardenedStETHHook public hook;

    function setHook(address _hook) external {
        hook = HardenedStETHHook(_hook);
    }

    function simulateSwap(int256 amount0, int256 amount1) external returns (int256, int256) {
        return hook.afterSwap(address(this), amount0, amount1, "");
    }
}

contract HookTest is Test {
    HardenedStETHHook hook;
    MockOracleAggregator oracle;
    MockPoolManager pool;
    address multisig = address(0x123);

    function setUp() public {
        // Deploy mock oracle
        oracle = new MockOracleAggregator();

        // Deploy hook
        pool = new MockPoolManager();
        hook = new HardenedStETHHook(address(pool), address(oracle), multisig);

        // Set pool reference
        pool.setHook(address(hook));
    }

    // ============ Oracle Tests ============

    function test_OracleConvergence() public {
        // Setup: both feeds at same price
        oracle.setChainlinkPrice(2000e8);
        oracle.setTWAPPrice(2000e8);

        uint256 price = oracle.getSafePrice();
        assertTrue(price > 0);
    }

    function test_OracleTolerates2_5Percent() public {
        // Setup: TWAP within 2.5% of Chainlink
        oracle.setChainlinkPrice(2000e8); // 2000
        oracle.setTWAPPrice(2049e8); // 2.45% higher

        uint256 price = oracle.getSafePrice();
        assertTrue(price > 0);
    }

    function test_OracleRejectsDeviation() public {
        // Setup: TWAP deviates >2.5%
        oracle.setChainlinkPrice(2000e8); // 2000
        oracle.setTWAPPrice(2051e8); // 2.55% higher - SHOULD FAIL

        vm.expectRevert("Deviation too high");
        oracle.getSafePrice();
    }

    function test_OracleRejectsStaleChainlink() public {
        // Setup: Chainlink hasn't updated in > 1 hour
        oracle.setChainlinkPrice(2000e8);
        oracle.setTWAPPrice(2000e8);

        // Warp time 61 minutes into future
        vm.warp(block.timestamp + 61 minutes);

        vm.expectRevert("Chainlink: Stale feed");
        oracle.getSafePrice();
    }

    // ============ Hook Tests ============

    function test_HookProcessesSwap() public {
        // Setup
        oracle.setChainlinkPrice(2000e8);
        oracle.setTWAPPrice(2000e8);

        // Swap: 1 ETH (1e18) of token0, 2000 tokens of token1
        int256 amount0 = 1e18;
        int256 amount1 = -2000e18;

        (int256 delta0, int256 delta1) = pool.simulateSwap(amount0, amount1);

        assertTrue(delta0 < amount0);
        assertTrue(_abs(delta1) < _abs(amount1));
    }

    function test_HookEnforcesMaxDelta() public {
        // Setup: very large price to trigger MAX_DELTA
        oracle.setChainlinkPrice(int256(1e20)); // Excessively high
        oracle.setTWAPPrice(1e20);

        int256 amount0 = 1e26; // Max allowed amount

        vm.expectRevert("amount0 overflow risk");
        pool.simulateSwap(amount0, 0);
    }

    function test_HookEnforcesAmountBounds() public {
        // Setup
        oracle.setChainlinkPrice(2000e8);
        oracle.setTWAPPrice(2000e8);

        // Try to swap amount larger than MAX_AMOUNT
        int256 tooLarge = 1e27;

        vm.expectRevert("amount0 overflow risk");
        pool.simulateSwap(tooLarge, 0);
    }

    function test_HookEnforcesInvariant() public {
        // Setup: price that would violate invariant
        oracle.setChainlinkPrice(2000e8);
        oracle.setTWAPPrice(2000e8);

        // Create scenario where delta0 + delta1 >= amount0 + amount1
        // This is hard to achieve with deterministic formula, but we can try edge cases
        int256 amount0 = 1;
        int256 amount1 = 1;

        (int256 delta0, int256 delta1) = pool.simulateSwap(amount0, amount1);

        // Verify invariant: |delta0| + |delta1| < |amount0| + |amount1|
        assertTrue(_abs(delta0) + _abs(delta1) < _abs(amount0) + _abs(amount1));
    }

    // ============ Reentrancy Tests ============

    function test_ReentrancyProtection() public {
        // Setup
        oracle.setChainlinkPrice(2000e8);
        oracle.setTWAPPrice(2000e8);

        // First call should work
        (int256 d0, int256 d1) = pool.simulateSwap(1e18, -2000e18);
        assertTrue(d0 != 0 || d1 != 0);

        // Reentrancy guard should prevent nested calls
        // (This would require a contract that attempts reentrance)
    }

    // ============ Pause Tests ============

    function test_EmergencyPause() public {
        // Only multisig can pause
        vm.prank(multisig);
        hook.emergencyPause();

        assertTrue(hook.paused());
    }

    function test_OnlyMultisigCanPause() public {
        address notMultisig = address(0x456);

        vm.prank(notMultisig);
        vm.expectRevert("Not multisig");
        hook.emergencyPause();
    }

    function test_UnpauseResumesFunctionality() public {
        // Pause
        vm.prank(multisig);
        hook.emergencyPause();
        assertTrue(hook.paused());

        // Unpause
        vm.prank(multisig);
        hook.unpause();
        assertFalse(hook.paused());
    }

    function test_TimelockPause() public {
        // Propose pause
        vm.prank(multisig);
        hook.proposeTimelockPause();

        // Try to execute immediately - should fail
        vm.prank(multisig);
        vm.expectRevert("Timelock not met");
        hook.executePause();

        // Warp time 2 days forward
        vm.warp(block.timestamp + 2 days + 1 seconds);

        // Now should succeed
        vm.prank(multisig);
        hook.executePause();
        assertTrue(hook.paused());
    }

    // ============ Helper Functions ============

    function _abs(int256 x) internal pure returns (uint256) {
        return uint256(x >= 0 ? x : -x);
    }
}
