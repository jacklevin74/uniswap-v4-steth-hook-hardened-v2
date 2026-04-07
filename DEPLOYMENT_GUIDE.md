// SPDX-License-Identifier: MIT
# Deployment Guide: Hardened stETH Hook v2.0

**Target Network:** Sepolia Testnet  
**Timeline:** 2 weeks testnet → 4 weeks audit → 4 weeks beta → 2 weeks launch  
**Confidence:** 95%

---

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Sepolia Testnet Addresses](#sepolia-testnet-addresses)
3. [Deployment Sequence](#deployment-sequence)
4. [Verification & Testing](#verification--testing)
5. [Mainnet Migration](#mainnet-migration)
6. [Emergency Procedures](#emergency-procedures)

---

## Prerequisites

### Required Tools
```bash
# Install Foundry (if not already installed)
curl -L https://foundry.paradigm.xyz | bash
foundryup

# Clone repo
git clone https://github.com/jacklevin74/uniswap-v4-steth-hook-hardened.git
cd uniswap-v4-steth-hook-hardened

# Install dependencies
forge install

# Create .env file
cp .env.example .env
```

### Environment Variables
```bash
# .env file
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=0x... # Deployer wallet (NOT multisig)
ETHERSCAN_API_KEY=... # For contract verification
MULTISIG_ADDRESS=0x... # Gnosis Safe or equivalent
```

### Required Capital (Sepolia)
- **Deployment cost:** ~0.05-0.1 ETH (contract deployment)
- **Testing cost:** ~0.1 ETH (function calls, state changes)
- **Total:** 0.15-0.2 ETH for full testnet cycle

Request from faucet: https://www.sepoliafaucet.com/

---

## Sepolia Testnet Addresses

### Oracle Feeds (Chainlink)
```
ETH/USD Price Feed:
  Address: 0x694AA1769357215DE4FAC081bf1f309aDC325306
  Decimals: 8
  Update Interval: ~12 seconds
  Network: Sepolia

TWAP Implementation (Uniswap V3):
  Contract: 0x... (to be deployed)
  Base: ETH/USDC (3000 bps fee tier)
```

### Uniswap V4 (Sepolia - if available)
```
PoolManager (V4 Core):
  Address: 0x... (check Uniswap docs for Sepolia)
  
Alternative (V3 compatible):
  SwapRouter: 0x3bFA5DaF88d3a30424B5Aeb9f1C4b0270C39f58b
  PositionManager: 0xC36442b4a4522E871399CD717aBDD847Ab11218e
```

---

## Deployment Sequence

### Step 1: Deploy OracleAggregator

**File:** `script/Deploy.s.sol`

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "forge-std/Script.sol";
import "../src/OracleAggregator.sol";
import "../src/HardenedStETHHook.sol";

contract DeployScript is Script {
    // Sepolia testnet addresses
    address constant CHAINLINK_ETH_FEED = 0x694AA1769357215DE4FAC081bf1f309aDC325306;
    address constant TWAP_CONTRACT = 0x...; // Your TWAP implementation
    address constant UNISWAP_V4_POOL_MANAGER = 0x...; // V4 PoolManager
    
    function run() external {
        uint256 deployerKey = vm.envUint("PRIVATE_KEY");
        address multisigAddress = vm.envAddress("MULTISIG_ADDRESS");
        
        vm.startBroadcast(deployerKey);
        
        // Step 1: Deploy OracleAggregator
        OracleAggregator oracle = new OracleAggregator(
            CHAINLINK_ETH_FEED,
            TWAP_CONTRACT
        );
        
        console.log("OracleAggregator deployed at:", address(oracle));
        
        // Step 2: Deploy HardenedStETHHook
        HardenedStETHHook hook = new HardenedStETHHook(
            UNISWAP_V4_POOL_MANAGER,
            address(oracle),
            multisigAddress
        );
        
        console.log("HardenedStETHHook deployed at:", address(hook));
        
        vm.stopBroadcast();
        
        // Output for verification
        console.log("\n=== DEPLOYMENT SUMMARY ===");
        console.log("OracleAggregator:", address(oracle));
        console.log("HardenedStETHHook:", address(hook));
        console.log("Multisig Address:", multisigAddress);
    }
}
```

### Command: Deploy OracleAggregator
```bash
forge script script/Deploy.s.sol:DeployScript \
  --rpc-url $SEPOLIA_RPC_URL \
  --broadcast \
  --verify \
  --etherscan-api-key $ETHERSCAN_API_KEY
```

**Expected Output:**
```
OracleAggregator deployed at: 0x1234567890abcdef...
HardenedStETHHook deployed at: 0xfedcba0987654321...
Transactions confirmed on Sepolia
```

---

### Step 2: Verify Contracts on Etherscan

```bash
# OracleAggregator
forge verify-contract \
  --chain sepolia \
  --etherscan-api-key $ETHERSCAN_API_KEY \
  0x1234567890abcdef... \
  src/OracleAggregator.sol:OracleAggregator

# HardenedStETHHook
forge verify-contract \
  --chain sepolia \
  --etherscan-api-key $ETHERSCAN_API_KEY \
  0xfedcba0987654321... \
  src/HardenedStETHHook.sol:HardenedStETHHook
```

---

### Step 3: Initialize Multisig Governance

**Setup Gnosis Safe on Sepolia:**

1. Go to https://app.safe.global/
2. Create Safe on Sepolia
3. Add signers (recommend 3-of-5 multisig)
4. Set gas token to ETH
5. Note the Safe address

**Register Safe as Hook Multisig:**
```bash
# Using cast (Foundry CLI)
cast send 0xfedcba0987654321... \
  "updateMultisig(address)" \
  0xYOUR_GNOSIS_SAFE_ADDRESS \
  --rpc-url $SEPOLIA_RPC_URL \
  --private-key $PRIVATE_KEY
```

---

## Verification & Testing

### Test 1: Oracle Feed Validation

```bash
# Read oracle prices
cast call 0x1234567890abcdef... \
  "getSafePrice()(uint256)" \
  --rpc-url $SEPOLIA_RPC_URL

# Expected: Price in wei (e.g., 2000e8 for $2000 ETH)
```

**Sample Output:**
```
200000000000  # 2000 USD per ETH (8 decimals)
```

### Test 2: Hook Security

```bash
# Check if hook is locked
cast call 0xfedcba0987654321... \
  "isLocked()(bool)" \
  --rpc-url $SEPOLIA_RPC_URL

# Check if paused
cast call 0xfedcba0987654321... \
  "isPaused()(bool)" \
  --rpc-url $SEPOLIA_RPC_URL

# Expected: false, false (unlocked, unpaused)
```

### Test 3: Run Full Test Suite

```bash
# Run unit tests
forge test --fork-url $SEPOLIA_RPC_URL -vvv

# Expected: All tests pass
# ✅ test_OracleConvergence
# ✅ test_OracleTolerates2_5Percent
# ✅ test_HookEnforcesMaxDelta
# ✅ test_HookEnforcesInvariant
# ✅ test_ReentrancyProtection
# ✅ test_TimelockPause
```

### Test 4: Simulate Swap

```solidity
// Create test helper contract
contract SwapSimulator {
    HardenedStETHHook hook;
    
    function simulateSwap(int256 amount0, int256 amount1) external {
        (int256 delta0, int256 delta1) = hook.afterSwap(
            msg.sender,
            amount0,
            amount1,
            ""
        );
        
        assert(delta0 < amount0);
        assert(_abs(delta1) < _abs(amount1));
    }
}
```

---

## Testnet Phase (2 Weeks)

### Week 1: Deployment & Monitoring
- [ ] Deploy to Sepolia
- [ ] Verify contracts on Etherscan
- [ ] Set up monitoring alerts
- [ ] Monitor oracle deviations (target: <1%)
- [ ] Log all transactions

### Week 2: Stress Testing
- [ ] Simulate high-volume trading ($1M+ test swaps)
- [ ] Test oracle failure scenarios
- [ ] Test pause/unpause mechanism
- [ ] Load test with multiple concurrent swaps
- [ ] Document all findings

---

## Mainnet Migration

### Pre-Mainnet Checklist

- [ ] **Professional Audit:** Trail of Bits / OpenZeppelin (4 weeks)
- [ ] **Final Code Review:** At least 2 independent reviewers
- [ ] **Testnet Results:** All tests passing, zero issues
- [ ] **Insurance:** Bug bounty or coverage policy ($1M+)
- [ ] **Governance:** Multisig signers confirmed, tested
- [ ] **Monitoring:** Alert system deployed (Opsgenie/PagerDuty)
- [ ] **Documentation:** Updated deployment & operation guides

### Mainnet Deployment Steps

**Step 1: Prepare Mainnet Environment**
```bash
# Update .env for mainnet
MAINNET_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY
PRIVATE_KEY=0x... # Deployer (NOT the multisig)
MULTISIG_ADDRESS=0x... # Production Gnosis Safe
```

**Step 2: Deploy Oracle (Production Feeds)**
```solidity
// Mainnet Chainlink addresses
address constant CHAINLINK_ETH_FEED = 0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419;
address constant TWAP_CONTRACT = 0x...; // Uniswap V3 TWAP
```

**Step 3: Deploy Hook with Production Pool Manager**
```solidity
// Uniswap V4 PoolManager (when available on mainnet)
address constant UNISWAP_V4_PM = 0x...; // Official V4 PoolManager
```

**Step 4: Deploy Verification**
```bash
forge script script/Deploy.s.sol:DeployScript \
  --rpc-url https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY \
  --broadcast \
  --verify \
  --etherscan-api-key $ETHERSCAN_API_KEY
```

**Step 5: Activate via Multisig**

Using Gnosis Safe UI:
1. Navigate to Safe address
2. Propose multisig transaction:
   - To: HardenedStETHHook contract
   - Function: `unpause()`
   - Execute after confirmations

### Liquidity Bootstrap (Week 1 Mainnet)

```solidity
// Initial TVL targets
- $10M TVL (Week 1) - validate mechanics
- $50M TVL (Week 2) - stress test
- $500M TVL+ (Week 4+) - full launch
```

---

## Emergency Procedures

### Scenario 1: Oracle Failure

**Detection:**
```bash
# Monitor oracle deviation
cast call 0x1234567890abcdef... \
  "getPrices()(uint256,uint256,uint256)" \
  --rpc-url $SEPOLIA_RPC_URL
```

**If deviation >5%:**
1. Multisig proposes emergency pause
2. Wait 2 days (timelock) or call `emergencyPause()` (immediate)
3. Investigate oracle feed
4. Update TWAP contract if needed
5. Test on testnet
6. Resume on mainnet

### Scenario 2: Reentrancy Attack Detected

**Response:**
```bash
# Immediate action: Emergency pause
cast send 0xfedcba0987654321... \
  "emergencyPause()" \
  --rpc-url $MAINNET_RPC_URL \
  --private-key $MULTISIG_SIGNER_KEY
```

**Investigation:**
1. Pull transaction logs
2. Analyze attack vector
3. Deploy patched version
4. Audit on testnet
5. Resume with multisig approval

### Scenario 3: Invariant Breach

**Automated Response:**
- Hook automatically reverts transaction
- No state change occurs
- Alert system triggers

**Manual Response:**
1. Review transaction logs
2. Check pool state
3. Verify contract logic
4. If bug found: emergency pause
5. Deploy fix

---

## Post-Deployment Monitoring

### Critical Metrics (Daily)

| Metric | Target | Alert Threshold |
|--------|--------|-----------------|
| Oracle Agreement | >99.5% | <95% |
| Oracle Deviation | <1% | >2.5% |
| Hook Uptime | 100% | <99.9% |
| Avg Block Time | <15s | >20s |
| Failed Txs | <0.1% | >1% |

### Monitoring Setup

```bash
# Deploy monitoring agent
# Monitor these addresses:
# - OracleAggregator: 0x1234567890abcdef...
# - HardenedStETHHook: 0xfedcba0987654321...
# - Multisig Safe: 0xYOUR_GNOSIS_SAFE_ADDRESS

# Alert channels:
# - Slack: #hook-alerts
# - PagerDuty: Hook Incident Team
# - Email: security@cyberdyne.dev
```

### Weekly Reports

Generate summary:
```bash
# Extract events from week
cast logs --from-block XXXXX --to-block YYYYY \
  --address 0xfedcba0987654321... \
  --topic "0x..." \
  --rpc-url $MAINNET_RPC_URL > weekly_events.json

# Analyze and publish
python3 analyze_events.py weekly_events.json > WEEKLY_REPORT.md
```

---

## Support & Escalation

**During Testnet:**
- Issues: Discord #development
- Bugs: GitHub issues with `[BUG]` tag
- Questions: Discourse forum

**During Beta:**
- Critical: Escalate to multisig immediately
- High: 24-hour response SLA
- Medium: 48-hour response SLA
- Low: Best effort

**Post-Launch:**
- Security issues: security@cyberdyne.dev (PGP key on website)
- Operational: ops@cyberdyne.dev
- Community: Discord / Forum

---

## Rollback Procedure

If critical issue found post-launch:

1. **Immediate:** Multisig calls `emergencyPause()`
2. **Assessment:** Review logs, identify root cause
3. **Decision:** Fix on mainnet vs. redeploy
4. **Testing:** All fixes validated on testnet
5. **Deployment:** Either:
   - Call `unpause()` if hotfix applied
   - Deploy new contract and migrate liquidity
6. **Communication:** Post-mortem within 24 hours

---

## Sign-Off

- [ ] **Deployer:** ___________
- [ ] **Multisig Signer 1:** ___________
- [ ] **Multisig Signer 2:** ___________
- [ ] **Auditor:** ___________
- [ ] **Community Lead:** ___________

**Date:** _____________

---

**Document Version:** 2.0  
**Last Updated:** 2026-04-06  
**Next Review:** After Sepolia testnet completion
