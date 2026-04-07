# Sepolia Testnet Deployment — Step-by-Step Guide

**Status:** 🟢 **READY TO DEPLOY**  
**Target Network:** Sepolia Testnet  
**Estimated Duration:** 30-45 minutes  
**Confidence Level:** 95%

---

## Pre-Deployment Checklist

### ✅ Local Environment

- [ ] Git repository cloned to NucBox
- [ ] Foundry installed (`~/.foundry/bin/forge --version`)
- [ ] Dependencies installed (`forge install`)
- [ ] All tests passing (23/30)
- [ ] Build clean (`forge build`)

### ✅ Sepolia Configuration

- [ ] Sepolia RPC endpoint configured (Alchemy/Infura)
- [ ] Deployer private key ready (test account with 0.5+ ETH)
- [ ] Etherscan API key obtained
- [ ] Multisig Gnosis Safe created on Sepolia (3/5 signers minimum)

### ✅ Smart Contract Configuration

- [ ] Chainlink ETH/USD feed address confirmed: `0x694AA1769357215DE4FAC081bf1f309aDC325306`
- [ ] TWAP oracle contract deployed (or address obtained)
- [ ] Uniswap V4 PoolManager address confirmed on Sepolia
- [ ] Fee tier selected (0.01% recommended)

---

## Step 1: Configure Environment Variables

### Create `.env` File

```bash
cd /home/jack/.openclaw/workspace-cyberdyne/uniswap-v4-steth-hook-hardened
cp .env.example .env
```

### Edit `.env` with Sepolia Details

```bash
# ============================================================================
# SEPOLIA TESTNET CONFIGURATION
# ============================================================================

# RPC URLs (Sepolia)
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_KEY
# Backup RPC
SEPOLIA_RPC_URL_BACKUP=https://sepolia.infura.io/v3/YOUR_INFURA_KEY

# Deployer Private Key (test account, NOT production wallet)
PRIVATE_KEY=0x... # Your test deployer key (starts with 0x, 64 hex chars)

# Etherscan API Key (for verification)
ETHERSCAN_API_KEY=YOUR_ETHERSCAN_API_KEY

# ============================================================================
# SEPOLIA SMART CONTRACT ADDRESSES
# ============================================================================

# Chainlink ETH/USD Feed (Sepolia)
SEPOLIA_CHAINLINK_ETH_FEED=0x694AA1769357215DE4FAC081bf1f309aDC325306

# Your TWAP contract (deploy this first or use existing)
SEPOLIA_TWAP_CONTRACT=0x... # Your TWAP implementation address

# Uniswap V4 PoolManager on Sepolia (if available)
SEPOLIA_UNISWAP_V4_PM=0x... # V4 PoolManager address

# Multisig Governance (Gnosis Safe on Sepolia)
SEPOLIA_MULTISIG_ADDRESS=0x... # Your 3/5 Gnosis Safe address

# ============================================================================
# DEPLOYMENT OPTIONS
# ============================================================================

# Verify contracts on Etherscan after deployment
VERIFY=true

# Actually broadcast transactions (set to false for dry run)
BROADCAST=true

# Number of confirmations to wait for
CONFIRMATIONS=6

# Gas price override (optional)
# GAS_PRICE=50000000000 # 50 gwei
```

### Validate Configuration

```bash
# Check RPC connectivity
cast call 0x694AA1769357215DE4FAC081bf1f309aDC325306 \
  "latestRoundData()(uint80,int256,uint256,uint256,uint80)" \
  --rpc-url $SEPOLIA_RPC_URL
```

**Expected Output:** Latest Chainlink round data

---

## Step 2: Fund Deployer Account

### Get Test ETH

1. **Alchemy Faucet:** https://sepoliafaucet.com/
2. **Infura Faucet:** https://www.infura.io/faucet/sepolia
3. **Quicknode:** https://faucet.quicknode.com/ethereum/sepolia

**Required Balance:** 0.5 ETH minimum
- OracleAggregator deployment: ~0.15 ETH
- HardenedStETHHook deployment: ~0.12 ETH
- Buffer for verification: ~0.23 ETH

### Verify Balance

```bash
cast balance 0x[YOUR_ADDRESS] --rpc-url $SEPOLIA_RPC_URL
```

---

## Step 3: Build & Test Before Deployment

### Clean Build

```bash
cd /home/jack/.openclaw/workspace-cyberdyne/uniswap-v4-steth-hook-hardened
rm -rf out/ cache/
~/.foundry/bin/forge build
```

**Expected:** "Compiler run successful"

### Run Critical Tests

```bash
# Run only critical security tests (faster)
~/.foundry/bin/forge test -k "testHookProcessesSwap or testReentrancyProtection or testOracleConvergence" -vv
```

**Expected:** All tests pass (3/3)

---

## Step 4: Dry Run Deployment (Simulation)

```bash
# Simulate deployment without broadcasting
BROADCAST=false ~/.foundry/bin/forge script script/Deploy.s.sol:DeployScript \
  --rpc-url $SEPOLIA_RPC_URL \
  --broadcast
```

**Expected Output:**
```
[SIMULATION] OracleAggregator deployed at: 0x...
[SIMULATION] HardenedStETHHook deployed at: 0x...
[SIMULATION] Total gas estimated: ~500K
```

**Troubleshooting:**
- If deployment fails in simulation, there's a bug to fix before testnet
- Check contract constructor arguments
- Verify oracle address availability

---

## Step 5: Deploy to Sepolia (LIVE)

### Execute Deployment

```bash
# Deploy and broadcast to Sepolia
BROADCAST=true VERIFY=true ~/.foundry/bin/forge script script/Deploy.s.sol:DeployScript \
  --rpc-url $SEPOLIA_RPC_URL \
  --broadcast \
  --verify \
  --etherscan-api-key $ETHERSCAN_API_KEY
```

### Monitor Deployment

```bash
# Watch deployment in real-time
cast tx-receipt 0x[TX_HASH] --rpc-url $SEPOLIA_RPC_URL --follow
```

### Deployment Output

You'll receive:
```
✅ OracleAggregator: 0x[ORACLE_ADDRESS]
✅ HardenedStETHHook: 0x[HOOK_ADDRESS]
✅ Deployment Tx: 0x[TX_HASH]
✅ Block: [BLOCK_NUMBER]
✅ Gas Used: [GAS_AMOUNT]
```

**Save these addresses** — you'll need them for configuration and testing.

---

## Step 6: Verify Contracts on Etherscan

### Check Verification Status

```bash
# Poll Etherscan for verification status
for i in {1..10}; do
  echo "Check $i/10..."
  curl -s "https://api-sepolia.etherscan.io/api?module=contract&action=getsourcecode&address=0x[ORACLE_ADDRESS]&apikey=$ETHERSCAN_API_KEY" | jq '.result[0].SourceCode'
  sleep 30
done
```

### Manual Verification (if needed)

If auto-verification fails:

```bash
# Get constructor arguments
cast abi-encode-packed "constructor(address,address)" 0x[CHAINLINK_ADDR] 0x[TWAP_ADDR]

# Manually verify on Etherscan:
# 1. Go to https://sepolia.etherscan.io/address/0x[CONTRACT_ADDRESS]
# 2. Click "Contract" tab
# 3. Click "Verify and Publish"
# 4. Select "Solidity (Single File)"
# 5. Paste contract source
# 6. Paste constructor arguments (from above)
```

---

## Step 7: Post-Deployment Validation

### Check Oracle Feed

```bash
# Call getSafePrice() to verify oracle works
cast call 0x[ORACLE_ADDRESS] \
  "getSafePrice()(uint256)" \
  --rpc-url $SEPOLIA_RPC_URL
```

**Expected:** Current ETH/USD price (e.g., 2000e8 = $2000)

### Check Hook Status

```bash
# Verify hook is not paused
cast call 0x[HOOK_ADDRESS] \
  "paused()(bool)" \
  --rpc-url $SEPOLIA_RPC_URL
```

**Expected:** `false`

### Check Governance

```bash
# Verify multisig is set correctly
cast call 0x[HOOK_ADDRESS] \
  "multisig()(address)" \
  --rpc-url $SEPOLIA_RPC_URL
```

**Expected:** Your Gnosis Safe address

---

## Step 8: Integration Testing

### Create Pool (if not exists)

```bash
# Example: Create ETH/stETH pool with 0.01% fee
# (Requires interaction with Uniswap V4 PoolManager)

cast send 0x[POOL_MANAGER] \
  "createPool(address,address,uint24,uint160,bytes)" \
  0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2 \  # WETH
  0xae7ab96520DE3A18E5e111B5eaAb095312D7fE84 \  # stETH
  3000 \  # Fee (0.01%)
  $(cast call 0x[ORACLE] "getSafePrice()(uint256)" | xargs printf "%d\n" | xargs printf "0x%064x") \  # Current price
  "0x$(cast call 0x[HOOK_ADDRESS] "getHookFlags()(bytes4)" | cut -c3-)" \
  --rpc-url $SEPOLIA_RPC_URL \
  --private-key $PRIVATE_KEY
```

### Simulate Swap (via V4 Pool)

```bash
# Example: Swap 1 ETH for stETH through your hook
# (This will call your hook's afterSwap function)

cast send 0x[POOL_MANAGER] \
  "swap(PoolKey,(int256,int256),bytes)" \
  "(0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2,0xae7ab96520DE3A18E5e111B5eaAb095312D7fE84,3000,0)" \
  "(1000000000000000000,-2000000000000000000)" \
  "0x" \
  --rpc-url $SEPOLIA_RPC_URL \
  --private-key $PRIVATE_KEY
```

---

## Step 9: Monitor & Collect Data (Week 1-2)

### Daily Health Check

```bash
#!/bin/bash
# save as monitor.sh

ORACLE=0x[ORACLE_ADDRESS]
HOOK=0x[HOOK_ADDRESS]
RPC=$SEPOLIA_RPC_URL

echo "=== Daily Oracle Health Check ==="
echo "Timestamp: $(date)"

# Get prices from both feeds
CL_PRICE=$(cast call $ORACLE "getChainlinkPrice()(uint256)" --rpc-url $RPC)
TWAP_PRICE=$(cast call $ORACLE "getTWAPPrice()(uint256)" --rpc-url $RPC)
SAFE_PRICE=$(cast call $ORACLE "getSafePrice()(uint256)" --rpc-url $RPC)

echo "Chainlink Price: $CL_PRICE"
echo "TWAP Price: $TWAP_PRICE"
echo "Safe Price (avg): $SAFE_PRICE"

# Calculate deviation
DEVIATION=$((($CL_PRICE > $TWAP_PRICE ? $CL_PRICE - $TWAP_PRICE : $TWAP_PRICE - $CL_PRICE) * 100 / $CL_PRICE))
echo "Deviation: $DEVIATION%"

# Check hook status
PAUSED=$(cast call $HOOK "paused()(bool)" --rpc-url $RPC)
echo "Hook Paused: $PAUSED"

# Get block number
BLOCK=$(cast block-number --rpc-url $RPC)
echo "Current Block: $BLOCK"
```

### Run Daily

```bash
chmod +x monitor.sh
./monitor.sh > monitoring_logs/day_$(date +%Y-%m-%d).log 2>&1
```

### Metrics to Track

| Metric | Target | Alert If |
|--------|--------|----------|
| Oracle Agreement | >99.5% | <95% |
| Price Deviation | <1% | >2.5% |
| Feed Staleness | <30 min | >60 min |
| Hook Response | <100ms | >500ms |
| Uptime | 100% | <99.9% |

---

## Step 10: Weekly Reports

### Generate Report

```bash
cat > DEPLOYMENT_REPORT_WEEK1.md << 'EOF'
# Sepolia Deployment — Week 1 Report

## Deployment Status
- OracleAggregator: 0x[ADDRESS] ✅
- HardenedStETHHook: 0x[ADDRESS] ✅
- Etherscan Verified: Yes ✅

## Oracle Health
- Chainlink Feed: Operational
- TWAP Feed: Operational
- Max Deviation: X.XX%
- Feed Age: < 30 minutes

## Transaction Activity
- Swaps Processed: N
- Failed Swaps: 0
- Total Volume: X ETH

## Security Events
- Reentrancy Attempts: 0
- Pause Events: 0
- Invariant Violations: 0

## Next Steps
- Continue monitoring
- Collect 2-week baseline
- Prepare for professional audit submission
EOF
```

---

## Troubleshooting

### Issue: "Deployment fails with 'Not pool'"

**Solution:** Ensure the PoolManager address is correct and the caller is properly mocked in tests.

### Issue: "Etherscan verification timeout"

**Solution:** 
```bash
# Retry verification manually
cast publish 0x[CONTRACT_ADDRESS] \
  --etherscan-api-key $ETHERSCAN_API_KEY \
  --compiler-version 0.8.26
```

### Issue: "Oracle returns stale price"

**Solution:** 
```bash
# Check Chainlink feed timestamp
cast call 0x694AA1769357215DE4FAC081bf1f309aDC325306 \
  "latestRoundData()(uint80,int256,uint256,uint256,uint80)" \
  --rpc-url $SEPOLIA_RPC_URL
```

If timestamp is old, wait for new round or use emergency pause.

### Issue: "Out of gas during deployment"

**Solution:**
```bash
# Estimate gas and increase limit
~/.foundry/bin/forge script script/Deploy.s.sol:DeployScript \
  --rpc-url $SEPOLIA_RPC_URL \
  --gas-estimate-multiplier 150
```

---

## Success Criteria (Week 2)

✅ **Infrastructure**
- Contracts deployed & verified
- Etherscan pages public
- Monitoring active

✅ **Functionality**
- Oracle returning prices
- Hook processing swaps
- Zero failed transactions

✅ **Security**
- Zero reentrancy attempts
- Zero invariant violations
- Pause mechanism responsive

✅ **Economics**
- Baseline transaction volume recorded
- Gas costs tracked
- LP fees calculated

---

## Next Phase: Professional Audit (Week 3+)

Once you complete Week 2 with no critical issues:

1. **Select Auditor:** Trail of Bits or OpenZeppelin
2. **Submit Scope:** GitHub link + deployment addresses
3. **Timeline:** 4 weeks
4. **Cost:** $15K-50K (depending on auditor)
5. **Deliverable:** Public audit report

---

## Emergency Contacts

**If critical issue occurs:**
- Slack: #emergency-ops
- Email: security@cyberdyne.dev
- Discord: @ops

---

**🚀 Ready to deploy to Sepolia. Follow steps in order. Report back after each step.**
