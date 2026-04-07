# Environment Setup & Security Guide
**Hardened stETH Hook - LP Bot Configuration**

---

## ⚠️ SECURITY FIRST

**CRITICAL:** Never commit `.env` files. They contain private keys.

```bash
# .gitignore should contain:
.env
.env.local
.env.*.local
*.key
*.pem
```

---

## 🔑 Step 1: Generate Deployer Wallet

### Option A: Using Cast (Recommended)

```bash
# Generate a NEW testnet-only keypair
cast wallet new

# Output:
# Address: 0x...
# Private Key: 0x...
# Mnemonic: word1 word2 word3...
```

**⚠️ IMPORTANT:**
- Save this in a secure location
- Use TESTNET ONLY (do NOT reuse mainnet keys)
- Store offline if possible (hardware wallet preferred)

### Option B: Using ethers.js

```bash
# Create generate-wallet.js
cat > generate-wallet.js << 'EOF'
const { ethers } = require("ethers");

// Generate random wallet
const wallet = ethers.Wallet.createRandom();

console.log("Address:", wallet.address);
console.log("Private Key:", wallet.privateKey);
console.log("Mnemonic:", wallet.mnemonic.phrase);
EOF

node generate-wallet.js

# Delete this file after saving the keys
rm generate-wallet.js
```

### Option C: From Hardware Wallet

If using Ledger/Trezor:
1. Connect hardware wallet to your machine
2. Use MetaMask or ethers-ledger to export address
3. Hardware wallet signs transactions (private key never exposed)

---

## 💰 Step 2: Fund Your Wallet

### Sepolia Faucets

**Option 1: Alchemy Sepolia Faucet** (Recommended)
```
https://www.alchemy.com/faucets/ethereum-sepolia
- 2 ETH per 24 hours
- No signup required
- Most reliable
```

**Option 2: Sepolia Official Faucet**
```
https://sepoliafaucet.com
- 0.05 ETH per transaction
- Requires social proof
- Instant
```

**Option 3: QuickNode Faucet**
```
https://faucet.quicknode.com/ethereum/sepolia
- 1 ETH per 24 hours
- Free tier available
```

### Verify Funding

```bash
# Check balance with cast
cast balance YOUR_ADDRESS --rpc-url https://rpc.sepolia.org

# Expected output: X.XXXXX ether
# You need: 2-5 ETH for gas + position

# Or use ethers.js
cat > check-balance.js << 'EOF'
const { ethers } = require("ethers");
const provider = new ethers.JsonRpcProvider("https://rpc.sepolia.org");
const balance = await provider.getBalance("YOUR_ADDRESS");
console.log(ethers.formatEther(balance), "ETH");
EOF

node check-balance.js
```

---

## 🔐 Step 3: Get RPC Endpoint

### Option A: Infura (Recommended)

1. Go to https://infura.io
2. Sign up (free account)
3. Create new project → Select "Sepolia"
4. Copy Project ID

```
RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID
```

**Cost:** Free tier: 100K req/day (plenty for bot)

### Option B: Alchemy

1. Go to https://alchemy.com
2. Sign up (free account)
3. Create app → Select "Ethereum" + "Sepolia"
4. Copy API key

```
RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
```

**Cost:** Free tier: 300M compute units/month (plenty)

### Option C: Public RPC (Free)

```
RPC_URL=https://rpc.sepolia.org
```

**Limitations:** Rate-limited, may be slow during congestion

**Recommendation:** Use Infura/Alchemy for production, public for testing.

---

## 🔗 Step 4: Get Contract Addresses

After deploying OracleAggregator and HardenedStETHHook:

```bash
# From Phase 1 deployment
ORACLE_ADDRESS=0x... (from Etherscan verification)
HOOK_ADDRESS=0x... (from Etherscan verification)

# Uniswap V4 on Sepolia
POSITION_MANAGER_ADDRESS=0x... (V4 PositionManager - check Uniswap docs)
```

### Verify Addresses

```bash
# Check that contracts exist and are verified
https://sepolia.etherscan.io/address/ORACLE_ADDRESS
https://sepolia.etherscan.io/address/HOOK_ADDRESS

# Should show:
# ✓ Contract created at block X
# ✓ Source code verified
# ✓ Functions callable
```

---

## 📝 Step 5: Create .env File

### Start from Template

```bash
cp bot/.env.example bot/.env
```

### Edit .env

```bash
nano bot/.env
```

**Required Fields:**

```bash
# NETWORK & WALLET (CRITICAL)
RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID
PRIVATE_KEY=0x... (your testnet private key)

# CONTRACT ADDRESSES (From deployment)
ORACLE_ADDRESS=0x... (Phase 1 deployment)
HOOK_ADDRESS=0x... (Phase 2 deployment)
POSITION_MANAGER_ADDRESS=0x... (V4 PositionManager)

# MARKET THRESHOLDS (defaults provided, adjust as needed)
VOLATILITY_STABLE=0.02
VOLATILITY_NORMAL=0.04
VOLATILITY_VOLATILE=0.08
VOLATILITY_EXTREME=0.10

DEVIATION_SAFE=0.005
DEVIATION_NORMAL=0.015
DEVIATION_VOLATILE=0.024
DEVIATION_CRITICAL=0.025

# OPTIONAL (with sensible defaults)
PRICE_CHECK_INTERVAL=60
VOLATILITY_WINDOW=604800
LOG_LEVEL=info
AUTO_REBALANCE=true
DRY_RUN=false
```

### Verify Configuration

```bash
# Check that all required variables are set
cat bot/.env | grep -E "RPC_URL|PRIVATE_KEY|ORACLE|HOOK|POSITION"

# Should output 4 lines with values (no empty lines)
```

---

## 🛡️ Step 6: Secure Your Keys

### DO ✅

- ✅ Use testnet-only keys (never reuse mainnet)
- ✅ Store in `.env` (local, not committed)
- ✅ Add `.env` to `.gitignore`
- ✅ Use environment variables in production
- ✅ Rotate keys periodically
- ✅ Use hardware wallet for large positions

### DON'T ❌

- ❌ Commit `.env` to Git
- ❌ Share your private key with anyone
- ❌ Paste private key in chat/email/Slack
- ❌ Use mainnet private key for testnet
- ❌ Leave `.env` in public repositories
- ❌ Store private keys in plaintext files

### Best Practices

**Development (Local Machine)**
```bash
# Store in .env (gitignored)
echo ".env" >> .gitignore
git add .gitignore
```

**Staging (Testing Server)**
```bash
# Use environment variables, not .env files
export RPC_URL="https://..."
export PRIVATE_KEY="0x..."
npm run start
```

**Production (Live Server)**
```bash
# Use secrets management service
# AWS Secrets Manager, HashiCorp Vault, etc.
# Load at runtime, never store on disk
```

---

## 🧪 Step 7: Test Configuration

### Test RPC Connection

```bash
# Using cast
cast rpc eth_blockNumber --rpc-url $RPC_URL

# Expected: Returns current block number (e.g., 5431234)

# Using node
node << 'EOF'
const ethers = require("ethers");
const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
provider.getBlockNumber().then(n => console.log("Block:", n));
EOF
```

### Test Wallet Access

```bash
# Check balance
cast balance $PRIVATE_KEY --rpc-url $RPC_URL

# Or with wallet file
cast wallet address --private-key $PRIVATE_KEY
```

### Test Contract Access

```bash
# Check oracle contract exists
cast call $ORACLE_ADDRESS "getSafePrice()" --rpc-url $RPC_URL

# Should return a number (current safe price)

# Check hook contract exists
cast call $HOOK_ADDRESS "paused()" --rpc-url $RPC_URL

# Should return false (not paused)
```

---

## 🚀 Step 8: Run Bot

### First Run (Dry-Run Mode)

```bash
# Test without executing transactions
DRY_RUN=true npm run start

# Watch logs
tail -f lp-bot.log

# Expected output:
# [2026-04-06T14:25:10Z] [INFO] Bot initialized
# [2026-04-06T14:25:15Z] [DEBUG] Price: 2000.50...
# [2026-04-06T14:25:20Z] [INFO] Market: NORMAL
```

### Regular Run

```bash
# Start bot
npm run start

# In another terminal, watch logs
tail -f lp-bot.log

# Stop with Ctrl+C
```

### Background Run

```bash
# Using nohup (survives terminal close)
nohup npm run start > bot.log 2>&1 &

# Or using screen
screen -S bot
npm run start
# Press Ctrl+A then D to detach

# Or using PM2
npm install -g pm2
pm2 start npm --name "lp-bot" -- run start
pm2 logs lp-bot
```

---

## 📊 Step 9: Monitor Bot

### Watch Real-Time Logs

```bash
# Follow logs as they appear
tail -f lp-bot.log

# Search for specific events
grep "TIGHTEN\|WIDEN\|EXIT" lp-bot.log
grep "ERROR" lp-bot.log
grep "Market:" lp-bot.log
```

### Check Gas Usage

```bash
# Monitor wallet balance
watch -n 60 "cast balance $YOUR_ADDRESS --rpc-url $RPC_URL"

# Decreasing? Bot is executing transactions
# If decreasing too fast, adjust thresholds
```

### Verify Transactions

```bash
# Check all transactions from your wallet
https://sepolia.etherscan.io/address/YOUR_ADDRESS

# Should show:
# - Oracle price calls (view only, no gas)
# - Rebalance transactions (if market conditions triggered)
```

---

## 🔧 Step 10: Troubleshooting

### "Invalid RPC URL"

```bash
# Check RPC is accessible
curl https://sepolia.infura.io/v3/YOUR_KEY -X POST \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_blockNumber","id":1}'

# Should return: {"jsonrpc":"2.0","result":"0x...","id":1}

# If error:
# - Check API key is correct
# - Verify rate limits not exceeded
# - Try different RPC provider
```

### "Private Key Invalid"

```bash
# Check format
echo $PRIVATE_KEY | grep -E "^0x[0-9a-fA-F]{64}$"

# Should match (no errors)

# Regenerate if needed
cast wallet new
```

### "Insufficient Balance"

```bash
# Check wallet balance
cast balance $YOUR_ADDRESS --rpc-url $RPC_URL

# Need: 2-5 ETH for gas + position
# Get more from faucet: https://sepoliafaucet.com
```

### "Contract Not Found"

```bash
# Check contract address is correct
cast call $ORACLE_ADDRESS "getSafePrice()" --rpc-url $RPC_URL

# If error "Contract not deployed":
# 1. Verify address (copy-paste from Etherscan)
# 2. Check contract is on correct network (Sepolia)
# 3. Wait for transaction confirmation
```

---

## ✅ Verification Checklist

Before running bot, verify:

- [ ] Wallet generated and funded (2-5 Sepolia ETH)
- [ ] RPC endpoint working (`cast rpc eth_blockNumber` returns number)
- [ ] `.env` file created with all required fields
- [ ] `.env` added to `.gitignore`
- [ ] Oracle contract address correct (sepolia.etherscan.io)
- [ ] Hook contract address correct (sepolia.etherscan.io)
- [ ] PositionManager address correct (Uniswap V4 on Sepolia)
- [ ] Dry-run mode works (`DRY_RUN=true npm run start`)
- [ ] Logs appear in `lp-bot.log`
- [ ] No error messages in first 5 minutes

---

## 📋 Environment Variables Summary

```bash
# Required (CRITICAL - bot won't start without these)
RPC_URL                    # Ethereum RPC endpoint
PRIVATE_KEY                # Testnet wallet private key
ORACLE_ADDRESS             # Deployed OracleAggregator
HOOK_ADDRESS               # Deployed HardenedStETHHook
POSITION_MANAGER_ADDRESS   # Uniswap V4 PositionManager

# Market Thresholds (optional, defaults provided)
VOLATILITY_STABLE          # σ threshold for "stable"
VOLATILITY_NORMAL          # σ threshold for "normal"
VOLATILITY_VOLATILE        # σ threshold for "volatile"
VOLATILITY_EXTREME         # σ threshold for "extreme"
DEVIATION_SAFE             # Dev threshold for tight range
DEVIATION_NORMAL           # Dev threshold for normal range
DEVIATION_VOLATILE         # Dev threshold for wide range
DEVIATION_CRITICAL         # Dev threshold for exit

# Monitoring (optional, sensible defaults)
PRICE_CHECK_INTERVAL       # Seconds between checks (default: 60)
VOLATILITY_WINDOW          # Seconds for volatility calc (default: 7 days)
LOG_LEVEL                  # debug/info/warn/error (default: info)

# Behavior (optional)
AUTO_REBALANCE             # Enable auto-rebalancing (default: true)
EMERGENCY_EXIT_ENABLED     # Enable emergency exit (default: true)
DRY_RUN                    # Test without executing (default: false)
```

---

## 🎯 Next Steps

1. ✅ Generate wallet (`cast wallet new`)
2. ✅ Fund with Sepolia ETH (~3 ETH from faucet)
3. ✅ Get RPC endpoint (Infura/Alchemy)
4. ✅ Deploy contracts (Phase 1 & 2)
5. ✅ Create `.env` file with all values
6. ✅ Test with `DRY_RUN=true npm run start`
7. ✅ Run bot in production: `npm run start`
8. ✅ Monitor logs: `tail -f lp-bot.log`

---

## 🚀 Ready to Deploy!

Once environment is set up, bot is ready to run on Sepolia testnet.

**Estimated setup time:** 30 minutes
**Troubleshooting:** Check logs (`lp-bot.log`) for detailed error messages

Good luck! 🎯
