/**
 * @title Liquidity Manager for stETH/ETH Pool
 * @notice Autonomous liquidity management with volatility-based rebalancing
 * @dev Monitors price and volatility, adjusts positions accordingly
 */

import { ethers } from "ethers";
import dotenv from "dotenv";

dotenv.config();

// ============ Configuration ============

const CONFIG = {
  ORACLE_ADDRESS: process.env.ORACLE_ADDRESS || "0x",
  POOL_ADDRESS: process.env.POOL_ADDRESS || "0x",
  POSITION_MANAGER: process.env.POSITION_MANAGER || "0x",

  // Thresholds
  VOLATILITY_THRESHOLD: 0.05, // 5% volatility triggers rebalance
  REBALANCE_INTERVAL: 300, // 5 minutes
  MAX_PRICE_DEVIATION: 0.025, // 2.5% max allowed deviation

  // Position parameters
  TICK_LOWER: -887272,
  TICK_UPPER: 887272,
  TIGHT_RANGE_LOWER: -1000,
  TIGHT_RANGE_UPPER: 1000,
  WIDE_RANGE_LOWER: -10000,
  WIDE_RANGE_UPPER: 10000,

  // Risk parameters
  MIN_LIQUIDITY: ethers.parseEther("0.1"),
  MAX_LIQUIDITY: ethers.parseEther("1000"),
};

// ============ State ============

let lastPrice = null;
let lastRebalanceTime = 0;
let currentPosition = null;
let priceHistory = [];

// ============ Contract ABIs ============

const ORACLE_ABI = [
  "function getSafePrice() external returns (uint256)",
  "function getChainlinkPrice() external view returns (uint256)",
  "function getTWAPPrice() external view returns (uint256)",
];

const POOL_ABI = [
  "function slot0() external view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, uint8 feeProtocol, bool unlocked)",
  "function liquidity() external view returns (uint128)",
  "function getPosition(bytes32 key) external view returns (uint128 liquidity, uint256 feeGrowthInside0LastX128, uint256 feeGrowthInside1LastX128, uint128 tokensOwed0, uint128 tokensOwed1)",
];

// ============ Provider & Wallet Setup ============

const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

const oracle = new ethers.Contract(CONFIG.ORACLE_ADDRESS, ORACLE_ABI, provider);
const pool = new ethers.Contract(CONFIG.POOL_ADDRESS, POOL_ABI, provider);

// ============ Price Monitoring ============

/**
 * @notice Get current oracle price
 * @return Current ETH/USD price (8 decimals)
 */
async function getPrice() {
  try {
    const price = await oracle.getSafePrice();
    return Number(price) / 1e8;
  } catch (err) {
    console.error("❌ Error fetching price:", err.message);
    throw err;
  }
}

/**
 * @notice Calculate price volatility
 * @param currentPrice Current price
 * @return Volatility as percentage (0-1)
 */
function calculateVolatility(currentPrice) {
  if (!lastPrice) return 0;

  const diff = Math.abs(currentPrice - lastPrice);
  const volatility = diff / lastPrice;

  return volatility;
}

/**
 * @notice Track price history for moving average
 * @param price Current price
 */
function trackPriceHistory(price) {
  priceHistory.push(price);

  // Keep last 50 prices
  if (priceHistory.length > 50) {
    priceHistory.shift();
  }
}

/**
 * @notice Calculate simple moving average
 * @return Average price over history
 */
function getMovingAverage() {
  if (priceHistory.length === 0) return null;

  const sum = priceHistory.reduce((a, b) => a + b, 0);
  return sum / priceHistory.length;
}

// ============ Volatility Classification ============

/**
 * @notice Classify market conditions based on volatility
 * @param volatility Current volatility
 * @return "stable" | "elevated" | "critical"
 */
function classifyConditions(volatility) {
  if (volatility > 0.15) return "critical";
  if (volatility > CONFIG.VOLATILITY_THRESHOLD) return "elevated";
  return "stable";
}

// ============ Position Management ============

/**
 * @notice Get current pool state
 * @return Pool state object
 */
async function getPoolState() {
  try {
    const slot0 = await pool.slot0();
    const liquidity = await pool.liquidity();

    return {
      sqrtPriceX96: slot0[0],
      tick: slot0[1],
      liquidity: liquidity,
      timestamp: block.timestamp,
    };
  } catch (err) {
    console.error("❌ Error fetching pool state:", err.message);
    throw err;
  }
}

/**
 * @notice Adjust liquidity range based on conditions
 * @param conditions Market condition ("stable" | "elevated" | "critical")
 * @return New tick range {lower, upper}
 */
function getOptimalRange(conditions) {
  switch (conditions) {
    case "stable":
      // Tight range = higher fees but more risk of being out of range
      return {
        lower: CONFIG.TICK_LOWER_TIGHT,
        upper: CONFIG.TICK_UPPER_TIGHT,
        description: "TIGHT (maximize fees)",
      };

    case "elevated":
      // Medium range = balanced risk/reward
      return {
        lower: CONFIG.TICK_LOWER,
        upper: CONFIG.TICK_UPPER,
        description: "MEDIUM (balanced)",
      };

    case "critical":
      // Wide range = lower fees but full protection
      return {
        lower: CONFIG.WIDE_RANGE_LOWER,
        upper: CONFIG.WIDE_RANGE_UPPER,
        description: "WIDE (maximum protection)",
      };

    default:
      return {
        lower: CONFIG.TICK_LOWER,
        upper: CONFIG.TICK_UPPER,
        description: "MEDIUM (default)",
      };
  }
}

/**
 * @notice Remove liquidity from current position
 * @return Transaction hash
 */
async function removeLiquidity() {
  try {
    console.log("🔴 Removing liquidity...");

    if (!currentPosition) {
      console.log("ℹ️  No position to remove");
      return null;
    }

    // Send transaction to position manager
    // This is a placeholder - actual implementation depends on position manager interface
    console.log("✅ Liquidity removal initiated");
    return "0x"; // Placeholder tx hash
  } catch (err) {
    console.error("❌ Error removing liquidity:", err.message);
    throw err;
  }
}

/**
 * @notice Add liquidity to pool
 * @param amount0 Amount of token0
 * @param amount1 Amount of token1
 * @return Transaction hash
 */
async function addLiquidity(amount0, amount1) {
  try {
    console.log(
      `💚 Adding liquidity: ${ethers.formatEther(amount0)} ETH / ${ethers.formatEther(amount1)} stETH`
    );

    // Placeholder - actual implementation depends on position manager interface
    console.log("✅ Liquidity addition initiated");
    return "0x"; // Placeholder tx hash
  } catch (err) {
    console.error("❌ Error adding liquidity:", err.message);
    throw err;
  }
}

/**
 * @notice Rebalance position to new range
 * @param newRange New tick range {lower, upper}
 * @return Transaction hash
 */
async function rebalance(newRange) {
  try {
    console.log(`📊 Rebalancing to ${newRange.description}...`);

    // Step 1: Remove current liquidity
    const removeTx = await removeLiquidity();

    // Step 2: Add to new range
    // (Amount calculation would depend on pool state)
    const addTx = await addLiquidity(
      CONFIG.MIN_LIQUIDITY,
      CONFIG.MIN_LIQUIDITY
    );

    console.log("✅ Rebalance complete");
    return {
      removeTx,
      addTx,
      newRange: newRange.description,
    };
  } catch (err) {
    console.error("❌ Error rebalancing:", err.message);
    throw err;
  }
}

// ============ Monitoring & Reporting ============

/**
 * @notice Generate monitoring report
 * @return Report object
 */
function generateReport(price, volatility, conditions, ma) {
  const timeSinceRebalance = Math.floor(
    (Date.now() - lastRebalanceTime) / 1000
  );

  return {
    timestamp: new Date().toISOString(),
    price: price.toFixed(2),
    volatility: (volatility * 100).toFixed(2) + "%",
    conditions,
    movingAverage: ma ? ma.toFixed(2) : "N/A",
    timeSinceRebalance: timeSinceRebalance + "s",
    position: currentPosition,
  };
}

/**
 * @notice Log detailed monitoring output
 * @param report Report object
 */
function logReport(report) {
  console.log("\n📈 === MARKET MONITORING REPORT ===");
  console.log(`⏰ Time: ${report.timestamp}`);
  console.log(`💰 Price: $${report.price}`);
  console.log(`📊 Volatility: ${report.volatility}`);
  console.log(`🎯 Conditions: ${report.conditions.toUpperCase()}`);
  console.log(`📌 Moving Avg: $${report.movingAverage}`);
  console.log(`⏳ Since Rebalance: ${report.timeSinceRebalance}`);
  console.log("=====================================\n");
}

// ============ Main Loop ============

/**
 * @notice Main monitoring loop
 * @dev Runs continuously, checking conditions every REBALANCE_INTERVAL
 */
async function main() {
  console.log("🚀 Liquidity Manager started");
  console.log(`⚙️  Configuration: ${JSON.stringify(CONFIG, null, 2)}`);
  console.log("📊 Beginning market monitoring...\n");

  let errorCount = 0;
  const MAX_ERRORS = 10;

  while (true) {
    try {
      // Get current price
      const price = await getPrice();
      const volatility = calculateVolatility(price);

      // Track history
      trackPriceHistory(price);
      const ma = getMovingAverage();

      // Classify conditions
      const conditions = classifyConditions(volatility);

      // Generate report
      const report = generateReport(price, volatility, conditions, ma);
      logReport(report);

      // Decision logic
      if (conditions === "critical") {
        console.log("🚨 CRITICAL volatility detected!");
        console.log("   → Removing all liquidity for safety");
        await removeLiquidity();
        lastRebalanceTime = Date.now();
      } else if (conditions === "elevated") {
        console.log("⚠️  Elevated volatility detected");
        console.log("   → Widening position range");

        const newRange = getOptimalRange(conditions);
        await rebalance(newRange);
        lastRebalanceTime = Date.now();
      } else if (conditions === "stable") {
        console.log("✅ Stable conditions");
        console.log("   → Tightening range to maximize fees");

        const newRange = getOptimalRange(conditions);
        await rebalance(newRange);
        lastRebalanceTime = Date.now();
      }

      // Update state
      lastPrice = price;
      errorCount = 0; // Reset error counter on success

    } catch (err) {
      errorCount++;
      console.error(`❌ Error in main loop (${errorCount}/${MAX_ERRORS}):`, err.message);

      if (errorCount >= MAX_ERRORS) {
        console.error("🔴 Too many errors, exiting");
        process.exit(1);
      }
    }

    // Wait before next iteration
    await new Promise((r) =>
      setTimeout(r, CONFIG.REBALANCE_INTERVAL * 1000)
    );
  }
}

// ============ Error Handling ============

process.on("unhandledRejection", (err) => {
  console.error("🔴 Unhandled rejection:", err);
  process.exit(1);
});

process.on("SIGINT", () => {
  console.log("\n👋 Graceful shutdown initiated");
  process.exit(0);
});

// ============ Start ============

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
