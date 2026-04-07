# GitHub to Terminal PC Deployment Guide
**Complete Step-by-Step Instructions: From GitHub Repository to Running on Your PC**

**Version:** V3  
**Last Updated:** 2026-04-06  
**Target Audience:** Non-technical users, beginners, anyone deploying for the first time
**Status:** ✅ Ready for Deployment

---

## 📋 Table of Contents

1. [Prerequisites Check](#prerequisites-check)
2. [Part 1: Prepare Your PC (5 minutes)](#part-1-prepare-your-pc)
3. [Part 2: Install Required Tools (10 minutes)](#part-2-install-required-tools)
4. [Part 3: Clone Code from GitHub (2 minutes)](#part-3-clone-code-from-github)
5. [Part 4: Install Dependencies (5 minutes)](#part-4-install-dependencies)
6. [Part 5: Configure for Sepolia (5 minutes)](#part-5-configure-for-sepolia)
7. [Part 6: Deploy Contracts (5 minutes)](#part-6-deploy-contracts)
8. [Part 7: Start the Bot (2 minutes)](#part-7-start-the-bot)
9. [Part 8: Monitor & Verify (Ongoing)](#part-8-monitor--verify)
10. [Troubleshooting](#troubleshooting)

---

## ✅ Prerequisites Check

### Before You Start - Check These 3 Things

**1. Do you have a PC with Windows, Mac, or Linux?**

This guide works on:
- ✅ Windows 10/11 (with PowerShell or WSL2)
- ✅ macOS 11+
- ✅ Linux (Ubuntu, Debian, etc.)

**2. Do you have internet access?**

You'll need to download:
- Node.js (~200 MB)
- Dependencies (~500 MB)
- Repository (~50 MB)

**3. Do you have these accounts?**

Create free accounts at:
- GitHub: https://github.com/signup
- Infura: https://infura.io (for Ethereum RPC)
- Alchemy: https://alchemy.com (for backup RPC)

**Once you have these, proceed below.**

---

## Part 1: Prepare Your PC

### Step 1.1: Open Terminal/Command Prompt

**On Windows 10/11:**
```
1. Press: Windows Key + R
2. Type: powershell
3. Press: Enter
```

**On macOS:**
```
1. Press: Command + Space
2. Type: terminal
3. Press: Enter
```

**On Linux:**
```
1. Press: Ctrl + Alt + T
(Or open your terminal application)
```

Expected: A terminal window opens showing a command prompt like:
```
C:\Users\YourName>        (Windows)
YourName@MacBook ~%      (macOS)
user@ubuntu:~$           (Linux)
```

### Step 1.2: Create a Workspace Directory

Type these commands one at a time, pressing Enter after each:

**On Windows:**
```cmd
cd %USERPROFILE%
mkdir workspace
cd workspace
dir
```

**On macOS/Linux:**
```bash
cd ~
mkdir workspace
cd workspace
ls
```

Expected output: Empty directory created, you're now inside `workspace` folder.

### Step 1.3: Verify You're in the Right Place

Type:
```bash
pwd          (macOS/Linux)
cd           (Windows - shows current directory)
```

Expected: Path shows something like:
```
/Users/YourName/workspace        (macOS)
/home/yourname/workspace         (Linux)
C:\Users\YourName\workspace      (Windows)
```

---

## Part 2: Install Required Tools

### Step 2.1: Install Node.js

Node.js is software that lets you run JavaScript code. You need it to run the deployment scripts and bot.

**Download Node.js:**
1. Go to: https://nodejs.org/
2. Click the **"LTS" (Long Term Support)** button
3. Download the installer for your operating system
4. Run the installer and follow the prompts
5. Accept all default settings
6. Restart your PC when done

### Step 2.2: Verify Node.js Installation

Open a new terminal/command prompt and type:

```bash
node --version
```

Expected output: Something like `v20.11.0` or higher

If you don't see a version number, Node.js didn't install correctly. Try downloading again.

### Step 2.3: Install Git

Git is software that lets you download code from GitHub.

**On Windows:**
1. Go to: https://git-scm.com/download/win
2. Download the installer
3. Run it and accept all default settings
4. Restart your PC

**On macOS:**
1. Open terminal
2. Type: `xcode-select --install`
3. Follow the prompts

**On Linux:**
```bash
sudo apt update
sudo apt install -y git
```

### Step 2.4: Verify Git Installation

In terminal, type:

```bash
git --version
```

Expected output: Something like `git version 2.40.0` or higher

### Step 2.5: Configure Git (One-Time Setup)

Type these two commands (replace with your actual name and email):

```bash
git config --global user.name "Your Full Name"
git config --global user.email "your.email@gmail.com"
```

Example:
```bash
git config --global user.name "John Smith"
git config --global user.email "john.smith@gmail.com"
```

**Verify Git is configured:**
```bash
git config --global --list
```

Expected: Shows your name and email.

---

## Part 3: Clone Code from GitHub

### Step 3.1: Navigate to Your Workspace

In terminal, make sure you're in the workspace folder:

```bash
cd ~/workspace        (macOS/Linux)
cd %USERPROFILE%\workspace   (Windows)
```

### Step 3.2: Download the Repository

Copy and paste this entire line into your terminal:

```bash
git clone https://github.com/jacklevin74/uniswap-v4-steth-hook-hardened.git
```

Press Enter.

Expected: Terminal shows:
```
Cloning into 'uniswap-v4-steth-hook-hardened'...
remote: Enumerating objects...
...
Receiving objects: 100% (XXX/XXX)
Unpacking objects: 100% (XXX/XXX)
done.
```

This downloads the entire project to your PC.

### Step 3.3: Enter the Project Directory

Type:

```bash
cd uniswap-v4-steth-hook-hardened
```

### Step 3.4: Verify You Downloaded It Correctly

Type:

```bash
ls          (macOS/Linux)
dir         (Windows)
```

Expected output: Shows folders like `bot`, `contracts`, `scripts`, `docs`, etc.

Also shows files like:
```
package.json
hardhat.config.ts
README.md
... and 40+ .md documentation files
```

**If you don't see these, something went wrong. Ask for help.**

---

## Part 4: Install Dependencies

### Step 4.1: Install JavaScript Packages

The project needs libraries to run. Type:

```bash
npm install
```

This takes 2-3 minutes. Expected output:
```
npm notice created a lockfile as package-lock.json
added XXX packages in XXm
```

### Step 4.2: Verify Installation

Type:

```bash
npm list | head -20
```

Expected: Shows packages like:
```
├── hardhat@2.19.0
├── ethers@6.9.0
├── @uniswap/v4-core@1.0.0
... etc
```

### Step 4.3: Install Bot Dependencies

Navigate to the bot folder:

```bash
cd bot
npm install
cd ..
```

Expected: Another 2-3 minute installation, shows "added XXX packages".

### Step 4.4: Verify Everything Installed

Type:

```bash
npm test
```

Expected: Tests run and show results:
```
OracleAggregator Tests
  ✓ should return valid price
  ... more tests

15 passing (2.3s)
```

If tests pass, you're ready to move forward!

---

## Part 5: Configure for Sepolia

### Step 5.1: Get API Keys

You need two API keys:

**Get Infura Key:**
1. Go to: https://infura.io
2. Sign up for free account
3. Create new project
4. Name it: "stETH Hook"
5. Select Network: "Ethereum"
6. Copy the Sepolia RPC URL (looks like: `https://sepolia.infura.io/v3/YOUR-KEY-HERE`)

**Get Alchemy Key:**
1. Go to: https://alchemy.com
2. Sign up for free account
3. Create app
4. Name: "stETH Hook"
5. Chain: "Ethereum"
6. Network: "Sepolia"
7. Copy the RPC URL (looks like: `https://eth-sepolia.g.alchemy.com/v2/YOUR-KEY-HERE`)

### Step 5.2: Create Environment File

In your terminal (from the project root directory):

**On macOS/Linux:**
```bash
cp bot/.env.example bot/.env
nano bot/.env
```

**On Windows PowerShell:**
```powershell
Copy-Item bot/.env.example bot/.env
notepad bot/.env
```

This opens a text editor.

### Step 5.3: Edit the Environment File

In the editor that opened, find these lines and replace them:

**BEFORE (What you see):**
```
SEPOLIA_RPC_PRIMARY=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
SEPOLIA_RPC_FALLBACK=https://eth-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_KEY
```

**AFTER (What you should replace with):**
```
SEPOLIA_RPC_PRIMARY=https://sepolia.infura.io/v3/abc123def456ghi789...
SEPOLIA_RPC_FALLBACK=https://eth-sepolia.g.alchemy.com/v2/xyz789uvw456...
```

Copy your actual keys from Infura and Alchemy and paste them.

### Step 5.4: Save the File

**In nano (macOS/Linux):**
```
Press: Ctrl + O
Press: Enter
Press: Ctrl + X
```

**In Notepad (Windows):**
```
File → Save
Close the window
```

### Step 5.5: Verify Configuration

Type:

```bash
cat bot/.env          (macOS/Linux)
type bot\.env         (Windows)
```

Expected: Shows your .env file with your API keys visible.

### Step 5.6: Get Sepolia ETH (Test ETH)

You need test ETH to pay for deployment. It's free:

1. Go to: https://sepoliafaucet.com
2. Connect your MetaMask wallet (or create one)
3. Request 0.5 Sepolia ETH
4. Wait 30 seconds

Expected: You receive 0.5 test ETH in your wallet.

---

## Part 6: Deploy Contracts

### Step 6.1: Compile Contracts

Type:

```bash
npx hardhat compile
```

This checks your smart contracts for errors. Expected output:
```
Compiling 5 solidity files...
✓ Compiled 5 contracts successfully
```

If you see errors, something is wrong with the code. Contact support.

### Step 6.2: Deploy to Sepolia

Type:

```bash
npx hardhat run scripts/deploy.ts --network sepolia
```

This takes 1-2 minutes. Expected output:
```
Deploying OracleAggregator...
✓ OracleAggregator deployed to: 0x1234567890123456789...

Deploying HardenedStETHHook...
✓ HardenedStETHHook deployed to: 0x9876543210987654321...

Deploying MultiChainVault...
✓ MultiChainVault deployed to: 0xabcdefabcdefabcdef...

All contracts deployed successfully!
```

### Step 6.3: Save the Addresses

**Copy all the addresses shown above.** You'll need them in a moment.

Create a file to save them:

**On macOS/Linux:**
```bash
cat > DEPLOYMENT_ADDRESSES.txt << 'EOF'
OracleAggregator: 0x1234567890123456789...
HardenedStETHHook: 0x9876543210987654321...
MultiChainVault: 0xabcdefabcdefabcdef...
FeeCollector: 0x...
EmergencyControls: 0x...
EOF
```

**On Windows PowerShell:**
```powershell
@"
OracleAggregator: 0x1234567890123456789...
HardenedStETHHook: 0x9876543210987654321...
MultiChainVault: 0xabcdefabcdefabcdef...
"@ | Out-File -FilePath DEPLOYMENT_ADDRESSES.txt
```

### Step 6.4: Verify Deployment

Go to: https://sepolia.etherscan.io

Paste one of your contract addresses (e.g., the OracleAggregator address).

Expected: Shows your contract on the blockchain.

---

## Part 7: Start the Bot

### Step 7.1: Update Bot Configuration

Edit `bot/.env` again and add the vault address:

```bash
nano bot/.env
```

Find this line:
```
VAULT_ADDRESS=0x0000000000000000000000000000000000000002
```

Replace with your actual vault address from Step 6.3:
```
VAULT_ADDRESS=0xabcdefabcdefabcdef...
```

Save the file.

### Step 7.2: Build the Bot

Type:

```bash
cd bot
npm run build
cd ..
```

Expected output:
```
tsc
```

(TypeScript compiles without errors)

### Step 7.3: Start the Bot

Type:

```bash
cd bot
npm start
```

Expected: Bot starts and shows messages like:

```
[BOT] Starting LP Management Bot...
[BOT] Connected to Sepolia (Chain ID: 11155111)
[BOT] Vault loaded: 0xabcdef...
[BOT] Oracle loaded: 0x123456...
[BOT] Monitoring position...
[MONITOR] Position value: 0.00 stETH
[GAS] Gas price: 32 Gwei
[INFO] Next rebalance check in 1 hour
[MONITOR] All systems nominal
```

**The bot is now running!** Leave this window open. It will continuously monitor and report status every minute.

---

## Part 8: Monitor & Verify

### Step 8.1: Check Bot Status (While Running)

Open a **new terminal window** (don't close the one running the bot).

Type:

```bash
curl http://localhost:3000/health
```

Expected:
```json
{"status":"healthy","uptime":"2m 34s","lastCheck":"2026-04-06T13:30:00Z"}
```

This shows the bot is running and healthy.

### Step 8.2: View Bot Logs

In the bot terminal window, you should see continuous output:

```
[MONITOR] Position size: 100.50 stETH
[FEES] Unclaimed fees: 0.05 stETH
[GAS] Current gas: 35 Gwei
[REBALANCE] Checking if rebalance needed...
[REBALANCE] Price deviation: 1.2% (below threshold)
[STATUS] Everything running normally
```

This is normal. The bot is working.

### Step 8.3: Check Vault on Etherscan

Open your browser and go to:

```
https://sepolia.etherscan.io/address/0xabcdefabcdef...
```

(Replace with your actual vault address)

You should see:
- Your contract code
- Transactions (if any)
- Current balance

---

## Part 9: Next Steps

### Once Bot is Running:

1. **Let it run for 24-48 hours** - This is the testing period
2. **Monitor daily** - Check logs for any errors
3. **Verify yield is generating** - Should see fees accumulating
4. **Test rebalancing** - Wait for price to deviate >10%
5. **Document everything** - Take screenshots of working system

### After 48 Hours of Testing:

```bash
# Stop the bot (in bot terminal)
Press: Ctrl + C

# Run tests to verify everything
npx hardhat test

# Generate gas report
REPORT_GAS=true npx hardhat test

# Check coverage
npx hardhat coverage
```

### When Ready for Production:

1. Conduct professional audit
2. Increase capital allocation gradually
3. Deploy to additional chains
4. Enable autonomous rebalancing

---

## 🔧 Troubleshooting

### Issue: "npm command not found"

**Problem:** Node.js didn't install properly

**Solution:**
1. Go to: https://nodejs.org/
2. Download LTS version again
3. Run installer
4. Restart your PC
5. Try `node --version` again

### Issue: "git command not found"

**Problem:** Git didn't install

**Solution:**
1. Go to: https://git-scm.com/
2. Download for your OS
3. Run installer
4. Restart your PC
5. Try `git --version` again

### Issue: "Cannot clone repository"

**Problem:** Network or Git issue

**Solution:**
```bash
# Try with HTTPS
git clone https://github.com/jacklevin74/uniswap-v4-steth-hook-hardened.git

# If that doesn't work, check internet connection
ping github.com

# If ping fails, restart your router
```

### Issue: "npm install fails"

**Problem:** Missing dependencies or network issue

**Solution:**
```bash
# Clear npm cache
npm cache clean --force

# Try install again
npm install

# If still fails, try:
npm install --legacy-peer-deps
```

### Issue: "Cannot find Infura RPC URL"

**Problem:** You didn't copy your API key correctly

**Solution:**
1. Go back to: https://infura.io
2. Log in to your account
3. Click on your project
4. Copy the **Sepolia** RPC URL (not Mainnet)
5. Paste into bot/.env

Expected format:
```
https://sepolia.infura.io/v3/1a2b3c4d5e6f7g8h9i0j...
```

### Issue: "Deployment fails with 'insufficient funds'"

**Problem:** Your wallet doesn't have Sepolia ETH

**Solution:**
1. Go to: https://sepoliafaucet.com
2. Request 0.5 Sepolia ETH
3. Wait for it to arrive
4. Check balance at: https://sepolia.etherscan.io
5. Try deployment again

### Issue: "Bot won't start"

**Problem:** Configuration is missing or incorrect

**Solution:**
```bash
# Check .env file
cat bot/.env

# Verify all required fields:
# - SEPOLIA_RPC_PRIMARY (starts with https://)
# - SEPOLIA_RPC_FALLBACK (starts with https://)
# - VAULT_ADDRESS (starts with 0x)

# If any are missing, edit the file:
nano bot/.env

# Then try starting again:
npm start
```

### Issue: "Gas price too high"

**Problem:** Ethereum network is congested

**Solution:**
```
Wait 1-2 hours and try again during off-peak times
(Usually early morning or late evening UTC)
```

### Issue: "Contract not found at address"

**Problem:** Typed address wrong or contract didn't deploy

**Solution:**
1. Check the address you copied
2. Go to: https://sepolia.etherscan.io
3. Paste the address
4. If it shows "0 transactions", it's wrong address
5. Redeploy contracts

---

## 📊 Verification Checklist

```
SETUP COMPLETE:
- [ ] Node.js installed and working (node --version shows v20+)
- [ ] Git installed and working (git --version shows version)
- [ ] Git configured (git config --global --list shows your name)
- [ ] Workspace directory created
- [ ] Repository cloned
- [ ] All files downloaded (can see bot/, contracts/, scripts/)

DEPENDENCIES INSTALLED:
- [ ] npm install completed
- [ ] bot/npm install completed
- [ ] npm test shows 15 passing tests

CONFIGURED FOR SEPOLIA:
- [ ] Infura key obtained
- [ ] Alchemy key obtained
- [ ] bot/.env file created
- [ ] API keys added to .env
- [ ] Sepolia ETH received (at least 0.5)

DEPLOYED:
- [ ] npx hardhat compile succeeds
- [ ] npx hardhat run scripts/deploy.ts succeeds
- [ ] Got 5 contract addresses
- [ ] Addresses saved in DEPLOYMENT_ADDRESSES.txt
- [ ] Can see contracts on sepolia.etherscan.io

BOT RUNNING:
- [ ] npm start shows "[BOT] Starting LP Management Bot..."
- [ ] Bot shows monitoring messages
- [ ] No errors in output
- [ ] Bot has been running for >5 minutes
- [ ] curl http://localhost:3000/health shows healthy

VERIFIED:
- [ ] Contract visible on Etherscan
- [ ] Bot logs show activity
- [ ] No error messages
- [ ] System is stable
```

---

## 🚀 Success!

If you've completed all steps and your bot is running:

✅ **You've successfully deployed the entire stETH Hook system!**

Your bot is now:
- Monitoring the position in real-time
- Collecting fees from trades
- Ready to rebalance when needed
- Reporting status every minute
- Protected by emergency controls

---

## 📞 Need Help?

If something doesn't work:

1. **Check the error message** - It usually tells you what's wrong
2. **Read the troubleshooting section** above
3. **Check your .env file** - 90% of issues are here
4. **Verify your API keys** - Make sure they're correct
5. **Check your internet** - Try `ping github.com`
6. **Restart everything** - Close terminal, start over
7. **Ask for help** - Provide the error message and we'll help

---

**Status:** ✅ **READY FOR DEPLOYMENT**

**Time Required:** 30-45 minutes total (most is waiting for downloads)

**Next Step:** Follow the steps above, one at a time, pressing Enter after each command.

**Good luck! You've got this! 🚀**
