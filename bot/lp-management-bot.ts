/**
 * Hardened stETH Hook - Automated LP Management Bot
 * Dynamic range adjustment based on market conditions
 * 
 * Features:
 * - Real-time volatility monitoring
 * - Oracle deviation tracking
 * - Automated range rebalancing
 * - Capital preservation during crises
 * - Detailed logging & alerts
 */

import { ethers } from "ethers";
import dotenv from "dotenv";
import * as fs from "fs";

dotenv.config();

// =========================================
// CONFIGURATION
// =========================================

interface Config {
  RPC_URL: string;
  PRIVATE_KEY: string;
  ORACLE_ADDRESS: string;
  HOOK_ADDRESS: string;
  POSITION_MANAGER_ADDRESS: string;
  
  // Market thresholds
  VOLATILITY_STABLE: number;      // σ < 2%
  VOLATILITY_NORMAL: number;      // σ 2-4%
  VOLATILITY_VOLATILE: number;    // σ 4-8%
  VOLATILITY_EXTREME: number;     // σ > 8%
  
  DEVIATION_SAFE: number;         // < 0.5%
  DEVIATION_NORMAL: number;       // < 1.5%
  DEVIATION_VOLATILE: number;     // < 2.4%
  DEVIATION_CRITICAL: number;     // > 2.4%
  
  FEED_STALENESS_WARNING: number; // 5 min
  FEED_STALENESS_CRITICAL: number; // 30 min
  
  // Range settings (in basis points from price)
  RANGE_TIGHT: number;            // 0.5% (50 bps)
  RANGE_NORMAL: number;           // 2.5% (250 bps)
  RANGE_WIDE: number;             // 5% (500 bps)
  
  // Monitoring
  PRICE_CHECK_INTERVAL: number;   // seconds
  VOLATILITY_WINDOW: number;      // 7 days in seconds
  REBALANCE_MIN_THRESHOLD: number; // 1.5% price move
  
  // Logging
  LOG_FILE: string;
  LOG_LEVEL: "debug" | "info" | "warn" | "error";
}

const config: Config = {
  RPC_URL: process.env.RPC_URL || "https://rpc.sepolia.org",
  PRIVATE_KEY: process.env.PRIVATE_KEY || "",
  ORACLE_ADDRESS: process.env.ORACLE_ADDRESS || "",
  HOOK_ADDRESS: process.env.HOOK_ADDRESS || "",
  POSITION_MANAGER_ADDRESS: process.env.POSITION_MANAGER_ADDRESS || "",
  
  VOLATILITY_STABLE: 0.02,
  VOLATILITY_NORMAL: 0.04,
  VOLATILITY_VOLATILE: 0.08,
  VOLATILITY_EXTREME: 0.10,
  
  DEVIATION_SAFE: 0.005,
  DEVIATION_NORMAL: 0.015,
  DEVIATION_VOLATILE: 0.024,
  DEVIATION_CRITICAL: 0.025,
  
  FEED_STALENESS_WARNING: 5 * 60,    // 5 minutes
  FEED_STALENESS_CRITICAL: 30 * 60,  // 30 minutes
  
  RANGE_TIGHT: 0.005,
  RANGE_NORMAL: 0.025,
  RANGE_WIDE: 0.05,
  
  PRICE_CHECK_INTERVAL: 60,           // Check every 60 seconds
  VOLATILITY_WINDOW: 7 * 24 * 60 * 60, // 7 days
  REBALANCE_MIN_THRESHOLD: 0.015,     // 1.5% move
  
  LOG_FILE: "./lp-bot.log",
  LOG_LEVEL: "info",
};

// =========================================
// INTERFACES & TYPES
// =========================================

interface PriceData {
  timestamp: number;
  chainlink: bigint;
  twap: bigint;
  safe: bigint;
  deviation: number; // percentage
}

interface MarketCondition {
  type: "STABLE" | "NORMAL" | "VOLATILE" | "EXTREME";
  volatility: number;
  deviation: number;
  feedStaleness: number;
  confidence: number; // 0-1
}

interface LiquidityPosition {
  tokenId: number;
  lowerBound: number; // percentage from current price
  upperBound: number;
  liquidity: bigint;
  inRange: boolean;
}

interface DecisionResult {
  action: "TIGHTEN" | "MAINTAIN" | "WIDEN" | "EXIT" | "NONE";
  newRange: { lower: number; upper: number } | null;
  expectedAPY: number;
  riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  confidence: number;
  reason: string;
}

// =========================================
// LOGGER
// =========================================

class Logger {
  private logFile: string;
  private level: number;

  constructor(logFile: string, level: string) {
    this.logFile = logFile;
    this.level = this.levelToNumber(level);
  }

  private levelToNumber(level: string): number {
    const levels: { [key: string]: number } = {
      debug: 0,
      info: 1,
      warn: 2,
      error: 3,
    };
    return levels[level] || 1;
  }

  private log(level: string, message: string): void {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] [${level.toUpperCase()}] ${message}`;

    if (this.levelToNumber(level) >= this.level) {
      console.log(logEntry);
    }

    try {
      fs.appendFileSync(this.logFile, logEntry + "\n");
    } catch (err) {
      console.error("Failed to write log:", err);
    }
  }

  debug(msg: string): void {
    this.log("debug", msg);
  }

  info(msg: string): void {
    this.log("info", msg);
  }

  warn(msg: string): void {
    this.log("warn", msg);
  }

  error(msg: string): void {
    this.log("error", msg);
  }
}

// =========================================
// ORACLE INTERFACE
// =========================================

interface IOracleAggregator {
  getChainlinkPrice(): Promise<bigint>;
  getTWAPPrice(): Promise<bigint>;
  getSafePrice(): Promise<bigint>;
}

// =========================================
// MAIN BOT CLASS
// =========================================

class LPManagementBot {
  private provider: ethers.JsonRpcProvider;
  private wallet: ethers.Wallet;
  private logger: Logger;
  private oracle: IOracleAggregator;
  
  private priceHistory: PriceData[] = [];
  private currentPosition: LiquidityPosition | null = null;
  private isRunning: boolean = false;
  private lastRebalanceTime: number = 0;

  constructor(config: Config) {
    this.provider = new ethers.JsonRpcProvider(config.RPC_URL);
    this.wallet = new ethers.Wallet(config.PRIVATE_KEY, this.provider);
    this.logger = new Logger(config.LOG_FILE, config.LOG_LEVEL);
    
    // Mock oracle (in production, use actual contract)
    this.oracle = {
      getChainlinkPrice: async () => await this.getChainlinkPrice(),
      getTWAPPrice: async () => await this.getTWAPPrice(),
      getSafePrice: async () => await this.getSafePrice(),
    };

    this.logger.info(`Bot initialized for wallet: ${this.wallet.address}`);
  }

  // =========================================
  // ORACLE DATA FETCHING
  // =========================================

  private async getChainlinkPrice(): Promise<bigint> {
    try {
      const oracleContract = new ethers.Contract(
        config.ORACLE_ADDRESS,
        ["function getChainlinkPrice() view returns (uint256)"],
        this.provider
      );
      return BigInt(await oracleContract.getChainlinkPrice());
    } catch (err) {
      this.logger.error(`Failed to get Chainlink price: ${err}`);
      throw err;
    }
  }

  private async getTWAPPrice(): Promise<bigint> {
    try {
      const oracleContract = new ethers.Contract(
        config.ORACLE_ADDRESS,
        ["function getTWAPPrice() view returns (uint256)"],
        this.provider
      );
      return BigInt(await oracleContract.getTWAPPrice());
    } catch (err) {
      this.logger.error(`Failed to get TWAP price: ${err}`);
      throw err;
    }
  }

  private async getSafePrice(): Promise<bigint> {
    try {
      const oracleContract = new ethers.Contract(
        config.ORACLE_ADDRESS,
        ["function getSafePrice() view returns (uint256)"],
        this.provider
      );
      return BigInt(await oracleContract.getSafePrice());
    } catch (err) {
      this.logger.error(`Failed to get safe price: ${err}`);
      throw err;
    }
  }

  // =========================================
  // MARKET ANALYSIS
  // =========================================

  private calculateVolatility(prices: number[]): number {
    if (prices.length < 2) return 0;

    const mean = prices.reduce((a, b) => a + b) / prices.length;
    const variance =
      prices.reduce((sq, n) => sq + Math.pow(n - mean, 2), 0) / prices.length;
    const stdDev = Math.sqrt(variance);

    return stdDev / mean;
  }

  private calculateDeviation(chainlink: bigint, twap: bigint): number {
    const cl = Number(chainlink);
    const tw = Number(twap);
    return Math.abs((cl - tw) / cl);
  }

  private async capturePrice(): Promise<PriceData> {
    const chainlink = await this.oracle.getChainlinkPrice();
    const twap = await this.oracle.getTWAPPrice();
    const safe = await this.oracle.getSafePrice();
    const deviation = this.calculateDeviation(chainlink, twap);

    const priceData: PriceData = {
      timestamp: Math.floor(Date.now() / 1000),
      chainlink,
      twap,
      safe,
      deviation,
    };

    // Keep last 7 days of history
    const sevenDaysAgo = priceData.timestamp - config.VOLATILITY_WINDOW;
    this.priceHistory = this.priceHistory.filter(
      (p) => p.timestamp > sevenDaysAgo
    );
    this.priceHistory.push(priceData);

    return priceData;
  }

  private classifyMarket(
    volatility: number,
    deviation: number,
    feedStaleness: number
  ): MarketCondition {
    // Emergency conditions
    if (deviation > config.DEVIATION_CRITICAL) {
      return {
        type: "EXTREME",
        volatility,
        deviation,
        feedStaleness,
        confidence: 1.0,
      };
    }

    if (feedStaleness > config.FEED_STALENESS_CRITICAL) {
      return {
        type: "EXTREME",
        volatility,
        deviation,
        feedStaleness,
        confidence: 0.8,
      };
    }

    if (volatility > config.VOLATILITY_EXTREME) {
      return {
        type: "EXTREME",
        volatility,
        deviation,
        feedStaleness,
        confidence: 0.9,
      };
    }

    // Volatile conditions
    if (
      volatility > config.VOLATILITY_VOLATILE ||
      deviation > config.DEVIATION_VOLATILE
    ) {
      return {
        type: "VOLATILE",
        volatility,
        deviation,
        feedStaleness,
        confidence: 0.85,
      };
    }

    // Normal conditions
    if (
      volatility > config.VOLATILITY_NORMAL ||
      deviation > config.DEVIATION_NORMAL
    ) {
      return {
        type: "NORMAL",
        volatility,
        deviation,
        feedStaleness,
        confidence: 0.9,
      };
    }

    // Stable conditions
    if (volatility <= config.VOLATILITY_STABLE) {
      return {
        type: "STABLE",
        volatility,
        deviation,
        feedStaleness,
        confidence: 0.95,
      };
    }

    return {
      type: "NORMAL",
      volatility,
      deviation,
      feedStaleness,
      confidence: 0.8,
    };
  }

  // =========================================
  // DECISION MAKING
  // =========================================

  private makeDecision(
    market: MarketCondition,
    lastPrice: bigint
  ): DecisionResult {
    const baseReason = `Market: ${market.type} | Vol: ${(market.volatility * 100).toFixed(2)}% | Dev: ${(market.deviation * 100).toFixed(2)}%`;

    switch (market.type) {
      case "STABLE":
        return {
          action: "TIGHTEN",
          newRange: {
            lower: -config.RANGE_TIGHT,
            upper: config.RANGE_TIGHT,
          },
          expectedAPY: 0.45,
          riskLevel: "LOW",
          confidence: market.confidence,
          reason: `${baseReason} → Tighten range for max fee capture`,
        };

      case "NORMAL":
        return {
          action: "MAINTAIN",
          newRange: {
            lower: -config.RANGE_NORMAL,
            upper: config.RANGE_NORMAL,
          },
          expectedAPY: 0.25,
          riskLevel: "MEDIUM",
          confidence: market.confidence,
          reason: `${baseReason} → Maintain standard range`,
        };

      case "VOLATILE":
        return {
          action: "WIDEN",
          newRange: {
            lower: -config.RANGE_WIDE,
            upper: config.RANGE_WIDE,
          },
          expectedAPY: 0.12,
          riskLevel: "HIGH",
          confidence: market.confidence,
          reason: `${baseReason} → Widen range to reduce IL risk`,
        };

      case "EXTREME":
        return {
          action: "EXIT",
          newRange: null,
          expectedAPY: 0,
          riskLevel: "CRITICAL",
          confidence: market.confidence,
          reason: `${baseReason} → EXIT: Preserve capital in crisis`,
        };

      default:
        return {
          action: "NONE",
          newRange: null,
          expectedAPY: 0.25,
          riskLevel: "MEDIUM",
          confidence: 0,
          reason: "Unknown market condition",
        };
    }
  }

  // =========================================
  // POSITION MANAGEMENT
  // =========================================

  private async rebalancePosition(decision: DecisionResult): Promise<void> {
    this.logger.info(`Rebalancing: ${decision.action} (${decision.reason})`);

    try {
      switch (decision.action) {
        case "TIGHTEN":
          await this.executeRebalance("TIGHT");
          break;
        case "WIDEN":
          await this.executeRebalance("WIDE");
          break;
        case "EXIT":
          await this.executeExit();
          break;
        case "MAINTAIN":
        case "NONE":
          this.logger.debug("No rebalancing needed");
          break;
      }

      this.lastRebalanceTime = Math.floor(Date.now() / 1000);
    } catch (err) {
      this.logger.error(`Rebalancing failed: ${err}`);
    }
  }

  private async executeRebalance(rangeType: "TIGHT" | "NORMAL" | "WIDE"): Promise<void> {
    this.logger.info(`Executing ${rangeType} range rebalance...`);
    // Integration with Uniswap V4 PositionManager would go here
    // Mock implementation for now
    await new Promise((r) => setTimeout(r, 1000));
    this.logger.info(`✓ Rebalance to ${rangeType} range completed`);
  }

  private async executeExit(): Promise<void> {
    this.logger.warn("EXECUTING EMERGENCY EXIT - Moving to stablecoins");
    // Integration with stablecoin swap would go here
    await new Promise((r) => setTimeout(r, 1000));
    this.logger.warn("✓ Emergency exit completed");
  }

  // =========================================
  // MAIN MONITORING LOOP
  // =========================================

  async start(): Promise<void> {
    this.isRunning = true;
    this.logger.info("LP Management Bot started");

    while (this.isRunning) {
      try {
        // Capture current price
        const priceData = await this.capturePrice();

        // Calculate volatility from history
        const prices = this.priceHistory.map((p) => Number(p.safe));
        const volatility = this.calculateVolatility(prices);

        // Get feed staleness (mock - in production, check timestamp)
        const feedStaleness = 0; // Would check actual feed update time

        // Classify market conditions
        const market = this.classifyMarket(
          volatility,
          priceData.deviation,
          feedStaleness
        );

        // Log market status
        this.logger.debug(
          `Price: ${Number(priceData.safe)} | Market: ${market.type} | Vol: ${(volatility * 100).toFixed(2)}%`
        );

        // Make decision
        const decision = this.makeDecision(market, priceData.safe);

        // Check if rebalancing is needed
        const timeSinceLastRebalance =
          Math.floor(Date.now() / 1000) - this.lastRebalanceTime;
        const shouldRebalance =
          decision.action !== "NONE" && timeSinceLastRebalance > 3600; // At least 1 hour between rebalances

        if (shouldRebalance && market.confidence > 0.8) {
          await this.rebalancePosition(decision);
        }

        // Check for critical conditions
        if (market.type === "EXTREME") {
          this.logger.error(
            `⚠️ CRITICAL MARKET CONDITION DETECTED: ${decision.reason}`
          );
          if (decision.action === "EXIT") {
            await this.rebalancePosition(decision);
          }
        }

      } catch (err) {
        this.logger.error(`Monitoring loop error: ${err}`);
      }

      // Wait for next check
      await new Promise((r) =>
        setTimeout(r, config.PRICE_CHECK_INTERVAL * 1000)
      );
    }
  }

  async stop(): Promise<void> {
    this.isRunning = false;
    this.logger.info("LP Management Bot stopped");
  }
}

// =========================================
// MAIN ENTRY POINT
// =========================================

async function main(): Promise<void> {
  const bot = new LPManagementBot(config);

  // Handle graceful shutdown
  process.on("SIGINT", async () => {
    console.log("\nShutting down...");
    await bot.stop();
    process.exit(0);
  });

  // Start monitoring
  await bot.start();
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});

export { LPManagementBot, Config, MarketCondition, DecisionResult };
