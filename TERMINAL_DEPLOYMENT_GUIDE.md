# Terminal Deployment Guide
**Complete Step-by-Step Deployment Instructions**

**Version:** V2  
**Last Updated:** 2026-04-06  
**Status:** ✅ Ready for Execution

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Clone & Install](#clone--install)
4. [Configuration](#configuration)
5. [Contract Deployment](#contract-deployment)
6. [Bot Startup](#bot-startup)
7. [Verification](#verification)
8. [Monitoring](#monitoring)
9. [Troubleshooting](#troubleshooting)

---

## ✅ Prerequisites

### System Requirements

```bash
# Check Node.js version (need v18+)
node --version
# Expected: v18.x.x or higher

# Check npm version (need v9+)
npm --version
# Expected: v9.x.x or higher

# Check if git is installed
git --version
# Expected: git version 2.x.x+

# Check available disk space (need 10GB+)
df -h | grep -E '^/dev/'
# Expected: At least 10GB free space
```

### Account Requirements

```bash
# 1. Sepolia ETH for deployment
#    Required: 2-5 Sepolia ETH
#    Get from: https://sepoliafaucet.com or https://www.alchemy.com/faucets/ethereum
#
# 2. Infura API key
#    Sign up: https://infura.io
#    Create app for Sepolia
#
# 3. Alchemy API key (fallback)
#    Sign up: https://alchemy.com
#    Create apps for Sepolia, Arbitrum, Optimism, Base
#
# 4. Private key for deployment wallet
#    Use existing wallet or create new one with MetaMask
```

---

## 🔧 Environment Setup

### Step 1: Create Working Directory

```bash
# Navigate to your workspace
cd ~/workspace

# Create project directory
mkdir steth-hook-deployment
cd steth-hook-deployment

# Verify directory
pwd
# Expected: /home/your-user/workspace/steth-hook-deployment
```

### Step 2: Install System Dependencies

```bash
# Update package manager
sudo apt update
sudo apt upgrade -y

# Install build tools (Linux)
sudo apt install -y build-essential python3 git

# Install Node.js (if not already installed)
# Option 1: Using NodeSource (Ubuntu/Debian)
curl -sL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Option 2: Using NVM (Universal)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
export NVM_DIR="$HOME/.nvm"
source "$NVM_DIR/nvm.sh"
nvm install 20
nvm use 20

# Verify installation
node --version
npm --version
```

### Step 3: Install Global Tools

```bash
# Install Hardhat (Ethereum development framework)
npm install -g hardhat

# Install Ethers.js CLI
npm install -g ethers

# Install Foundry (optional, for advanced testing)
curl -L https://foundry.paradigm.xyz | bash
foundryup

# Verify installations
hardhat --version
```

---

## 📦 Clone & Install

### Step 1: Clone Repository

```bash
# Clone the repository
git clone https://github.com/jacklevin74/uniswap-v4-steth-hook-hardened.git

# Navigate into repository
cd uniswap-v4-steth-hook-hardened

# Verify clone
pwd
# Expected: /home/your-user/workspace/steth-hook-deployment/uniswap-v4-steth-hook-hardened

# Check remote
git remote -v
# Expected: origin pointing to GitHub repo
```

### Step 2: Check Git Status

```bash
# Verify clean state
git status
# Expected: On branch main, nothing to commit, working tree clean

# Check latest commits
git log --oneline -5
# Expected: Latest commits visible

# View all guides
ls -la *.md | head -20
# Expected: All documentation files listed
```

### Step 3: Install Dependencies

```bash
# Install npm packages
npm install

# Wait for installation (this may take 2-3 minutes)
# Expected output: "added X packages, Y vulnerabilities audited"

# Verify installation
npm list | head -20
# Should show installed packages

# Check specific packages
npm list hardhat
npm list ethers
npm list @uniswap/v4-core
```

### Step 4: Verify Installation

```bash
# Check if node_modules exists
ls -la node_modules | head -10
# Expected: package directories listed

# Verify core packages installed
npm ls | grep -E '(hardhat|ethers|@uniswap)' | head -10
# Expected: All key packages shown
```

---

## ⚙️ Configuration

### Step 1: Create Environment File

```bash
# Copy example environment file
cp bot/.env.example bot/.env

# Edit .env file
nano bot/.env
# or
vim bot/.env

# Expected file location: bot/.env
```

### Step 2: Add Sepolia Configuration

```bash
# Edit .env with your values
# Open the file and replace with your API keys

# Example .env content:
cat > bot/.env << 'EOF'
# Sepolia RPC URLs
SEPOLIA_RPC_PRIMARY=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
SEPOLIA_RPC_FALLBACK=https://eth-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_KEY

# Deployment wallet
DEPLOYER_PRIVATE_KEY=0x... (your private key without 0x prefix for some tools)

# Bot configuration
BOT_ADDRESS=0x... (your bot's Ethereum address)
VAULT_ADDRESS=0x... (will be set after deployment)

# Gas configuration
MAX_GAS_PRICE=100  # Gwei
MAX_PRIORITY_FEE=5  # Gwei

# Network
NETWORK=sepolia
CHAIN_ID=11155111
EOF

# Save and verify
cat bot/.env
```

### Step 3: Set Environment Variables

```bash
# Export variables to current shell
export SEPOLIA_RPC_PRIMARY="https://sepolia.infura.io/v3/YOUR_KEY"
export DEPLOYER_PRIVATE_KEY="0x..."
export NETWORK="sepolia"

# Verify export
echo $SEPOLIA_RPC_PRIMARY
echo $DEPLOYER_PRIVATE_KEY
echo $NETWORK

# Make persistent (add to ~/.bashrc)
echo 'export SEPOLIA_RPC_PRIMARY="https://sepolia.infura.io/v3/YOUR_KEY"' >> ~/.bashrc
echo 'export NETWORK="sepolia"' >> ~/.bashrc
source ~/.bashrc
```

### Step 4: Verify Configuration

```bash
# Check RPC connectivity
curl -s https://sepolia.infura.io/v3/YOUR_INFURA_KEY \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "eth_blockNumber",
    "params": [],
    "id": 1
  }' | jq .

# Expected: blockNumber returned (hex format)

# Check wallet has balance
cast balance $BOT_ADDRESS --rpc-url $SEPOLIA_RPC_PRIMARY

# Expected: Balance displayed in Wei
```

---

## 🚀 Contract Deployment

### Step 1: Compile Contracts

```bash
# Navigate to contracts directory
cd contracts

# Compile all contracts
npx hardhat compile

# Expected output:
# Compiling 5 solidity files...
# ✓ Contracts compiled successfully

# Check compilation artifacts
ls -la artifacts/contracts/

# Expected: Generated artifact files
```

### Step 2: Review Deployment Script

```bash
# View deployment script
cat scripts/deploy.ts

# Expected: Complete deployment sequence visible

# Review deployment checklist
cat DEPLOYMENT_CHECKLIST.md

# Expected: Step-by-step checklist shown
```

### Step 3: Run Deployment Script

```bash
# Navigate to project root
cd ..

# Run deployment to Sepolia
npx hardhat run scripts/deploy.ts --network sepolia

# Expected output:
# Deploying OracleAggregator...
# ✓ OracleAggregator deployed to: 0x...
# Deploying HardenedStETHHook...
# ✓ HardenedStETHHook deployed to: 0x...
# Deploying MultiChainVault...
# ✓ MultiChainVault deployed to: 0x...
# ...
# All contracts deployed successfully!
```

### Step 4: Save Contract Addresses

```bash
# The script will output addresses. Copy them and save:
cat > DEPLOYMENT_ADDRESSES.txt << 'EOF'
OracleAggregator: 0x...
HardenedStETHHook: 0x...
MultiChainVault: 0x...
FeeCollector: 0x...
EmergencyControls: 0x...
PoolManager: 0x...
EOF

# Verify file
cat DEPLOYMENT_ADDRESSES.txt

# Update bot configuration with addresses
nano bot/.env
# Add VAULT_ADDRESS=0x... from deployment output
```

### Step 5: Verify Deployment

```bash
# Check contract is deployed
cast code 0x<ORACLE_ADDRESS> --rpc-url $SEPOLIA_RPC_PRIMARY

# Expected: Contract bytecode displayed (not 0x)

# Check contract owner
cast call 0x<VAULT_ADDRESS> "owner()" --rpc-url $SEPOLIA_RPC_PRIMARY

# Expected: Your address returned

# View contract events (if any)
cast logs --address 0x<VAULT_ADDRESS> --rpc-url $SEPOLIA_RPC_PRIMARY

# Expected: Deployment events shown
```

---

## 🤖 Bot Startup

### Step 1: Build Bot

```bash
# Navigate to bot directory
cd bot

# Install bot dependencies
npm install

# Build TypeScript
npx tsc

# Verify build
ls -la dist/

# Expected: JavaScript files in dist directory
```

### Step 2: Configure Bot

```bash
# Update bot config with deployed addresses
nano config.ts

# Update VAULT_ADDRESS, ORACLE_ADDRESS, etc.

# Save and verify
cat config.ts | grep -E '(VAULT|ORACLE|HOOK)_ADDRESS'
```

### Step 3: Run Tests

```bash
# Run bot tests
npm test

# Expected:
# ✓ 10 tests passing
# All tests passed successfully

# Run specific test file
npm test -- src/__tests__/bot.test.ts

# Expected: Bot tests pass
```

### Step 4: Start Bot (Development)

```bash
# Start bot in development mode (logs to console)
npm run dev

# Expected output:
# [BOT] Starting LP Management Bot...
# [BOT] Connected to Sepolia
# [BOT] Vault loaded: 0x...
# [BOT] Monitoring position...
# [YIELD] Current APY: 0.12%
# [GAS] Gas price: 35 Gwei
# [INFO] Next rebalance check in 1 hour

# Keep running in terminal (press Ctrl+C to stop)
```

### Step 5: Start Bot (Production)

```bash
# Install PM2 (process manager)
npm install -g pm2

# Start bot with PM2
pm2 start npm --name "steth-hook-bot" -- run start

# Expected output:
# [PM2] Starting in cluster mode...
# [PM2] App "steth-hook-bot" started

# Verify bot is running
pm2 list

# Expected: steth-hook-bot shown as online

# View logs
pm2 logs steth-hook-bot --lines 50

# Expected: Bot logs shown
```

---

## ✅ Verification

### Step 1: Check Bot Status

```bash
# If running in development (terminal 1)
# Bot should show messages like:
# [MONITOR] Position value: 100.50 stETH
# [FEES] Fees collected: 0.05 stETH
# [HEALTH] All systems nominal

# If running with PM2
pm2 status
# Expected: steth-hook-bot online

pm2 logs steth-hook-bot --lines 20
# Expected: Recent bot logs visible
```

### Step 2: Test Vault Functions

```bash
# In a new terminal, test vault deposit
cast send 0x<VAULT_ADDRESS> "deposit(uint256)" 100000000000000000 \
  --private-key $DEPLOYER_PRIVATE_KEY \
  --rpc-url $SEPOLIA_RPC_PRIMARY

# Expected: Transaction hash returned

# Check balance
cast call 0x<VAULT_ADDRESS> "balanceOf(address)" $BOT_ADDRESS \
  --rpc-url $SEPOLIA_RPC_PRIMARY

# Expected: Balance shown (increased)

# Check TVL
cast call 0x<VAULT_ADDRESS> "totalAssets()" \
  --rpc-url $SEPOLIA_RPC_PRIMARY

# Expected: Total assets displayed
```

### Step 3: Monitor Rebalancing

```bash
# Watch bot logs for rebalancing
pm2 logs steth-hook-bot --lines 100 | grep -i "rebalance"

# Expected:
# [REBALANCE] Checking if rebalance needed...
# [REBALANCE] Price deviation: 2.5%
# [REBALANCE] Executing rebalance...
# [REBALANCE] New range: [1950, 2050]
# [REBALANCE] Liquidity adjustment complete

# Monitor fees
pm2 logs steth-hook-bot --lines 100 | grep -i "fee"

# Expected:
# [FEES] Harvesting fees...
# [FEES] Collected: 0.15 stETH
```

### Step 4: Check Gas Usage

```bash
# Get last transaction details
cast tx 0x<TX_HASH> --rpc-url $SEPOLIA_RPC_PRIMARY

# Expected: Transaction details including gasUsed

# Check current gas price
cast gas-price --rpc-url $SEPOLIA_RPC_PRIMARY

# Expected: Current gas price in Wei

# Estimate future transaction cost
cast estimate 0x<VAULT_ADDRESS> "rebalance()" \
  --rpc-url $SEPOLIA_RPC_PRIMARY

# Expected: Estimated gas shown
```

---

## 📊 Monitoring

### Step 1: Set Up Logs

```bash
# View bot logs in real-time
pm2 logs steth-hook-bot

# Save logs to file
pm2 logs steth-hook-bot > bot_logs.txt &

# View specific log file
tail -f bot_logs.txt

# Expected: Live bot output shown
```

### Step 2: Monitor Key Metrics

```bash
# Create monitoring script
cat > monitor.sh << 'EOF'
#!/bin/bash

while true; do
  echo "=== Monitoring at $(date) ==="
  
  # Check bot status
  pm2 status
  
  # Check vault TVL
  echo "Vault TVL:"
  cast call 0x<VAULT_ADDRESS> "totalAssets()" \
    --rpc-url $SEPOLIA_RPC_PRIMARY | head -1
  
  # Check gas price
  echo "Current Gas Price:"
  cast gas-price --rpc-url $SEPOLIA_RPC_PRIMARY | head -1
  
  # Check position value
  echo "Position Value:"
  cast call 0x<VAULT_ADDRESS> "getPositionValue()" \
    --rpc-url $SEPOLIA_RPC_PRIMARY | head -1
  
  echo "---"
  sleep 300  # Update every 5 minutes
done
EOF

# Make executable
chmod +x monitor.sh

# Run monitoring
./monitor.sh
```

### Step 3: Create Health Check

```bash
# Create health check script
cat > health_check.sh << 'EOF'
#!/bin/bash

echo "=== System Health Check ==="

# Check bot is running
if pm2 status | grep -q "steth-hook-bot.*online"; then
  echo "✅ Bot: RUNNING"
else
  echo "❌ Bot: STOPPED"
fi

# Check RPC connectivity
if curl -s $SEPOLIA_RPC_PRIMARY -X POST \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
  | grep -q "result"; then
  echo "✅ RPC: CONNECTED"
else
  echo "❌ RPC: DISCONNECTED"
fi

# Check contract is responding
if cast call 0x<VAULT_ADDRESS> "owner()" --rpc-url $SEPOLIA_RPC_PRIMARY >/dev/null 2>&1; then
  echo "✅ Contract: RESPONSIVE"
else
  echo "❌ Contract: UNRESPONSIVE"
fi

# Check logs for errors
if tail -20 bot_logs.txt | grep -i "error" >/dev/null 2>&1; then
  echo "⚠️  Recent errors detected:"
  tail -20 bot_logs.txt | grep -i "error"
else
  echo "✅ No recent errors"
fi

echo "=== Health Check Complete ==="
EOF

chmod +x health_check.sh
./health_check.sh
```

---

## 🔧 Troubleshooting

### Issue: RPC Connection Failed

```bash
# Problem: Cannot connect to RPC
# Error: "Network error" or "Connection refused"

# Solution 1: Verify RPC URL
echo $SEPOLIA_RPC_PRIMARY
# Should output: https://sepolia.infura.io/v3/YOUR_KEY

# Solution 2: Test RPC directly
curl -s $SEPOLIA_RPC_PRIMARY \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "eth_chainId",
    "params": [],
    "id": 1
  }' | jq .

# Expected: chainId 0xaa36a7 (Sepolia)

# Solution 3: Check firewall/proxy
# If behind proxy, configure npm:
npm config set https-proxy http://proxy:port
npm config set http-proxy http://proxy:port
```

### Issue: Insufficient Balance

```bash
# Problem: Not enough Sepolia ETH
# Error: "insufficient funds for gas"

# Solution: Get Sepolia faucet ETH
# Option 1: Alchemy faucet
# https://www.alchemy.com/faucets/ethereum

# Option 2: Infura faucet
# https://infura.io/faucet

# Option 3: Multiple faucets
# https://sepoliafaucet.com
# https://faucet.sepolia.dev

# Verify balance
cast balance $BOT_ADDRESS --rpc-url $SEPOLIA_RPC_PRIMARY

# Expected: At least 2 ETH (in Wei)
```

### Issue: Compilation Failed

```bash
# Problem: npx hardhat compile fails
# Error: "SyntaxError" or "TypeError"

# Solution 1: Clean build
rm -rf artifacts
rm -rf cache
npx hardhat compile

# Solution 2: Check Node version
node --version
# Expected: v18 or higher

# Solution 3: Update dependencies
npm update
npm install

# Solution 4: Clear npm cache
npm cache clean --force
npm install
```

### Issue: Bot Crashes

```bash
# Problem: Bot exits unexpectedly
# Error: Process exited with code 1

# Solution 1: Check logs
pm2 logs steth-hook-bot --lines 100

# Solution 2: Restart bot
pm2 restart steth-hook-bot

# Solution 3: Run in development mode to see errors
cd bot
npm run dev

# Solution 4: Check configuration
cat bot/.env | grep -E '(SEPOLIA|VAULT|ORACLE)_'
```

### Issue: Gas Price Too High

```bash
# Problem: Bot refuses to rebalance
# Error: "Gas too high"

# Solution 1: Check current gas price
cast gas-price --rpc-url $SEPOLIA_RPC_PRIMARY

# Solution 2: Update max gas price
nano bot/.env
# Change: MAX_GAS_PRICE=100 to higher value

# Solution 3: Wait for lower gas
# Gas is typically lower at certain times (UTC):
# - Early morning (00:00-06:00 UTC)
# - Late evening (20:00-23:00 UTC)

# Solution 4: Reduce transaction size
# Edit config to smaller rebalance amounts
```

### Issue: Contract Not Found

```bash
# Problem: Contract address is invalid
# Error: "contract not found at address"

# Solution 1: Verify address format
echo "0x<ADDRESS>" | grep -E '^0x[a-fA-F0-9]{40}$'
# Expected: Match found

# Solution 2: Check on Sepolia explorer
# https://sepolia.etherscan.io
# Search for contract address

# Solution 3: Redeploy if needed
cd contracts
npx hardhat run scripts/deploy.ts --network sepolia
```

---

## 🚨 Emergency Stop

### Stop Bot

```bash
# If running in terminal
# Press Ctrl+C to stop

# If running with PM2
pm2 stop steth-hook-bot
pm2 delete steth-hook-bot

# Verify stopped
pm2 list
# Expected: steth-hook-bot should not be listed
```

### Emergency Withdrawal

```bash
# Call emergency pause on vault
cast send 0x<VAULT_ADDRESS> "pause()" \
  --private-key $DEPLOYER_PRIVATE_KEY \
  --rpc-url $SEPOLIA_RPC_PRIMARY

# Withdraw all liquidity
cast send 0x<VAULT_ADDRESS> "emergencyWithdraw()" \
  --private-key $DEPLOYER_PRIVATE_KEY \
  --rpc-url $SEPOLIA_RPC_PRIMARY

# Verify funds returned
cast call 0x<VAULT_ADDRESS> "paused()" \
  --rpc-url $SEPOLIA_RPC_PRIMARY

# Expected: true (paused)
```

---

## ✅ Checklist

```bash
# Pre-Deployment
- [ ] Node.js v18+ installed
- [ ] npm v9+ installed
- [ ] Repository cloned
- [ ] Dependencies installed
- [ ] Private key available
- [ ] Sepolia ETH available (2-5)
- [ ] Infura/Alchemy keys obtained

# Deployment
- [ ] Environment file created (.env)
- [ ] Configuration updated
- [ ] Contracts compiled
- [ ] RPC connectivity verified
- [ ] Deployment script executed
- [ ] Addresses saved
- [ ] Contracts verified on blockchain

# Bot Startup
- [ ] Bot dependencies installed
- [ ] Bot configuration updated with addresses
- [ ] Bot tests pass
- [ ] Bot started (dev or PM2)
- [ ] Bot logs visible
- [ ] No errors in logs

# Verification
- [ ] Vault responds to calls
- [ ] Position is active
- [ ] Fees are being collected
- [ ] Rebalancing logic working
- [ ] Gas prices monitored
- [ ] Health checks passing

# Monitoring
- [ ] Logs being captured
- [ ] Health check running
- [ ] Metrics being tracked
- [ ] Alerts configured
```

---

**Status:** ✅ **READY FOR TERMINAL DEPLOYMENT**

**Next:** Follow these steps in order, monitoring output at each stage.

**Questions?** Check TROUBLESHOOTING section or review specific guide mentioned in error message.
