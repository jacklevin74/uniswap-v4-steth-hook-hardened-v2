# Configuration Parameters Guide
**Complete Setup & Customization Reference**

**Version:** V2 Final  
**Last Updated:** 2026-04-06  
**Status:** ✅ Ready for Configuration

---

## 📋 Table of Contents

1. [Fee Configuration](#fee-configuration)
2. [Bot Parameters](#bot-parameters)
3. [Oracle Configuration](#oracle-configuration)
4. [Pool Configuration](#pool-configuration)
5. [Risk Management](#risk-management)
6. [Emergency Controls](#emergency-controls)
7. [Environment Variables](#environment-variables)
8. [Configuration File Examples](#configuration-file-examples)

---

## 💰 Fee Configuration

### Vault Fee Structure

```solidity
// HardenedStETHHook.sol

// Management Fee (annual %)
uint256 public constant MANAGEMENT_FEE = 100; // 1.00% = 100 basis points

// Performance Fee (% of profits above watermark)
uint256 public constant PERFORMANCE_FEE = 2000; // 20% = 2000 basis points

// Entry Fee (% charged on deposits)
uint256 public constant ENTRY_FEE = 50; // 0.50% = 50 basis points

// Exit Fee (% charged on withdrawals)
uint256 public constant EXIT_FEE = 50; // 0.50% = 50 basis points

// Rebalancing Fee (% of volume on rebalance)
uint256 public constant REBALANCE_FEE = 25; // 0.25% = 25 basis points
```

### Customizing Fees

**To change management fee (1% → 0.5%):**
```solidity
uint256 public constant MANAGEMENT_FEE = 50; // 0.50%
```

**To disable performance fee:**
```solidity
uint256 public constant PERFORMANCE_FEE = 0; // 0%
```

**To add protocol fee:**
```solidity
// After existing fees
uint256 public constant PROTOCOL_FEE = 100; // 1.00%

// Update fee collection logic
function collectFees() external onlyBot {
    uint256 protocol = (totalAssets * PROTOCOL_FEE) / 10000;
    uint256 management = (totalAssets * MANAGEMENT_FEE) / 10000;
    // Distribute accordingly
}
```

### Fee Distribution

```typescript
// lib/fee-calculator.ts

export interface FeeConfig {
    managementFee: number;        // Annual %
    performanceFee: number;       // % of profits
    entryFee: number;             // % on deposit
    exitFee: number;              // % on withdrawal
    rebalanceFee: number;         // % on rebalance
    protocolShare: number;        // % to protocol
    treasuryShare: number;        // % to treasury
    stakeholderShare: number;     // % to token holders
}

const defaultFeeConfig: FeeConfig = {
    managementFee: 1.0,
    performanceFee: 20.0,
    entryFee: 0.5,
    exitFee: 0.5,
    rebalanceFee: 0.25,
    protocolShare: 0.3,      // 30% to protocol
    treasuryShare: 0.5,      // 50% to treasury
    stakeholderShare: 0.2,   // 20% to token holders
};

export function calculateFees(
    totalAssets: bigint,
    profits: bigint,
    volume: bigint,
    config: FeeConfig
): FeeBreakdown {
    const management = (totalAssets * BigInt(config.managementFee)) / 100n;
    const performance = (profits * BigInt(config.performanceFee)) / 100n;
    const entry = (volume * BigInt(config.entryFee)) / 100n;
    
    return {
        managementFee: management,
        performanceFee: performance,
        entryFee: entry,
        totalFees: management + performance + entry,
    };
}
```

---

## 🤖 Bot Parameters

### Rebalancing Thresholds

```typescript
// bot/config/rebalancing-config.ts

export interface RebalancingConfig {
    // Price bounds (%)
    upperBound: number;           // Rebalance if price goes up >this %
    lowerBound: number;           // Rebalance if price goes down >this %
    
    // Tick bounds
    maxTickDeviation: number;     // Max deviation in ticks
    minTickDeviation: number;     // Min to trigger rebalance
    
    // Time bounds
    maxTimeBetweenRebalances: number;  // Hours
    minTimeBetweenRebalances: number;  // Hours
    
    // Volume bounds
    minVolumeThreshold: bigint;   // Min volume to rebalance
    maxVolumeThreshold: bigint;   // Max volume before split
    
    // Position bounds
    minLiquidityRatio: number;    // Min ratio of liquidity
    maxLiquidityRatio: number;    // Max ratio of liquidity
}

const defaultRebalancingConfig: RebalancingConfig = {
    // Price-based
    upperBound: 2.5,              // 2.5% above fair value
    lowerBound: 2.5,              // 2.5% below fair value
    
    // Tick-based
    maxTickDeviation: 50,         // 50 ticks
    minTickDeviation: 5,          // 5 ticks minimum
    
    // Time-based
    maxTimeBetweenRebalances: 24, // Rebalance daily at minimum
    minTimeBetweenRebalances: 1,  // Don't rebalance more than hourly
    
    // Volume-based
    minVolumeThreshold: ethers.parseEther("0.1"),
    maxVolumeThreshold: ethers.parseEther("100"),
    
    // Position sizing
    minLiquidityRatio: 0.4,       // 40% liquidity minimum
    maxLiquidityRatio: 0.9,       // 90% liquidity maximum
};
```

### Bot Strategy Parameters

```typescript
// bot/config/strategy-config.ts

export interface StrategyConfig {
    // Volatility tuning
    volatilityWindow: number;     // Hours for vol calculation
    volatilityMultiplier: number; // Adjust range width
    
    // Fee optimization
    targetFeeYield: number;       // Target annual fee APY
    maxSlippage: number;          // Max slippage % on swaps
    
    // Position sizing
    positionSize: bigint;         // Amount to deploy
    leverageTarget: number;       // 1.0 = no leverage
    
    // Rebalance triggers
    usePriceBasedTriggers: boolean;
    useVolumeBasedTriggers: boolean;
    useTimeBasedTriggers: boolean;
    
    // Risk parameters
    maxDrawdown: number;          // Max % drawdown allowed
    maxExposure: number;          // Max % of pool to touch
}

const defaultStrategyConfig: StrategyConfig = {
    volatilityWindow: 24,
    volatilityMultiplier: 1.0,
    targetFeeYield: 3.0,         // 3% annual from fees
    maxSlippage: 0.5,            // 0.5% max slippage
    positionSize: ethers.parseEther("10"),
    leverageTarget: 1.0,
    usePriceBasedTriggers: true,
    useVolumeBasedTriggers: true,
    useTimeBasedTriggers: true,
    maxDrawdown: 5.0,            // 5% max drawdown
    maxExposure: 10.0,           // 10% of pool max
};
```

### Risk Thresholds

```typescript
// bot/config/risk-thresholds.ts

export interface RiskThresholds {
    // Price risk
    maxPriceDeviation: number;    // Max % deviation from oracle
    maxPriceDrift: number;        // Max % change per minute
    
    // Liquidity risk
    minPoolLiquidity: bigint;     // Minimum pool liquidity
    maxSlippage: number;          // Max % slippage on trades
    
    // Position risk
    maxPositionSize: bigint;      // Max single position
    maxLeverageRatio: number;     // Max leverage allowed
    
    // Market risk
    maxVolatility: number;        // Max IV % to operate
    minVolumePerHour: bigint;     // Min volume per hour
    
    // Timing risk
    maxAgeOfQuotes: number;       // Max age of price quotes (seconds)
    minHealthFactor: number;      // Min collateral ratio
}

const defaultRiskThresholds: RiskThresholds = {
    maxPriceDeviation: 2.0,       // 2% from oracle
    maxPriceDrift: 0.5,           // 0.5% per minute
    minPoolLiquidity: ethers.parseEther("100"),
    maxSlippage: 0.3,             // 0.3%
    maxPositionSize: ethers.parseEther("50"),
    maxLeverageRatio: 1.5,
    maxVolatility: 150.0,         // 150% IV
    minVolumePerHour: ethers.parseEther("1"),
    maxAgeOfQuotes: 300,          // 5 minutes
    minHealthFactor: 1.5,         // 150% collateral
};
```

---

## 🔮 Oracle Configuration

### Oracle Aggregator Setup

```solidity
// contracts/OracleAggregator.sol

contract OracleAggregator {
    // Chainlink price feed
    address public immutable chainlinkFeed;
    uint256 public constant CHAINLINK_TIMEOUT = 3600; // 1 hour
    
    // TWAP oracle
    address public immutable uniswapTWAP;
    uint32 public constant TWAP_DURATION = 900; // 15 minutes
    
    // Fallback oracle
    address public immutable fallbackOracle;
    
    // Deviation tolerance (%)
    uint256 public constant MAX_DEVIATION = 200; // 2%
    
    // Weight each oracle
    uint256 public chainlinkWeight = 4000;  // 40%
    uint256 public twapWeight = 4000;       // 40%
    uint256 public fallbackWeight = 2000;   // 20%
}
```

### Customizing Oracle Sources

**Add new oracle:**
```solidity
// Add interface
interface INewOracle {
    function getPrice() external view returns (uint256);
    function getPriceWithTimestamp() external view returns (uint256, uint256);
}

// Add to aggregator
address public newOracle;
uint256 public newOracleWeight = 2000; // 20%

// Update weight calculation
function getPrice() external view returns (uint256) {
    uint256 chainlinkPrice = getChainlinkPrice();
    uint256 twapPrice = getTWAPPrice();
    uint256 newPrice = INewOracle(newOracle).getPrice();
    
    return (
        (chainlinkPrice * chainlinkWeight +
         twapPrice * twapWeight +
         newPrice * newOracleWeight) / 10000
    );
}
```

### Oracle Parameters

```typescript
// bot/config/oracle-config.ts

export interface OracleConfig {
    // Data sources
    chainlink: {
        feedAddress: string;
        timeout: number;           // Seconds
        minUpdateInterval: number; // Seconds
    };
    
    twap: {
        uniswapPool: string;
        duration: number;          // Seconds (15min = 900)
        minLiquidity: bigint;
    };
    
    fallback: {
        address: string;
        useWhenDeviationExceeds: number; // %
    };
    
    // Aggregation
    aggregation: {
        method: "weighted" | "median" | "trimmed";
        weights: {
            chainlink: number;
            twap: number;
            fallback: number;
        };
        maxDeviation: number;      // % between sources
    };
    
    // Validation
    validation: {
        maxAgeSeconds: number;
        maxPriceDeviation: number; // % from previous
        minUpdateFrequency: number;
    };
}

const defaultOracleConfig: OracleConfig = {
    chainlink: {
        feedAddress: "0x...",     // stETH/USD feed
        timeout: 3600,            // 1 hour
        minUpdateInterval: 60,    // 1 minute minimum
    },
    
    twap: {
        uniswapPool: "0x...",
        duration: 900,            // 15 minutes
        minLiquidity: ethers.parseEther("100"),
    },
    
    fallback: {
        address: "0x...",
        useWhenDeviationExceeds: 3.0, // 3%
    },
    
    aggregation: {
        method: "weighted",
        weights: {
            chainlink: 0.4,
            twap: 0.4,
            fallback: 0.2,
        },
        maxDeviation: 2.0,       // 2% between sources
    },
    
    validation: {
        maxAgeSeconds: 300,      // 5 minutes
        maxPriceDeviation: 5.0,  // 5% from previous
        minUpdateFrequency: 60,  // Min 1 minute between updates
    },
};
```

---

## 🌊 Pool Configuration

### Supported Pools

```typescript
// bot/config/pool-config.ts

export interface PoolConfig {
    address: string;
    token0: string;
    token1: string;
    fee: number;                  // 100, 500, 3000, 10000
    
    // Position bounds
    lowerTick: number;
    upperTick: number;
    
    // Activity thresholds
    minVolumePerDay: bigint;
    minLiquidity: bigint;
    
    // Bot parameters
    targetUtilization: number;    // % of pool to touch
    maxSlippage: number;          // % allowed
    
    enabled: boolean;
}

const supportedPools: PoolConfig[] = [
    {
        address: "0x...",        // stETH/USDC 0.05% fee
        token0: "0x...",         // USDC
        token1: "0x...",         // stETH
        fee: 500,                // 0.05%
        
        lowerTick: -50000,
        upperTick: 50000,
        
        minVolumePerDay: ethers.parseEther("100"),
        minLiquidity: ethers.parseEther("10"),
        
        targetUtilization: 5.0,  // 5% of pool
        maxSlippage: 0.3,        // 0.3%
        
        enabled: true,
    },
    {
        address: "0x...",        // stETH/USDC 0.3% fee
        token0: "0x...",
        token1: "0x...",
        fee: 3000,               // 0.3%
        
        lowerTick: -30000,
        upperTick: 30000,
        
        minVolumePerDay: ethers.parseEther("50"),
        minLiquidity: ethers.parseEther("5"),
        
        targetUtilization: 3.0,
        maxSlippage: 0.2,
        
        enabled: true,
    },
    {
        address: "0x...",        // stETH/USDC 1% fee
        token0: "0x...",
        token1: "0x...",
        fee: 10000,              // 1%
        
        lowerTick: -10000,
        upperTick: 10000,
        
        minVolumePerDay: ethers.parseEther("10"),
        minLiquidity: ethers.parseEther("1"),
        
        targetUtilization: 2.0,
        maxSlippage: 0.1,
        
        enabled: true,
    },
];
```

### Tick Range Configuration

```typescript
// bot/config/tick-range-config.ts

export interface TickRangeConfig {
    // Width of liquidity range (ticks from center)
    standardRange: number;         // Standard range width
    tightRange: number;            // For high volatility
    wideRange: number;             // For low volatility
    
    // Bounds
    minTickDistance: number;       // Minimum spacing
    maxTickDistance: number;       // Maximum spacing
    
    // Adjustment rules
    adjustBasedOnVolatility: boolean;
    adjustBasedOnPrice: boolean;
    adjustBasedOnFees: boolean;
}

const defaultTickRangeConfig: TickRangeConfig = {
    standardRange: 100,           // 100 ticks each side
    tightRange: 50,               // 50 ticks each side (high vol)
    wideRange: 200,               // 200 ticks each side (low vol)
    
    minTickDistance: 10,
    maxTickDistance: 500,
    
    adjustBasedOnVolatility: true,
    adjustBasedOnPrice: true,
    adjustBasedOnFees: true,
};

// Example: Adjust range based on volatility
export function calculateOptimalRange(
    volatility: number,
    config: TickRangeConfig
): number {
    if (volatility > 100) return config.wideRange;     // >100% IV
    if (volatility > 50) return config.standardRange;  // 50-100% IV
    return config.tightRange;                          // <50% IV
}
```

---

## 🛡️ Risk Management

### Drawdown Protection

```typescript
// bot/config/drawdown-protection.ts

export interface DrawdownProtection {
    // Thresholds
    maxDailyDrawdown: number;     // % per day
    maxWeeklyDrawdown: number;    // % per week
    maxMonthlyDrawdown: number;   // % per month
    
    // Actions on drawdown
    pauseRebalancing: boolean;
    reducePositionSize: boolean;
    liquidateOnSevere: boolean;
    
    // Recovery settings
    recoveryWaitPeriod: number;   // Hours before resuming
    minRecoveryPercentage: number; // % recovery needed
}

const defaultDrawdownProtection: DrawdownProtection = {
    maxDailyDrawdown: 2.0,        // 2% max per day
    maxWeeklyDrawdown: 5.0,       // 5% max per week
    maxMonthlyDrawdown: 10.0,     // 10% max per month
    
    pauseRebalancing: true,
    reducePositionSize: true,
    liquidateOnSevere: false,     // Only on >15% loss
    
    recoveryWaitPeriod: 24,       // Wait 24h before resuming
    minRecoveryPercentage: 50.0,  // Recover 50% of loss
};
```

### Position Limits

```typescript
// bot/config/position-limits.ts

export interface PositionLimits {
    // Per-pool limits
    maxPositionPerPool: bigint;
    maxConcurrentPositions: number;
    
    // Concentration limits
    maxConcentration: number;     // % of TVL
    maxSingleTokenExposure: number; // %
    
    // Volatility limits
    operateOnlyBelow: number;     // Max IV to operate
    pauseAbove: number;           // Pause above this IV
    
    // Counterparty limits
    maxExposurePerPool: number;   // % of pool liquidity
    maxExposurePerToken: number;  // % of total TVL
}

const defaultPositionLimits: PositionLimits = {
    maxPositionPerPool: ethers.parseEther("50"),
    maxConcurrentPositions: 10,
    
    maxConcentration: 5.0,        // 5% of TVL max
    maxSingleTokenExposure: 60.0, // 60% in one token
    
    operateOnlyBelow: 150.0,      // 150% IV
    pauseAbove: 200.0,            // Pause at 200% IV
    
    maxExposurePerPool: 10.0,     // 10% of pool
    maxExposurePerToken: 25.0,    // 25% of TVL per token
};
```

---

## 🚨 Emergency Controls

### Pause Mechanisms

```solidity
// contracts/Emergency.sol

contract EmergencyControls {
    // Pause states
    bool public isVaultPaused;
    bool public isBotPaused;
    bool public isEmergencyMode;
    
    // Pause reasons
    enum PauseReason {
        NONE,
        PRICE_DEVIATION,
        ORACLE_FAILURE,
        LIQUIDITY_CRISIS,
        GOVERNANCE_HALT,
        EMERGENCY_ONLY
    }
    
    PauseReason public lastPauseReason;
    uint256 public pauseTime;
    
    // Emergency actions
    event VaultPaused(PauseReason reason, address indexed by);
    event BotPaused(PauseReason reason, address indexed by);
    event EmergencyLiquidation();
    
    // Pause vault (blocks deposits/withdrawals)
    function pauseVault(PauseReason reason) external onlyGovernance {
        isVaultPaused = true;
        lastPauseReason = reason;
        pauseTime = block.timestamp;
        emit VaultPaused(reason, msg.sender);
    }
    
    // Pause bot (stops rebalancing)
    function pauseBot(PauseReason reason) external onlyGovernance {
        isBotPaused = true;
        lastPauseReason = reason;
        pauseTime = block.timestamp;
        emit BotPaused(reason, msg.sender);
    }
    
    // Full emergency liquidation
    function emergencyLiquidate() external onlyGovernance {
        isEmergencyMode = true;
        // Liquidate all positions
        // Return funds to vault
        emit EmergencyLiquidation();
    }
    
    // Resume operations
    function resume() external onlyGovernance {
        isVaultPaused = false;
        isBotPaused = false;
        isEmergencyMode = false;
    }
}
```

### Circuit Breakers

```typescript
// bot/config/circuit-breakers.ts

export interface CircuitBreaker {
    // Price circuit breaker
    priceFeed: string;
    maxDeviation: number;         // % from oracle
    
    // Liquidity circuit breaker
    minPoolLiquidity: bigint;
    minVolumePerHour: bigint;
    
    // Oracle circuit breaker
    maxOracleAge: number;         // Seconds
    minOracleConsensus: number;   // % agreement
    
    // Action on breach
    action: "pause" | "liquidate" | "reduce_size" | "alert_only";
}

const circuitBreakers: CircuitBreaker[] = [
    {
        priceFeed: "chainlink",
        maxDeviation: 5.0,        // 5% price deviation
        minPoolLiquidity: ethers.parseEther("100"),
        minVolumePerHour: ethers.parseEther("10"),
        maxOracleAge: 600,        // 10 minutes
        minOracleConsensus: 80.0, // 80% agreement
        action: "pause",
    },
    {
        priceFeed: "twap",
        maxDeviation: 3.0,        // 3% deviation
        minPoolLiquidity: ethers.parseEther("50"),
        minVolumePerHour: ethers.parseEther("5"),
        maxOracleAge: 300,        // 5 minutes
        minOracleConsensus: 90.0, // 90% agreement
        action: "alert_only",
    },
];
```

---

## 🔧 Environment Variables

### .env Configuration

```bash
# Network Configuration
NETWORK=sepolia
RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
WS_URL=wss://sepolia.infura.io/ws/v3/YOUR_INFURA_KEY

# Wallet Configuration
PRIVATE_KEY=0x...             # Bot's private key
VAULT_OWNER=0x...             # Vault owner address
BOT_ADDRESS=0x...             # Bot contract address

# Contract Addresses
VAULT_ADDRESS=0x...
ORACLE_ADDRESS=0x...
UNISWAP_V4_MANAGER=0x...
UNISWAP_V4_HOOK=0x...

# API Keys
INFURA_KEY=...
ALCHEMY_KEY=...
ETHERSCAN_KEY=...

# Bot Configuration
BOT_ENABLED=true
REBALANCE_INTERVAL=3600       # Seconds
MAX_GAS_PRICE=50               # Gwei
MIN_PROFIT_THRESHOLD=0.1       # ETH

# Fee Configuration
MANAGEMENT_FEE=100             # 1% = 100 bps
PERFORMANCE_FEE=2000           # 20% = 2000 bps
ENTRY_FEE=50                   # 0.5% = 50 bps
EXIT_FEE=50                    # 0.5% = 50 bps

# Risk Parameters
MAX_DRAWDOWN_PERCENT=5
MAX_POSITION_SIZE=50           # ETH
MAX_SLIPPAGE_PERCENT=0.3

# Oracle Configuration
CHAINLINK_FEED=0x...
TWAP_DURATION=900              # 15 minutes
MAX_ORACLE_DEVIATION=200       # 2%

# Monitoring
LOG_LEVEL=info
TELEGRAM_BOT_TOKEN=...
TELEGRAM_CHAT_ID=...

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=vault_bot
DB_USER=postgres
DB_PASSWORD=...
```

### .env.sepolia

```bash
# Sepolia testnet specific
NETWORK=sepolia
RPC_URL=https://sepolia.infura.io/v3/YOUR_KEY
SEPOLIA_CHAINID=11155111

# Sepolia contracts (example addresses)
USDC_ADDRESS=0x6f14C02FC1F78322cFd7d56A4a313e3C5e8bAbA6
STETH_ADDRESS=0x1643E812aE8927B510644D5340a5f21e25b25eEd
WETH_ADDRESS=0xfFf9976782d46CC05630D1f6eBAb6df2E7b9eB6d

# Test amounts
DEPOSIT_AMOUNT=10               # 10 test ETH
BOT_INITIAL_CAPITAL=5           # 5 test ETH

# Test mode
DEBUG_MODE=true
TEST_MODE=true
```

---

## 📄 Configuration File Examples

### Complete bot-config.json

```json
{
  "network": "sepolia",
  "vault": {
    "address": "0x...",
    "name": "stETH LP Vault",
    "symbol": "vSTETH"
  },
  "fees": {
    "management": 1.0,
    "performance": 20.0,
    "entry": 0.5,
    "exit": 0.5,
    "rebalance": 0.25
  },
  "rebalancing": {
    "enabled": true,
    "interval": 3600,
    "upperBound": 2.5,
    "lowerBound": 2.5,
    "maxTickDeviation": 50,
    "minTickDeviation": 5,
    "maxTimeBetweenRebalances": 24,
    "minTimeBetweenRebalances": 1
  },
  "strategy": {
    "volatilityWindow": 24,
    "volatilityMultiplier": 1.0,
    "targetFeeYield": 3.0,
    "maxSlippage": 0.5,
    "positionSize": "10.0",
    "leverageTarget": 1.0,
    "maxDrawdown": 5.0
  },
  "oracle": {
    "chainlink": {
      "feedAddress": "0x...",
      "timeout": 3600
    },
    "twap": {
      "duration": 900,
      "minLiquidity": "100.0"
    },
    "aggregation": {
      "method": "weighted",
      "weights": {
        "chainlink": 0.4,
        "twap": 0.4,
        "fallback": 0.2
      },
      "maxDeviation": 2.0
    }
  },
  "pools": [
    {
      "address": "0x...",
      "fee": 500,
      "enabled": true,
      "targetUtilization": 5.0,
      "maxSlippage": 0.3
    }
  ],
  "riskLimits": {
    "maxPositionSize": "50.0",
    "maxLeverageRatio": 1.5,
    "maxVolatility": 150.0,
    "maxDailyDrawdown": 2.0,
    "maxWeeklyDrawdown": 5.0
  },
  "emergencyControls": {
    "enabled": true,
    "pauseOnHighDeviation": true,
    "pauseOnOracleFailure": true,
    "autoResumeAfter": 3600
  }
}
```

### deployment-config.ts

```typescript
// deployment-config.ts

export const deploymentConfig = {
  sepolia: {
    vault: {
      name: "stETH LP Vault",
      symbol: "vSTETH",
      decimals: 18,
      initialOwner: "0x...",
    },
    hook: {
      manager: "0xA6FA6fb5260f8D3fE531b194Df7b57f9d5e39dC7",
      token0: "0x6f14C02FC1F78322cFd7d56A4a313e3C5e8bAbA6", // USDC
      token1: "0x1643E812aE8927B510644D5340a5f21e25b25eEd", // stETH
      fee: 500,
    },
    oracles: {
      chainlink: "0x...",
      twap: "0x...",
      fallback: "0x...",
    },
    deployment: {
      confirmations: 1,
      gasLimit: 5000000,
      gasPrice: "auto",
    },
  },
  mainnet: {
    vault: {
      name: "stETH LP Vault",
      symbol: "vSTETH",
      decimals: 18,
      initialOwner: "0x...",
    },
    hook: {
      manager: "0x5615dEB798BB3E4dFa0139dFa1b3D433Cc23b72f",
      token0: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", // USDC
      token1: "0xae7ab96520DE3A18E5e111B5eaAb095312D7fE84", // stETH
      fee: 500,
    },
    oracles: {
      chainlink: "0x86392dC19c0826e8609B1d919cF0dD233FEC41E9",
      twap: "0x...",
      fallback: "0x...",
    },
    deployment: {
      confirmations: 12,
      gasLimit: 5000000,
      gasPrice: "auto",
    },
  },
};
```

---

## ✅ Configuration Checklist

Before deployment, verify:

- [ ] Fee percentages are correct
- [ ] Bot parameters are tuned for your risk tolerance
- [ ] Oracle configuration is valid
- [ ] All pool addresses are correct
- [ ] Risk limits are appropriate
- [ ] Emergency controls are enabled
- [ ] Environment variables are set
- [ ] Network RPC endpoints are working
- [ ] Wallet has sufficient balance
- [ ] All contracts are deployed

---

## 🔄 Configuration Best Practices

1. **Start conservative** - Use tight limits initially, relax after testing
2. **Test on Sepolia** - Always test configuration on testnet first
3. **Monitor closely** - Watch logs and metrics for first 24 hours
4. **Document changes** - Keep history of all configuration changes
5. **Version control** - Store configs in git with clear commit messages
6. **Access control** - Only authorized addresses can change configs
7. **Audit frequently** - Review configuration quarterly
8. **Have backups** - Keep previous configs for rollback

---

**Status:** ✅ Configuration parameters ready for customization

**Next:** [SEPOLIA_DEPLOYMENT_TERMINAL_GUIDE.md](SEPOLIA_DEPLOYMENT_TERMINAL_GUIDE.md)
