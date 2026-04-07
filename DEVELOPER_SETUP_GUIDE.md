# Developer Setup Guide
**Complete Terminal Instructions for Local Development**

**Target:** Your personal PC/workstation  
**Environment:** Local development (before Sepolia deployment)  
**Estimated Time:** 1-2 hours for complete setup

---

## 🎯 Prerequisites Checklist

Before you start, verify you have these installed:

### Check 1: Git
```bash
git --version
```
Should return: `git version 2.x.x` or higher

If not installed:
- **macOS:** `brew install git`
- **Linux:** `sudo apt-get install git`
- **Windows:** Download from https://git-scm.com/download/win

### Check 2: Node.js (v18+)
```bash
node --version
npm --version
```
Should return:
```
v18.0.0 (or higher)
8.0.0 (or higher)
```

If not installed:
- Download from https://nodejs.org (LTS version)
- Or use package manager:
  - **macOS:** `brew install node`
  - **Linux:** `curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash - && sudo apt-get install -y nodejs`

### Check 3: Foundry (for smart contracts)
```bash
forge --version
```
Should return: `forge 0.2.x` or higher

If not installed:
```bash
curl -L https://foundry.paradigm.xyz | bash
foundryup
```

Verify:
```bash
forge --version
cast --version
anvil --version
```

### Check 4: Text Editor or IDE (Optional but recommended)
- **VS Code** (https://code.visualstudio.com) — recommended
- **WebStorm** (https://www.jetbrains.com/webstorm/)
- **Vim/Nano** — if you prefer terminal

---

## 📦 Step 1: Clone Repository (5 minutes)

### 1.1 Choose your development directory

```bash
# Create a development folder
mkdir -p ~/development
cd ~/development
```

### 1.2 Clone the repository

```bash
git clone https://github.com/jacklevin74/uniswap-v4-steth-hook-hardened.git
cd uniswap-v4-steth-hook-hardened
```

Expected output:
```
Cloning into 'uniswap-v4-steth-hook-hardened'...
remote: Enumerating objects: 500+
remote: Counting objects: 100% (500/500)
...
Unpacking objects: 100% (500/500), done.
```

### 1.3 Verify the clone

```bash
ls -la
```

You should see:
```
total 248
drwxr-xr-x   src/
drwxr-xr-x   test/
drwxr-xr-x   bot/
drwxr-xr-x   docs/
-rw-r--r--   README.md
-rw-r--r--   package.json
-rw-r--r--   forge.toml
-rw-r--r--   foundry.toml
-rw-r--r--   .gitignore
-rw-r--r--   .env.example
```

### 1.4 Check the git history

```bash
git log --oneline | head -10
```

You should see commit history from the repository.

---

## 📚 Step 2: Read the Documentation (15 minutes)

### 2.1 Start with the README

```bash
cat README.md | less
# Press 'q' to exit
```

### 2.2 Read the deployment guides

```bash
# Quick start
cat SEPOLIA_READY.md | less

# Complete overview
cat READY_FOR_DEPLOYMENT.md | less

# Technical architecture
cat SYSTEM_ARCHITECTURE.md | less
```

### 2.3 Create a notes file

```bash
touch DEPLOYMENT_NOTES.md
nano DEPLOYMENT_NOTES.md
```

Add:
```markdown
# Deployment Notes

## Setup Date: [TODAY'S DATE]
## Developer: H T Armstrong
## Target Network: Sepolia (then Mainnet)

### Progress Checklist
- [ ] Prerequisites verified
- [ ] Repository cloned
- [ ] Dependencies installed
- [ ] Tests passing
- [ ] Environment configured
- [ ] Smart contracts deployed
- [ ] Bot configured
- [ ] Bot tested (dry-run)
- [ ] Bot tested (live)
- [ ] 24-hour monitoring
- [ ] Ready for mainnet
```

Save: `Ctrl+O`, `Enter`, `Ctrl+X`

---

## ⚙️ Step 3: Install Smart Contract Dependencies (10 minutes)

### 3.1 Install Foundry dependencies

```bash
# Make sure you're in the main directory
cd ~/development/uniswap-v4-steth-hook-hardened

# Install Foundry dependencies
forge install
```

Expected output:
```
Installing Foundry dependencies...
Installed foundry/lib/forge-std
...
Installation complete.
```

This creates a `lib/` directory with dependencies.

### 3.2 Verify installation

```bash
ls -la lib/
```

Should show:
```
total 56
drwxr-xr-x  forge-std/
drwxr-xr-x  openzeppelin-contracts/
drwxr-xr-x  uniswap-v4-core/
```

### 3.3 Build smart contracts

```bash
forge build
```

Expected output:
```
[⠆] Compiling...
[⠘] Compiling 15 files with 0.8.26
[⠔] Solc 0.8.26 finished in 3.45s
Compiler run successful
```

If you see errors, fix them before proceeding:
```bash
# Clean and rebuild
forge clean
forge build
```

### 3.4 Generate contract ABIs

```bash
# ABIs are generated automatically in out/ directory
ls -la out/
```

You should see directories for each contract:
```
HardenedStETHHook.sol/
OracleAggregator.sol/
```

---

## 🧪 Step 4: Run Smart Contract Tests (15 minutes)

### 4.1 Run all tests

```bash
forge test
```

Expected output (all should PASS):
```
Running 13 tests for test/HookTest.sol:HookTest
[PASS] test_EmergencyPause() (gas: 32456)
[PASS] test_HookEnforcesAmountBounds() (gas: 84523)
[PASS] test_HookEnforcesInvariant() (gas: 127894)
[PASS] test_HookEnforcesMaxDelta() (gas: 45612)
[PASS] test_HookProcessesSwap() (gas: 98234)
[PASS] test_OnlyMultisigCanPause() (gas: 18934)
[PASS] test_OracleConvergence() (gas: 56234)
[PASS] test_OracleTolerates2_5Percent() (gas: 34567)
[PASS] test_OracleRejectsDeviation() (gas: 29456)
[PASS] test_OracleRejectsStaleChainlink() (gas: 41234)
[PASS] test_ReentrancyProtection() (gas: 78234)
[PASS] test_TimelockPause() (gas: 123456)
[PASS] test_UnpauseResumesFunctionality() (gas: 19234)

Test result: ok. 13 passed; 0 failed; finished in 2.34s
```

### 4.2 Run tests with verbose output

```bash
forge test -vvv
```

This shows detailed output for each test.

### 4.3 Run specific test

```bash
forge test --match-contract HookTest --match-test test_OracleConvergence
```

### 4.4 Check test coverage

```bash
forge coverage
```

Expected: ~77% code coverage

### 4.5 If tests fail

```bash
# Clean everything
forge clean

# Rebuild
forge build

# Test again
forge test -vvv
```

If still failing:
```bash
# Check for syntax errors
forge fmt --check

# Auto-format Solidity code
forge fmt
```

---

## 🤖 Step 5: Install Bot Dependencies (10 minutes)

### 5.1 Navigate to bot directory

```bash
cd bot
```

Verify you're in the bot directory:
```bash
pwd  # Should end with /bot
ls -la
```

You should see:
```
-rw-r--r--  package.json
-rw-r--r--  tsconfig.json
-rw-r--r--  .env.example
-rw-r--r--  lp-management-bot.ts
-rw-r--r--  uniswap-v4-integration.ts
-rw-r--r--  rebalancing-orchestrator.ts
```

### 5.2 Install npm dependencies

```bash
npm install
```

Expected output:
```
added XXX packages, and audited XXX packages in X.XXs
```

### 5.3 Verify installation

```bash
npm list | head -20
```

Should show installed packages:
```
lp-management-bot@1.0.0
├── ethers@6.x.x
├── dotenv@16.x.x
├── typescript@5.x.x
...
```

### 5.4 Check TypeScript version

```bash
npx tsc --version
```

Should return: `Version 5.x.x` or higher

---

## 🔐 Step 6: Configure Environment (20 minutes)

### 6.1 Copy example environment file

```bash
# Make sure you're in the bot directory
cp .env.example .env
```

### 6.2 View the template

```bash
cat .env.example
```

You'll see all configuration options with placeholders.

### 6.3 Edit .env file

```bash
# Use nano to edit
nano .env

# Or use VS Code (if installed)
code .env

# Or use vi
vi .env
```

### 6.4 Set essential values

Replace placeholders with your actual values:

```env
# ===========================
# NETWORK CONFIGURATION
# ===========================
RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=0x...  # Your wallet private key (with 0x prefix)
NETWORK=sepolia

# ===========================
# SMART CONTRACT ADDRESSES
# ===========================
# Get these from Step 7 (deployment)
ORACLE_ADDRESS=0x...  # Will fill after deploying OracleAggregator
HOOK_ADDRESS=0x...    # Will fill after deploying HardenedStETHHook
POSITION_MANAGER_ADDRESS=0x...  # Uniswap V4 PositionManager address

# ===========================
# MARKET THRESHOLDS
# ===========================
# Keep defaults for now
VOLATILITY_STABLE=0.02          # σ < 2%
VOLATILITY_NORMAL=0.04          # σ 2-4%
VOLATILITY_VOLATILE=0.08        # σ 4-8%
VOLATILITY_EXTREME=0.10         # σ > 8%

DEVIATION_SAFE=0.005            # < 0.5%
DEVIATION_NORMAL=0.015          # < 1.5%
DEVIATION_VOLATILE=0.024        # < 2.4%
DEVIATION_CRITICAL=0.025        # > 2.4%

FEED_STALENESS_WARNING=300      # 5 minutes
FEED_STALENESS_CRITICAL=1800    # 30 minutes

# ===========================
# RANGE SETTINGS
# ===========================
RANGE_TIGHT=0.005               # ±0.5%
RANGE_NORMAL=0.025              # ±2.5%
RANGE_WIDE=0.05                 # ±5%

# ===========================
# MONITORING
# ===========================
PRICE_CHECK_INTERVAL=60         # seconds
VOLATILITY_WINDOW=604800        # 7 days
REBALANCE_MIN_THRESHOLD=0.015   # 1.5% price move

# ===========================
# LOGGING
# ===========================
LOG_FILE=./lp-bot.log
LOG_LEVEL=info                  # debug|info|warn|error

# ===========================
# TESTING
# ===========================
DRY_RUN=true                    # Set to false for LIVE transactions
```

### 6.5 Save environment file

In nano:
- Press `Ctrl+O`
- Press `Enter`
- Press `Ctrl+X`

### 6.6 Verify .env is set

```bash
cat .env | grep -v "^#" | grep -v "^$"
```

Should show all your values (with sensitive data masked in your view).

### 6.7 Test environment loading

```bash
npm run build
```

If this succeeds, your .env is readable and valid.

---

## 💻 Step 7: Deploy Smart Contracts Locally (30 minutes)

### 7.1 First, get an RPC endpoint

Go to https://infura.io or https://alchemy.com:
1. Sign up for free account
2. Create a new project
3. Select "Sepolia" network
4. Copy the RPC URL
5. Paste into `RPC_URL` in your .env

### 7.2 Create/import a wallet

**Option A: Generate new wallet**
```bash
openssl rand -hex 32
```

Copy the output. This is your PRIVATE_KEY (with 0x prefix).

**Option B: Use existing wallet**
- Open MetaMask or hardware wallet
- Export private key
- Copy it

### 7.3 Get Sepolia ETH

Go to one of these faucets:
- https://faucet.sepolia.dev (free)
- https://www.alchemy.com/faucets/ethereum (Alchemy)
- https://infura.io/faucet/sepolia (Infura)

Paste your wallet address, claim 1-5 Sepolia ETH.

Wait 1-2 minutes for confirmation.

### 7.4 Check wallet balance

```bash
# Replace YOUR_ADDRESS with your actual address
curl -s https://sepolia.infura.io/v3/YOUR_KEY \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "eth_getBalance",
    "params": ["YOUR_ADDRESS", "latest"],
    "id": 1
  }' | jq '.result'
```

Should return a hex value > 0.

### 7.5 Deploy OracleAggregator contract

Go back to main directory:
```bash
cd ..
```

Deploy:
```bash
forge create src/OracleAggregator.sol:OracleAggregator \
  --rpc-url $RPC_URL \
  --private-key $PRIVATE_KEY \
  --constructor-args \
    "0x694AA1769357215DE4FAC081bf1f309aDC325306" \
    "0x1F98431c8aD98523631AE4a59f267346ea31F984"
```

Expected output:
```
[⠘] Compiling...
No files changed, compilation skipped
Deploying contract...
...
Contract deployed at: 0xABC123...
Transaction hash: 0xDEF456...
```

**SAVE THIS ADDRESS!** It's your ORACLE_ADDRESS.

### 7.6 Deploy HardenedStETHHook contract

```bash
forge create src/HardenedStETHHook.sol:HardenedStETHHook \
  --rpc-url $RPC_URL \
  --private-key $PRIVATE_KEY \
  --constructor-args \
    "0xPOOL_MANAGER_ADDRESS" \
    "0xABC123" \
    "0xMULTISIG_ADDRESS"
```

Replace with:
- Pool manager address (Uniswap V4)
- Oracle address (from step 7.5)
- Your multisig address (or use your wallet address for testing)

**SAVE THIS ADDRESS!** It's your HOOK_ADDRESS.

### 7.7 Update .env with contract addresses

```bash
cd bot
nano .env
```

Update:
```env
ORACLE_ADDRESS=0xABC123...   # From 7.5
HOOK_ADDRESS=0xDEF456...     # From 7.6
POSITION_MANAGER_ADDRESS=0x...  # Uniswap V4 address
```

Save: `Ctrl+O`, `Enter`, `Ctrl+X`

---

## 🧬 Step 8: Build Bot (10 minutes)

### 8.1 Compile TypeScript

```bash
# Make sure you're in bot directory
npm run build
```

Expected output:
```
tsc --outDir dist --declaration
```

This creates a `dist/` directory with compiled JavaScript.

### 8.2 Verify build

```bash
ls -la dist/
```

You should see compiled `.js` files.

### 8.3 If build fails

```bash
# Check for TypeScript errors
npx tsc --noEmit

# If errors, try:
npm install
npm run build
```

---

## 🧪 Step 9: Test Bot in Dry-Run Mode (30 minutes)

**IMPORTANT: Keep DRY_RUN=true in .env**

### 9.1 Start the bot

```bash
npm run start
```

Expected output:
```
🤖 LP Management Bot Starting...
📊 Monitoring market conditions...
🔍 Fetching oracle data...
💹 Current price: $1,234.56
📈 Volatility (7-day): 2.34%
📊 Market condition: NORMAL
🎯 Strategy: MAINTAIN (±2.5%)
✅ Dry-run mode - no transactions executed
...
```

### 9.2 Monitor the logs in another terminal

Open another terminal (keep the first one running):

```bash
cd ~/development/uniswap-v4-steth-hook-hardened/bot
tail -f lp-bot.log
```

You'll see real-time logs like:
```
[2026-04-06T13:30:00Z] [INFO] Starting bot...
[2026-04-06T13:30:05Z] [INFO] Fetching oracle prices...
[2026-04-06T13:30:10Z] [INFO] Oracle price: $1234.56
[2026-04-06T13:30:15Z] [INFO] Calculating volatility...
[2026-04-06T13:30:20Z] [INFO] Volatility: 2.34%
[2026-04-06T13:30:25Z] [INFO] Strategy: MAINTAIN
[2026-04-06T13:30:30Z] [INFO] ✅ Dry-run mode - no transactions
```

### 9.3 Watch for 5-10 minutes

The bot should:
- ✅ Connect to RPC successfully
- ✅ Fetch oracle data (prices)
- ✅ Calculate volatility
- ✅ Select strategy
- ✅ Show logs with no errors

### 9.4 Check for errors

In the log terminal:
```bash
grep ERROR lp-bot.log
```

Should return nothing (no errors).

### 9.5 Stop the bot

In the first terminal:
```bash
Ctrl+C
```

Both the bot and logs should stop.

---

## 🚀 Step 10: First Live Test (30 minutes)

**WARNING: This will execute REAL transactions on Sepolia**

### 10.1 Disable dry-run mode

```bash
nano .env
```

Change:
```env
DRY_RUN=false
```

Save: `Ctrl+O`, `Enter`, `Ctrl+X`

### 10.2 Verify wallet has sufficient balance

```bash
# Check balance
curl -s https://sepolia.infura.io/v3/YOUR_KEY \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "eth_getBalance",
    "params": ["YOUR_ADDRESS", "latest"],
    "id": 1
  }' | jq '.result'
```

Should be > 0 (you need at least 1-2 Sepolia ETH for gas).

### 10.3 Start bot with monitoring

```bash
npm run start &
```

The `&` runs it in background.

### 10.4 Monitor logs in another terminal

```bash
tail -f lp-bot.log
```

You should see:
```
🤖 LP Management Bot Starting...
✅ LIVE MODE ENABLED
💸 Wallet: 0xYourAddress
⛽ Gas price: 15 gwei
🔄 Executing rebalance...
✅ Position added: tx 0xABC123...
💰 Fees harvested: 0.001 ETH
📊 Rebalance successful!
```

### 10.5 Check transaction on Etherscan

Find the transaction hash in logs, then visit:
```
https://sepolia.etherscan.io/tx/0xABC123...
```

You should see:
- ✅ Transaction status: Success
- ✅ From: Your wallet
- ✅ To: Position Manager
- ✅ Value: 0 ETH (if approved)
- ✅ Gas used: ~300,000 - 400,000

### 10.6 Stop the bot

Bring process to foreground:
```bash
fg
```

Then stop:
```bash
Ctrl+C
```

---

## 📊 Step 11: 24-Hour Monitoring (Automated)

### 11.1 Create monitoring script

```bash
cat > monitor.sh << 'EOF'
#!/bin/bash

echo "🤖 Starting 24-hour LP Bot monitoring..."
echo "Start time: $(date)"
echo ""

# Start bot in background
npm run start > lp-bot.log 2>&1 &
BOT_PID=$!

echo "Bot PID: $BOT_PID"
echo "Monitoring logs (press Ctrl+C to stop)..."
echo ""

# Monitor for 24 hours (86400 seconds)
timeout 86400 tail -f lp-bot.log

# Kill bot after timeout
kill $BOT_PID 2>/dev/null

echo ""
echo "✅ 24-hour monitoring complete!"
echo "End time: $(date)"
echo ""
echo "Review lp-bot.log for results:"
echo "  Rebalances: $(grep -c 'Rebalance' lp-bot.log)"
echo "  Errors: $(grep -c ERROR lp-bot.log)"
echo "  APY: $(grep 'APY' lp-bot.log | tail -1)"
EOF

chmod +x monitor.sh
```

### 11.2 Run monitoring

```bash
./monitor.sh
```

This will:
- Run the bot for exactly 24 hours
- Display logs in real-time
- Auto-stop after 24 hours
- Show summary statistics

### 11.3 If you need to stop early

```bash
Ctrl+C
```

Then check logs:
```bash
tail -f lp-bot.log
```

---

## 📈 Step 12: Analyze 24-Hour Results

### 12.1 Create analysis script

```bash
cat > analyze.sh << 'EOF'
#!/bin/bash

echo "=== 24-HOUR TEST RESULTS ==="
echo "Date: $(date)"
echo ""

echo "Performance:"
echo "  Rebalances: $(grep -c 'Rebalance successful' lp-bot.log)"
echo "  Emergency exits: $(grep -c 'EXIT triggered' lp-bot.log)"
echo "  Errors: $(grep -c ERROR lp-bot.log)"
echo "  Warnings: $(grep -c WARN lp-bot.log)"
echo ""

echo "Fees & Gas:"
grep "Total fees" lp-bot.log | tail -1
grep "Total gas" lp-bot.log | tail -1
echo ""

echo "APY:"
grep "APY achieved" lp-bot.log | tail -1
echo ""

echo "Reliability:"
UPTIME=$(grep -c "✅" lp-bot.log)
echo "  Success events: $UPTIME"
echo ""

if [ $(grep -c ERROR lp-bot.log) -eq 0 ]; then
  echo "✅ PASSED - No errors detected"
  echo "✅ Ready for extended testing"
else
  echo "⚠️ FAILED - Check errors in lp-bot.log"
fi
EOF

chmod +x analyze.sh
```

### 12.2 Run analysis

```bash
./analyze.sh
```

### 12.3 Save results

```bash
./analyze.sh > TEST_RESULTS_24H.txt
cat TEST_RESULTS_24H.txt
```

---

## 🔧 Troubleshooting Guide

### Issue: "npm: command not found"

```bash
# Check Node installation
node --version

# Reinstall Node if needed
# macOS: brew install node
# Linux: curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash - && sudo apt-get install -y nodejs
# Windows: Download from https://nodejs.org
```

### Issue: "forge: command not found"

```bash
# Check Foundry installation
forge --version

# Reinstall Foundry if needed
curl -L https://foundry.paradigm.xyz | bash
foundryup
```

### Issue: Tests failing

```bash
# Clean and rebuild
forge clean
forge build

# Run tests again
forge test -vvv

# Check for compilation errors
forge fmt
```

### Issue: Bot won't connect to RPC

```bash
# Verify RPC_URL is correct
echo $RPC_URL

# Test RPC connection
curl -s $RPC_URL \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_chainId","params":[],"id":1}' \
  | jq '.result'

# Should return: 0xaa36a7 (Sepolia chain ID)
```

### Issue: Insufficient funds for gas

```bash
# Check wallet balance
echo "Your address: $YOUR_ADDRESS"

# Get more Sepolia ETH from faucet:
# https://faucet.sepolia.dev

# Or check gas price is not too high
curl -s $RPC_URL \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_gasPrice","params":[],"id":1}' \
  | jq '.result'
```

### Issue: High gas costs

Edit .env:
```env
# Reduce rebalance frequency
REBALANCE_MIN_THRESHOLD=0.03    # Increase from 0.015
PRICE_CHECK_INTERVAL=120        # Increase from 60
VOLATILITY_WINDOW=1209600       # 14 days instead of 7
```

### Issue: "Permission denied" errors

```bash
# Fix permissions on scripts
chmod +x monitor.sh analyze.sh

# Fix permissions on bot
chmod +x node_modules/.bin/*
```

---

## 📋 Quick Command Reference

### View logs
```bash
tail -f lp-bot.log        # Last 10 lines, follow updates
tail -50 lp-bot.log       # Last 50 lines
cat lp-bot.log | less     # Full log, paginated
```

### Check bot status
```bash
grep "✅" lp-bot.log | wc -l     # Count successes
grep "ERROR" lp-bot.log | wc -l  # Count errors
grep "Rebalance" lp-bot.log      # Find rebalances
```

### Manage processes
```bash
ps aux | grep npm          # List Node processes
kill PID                   # Kill specific process
killall node              # Kill all Node processes
```

### Edit files
```bash
nano .env                 # Simple editor
vi .env                   # Advanced editor
code .env                 # VS Code (if installed)
```

### Git operations
```bash
git status               # Check status
git log --oneline       # View commits
git diff                # View changes
git pull origin main    # Update from GitHub
```

---

## ✅ Developer Checklist

Complete these steps before moving to Sepolia deployment:

```bash
□ Prerequisites verified
  □ Git installed
  □ Node.js v18+ installed
  □ Foundry installed
  
□ Repository setup
  □ Repository cloned
  □ Dependencies installed
  □ Tests passing (13/13)
  
□ Smart contracts
  □ OracleAggregator deployed
  □ HardenedStETHHook deployed
  □ Contract addresses saved
  
□ Bot configuration
  □ .env configured with addresses
  □ npm packages installed
  □ TypeScript compiled
  
□ Bot testing
  □ Dry-run test successful (5-10 min)
  □ Live test successful (1st transaction)
  □ 24-hour test complete
  □ No errors in logs
  
□ Documentation
  □ TEST_RESULTS_24H.txt created
  □ Notes updated with results
  □ Ready for mainnet deployment
```

---

## 🚀 Next Steps

After completing all steps:

1. **Review results** in TEST_RESULTS_24H.txt
2. **Decision:** Ready for mainnet or iterate?
3. **If mainnet:**
   - Change RPC_URL to mainnet endpoint
   - Use real ETH (not Sepolia)
   - Monitor closely first 24 hours
4. **If iterate:**
   - Adjust thresholds in .env
   - Test again
   - Collect more data

---

## 📞 Support & Resources

### Official Resources
- **Uniswap V4 Docs:** https://docs.uniswap.org/contracts/v4/overview
- **Foundry Docs:** https://book.getfoundry.sh
- **ethers.js Docs:** https://docs.ethers.org

### Network Tools
- **Sepolia Faucet:** https://faucet.sepolia.dev
- **Sepolia Explorer:** https://sepolia.etherscan.io
- **Infura Dashboard:** https://infura.io/dashboard
- **Alchemy Dashboard:** https://alchemy.com/dashboard

### Code Repository
- **GitHub:** https://github.com/jacklevin74/uniswap-v4-steth-hook-hardened
- **Issues:** Report problems on GitHub

---

## 🎓 Learning Resources

### Understand the code
- Read SYSTEM_ARCHITECTURE.md
- Review CODE_REVIEW_COMPATIBILITY.md
- Study test files in /test

### Understand Uniswap V4
- Watch Uniswap V4 explainer videos
- Read liquidity positioning guides
- Study tick math and ranges

### Understand the bot
- Review lp-management-bot.ts
- Study rebalancing-orchestrator.ts
- Understand strategy selection logic

---

## 🎯 Success Criteria

You've successfully completed development setup when:

✅ All 13 smart contract tests pass  
✅ Bot runs without errors in dry-run mode  
✅ Bot successfully executes first live transaction  
✅ Bot runs for 24 hours with > 95% uptime  
✅ No critical errors in logs  
✅ APY tracking shows reasonable returns  
✅ Gas costs are within acceptable range  
✅ Ready to proceed to mainnet deployment  

---

**Total Setup Time: 1-2 hours (active) + 24 hours (passive monitoring)**

**You're ready to deploy!** 🚀
