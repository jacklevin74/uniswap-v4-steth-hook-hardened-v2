// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "forge-std/Script.sol";
import "../src/HardenedStETHHook.sol";
import "../src/OracleAggregator.sol";

contract Deploy is Script {
    function run() external {
        vm.startBroadcast();

        OracleAggregator oracle = new OracleAggregator(
            address(0), // replace with Chainlink
            address(0)  // replace with TWAP
        );

        new HardenedStETHHook(
            address(0), // pool manager
            address(oracle),
            msg.sender  // multisig
        );

        vm.stopBroadcast();
    }
}
