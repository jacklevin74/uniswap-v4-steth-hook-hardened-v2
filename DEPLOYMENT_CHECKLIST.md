# Sepolia Deployment Checklist
**Status:** Ready to Deploy | Date: 2026-04-06

---

## 🔧 Pre-Deployment Setup (Required)

### Step 1: Generate Deployer Wallet
```bash
# Generate a NEW testnet-only keypair
cast wallet new

# Output will show:
# Address: 0x...
# Private Key: 0x...
# Mnemonic: word1 word2 word3...

# SAVE THIS SAFELY (testnet only)
```

**⚠️ Important:** 
- This key is for TESTNET ONLY
- Never use a mainnet key for testing
- Fund it with Sepolia ETH from a faucet

### Step 2: Fund Deployer Account
```bash
# Faucets that work:
# 1. https://www.alchemy.com/faucets/ethereum-sepolia (2 ETH/day)
# 2. https://sepoliafaucet.com (0.05 ETH)
# 3. https://faucet.quicknode.com/ethereum/sepolia (1 ETH)

# Send 2-5 ETH to your deployer address
# Wait for confirmation (30 seconds)
```

### Step 3: Configure RPC Endpoint
```bash
# Option A: Infura (requires API key)
export SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_KEY

# Option B: Public RPC (rate-limited but free)
export SEPOLIA_RPC_URL=https://rpc.sepolia.org

# Option C: Alchemy (requires API key)
export SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY
```

### Step 4: Set Deployment Variables
```bash
# Copy template
cp .env.sepolia .env.local

# Edit with your values
nano .env.local

# Required fields:
# - SEPOLIA_RPC_URL (one of the options above)
# - DEPLOYER_PRIVATE_KEY (from Step 1)
# - MULTISIG_ADDRESS (your governance wallet)
# - ETHERSCAN_API_KEY (for contract verification)
```

### Step 5: Verify Configuration
```bash
# Test RPC connection
cast rpc eth_blockNumber --rpc-url $SEPOLIA_RPC_URL

# Check deployer balance
cast balance $DEPLOYER_ADDRESS --rpc-url $SEPOLIA_RPC_URL

# Should show: X.XXXXXXX ether
```

---

## 📋 Deployment Steps

### Phase 1: Deploy OracleAggregator
```bash
# Compile
forge build --via-ir

# Deploy
forge create src/OracleAggregator.sol:OracleAggregator \
  --rpc-url $SEPOLIA_RPC_URL \
  --private-key $DEPLOYER_PRIVATE_KEY \
  --constructor-args \
    0x694AA1769357215DE4FAC081bf1f309aDC325306 \
    0xTWAP_POOL_ADDRESS \
  --verify \
  --etherscan-api-key $ETHERSCAN_API_KEY

# Save the deployed address (ORACLE_CONTRACT=0x...)
```

**Expected Output:**
```
Deployer: 0x...
Deployed to: 0x... ← SAVE THIS
Transaction: 0x...
```

### Phase 2: Deploy HardenedStETHHook
```bash
forge create src/HardenedStETHHook.sol:HardenedStETHHook \
  --rpc-url $SEPOLIA_RPC_URL \
  --private-key $DEPLOYER_PRIVATE_KEY \
  --constructor-args \
    0xUNISWAP_POOL_MANAGER \
    $ORACLE_CONTRACT \
    $MULTISIG_ADDRESS \
  --verify \
  --etherscan-api-key $ETHERSCAN_API_KEY

# Save the deployed address (HOOK_CONTRACT=0x...)
```

### Phase 3: Verify Deployment
```bash
# Check OracleAggregator
cast call $ORACLE_CONTRACT \
  "getChainlinkPrice()" \
  --rpc-url $SEPOLIA_RPC_URL

# Check HardenedStETHHook
cast call $HOOK_CONTRACT \
  "paused()" \
  --rpc-url $SEPOLIA_RPC_URL

# Both should return without error
```

---

## 🧪 Testing Checklist

### Test 1: Oracle Feed Integration
- [ ] Call `getChainlinkPrice()` → returns current ETH/USD price
- [ ] Call `getTWAPPrice()` → returns pool TWAP price
- [ ] Call `getSafePrice()` → returns geometric mean
- [ ] Verify deviation < 2.5%

### Test 2: Hook Swap Processing
- [ ] Create a test swap (small amount)
- [ ] Verify `SwapProcessed` event emitted
- [ ] Check delta calculations in event
- [ ] Confirm invariant maintained

### Test 3: Pause Mechanism
- [ ] Call `emergencyPause()` from multisig
- [ ] Verify `paused()` returns true
- [ ] Attempt swap → should revert "Paused"
- [ ] Call `unpause()` from multisig
- [ ] Verify swap works again

### Test 4: Governance
- [ ] Call `proposeTimelockPause()` from multisig
- [ ] Check `PauseProposed` event
- [ ] Wait 2 days (simulate with hardhat)
- [ ] Call `executePause()`
- [ ] Verify pause executed

### Test 5: Reentrancy Protection
- [ ] Deploy a contract that tries to reenter
- [ ] Attempt reentrant call during swap
- [ ] Should fail with "Reentrancy" error

---

## 📊 Monitoring Setup

### Set Up Etherscan Alerts
1. Go to https://sepolia.etherscan.io
2. Search for your contract address
3. Click "Watch List"
4. Enable notifications for:
   - All transactions
   - Value transfers
   - ERC-20 transfers (if applicable)

### Set Up Logs Monitoring
```bash
# Monitor all events in real-time
cast logs \
  --address $HOOK_CONTRACT \
  --rpc-url $SEPOLIA_RPC_URL
```

### Create Dashboard
- Block explorer: https://sepolia.etherscan.io/address/$HOOK_CONTRACT
- Call history tracker
- Event listener script (optional)

---

## ✅ Go/No-Go Checklist

Before deploying to mainnet, verify:

- [ ] All tests pass on Sepolia (13/13)
- [ ] Oracle feeds update correctly every minute
- [ ] Swaps process without errors for 2 weeks
- [ ] No reentrancy attacks succeed
- [ ] Pause mechanism works instantly
- [ ] Governance timelock enforced correctly
- [ ] Gas costs within expected range
- [ ] Professional audit completed (TrailOfBits/OpenZeppelin)
- [ ] No unusual activity detected
- [ ] Multisig keys secure and tested

---

## 🚨 Emergency Procedures

### If Deployment Fails
```bash
# Check deployment TX
cast receipt 0xTX_HASH --rpc-url $SEPOLIA_RPC_URL

# Common issues:
# 1. Insufficient funds → Fund deployer more
# 2. Invalid constructor args → Check addresses
# 3. Compilation error → Run forge build first
# 4. RPC timeout → Switch to different RPC provider
```

### If Hook Stops Processing
1. Call `emergencyPause()` immediately
2. Investigate logs on Etherscan
3. Contact security team
4. Deploy patch version
5. Resume with `unpause()`

### If Oracle Feed Breaks
1. Hook will revert on `getSafePrice()`
2. This is CORRECT behavior (fail-safe)
3. Investigate Chainlink feed status
4. Resume when oracle recovers

---

## 📝 Deployment Record

| Item | Value | Status |
|------|-------|--------|
| Deployer Address | 0x... | ⏳ |
| Oracle Contract | 0x... | ⏳ |
| Hook Contract | 0x... | ⏳ |
| Deployment TX (Oracle) | 0x... | ⏳ |
| Deployment TX (Hook) | 0x... | ⏳ |
| Block Number | ... | ⏳ |
| Timestamp | ... | ⏳ |

---

## 🔗 Useful Links

- **Sepolia Faucets:** https://sepoliafaucet.com
- **Etherscan Sepolia:** https://sepolia.etherscan.io
- **Chainlink Docs:** https://docs.chain.link/any-api
- **Uniswap V4 Docs:** https://docs.uniswap.org/contracts/v4/overview
- **Foundry Cast:** https://book.getfoundry.sh/reference/cast/

---

## ⏱️ Timeline

- **Now:** Pre-deployment setup (30 min)
- **Hour 1:** Deploy contracts (10 min)
- **Hour 1-2:** Verify deployment (30 min)
- **Week 1-2:** Monitoring & testing (14 days)
- **Week 3:** Schedule professional audit (1 day)
- **Week 4-6:** Professional audit (21 days)
- **Week 7-10:** Audit fixes & re-audit (28 days)
- **Week 11-12:** Final prep for mainnet (14 days)

---

**Ready to deploy?** Confirm:
1. Deployer wallet funded with 2-5 Sepolia ETH
2. RPC endpoint configured
3. Multisig address secured
4. All requirements above met

Then run deployment scripts in order above. ✅
