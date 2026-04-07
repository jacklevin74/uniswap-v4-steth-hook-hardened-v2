# Terminal Development Guide
**Complete Step-by-Step Development Instructions for Local Testing & Debugging**

**Version:** V2  
**Last Updated:** 2026-04-06  
**Status:** ✅ Ready for Development

---

## 📋 Table of Contents

1. [Development Environment Setup](#development-environment-setup)
2. [Project Structure](#project-structure)
3. [Smart Contract Development](#smart-contract-development)
4. [Bot Development](#bot-development)
5. [Testing](#testing)
6. [Local Hardhat Node](#local-hardhat-node)
7. [Debugging](#debugging)
8. [Code Review & Quality](#code-review--quality)
9. [Git Workflow](#git-workflow)
10. [Development Checklist](#development-checklist)

---

## 🔧 Development Environment Setup

### Step 1: Install Development Tools

```bash
# Install Git (if not already installed)
sudo apt update
sudo apt install -y git curl wget

# Verify Git
git --version
# Expected: git version 2.x.x+

# Install Node Version Manager (NVM)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Load NVM
export NVM_DIR="$HOME/.nvm"
source "$NVM_DIR/nvm.sh"

# Install Node.js 20 (latest LTS)
nvm install 20
nvm use 20

# Verify Node.js
node --version
# Expected: v20.x.x

npm --version
# Expected: v10.x.x+
```

### Step 2: Install Development Tools

```bash
# Install global development tools
npm install -g hardhat ethers typescript ts-node

# Install code editor (VSCode recommended)
# Download from: https://code.visualstudio.com/download
# Or install via terminal:
sudo snap install code --classic

# Install VSCode extensions
code --install-extension dbaeumer.vscode-eslint
code --install-extension esbenp.prettier-vscode
code --install-extension solidity.solidity

# Verify installations
hardhat --version
npx ts-node --version
code --version
```

### Step 3: Set Up IDE & Git

```bash
# Configure Git globally (if not already done)
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# Verify Git config
git config --global --list

# Create SSH key for GitHub (optional but recommended)
ssh-keygen -t ed25519 -C "your.email@example.com"
cat ~/.ssh/id_ed25519.pub
# Copy and add to GitHub: https://github.com/settings/keys

# Test SSH connection
ssh -T git@github.com
# Expected: "Hi username! You've successfully authenticated..."
```

---

## 📁 Project Structure

### Step 1: Clone Repository

```bash
# Navigate to workspace
cd ~/workspace

# Clone repository
git clone https://github.com/jacklevin74/uniswap-v4-steth-hook-hardened.git

# Enter directory
cd uniswap-v4-steth-hook-hardened

# Verify structure
tree -L 2 -a
# Expected: Full project structure shown
```

### Step 2: Understand Directory Layout

```bash
# View project structure with details
cat << 'EOF'

Project Structure:
================

uniswap-v4-steth-hook-hardened/
├── contracts/              # Smart contracts (Solidity)
│   ├── OracleAggregator.sol
│   ├── HardenedStETHHook.sol
│   ├── MultiChainVault.sol
│   ├── FeeCollector.sol
│   └── EmergencyControls.sol
│
├── bot/                   # Bot code (TypeScript)
│   ├── src/
│   │   ├── lp-management-bot.ts
│   │   ├── rebalancing-orchestrator.ts
│   │   ├── uniswap-v4-integration.ts
│   │   ├── risk-manager.ts
│   │   └── __tests__/
│   ├── .env.example
│   └── package.json
│
├── scripts/              # Deployment scripts
│   ├── deploy.ts
│   ├── verify.ts
│   └── setup.ts
│
├── test/                # Contract tests
│   ├── OracleAggregator.test.ts
│   ├── HardenedStETHHook.test.ts
│   ├── MultiChainVault.test.ts
│   └── integration.test.ts
│
├── docs/                # Documentation files (*.md)
├── hardhat.config.ts    # Hardhat configuration
├── tsconfig.json        # TypeScript configuration
├── package.json         # NPM dependencies
└── README.md            # Project overview

EOF

# List actual structure
ls -la
```

### Step 3: Install Dependencies

```bash
# Install root dependencies
npm install

# Wait for completion (2-3 minutes)
# Expected: "added X packages"

# Install bot dependencies
cd bot
npm install
cd ..

# Verify all dependencies installed
npm list | head -30
npm list -a | grep @uniswap
```

---

## 💻 Smart Contract Development

### Step 1: Review Contract Code

```bash
# Navigate to contracts directory
cd contracts

# View contract list
ls -la *.sol

# View main contract
cat OracleAggregator.sol | head -50

# Count lines of code
wc -l *.sol

# Expected:
# 350 OracleAggregator.sol
# 580 HardenedStETHHook.sol
# ... etc
```

### Step 2: Set Up Solidity Development

```bash
# Install Solidity linter
npm install -g solhint

# Check linting
solhint contracts/*.sol

# Expected: Either 0 warnings or list of issues

# Format contracts with Prettier
npm run format:contracts
# or manually
npx prettier --write contracts/*.sol

# View Solidity compiler version
grep "pragma solidity" contracts/*.sol | head -3
```

### Step 3: Edit Contracts

```bash
# Open VS Code with contracts
code contracts/

# Or edit specific contract
nano contracts/OracleAggregator.sol

# Make changes as needed, then save

# Verify syntax
npx hardhat compile --show-stack-traces

# Expected: "Compiled 5 contracts successfully"
```

### Step 4: Compile Contracts

```bash
# Full compilation with cache clear
rm -rf artifacts cache
npx hardhat compile

# Expected output:
# Compiling 5 solidity files...
# Compilation warnings: X
# ✓ Compiled 5 contracts successfully

# View compiled artifacts
ls -la artifacts/contracts/

# Check artifact size
du -sh artifacts/

# Expected: ~5-10 MB for artifacts
```

### Step 5: Check Contract Code Quality

```bash
# Install contract analysis tools
npm install -g slither

# Run Slither analysis
slither . --exclude=naming-convention,unused-state
# (If installed and configured)

# Alternative: Use Hardhat plugin
npx hardhat check

# View gas usage estimation
npx hardhat compile --stats
```

---

## 🤖 Bot Development

### Step 1: Set Up Bot Environment

```bash
# Navigate to bot directory
cd bot

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env for local development
nano .env

# Expected .env content:
cat > .env << 'EOF'
# Local Development
SEPOLIA_RPC_PRIMARY=http://127.0.0.1:8545
SEPOLIA_RPC_FALLBACK=http://127.0.0.1:8545

# Bot configuration
BOT_ADDRESS=0x0000000000000000000000000000000000000001
VAULT_ADDRESS=0x0000000000000000000000000000000000000002

# Network
NETWORK=hardhat
CHAIN_ID=31337

# Development
DEBUG=*
LOG_LEVEL=debug
EOF
```

### Step 2: Review Bot Code

```bash
# View bot structure
tree src/ -L 2

# View main bot file
cat src/lp-management-bot.ts | head -100

# Count lines of code
wc -l src/*.ts
# Expected: 1200+ lines total

# List all bot files
ls -la src/*.ts
```

### Step 3: Edit Bot Code

```bash
# Open VS Code with bot directory
code .

# Or edit specific file
nano src/lp-management-bot.ts

# View TypeScript configuration
cat tsconfig.json

# Lint TypeScript files
npx eslint src/ --fix

# Format code
npx prettier --write src/

# Check types
npx tsc --noEmit
```

### Step 4: Build Bot

```bash
# Build TypeScript to JavaScript
npx tsc

# Verify build output
ls -la dist/
# Expected: .js files corresponding to .ts files

# Check build size
du -sh dist/
# Expected: ~1-2 MB

# View generated JavaScript
cat dist/lp-management-bot.js | head -50
```

### Step 5: Test Bot Functions

```bash
# Run bot in test mode
npm test

# Run specific test file
npm test -- src/__tests__/lp-bot.test.ts

# Run with coverage
npm test -- --coverage

# Expected:
# ✓ 10 tests passing
# Coverage: 85%+ lines
```

---

## 🧪 Testing

### Step 1: Unit Tests for Contracts

```bash
# Navigate to root
cd ..

# View test files
ls -la test/

# Run all contract tests
npx hardhat test

# Expected output:
# OracleAggregator Tests
#   ✓ should return valid price
#   ✓ should handle stale price
#   ... (5 tests total)
#
# HardenedStETHHook Tests
#   ✓ should initialize hook
#   ... (6 tests total)
#
# Overall: 15 tests passing

# Run specific test file
npx hardhat test test/OracleAggregator.test.ts

# Run with verbose output
npx hardhat test --verbose

# Run with stack traces
npx hardhat test --show-stack-traces
```

### Step 2: Test Coverage

```bash
# Install coverage plugin (if not already installed)
npm install --save-dev solidity-coverage

# Run coverage analysis
npx hardhat coverage

# Expected output:
# --------  ---------  -----------  ---------  ---------
# File     |  % Stmts | % Branches | % Funcs  | % Lines |
# --------  ---------  -----------  ---------  ---------
# All files |   90.1%  |    85.2%   |   92.3%  |  89.8%  |
# --------  ---------  -----------  ---------  ---------

# View coverage report in HTML
open coverage/index.html
# or
firefox coverage/index.html
```

### Step 3: Integration Tests

```bash
# Run integration tests (if separate)
npx hardhat test test/integration.test.ts

# Expected:
# Integration Tests
#   ✓ should complete full deposit flow
#   ✓ should complete withdrawal flow
#   ... (2 tests)

# Run all tests with verbose output
npx hardhat test --verbose 2>&1 | tee test-results.txt

# Analyze test results
grep -E '(✓|✗|passing|failing)' test-results.txt
```

### Step 4: Gas Analysis

```bash
# Run tests with gas reporting
REPORT_GAS=true npx hardhat test

# Expected output for each test:
# Function Name          avg     min     max
# initialize            12500   12000   13000
# deposit              150000  145000  155000
# withdraw             200000  195000  210000

# Export gas report
npx hardhat test > gas-report.txt 2>&1

# View gas report
cat gas-report.txt | grep -A20 "Gas Costs"
```

---

## 🏃 Local Hardhat Node

### Step 1: Start Local Blockchain

```bash
# Terminal 1: Start Hardhat node
npx hardhat node

# Expected output:
# Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/
# 
# Accounts (20 available) and private keys:
# Account 0: 0x1111... (default account, has ~1000 ETH)
# Account 1: 0x2222...
# ... (18 more accounts)

# Keep this terminal open (don't close)
```

### Step 2: Deploy to Local Node (Terminal 2)

```bash
# Open new terminal tab/window
# Terminal 2: Deploy contracts

# Deploy to hardhat node
npx hardhat run scripts/deploy.ts --network hardhat

# Expected output:
# Deploying OracleAggregator...
# ✓ OracleAggregator deployed to: 0x5FbDB2315678afccb333f8a9c...
# Deploying HardenedStETHHook...
# ✓ HardenedStETHHook deployed to: 0x9fE46736...
# ... (all contracts deployed)

# Save addresses
npx hardhat run scripts/deploy.ts --network hardhat 2>&1 | \
  grep "deployed to:" | tee local-addresses.txt
```

### Step 3: Interact with Local Contracts

```bash
# Use Hardhat console to interact
npx hardhat console --network hardhat

# Inside console:
> const ethers = require('ethers');
> const accounts = await ethers.getSigners();
> console.log(accounts[0].address);
# Output: 0x1111...

# Deploy contract programmatically
> const OracleAgg = await ethers.getContractFactory("OracleAggregator");
> const oracle = await OracleAgg.deploy();
> console.log(oracle.address);
# Output: 0x5FbDB2...

# Call contract function
> const price = await oracle.getPrice(feedAddress);
> console.log(price.toString());
# Output: 1234567890

# Exit console
> .exit
```

### Step 4: Test Contract Interactions

```bash
# Create test script
cat > interact.ts << 'EOF'
import { ethers } from "hardhat";

async function main() {
  // Get signer
  const [signer] = await ethers.getSigners();
  console.log("Deploying with account:", signer.address);
  
  // Deploy OracleAggregator
  const OracleAgg = await ethers.getContractFactory("OracleAggregator");
  const oracle = await OracleAgg.deploy();
  await oracle.deployed();
  console.log("Oracle deployed to:", oracle.address);
  
  // Get price
  const price = await oracle.getPrice(feedAddress);
  console.log("Current price:", price.toString());
}

main().catch(console.error);
EOF

# Run interaction script
npx ts-node interact.ts

# Expected:
# Deploying with account: 0x1111...
# Oracle deployed to: 0x5FbDB2...
# Current price: 1234567890
```

---

## 🐛 Debugging

### Step 1: Enable Debug Logging

```bash
# Set debug environment variable
export DEBUG=*

# Or selectively
export DEBUG=hardhat:*

# Or for bot
export LOG_LEVEL=debug

# Run with debug output
npx hardhat test --show-stack-traces

# Or
npm run dev --  # If configured in package.json
```

### Step 2: Use Hardhat Debugging

```bash
# Add debug statements to test
cat > test/debug.test.ts << 'EOF'
import { expect } from "chai";
import { ethers } from "hardhat";

describe("Debug Test", function() {
  it("should log contract interactions", async function() {
    const [signer] = await ethers.getSigners();
    
    console.log("Signer address:", signer.address);
    
    const OracleAgg = await ethers.getContractFactory("OracleAggregator");
    const oracle = await OracleAgg.deploy();
    
    console.log("Oracle address:", oracle.address);
    console.log("Oracle owner:", await oracle.owner());
    
    expect(oracle.address).to.be.properAddress;
  });
});
EOF

# Run debug test
npx hardhat test test/debug.test.ts
```

### Step 3: Use Console in Contracts

```bash
# Solidity contracts can use console.log (for development)
# Add to contract:

import "hardhat/console.sol";

contract MyContract {
  function debugFunction() public {
    console.log("Debug: Message here");
    console.log("Address:", msg.sender);
    console.log("Value:", msg.value);
  }
}

# These logs appear in test output
```

### Step 4: Step Through Code

```bash
# Use VSCode debugger
# Create .vscode/launch.json

mkdir -p .vscode
cat > .vscode/launch.json << 'EOF'
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Hardhat Test",
      "program": "${workspaceFolder}/node_modules/.bin/hardhat",
      "args": ["test"],
      "skipFiles": ["<node_internals>/**"],
      "console": "integratedTerminal"
    },
    {
      "type": "node",
      "request": "launch",
      "name": "Bot Development",
      "program": "${workspaceFolder}/bot/dist/lp-management-bot.js",
      "skipFiles": ["<node_internals>/**"],
      "console": "integratedTerminal"
    }
  ]
}
EOF

# Open in VSCode and set breakpoints
code .
# F5 to start debugging
# Click on line numbers to set breakpoints
```

---

## 📊 Code Review & Quality

### Step 1: Linting

```bash
# Install linters
npm install --save-dev eslint prettier solhint

# Run ESLint on bot code
npx eslint bot/src/ --fix

# Run Solhint on contracts
npx solhint contracts/*.sol

# Run Prettier formatting
npx prettier --write "bot/src/**/*.ts" "contracts/**/*.sol"
```

### Step 2: Type Checking

```bash
# Check TypeScript types (bot)
cd bot
npx tsc --noEmit
cd ..

# Expected: Either "No errors" or list of type issues

# Fix type errors
npx tsc --noEmit 2>&1 | head -20
```

### Step 3: Security Analysis

```bash
# Install security tools (optional)
npm install --save-dev slither mythril

# Run static analysis
npx hardhat compile --stats

# Manual review of critical functions
grep -n "require\|assert" contracts/OracleAggregator.sol

# Count security checks
grep -c "require" contracts/*.sol
# Expected: 20+ require statements total
```

### Step 4: Documentation

```bash
# Generate documentation
npm install --save-dev solidity-docgen

# Generate docs
npx solidity-docgen --solc-module solc

# View generated documentation
ls -la docs/

# Generate TypeScript docs
npx typedoc bot/src/

# View TypeScript docs
open docs/index.html
```

---

## 🔀 Git Workflow

### Step 1: Create Feature Branch

```bash
# Update main branch
git checkout main
git pull origin main

# Create feature branch
git checkout -b feature/my-feature-name

# Verify branch
git branch
# Expected: * feature/my-feature-name showing as current

# Track remote branch
git push -u origin feature/my-feature-name
```

### Step 2: Make Changes

```bash
# Make your code changes
nano contracts/OracleAggregator.sol
nano bot/src/lp-management-bot.ts

# Check what changed
git status

# Expected:
# modified:   contracts/OracleAggregator.sol
# modified:   bot/src/lp-management-bot.ts

# View diff
git diff contracts/OracleAggregator.sol

# Stage changes
git add contracts/OracleAggregator.sol
git add bot/src/

# Or stage all
git add .
```

### Step 3: Commit Changes

```bash
# View staged changes
git status

# Commit with message
git commit -m "feat: Add price staleness check to Oracle

- Added MAX_STALENESS constant
- Validates updatedAt in getPrice()
- Throws on stale prices
- Includes test coverage"

# View commit
git log --oneline -5
```

### Step 4: Push & Create PR

```bash
# Push branch
git push origin feature/my-feature-name

# Create pull request on GitHub
# https://github.com/jacklevin74/uniswap-v4-steth-hook-hardened/pull/new/feature/my-feature-name

# Or via CLI (if hub installed)
hub pull-request -m "feat: Add price staleness check"
```

### Step 5: Keep Branch Updated

```bash
# If main branch changes
git fetch origin
git rebase origin/main

# If conflicts occur
# Fix conflicts in editors
git add .
git rebase --continue

# Force push (only on feature branches!)
git push origin feature/my-feature-name --force-with-lease
```

---

## 📋 Development Checklist

### Before Starting Development

```bash
- [ ] Node.js v20+ installed
- [ ] npm v10+ installed
- [ ] Git configured
- [ ] Repository cloned
- [ ] Dependencies installed
- [ ] VSCode installed with extensions
- [ ] Local Hardhat node ready
```

### During Development

```bash
- [ ] Create feature branch
- [ ] Make code changes
- [ ] Run linter: npx eslint && npx solhint
- [ ] Run tests: npx hardhat test
- [ ] Check coverage: npx hardhat coverage
- [ ] Type check: npx tsc --noEmit
- [ ] Compile contracts: npx hardhat compile
- [ ] Test on local node: npx hardhat node + tests
- [ ] Write test cases for new features
- [ ] Update documentation
- [ ] Commit changes with clear message
- [ ] Push to feature branch
```

### Code Quality Checks

```bash
- [ ] 90%+ test coverage
- [ ] All tests passing
- [ ] No ESLint warnings
- [ ] No TypeScript errors
- [ ] No Solhint warnings
- [ ] No console.log statements (except debug)
- [ ] Proper error handling
- [ ] Security checks passed
- [ ] Gas estimates reasonable
- [ ] Documentation updated
```

### Before Creating PR

```bash
- [ ] Rebase on main: git rebase origin/main
- [ ] All tests passing
- [ ] Coverage maintained/improved
- [ ] Documentation updated
- [ ] Commit messages clear
- [ ] Code reviewed locally
- [ ] Tested on local node
- [ ] No breaking changes
- [ ] PR description written
```

---

## 🚀 Quick Development Commands

```bash
# Compile all contracts
npm run compile

# Run all tests
npm test

# Run tests with coverage
npm run coverage

# Start local node
npm run node

# Run bot in development
cd bot && npm run dev

# Format all code
npm run format

# Lint all code
npm run lint

# Build bot
cd bot && npm run build

# Deploy to local node
npx hardhat run scripts/deploy.ts --network hardhat

# Deploy to Sepolia
npx hardhat run scripts/deploy.ts --network sepolia

# Verify contracts
npx hardhat verify --network sepolia 0xADDRESS "Constructor Args"

# Check gas usage
REPORT_GAS=true npm test

# Clean build artifacts
npm run clean
```

---

**Status:** ✅ **COMPLETE DEVELOPMENT GUIDE READY**

**Next Steps:**
1. Set up development environment
2. Clone repository
3. Run local node
4. Deploy contracts locally
5. Start developing!

**Questions?** Review the detailed sections above for step-by-step instructions.
