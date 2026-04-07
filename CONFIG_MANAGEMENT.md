# Configuration Management
**Hardened stETH Hook v2.0 — Complete Configuration Reference**

---

## 🎯 Overview

All protocol parameters are configurable via environment variables and governance. This guide covers:

1. **Bot Configuration** (.env variables)
2. **Smart Contract Parameters** (deployed values)
3. **Fee Structure** (configurable tiers)
4. **Risk Thresholds** (volatility, deviation, staleness)
5. **Emergency Controls** (pause, exit triggers)
6. **Oracle Configuration** (Chainlink + TWAP)
7. **Pool Support** (which pairs to manage)
8. **Governance** (who can change what)

---

## 📋 Bot Configuration (.env)

### Network & RPC

```bash
# Sepolia testnet (Week 1-2)
RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
# OR
RPC_URL=https://sepolia.alchemy.com/v2/YOUR_ALCHEMY_KEY
# OR use public endpoint
RPC_URL=https://rpc.ankr.com/eth_sepolia

# Mainnet (Week 11-12+)
RPC_URL=https://eth-mainnet.infura.io/v3/YOUR_INFURA_KEY

# Local node (testing)
RPC_URL=http://localhost:8545
```

### Wallet & Keys

```bash
# Private key (NEVER commit to repo)
PRIVATE_KEY=0x0000000000000000000000000000000000000000000000000000000000000000

# Backup signer (multisig)
BACKUP_SIGNER=0x0000000000000000000000000000000000000000000000000000000000000000

# Emergency pause key (separate wallet)
EMERGENCY_KEY=0x0000000000000000000000000000000000000000000000000000000000000000
```

### Contract Addresses

```bash
# Phase 1: Oracle Aggregator
ORACLE_ADDRESS=0x0000000000000000000000000000000000000000

# Phase 2: Hardened Hook
HOOK_ADDRESS=0x0000000000000000000000000000000000000000

# Phase 3: Vault (ERC4626)
VAULT_ADDRESS=0x0000000000000000000000000000000000000000

# Uniswap V4 Core
POSITION_MANAGER_ADDRESS=0x0000000000000000000000000000000000000000
POOL_MANAGER_ADDRESS=0x0000000000000000000000000000000000000000

# stETH & ETH (for Sepolia)
STETH_ADDRESS=0x0000000000000000000000000000000000000000
WETH_ADDRESS=0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2 (mainnet)
WETH_ADDRESS=0x7b79995e5f793A07Bc00c21412e50Ecae098E7f9 (sepolia)
```

### Bot Parameters

```bash
# Mode
DRY_RUN=false                    # Set true to simulate without transactions
DEBUG=false                       # Verbose logging
LOG_LEVEL=info                    # debug, info, warn, error

# Check frequency
CHECK_INTERVAL_MS=300000          # 5 minutes (300,000 ms)
TICK_TIMEOUT_MS=60000             # 1 minute per tick max

# Rebalancing
MIN_REBALANCE_INTERVAL_MS=3600000  # 1 hour minimum between rebalances
MIN_PROFIT_USD=10                  # Minimum profit to execute rebalance
MAX_GAS_PRICE_GWEI=100             # Skip if gas > 100 gwei
```

### Risk Thresholds

```bash
# Volatility (7-day rolling window)
VOL_STABLE_MAX=2.0                # % - Tighten if < 2%
VOL_NORMAL_MAX=4.0                # % - Maintain if 2-4%
VOL_VOLATILE_MAX=8.0              # % - Widen if 4-8%
VOL_EXTREME_THRESHOLD=8.0         # % - Exit if > 8%

# Oracle deviation (Chainlink vs TWAP)
ORACLE_DEV_STABLE=0.5             # % - Tighten threshold
ORACLE_DEV_NORMAL=1.5             # % - Maintain threshold
ORACLE_DEV_VOLATILE=2.4           # % - Widen threshold
ORACLE_DEV_MAX=2.5                # % - Emergency exit if > 2.5%

# Feed staleness
STALENESS_WARN_SECONDS=600        # Warn after 10 min
STALENESS_EMERGENCY_SECONDS=1800  # Exit after 30 min
```

### Fee Configuration

```bash
# Pool fee tiers
POOL_FEE_STABLE=500               # 0.05% for tight ranges
POOL_FEE_NORMAL=3000              # 0.30% for normal ranges
POOL_FEE_VOLATILE=10000           # 1.00% for wide ranges

# Platform fees (charged by hook)
HOOK_FEE_PERCENT=0.01             # 0.01% of swap volume
TREASURY_FEE_PERCENT=0.005        # 0.005% to DAO treasury
```

### Oracle Configuration

```bash
# Chainlink price feeds
CHAINLINK_STETH_ETH=0x86392dC19c0434E3526d7071c5F659570E114462 (sepolia)

# TWAP parameters
TWAP_PERIOD_SECONDS=600           # 10-minute TWAP
TWAP_TICK_SPACING=1               # Uniswap V4 tick spacing

# Fallback oracle
FALLBACK_ORACLE_ENABLED=true
FALLBACK_ORACLE_ADDRESS=0x...
```

### Logging

```bash
LOG_FILE_PATH=./lp-bot.log
LOG_MAX_FILES=7                   # Keep 7 days of logs
LOG_MAX_SIZE=100m                 # Max 100MB per file
LOG_FORMAT=json                   # json or text
```

### Performance

```bash
# Memory limits
MAX_PRICE_HISTORY=10080           # Keep 7 days of 5-min candles
MAX_LOG_SIZE=500mb                # Max memory for logs

# Caching
CACHE_PRICE_TTL_MS=60000          # Cache prices 60 seconds
CACHE_VOLATILITY_TTL_MS=300000    # Cache volatility 5 minutes
```

---

## 🔧 Smart Contract Parameters

### OracleAggregator.sol

```solidity
// Deployed constructor values
constructor(
  address _chainlinkFeed,           // Sepolia: 0x86392dC19c0434E3526d7071c5F659570E114462
  address _twapOracle,              // Pool for TWAP calculation
  uint256 _deviationThreshold = 250 // 2.5% in basis points
) {
  // Immutable after deployment
  chainlinkFeed = _chainlinkFeed;
  twapOracle = _twapOracle;
  deviationThreshold = _deviationThreshold;
}

// Configurable values (multisig controlled)
uint256 public stalePriceDelay = 1800;        // 30 minutes
uint256 public maxConsecutiveFailures = 3;    // Tolerate 3 failed updates
bool public enabled = true;                   // Can be disabled
```

### HardenedStETHHook.sol

```solidity
// Deployed constructor values
constructor(
  address _oracle,                  // OracleAggregator address
  address _vault,                   // Vault (ERC4626)
  uint256 _initialFeePercent = 1    // 0.01% in basis points
) {
  oracle = _oracle;
  vault = _vault;
  feePercent = _initialFeePercent;
}

// Configurable values (multisig + DAO)
uint256 public feePercent;          // Swap fee percentage
uint256 public treasuryPercent = 50; // Treasury share of fees (basis points)
bool public paused = false;         // Emergency pause flag

// Rebalancing parameters
struct RebalanceParams {
  int24 tickLowerStable;      // -10 ticks
  int24 tickUpperStable;      // +10 ticks
  int24 tickLowerVolatile;    // -100 ticks
  int24 tickUpperVolatile;    // +100 ticks
  uint256 minProfitUSD;       // Minimum profit to execute
}
```

---

## 💰 Fee Structure Configuration

### Default Fee Tiers

```
Market Condition    Swap Fee    Hook Fee    Treasury Fee    Net to LP
─────────────────────────────────────────────────────────────────────
Stable (σ<2%)       0.05%       0.01%       0.005%         0.034%
Normal (σ 2-4%)     0.30%       0.01%       0.005%         0.285%
Volatile (σ 4-8%)   1.00%       0.01%       0.005%         0.985%
```

### Fee Distribution

```solidity
// When fees are collected:
uint256 totalFees = amountIn * feePercent / 10000;

// Distribution:
uint256 hookFee = totalFees * 10 / 1000;           // 0.01%
uint256 treasuryFee = totalFees * 5 / 1000;        // 0.005%
uint256 vaultFee = totalFees - hookFee - treasuryFee; // Remainder

// Vault fees distributed to LP shareholders
vault.distributeToShareholders(vaultFee);
```

### Fee Change Governance

```
Current: Jack + H T Armstrong (multisig can change)
Future: DAO voting (7-day vote + 2-day timelock)

Allowed ranges:
  Swap fee: 0% - 1% (can't exceed 1%)
  Hook fee: 0% - 0.05% (can't exceed 0.05%)
  Treasury fee: 0% - 0.5% (can't exceed 0.5%)
```

---

## 🚨 Risk Threshold Configuration

### Volatility Tiers

```solidity
enum MarketCondition {
  STABLE,      // σ < 2.0% + oracle dev < 0.5%
  NORMAL,      // σ 2.0-4.0% + oracle dev < 1.5%
  VOLATILE,    // σ 4.0-8.0% + oracle dev < 2.4%
  EXTREME      // σ > 8.0% OR oracle dev > 2.5%
}

// Configuration (in basis points)
mapping(MarketCondition => Parameters) thresholds;

thresholds[STABLE] = Parameters({
  volatilityMax: 200,         // 2.0%
  oracleDevMax: 50,           // 0.5%
  tickSpread: 10,             // ±10 ticks
  expectedAPY: 45              // 0.45%
});

thresholds[NORMAL] = Parameters({
  volatilityMax: 400,         // 4.0%
  oracleDevMax: 150,          // 1.5%
  tickSpread: 50,             // ±50 ticks
  expectedAPY: 25              // 0.25%
});

thresholds[VOLATILE] = Parameters({
  volatilityMax: 800,         // 8.0%
  oracleDevMax: 240,          // 2.4%
  tickSpread: 200,            // ±200 ticks
  expectedAPY: 12              // 0.12%
});

// EXTREME triggers automatic exit
```

### Emergency Exit Triggers

```bash
# Any of these trigger immediate exit:

1. Oracle deviation > 2.5%
   ORACLE_DEV_EMERGENCY=250

2. Price feed staleness > 30 minutes
   STALENESS_EMERGENCY_SECONDS=1800

3. Volatility > 8.0%
   VOL_EXTREME_THRESHOLD=800

4. Protocol paused by multisig
   paused() == true

5. Price crash > 10% in 1 hour
   PRICE_CRASH_THRESHOLD=10
   CRASH_WINDOW_SECONDS=3600

6. Vault balance discrepancy > 1%
   VAULT_BALANCE_TOLERANCE=100
```

---

## 🎮 Emergency Controls

### Pause Mechanism

```solidity
// Multisig can pause instantly (no timelock)
function emergencyPause() external onlyMultisig {
  paused = true;
  emit EmergencyPause(msg.sender);
  
  // Triggers automatic exit in bot
  // Users can still withdraw
}

// Unpause requires new proposal
function unpause() external onlyMultisig {
  paused = false;
  emit Unpause(msg.sender);
}

// Check pause status
function paused() public view returns (bool) {
  return pausedFlag;
}
```

### Pause Configuration

```bash
# Pause settings
PAUSE_ON_ORACLE_FAILURE=true          # Auto-pause if oracle fails
PAUSE_ON_EXTREME_VOLATILITY=true      # Auto-pause if vol > 8%
AUTO_PAUSE_ENABLED=true               # Enable auto-pause feature

# Recovery
PAUSE_RECOVERY_WINDOW=86400           # 24 hours before auto-recovery
REQUIRE_MANUAL_UNPAUSE=true           # Must be manual
```

### Emergency Exit Configuration

```bash
# Exit parameters
EXIT_STRATEGY=proportional            # Exit all positions proportionally
EXIT_SLIPPAGE_TOLERANCE=1.0           # Allow 1% slippage on exit
EXIT_TIMEOUT_SECONDS=300              # 5 minute timeout
EXIT_BATCH_SIZE=5                     # Exit max 5 positions per tx

# Gas limits for exit
EXIT_GAS_LIMIT=2000000                # 2M gas per exit tx
EXIT_MAX_RETRIES=3                    # Retry 3 times if fails
```

---

## 📡 Oracle Configuration

### Chainlink Setup

```bash
# Sepolia stETH/ETH feed
CHAINLINK_FEED_SEPOLIA=0x86392dC19c0434E3526d7071c5F659570E114462
CHAINLINK_FEED_MAINNET=0x86392dC19c0434E3526d7071c5F659570E114462

# Price precision (Chainlink gives 8 decimals)
CHAINLINK_DECIMALS=8
CHAINLINK_HEARTBEAT=3600              # 1 hour - data updates at least this often

# Deviation thresholds
CHAINLINK_DEVIATION_PERCENT=1.0       # Flag if price moves > 1%
```

### TWAP Configuration

```solidity
// Uniswap V4 TWAP calculation
struct TwapParams {
  address pool;                       // Which pool to use
  uint256 period = 600;               // 10-minute TWAP
  int24 tickSpacing = 1;              // V4 tick spacing
  uint256 minLiquidity = 1e18;        // Minimum pool liquidity
}

// TWAP recalculation
TWAP_UPDATE_INTERVAL_SECONDS=60       // Update every minute
TWAP_MIN_OBSERVATIONS=10              // Need 10+ observations
TWAP_MAX_AGE_SECONDS=600              // Use observations < 10 min old
```

### Oracle Fallback

```bash
# If primary oracle fails, use fallback
FALLBACK_ORACLE_ENABLED=true
FALLBACK_ORACLE_ADDRESS=0x...
FALLBACK_ORACLE_TYPE=uniswap_v3      # Type: uniswap_v3, balancer, curve

# If both fail
ORACLE_FAILURE_ACTION=exit            # Action: exit, pause, or hold
ORACLE_FAILURE_TIMEOUT=1800           # Wait 30 min before failing
```

---

## 🌊 Supported Pools Configuration

### Pool Whitelist

```solidity
struct PoolConfig {
  address token0;
  address token1;
  uint24 fee;
  bool enabled;
  uint256 maxLiquidity;
  uint256 minLiquidity;
}

// Supported pools
pools[0] = PoolConfig({
  token0: WETH,
  token1: stETH,
  fee: 100,        // 0.01%
  enabled: true,
  maxLiquidity: 10000e18,
  minLiquidity: 10e18
});

// Can add more pools
function addPool(PoolConfig calldata config) external onlyMultisig {
  require(!pools[config.token0][config.token1][config.fee].enabled);
  pools[config.token0][config.token1][config.fee] = config;
}
```

### Pool Parameters

```bash
# wstETH/ETH (0.01% fee)
POOL_0_TOKEN0=0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2  # WETH
POOL_0_TOKEN1=0x7f39C581F595B53c5cb19bD0b3f8da6c935E2Ca0  # wstETH
POOL_0_FEE=100
POOL_0_ENABLED=true
POOL_0_MAX_LIQUIDITY=10000e18

# Can configure multiple pools
POOL_COUNT=1
```

---

## 🔐 Governance Parameters

### Multisig Configuration

```bash
# Signers
MULTISIG_SIGNER_1=0x...    # Jack Levin
MULTISIG_SIGNER_2=0x...    # H T Armstrong
MULTISIG_SIGNER_3=0x...    # External 1
MULTISIG_SIGNER_4=0x...    # External 2
MULTISIG_SIGNER_5=0x...    # External 3

# Threshold
MULTISIG_THRESHOLD=3       # 3-of-5 required

# Timelock
TIMELOCK_DELAY_SECONDS=172800  # 2 days for normal proposals
EMERGENCY_TIMELOCK=0           # Instant for emergency pause
```

### DAO Configuration (Future)

```bash
# Governance token
GOVERNANCE_TOKEN_ADDRESS=0x...
GOVERNANCE_TOKEN_INITIAL_SUPPLY=1000000e18

# Voting
VOTING_DELAY_BLOCKS=1
VOTING_PERIOD_BLOCKS=45818          # ~1 week (assuming 12s blocks)
QUORUM_PERCENT=4                    # 4% of supply must vote

# Proposals
PROPOSAL_THRESHOLD=1000e18          # Minimum 1000 tokens to propose
VOTE_ESCROW_ENABLED=true            # ve(3,3) voting
VOTE_ESCROW_LOCK_MAX_WEEKS=104      # 2 years max lock

# Timelock
DAO_TIMELOCK_DELAY_SECONDS=604800   # 7 days
```

---

## 📝 Configuration Checklist

### Before Deployment

- [ ] RPC endpoint configured and tested
- [ ] Private keys secured (never commit)
- [ ] Contract addresses noted
- [ ] Risk thresholds reviewed
- [ ] Fee structure approved
- [ ] Oracle feeds verified
- [ ] Pool whitelist finalized
- [ ] Multisig wallet created
- [ ] Emergency procedures documented

### After Deployment

- [ ] Monitor all parameters
- [ ] Log all configuration changes
- [ ] Test emergency pause (dry-run)
- [ ] Verify oracle feeds live
- [ ] Track performance metrics
- [ ] Plan governance token launch (if desired)

---

## 🔄 Configuration Updates

### How to Change Parameters

**Multisig-Controlled (Phase 1):**
```
1. Propose change via multisig wallet
2. Require 3-of-5 approval
3. If needed, execute immediately (emergency) or with 2-day delay
```

**DAO-Controlled (Phase 3):**
```
1. Create proposal
2. 7-day voting period
3. 2-day timelock if approved
4. Execute on-chain
```

### Change Log Template

```
Date: 2026-04-06
Parameter: VOL_STABLE_MAX
Old Value: 2.0%
New Value: 2.5%
Reason: Increase tolerance for normal markets
Approved By: Jack Levin, H T Armstrong, External 1
Effective: 2026-04-08
```

---

## ✅ Summary

**Configuration Management for Hardened stETH Hook:**

1. **Bot (.env):** All bot parameters in environment variables
2. **Contracts:** Deployed values immutable, multisig controls others
3. **Fees:** Configurable, bounds-checked, governance-controlled
4. **Risk:** Clear thresholds with emergency triggers
5. **Oracle:** Chainlink + TWAP with fallback
6. **Pools:** Whitelist-based with per-pool limits
7. **Governance:** Multisig now, DAO optionally later

**All parameters documented, tested, and ready for deployment.** ✅
