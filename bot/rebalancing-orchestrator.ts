/**
 * Rebalancing Orchestrator
 * Coordinates dynamic LP range rebalancing based on market conditions
 * 
 * Workflow:
 * 1. Monitor market conditions (volatility, oracle deviation)
 * 2. Classify market state (Stable/Normal/Volatile/Extreme)
 * 3. Calculate optimal price range
 * 4. Execute rebalancing (remove old → add new)
 * 5. Harvest fees
 * 6. Log transaction details
 */

import { ethers } from "ethers";
import {
  UniswapV4Integration,
  LiquidityOperation,
  PositionData,
} from "./uniswap-v4-integration";

// =========================================
// TYPES & INTERFACES
// =========================================

interface RebalancingStrategy {
  name: "TIGHT" | "NORMAL" | "WIDE" | "EXIT";
  rangePercent: number; // e.g., 0.005 for ±0.5%
  expectedFeeAPY: number;
  riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  minVolumeThreshold: number; // Minimum trading volume to justify rebalance
  maxGasPrice: bigint; // Won't rebalance if gas > this
}

interface RebalancingDecision {
  currentStrategy: RebalancingStrategy;
  newStrategy: RebalancingStrategy;
  shouldRebalance: boolean;
  reason: string;
  estimatedGas: bigint;
  estimatedCost: { gas: bigint; gasPrice: bigint; totalCost: bigint };
  profitabilityScore: number; // 0-1, higher = more profitable
}

interface RebalancingResult {
  success: boolean;
  oldRange: { lower: number; upper: number };
  newRange: { lower: number; upper: number };
  feeHarvested: { token0: bigint; token1: bigint };
  gasCost: bigint;
  txHash: string;
  timestamp: number;
  error?: string;
}

// =========================================
// STRATEGY DEFINITIONS
// =========================================

const STRATEGIES: { [key: string]: RebalancingStrategy } = {
  TIGHT: {
    name: "TIGHT",
    rangePercent: 0.005, // ±0.5%
    expectedFeeAPY: 0.45,
    riskLevel: "LOW",
    minVolumeThreshold: 1000000, // $1M daily volume
    maxGasPrice: ethers.parseUnits("50", "gwei"), // 50 gwei max
  },

  NORMAL: {
    name: "NORMAL",
    rangePercent: 0.025, // ±2.5%
    expectedFeeAPY: 0.25,
    riskLevel: "MEDIUM",
    minVolumeThreshold: 500000, // $500K daily volume
    maxGasPrice: ethers.parseUnits("100", "gwei"),
  },

  WIDE: {
    name: "WIDE",
    rangePercent: 0.05, // ±5%
    expectedFeeAPY: 0.12,
    riskLevel: "HIGH",
    minVolumeThreshold: 100000, // $100K daily volume
    maxGasPrice: ethers.parseUnits("150", "gwei"),
  },

  EXIT: {
    name: "EXIT",
    rangePercent: 0,
    expectedFeeAPY: 0,
    riskLevel: "CRITICAL",
    minVolumeThreshold: 0,
    maxGasPrice: ethers.parseUnits("500", "gwei"), // Unlimited gas for emergency
  },
};

// =========================================
// REBALANCING ORCHESTRATOR CLASS
// =========================================

class RebalancingOrchestrator {
  private v4: UniswapV4Integration;
  private currentStrategy: RebalancingStrategy = STRATEGIES.NORMAL;
  private lastRebalanceTime: number = 0;
  private rebalanceHistory: RebalancingResult[] = [];
  private minRebalanceInterval: number = 3600; // 1 hour minimum

  constructor(v4: UniswapV4Integration) {
    this.v4 = v4;
  }

  // =========================================
  // STRATEGY SELECTION
  // =========================================

  /**
   * Select optimal strategy based on market conditions
   */
  selectStrategy(
    volatility: number,
    deviation: number,
    feedStaleness: number
  ): RebalancingStrategy {
    // Emergency conditions → EXIT
    if (
      deviation > 0.024 || // Oracle deviation > 2.4%
      feedStaleness > 1800 || // Feed stale > 30 min
      volatility > 0.08 // Volatility > 8%
    ) {
      return STRATEGIES.EXIT;
    }

    // Volatile conditions → WIDE
    if (
      volatility > 0.04 || // 4%
      deviation > 0.015 // 1.5%
    ) {
      return STRATEGIES.WIDE;
    }

    // Stable conditions → TIGHT
    if (
      volatility < 0.02 && // < 2%
      deviation < 0.005 // < 0.5%
    ) {
      return STRATEGIES.TIGHT;
    }

    // Default → NORMAL
    return STRATEGIES.NORMAL;
  }

  // =========================================
  // DECISION MAKING
  // =========================================

  /**
   * Decide whether to rebalance
   */
  async shouldRebalance(
    newStrategy: RebalancingStrategy,
    gasPrice: bigint,
    dailyVolume: number
  ): Promise<RebalancingDecision> {
    const now = Math.floor(Date.now() / 1000);
    const timeSinceLastRebalance = now - this.lastRebalanceTime;

    // Check minimum interval
    if (timeSinceLastRebalance < this.minRebalanceInterval) {
      return {
        currentStrategy: this.currentStrategy,
        newStrategy,
        shouldRebalance: false,
        reason: `Not enough time since last rebalance (${(timeSinceLastRebalance / 60).toFixed(0)} min, need ${this.minRebalanceInterval / 60} min)`,
        estimatedGas: BigInt(0),
        estimatedCost: { gas: BigInt(0), gasPrice: BigInt(0), totalCost: BigInt(0) },
        profitabilityScore: 0,
      };
    }

    // Check if strategy changed
    const strategyChanged = newStrategy.name !== this.currentStrategy.name;
    if (!strategyChanged && newStrategy.name !== "EXIT") {
      return {
        currentStrategy: this.currentStrategy,
        newStrategy,
        shouldRebalance: false,
        reason: "No strategy change needed",
        estimatedGas: BigInt(0),
        estimatedCost: { gas: BigInt(0), gasPrice: BigInt(0), totalCost: BigInt(0) },
        profitabilityScore: 0,
      };
    }

    // Check gas price
    if (gasPrice > newStrategy.maxGasPrice) {
      return {
        currentStrategy: this.currentStrategy,
        newStrategy,
        shouldRebalance: false,
        reason: `Gas price too high (${ethers.formatUnits(gasPrice, "gwei")} gwei, max ${ethers.formatUnits(newStrategy.maxGasPrice, "gwei")})`,
        estimatedGas: BigInt(0),
        estimatedCost: { gas: BigInt(0), gasPrice: BigInt(0), totalCost: BigInt(0) },
        profitabilityScore: 0,
      };
    }

    // Check volume
    if (dailyVolume < newStrategy.minVolumeThreshold) {
      return {
        currentStrategy: this.currentStrategy,
        newStrategy,
        shouldRebalance: false,
        reason: `Volume too low ($${(dailyVolume / 1000000).toFixed(1)}M, need $${(newStrategy.minVolumeThreshold / 1000000).toFixed(1)}M)`,
        estimatedGas: BigInt(0),
        estimatedCost: { gas: BigInt(0), gasPrice: BigInt(0), totalCost: BigInt(0) },
        profitabilityScore: 0,
      };
    }

    // Calculate profitability
    const profitabilityScore = this.calculateProfitability(
      this.currentStrategy,
      newStrategy,
      gasPrice
    );

    // Emergency exit always happens
    if (newStrategy.name === "EXIT") {
      return {
        currentStrategy: this.currentStrategy,
        newStrategy,
        shouldRebalance: true,
        reason: "Emergency exit triggered - critical market condition",
        estimatedGas: BigInt(600000), // Remove + exit to stables
        estimatedCost: {
          gas: BigInt(600000),
          gasPrice,
          totalCost: BigInt(600000) * gasPrice,
        },
        profitabilityScore,
      };
    }

    // For other strategies, only rebalance if profitable
    const shouldRebalance = profitabilityScore > 0.5;

    return {
      currentStrategy: this.currentStrategy,
      newStrategy,
      shouldRebalance,
      reason: shouldRebalance
        ? `Rebalance profitable (score: ${profitabilityScore.toFixed(2)})`
        : `Rebalance not profitable (score: ${profitabilityScore.toFixed(2)})`,
      estimatedGas: BigInt(600000), // Estimate for rebalance
      estimatedCost: {
        gas: BigInt(600000),
        gasPrice,
        totalCost: BigInt(600000) * gasPrice,
      },
      profitabilityScore,
    };
  }

  /**
   * Calculate profitability of rebalancing
   * Compares: Expected fee gains - Gas costs
   */
  private calculateProfitability(
    currentStrategy: RebalancingStrategy,
    newStrategy: RebalancingStrategy,
    gasPrice: bigint
  ): number {
    // Simplified profitability calculation
    // In production, this would use actual position data and liquidity amounts

    const feeDiff = newStrategy.expectedFeeAPY - currentStrategy.expectedFeeAPY;
    const gasCostETH = Number(gasPrice * BigInt(600000)) / 1e18;
    const gasCostUSD = gasCostETH * 2000; // Assume ETH = $2000

    // If fee gain > gas cost, profitable
    // Higher fee difference = higher profitability score
    const score = Math.min(1.0, Math.max(0, (feeDiff * 100000 - gasCostUSD) / 1000));

    return score;
  }

  // =========================================
  // REBALANCING EXECUTION
  // =========================================

  /**
   * Execute complete rebalancing workflow
   */
  async executeRebalance(
    volatility: number,
    deviation: number,
    feedStaleness: number
  ): Promise<RebalancingResult> {
    const startTime = Date.now();

    try {
      console.log("🔄 Starting rebalancing workflow...");

      // Step 1: Select new strategy
      const newStrategy = this.selectStrategy(volatility, deviation, feedStaleness);
      console.log(`📊 New strategy: ${newStrategy.name}`);

      // Step 2: Get current pool state
      const poolState = await this.v4.getPoolState();
      const currentPrice = Math.pow(1.0001, poolState.tick);
      console.log(`💹 Current price: $${currentPrice.toFixed(2)}`);

      // Step 3: Get gas price
      const gasPrice = await this.v4.getGasPrice();
      console.log(`⛽ Gas price: ${ethers.formatUnits(gasPrice, "gwei")} gwei`);

      // Step 4: Calculate new range
      const newRange = this.v4.calculateTickRange(
        currentPrice,
        newStrategy.rangePercent
      );
      console.log(`📍 New range: [${newRange.lower}, ${newRange.upper}]`);

      // Step 5: Check if rebalancing is advisable
      const decision = await this.shouldRebalance(newStrategy, gasPrice, 1000000); // Mock volume

      if (!decision.shouldRebalance && newStrategy.name !== "EXIT") {
        return {
          success: false,
          oldRange: { lower: 0, upper: 0 },
          newRange,
          feeHarvested: { token0: BigInt(0), token1: BigInt(0) },
          gasCost: BigInt(0),
          txHash: "",
          timestamp: Math.floor(Date.now() / 1000),
          error: decision.reason,
        };
      }

      // Step 6: Get current positions
      const positions = await this.v4.getUserPositions();
      if (positions.length === 0) {
        throw new Error("No positions found to rebalance");
      }

      const oldPosition = positions[0]; // Assume single position for simplicity
      const oldRange = {
        lower: oldPosition.lowerTick,
        upper: oldPosition.upperTick,
      };

      // Step 7: Execute rebalancing
      let txHash = "";

      if (newStrategy.name === "EXIT") {
        console.log("🚨 Executing emergency exit...");
        // Remove all liquidity
        const result = await this.v4.removeLiquidity(
          oldRange.lower,
          oldRange.upper,
          oldPosition.liquidity
        );
        txHash = result;
      } else {
        console.log("🔄 Rebalancing position...");
        // Rebalance to new range
        const result = await this.v4.rebalancePosition(
          oldRange.lower,
          oldRange.upper,
          oldPosition.liquidity,
          newRange.lower,
          newRange.upper,
          oldPosition.liquidity // Same liquidity, new range
        );
        txHash = result.add;
      }

      // Step 8: Update state
      this.currentStrategy = newStrategy;
      this.lastRebalanceTime = Math.floor(Date.now() / 1000);

      const result: RebalancingResult = {
        success: true,
        oldRange,
        newRange,
        feeHarvested: { token0: BigInt(0), token1: BigInt(0) },
        gasCost: decision.estimatedCost.totalCost,
        txHash,
        timestamp: Math.floor(Date.now() / 1000),
      };

      // Log result
      this.rebalanceHistory.push(result);
      this.logRebalancingResult(result);

      return result;
    } catch (err) {
      console.error("❌ Rebalancing failed:", err);
      return {
        success: false,
        oldRange: { lower: 0, upper: 0 },
        newRange: { lower: 0, upper: 0 },
        feeHarvested: { token0: BigInt(0), token1: BigInt(0) },
        gasCost: BigInt(0),
        txHash: "",
        timestamp: Math.floor(Date.now() / 1000),
        error: String(err),
      };
    }
  }

  // =========================================
  // LOGGING & REPORTING
  // =========================================

  /**
   * Log rebalancing result
   */
  private logRebalancingResult(result: RebalancingResult): void {
    const duration = (Date.now() - result.timestamp * 1000) / 1000;

    console.log(`
╔════════════════════════════════════════╗
║       REBALANCING COMPLETE             ║
╠════════════════════════════════════════╣
║ Status:         ${result.success ? "✅ SUCCESS" : "❌ FAILED"}
║ Old Range:      [${result.oldRange.lower}, ${result.oldRange.upper}]
║ New Range:      [${result.newRange.lower}, ${result.newRange.upper}]
║ Gas Cost:       ${ethers.formatEther(result.gasCost)} ETH
║ Duration:       ${duration.toFixed(0)}s
║ TX Hash:        ${result.txHash?.slice(0, 10)}...
╚════════════════════════════════════════╝
    `);
  }

  /**
   * Get rebalancing history
   */
  getHistory(limit: number = 10): RebalancingResult[] {
    return this.rebalanceHistory.slice(-limit);
  }

  /**
   * Get statistics
   */
  getStatistics(): {
    totalRebalances: number;
    successfulRebalances: number;
    failedRebalances: number;
    totalGasCost: bigint;
    averageGasCost: bigint;
  } {
    const history = this.rebalanceHistory;
    const successful = history.filter((r) => r.success);
    const totalGasCost = history.reduce((sum, r) => sum + r.gasCost, BigInt(0));

    return {
      totalRebalances: history.length,
      successfulRebalances: successful.length,
      failedRebalances: history.length - successful.length,
      totalGasCost,
      averageGasCost:
        history.length > 0 ? totalGasCost / BigInt(history.length) : BigInt(0),
    };
  }
}

// =========================================
// EXPORTS
// =========================================

export {
  RebalancingOrchestrator,
  RebalancingStrategy,
  RebalancingDecision,
  RebalancingResult,
  STRATEGIES,
};
