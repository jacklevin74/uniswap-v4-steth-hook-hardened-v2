// LP Management Bot - Fixed Pause Check
// SPDX-License-Identifier: MIT

import { ethers } from "ethers";

interface BotConfig {
  RPC_URL: string;
  PRIVATE_KEY: string;
  HOOK_ADDRESS: string;
  ORACLE_ADDRESS: string;
  POSITION_MANAGER_ADDRESS: string;
  DRY_RUN: boolean;
  CHECK_INTERVAL_MS: number;
}

interface MarketCondition {
  volatility: number;
  action: "TIGHTEN" | "MAINTAIN" | "WIDEN" | "EXIT";
  range: string;
  apy: string;
}

class LPManagementBot {
  private provider: ethers.JsonRpcProvider;
  private signer: ethers.Wallet;
  private hookContract: ethers.Contract;
  private oracleContract: ethers.Contract;
  private config: BotConfig;
  private lastRebalanceTime: number = 0;
  private MIN_REBALANCE_INTERVAL_MS = 3600000; // 1 hour

  constructor(config: BotConfig) {
    this.config = config;
    this.provider = new ethers.JsonRpcProvider(config.RPC_URL);
    this.signer = new ethers.Wallet(config.PRIVATE_KEY, this.provider);
    
    // Initialize contracts
    this.hookContract = new ethers.Contract(
      config.HOOK_ADDRESS,
      this.getHookABI(),
      this.signer
    );
    
    this.oracleContract = new ethers.Contract(
      config.ORACLE_ADDRESS,
      this.getOracleABI(),
      this.signer
    );
  }

  /**
   * Main bot loop
   */
  async start(): Promise<void> {
    console.log("🤖 LP Management Bot Started");
    console.log(`📍 Hook: ${this.config.HOOK_ADDRESS}`);
    console.log(`📊 Oracle: ${this.config.ORACLE_ADDRESS}`);
    console.log(`🔄 Check Interval: ${this.config.CHECK_INTERVAL_MS}ms`);
    if (this.config.DRY_RUN) console.log("⚠️  DRY RUN MODE - No actual transactions");
    console.log("─".repeat(60));

    setInterval(() => this.tick(), this.config.CHECK_INTERVAL_MS);
    
    // Initial tick
    await this.tick();
  }

  /**
   * Main tick - check conditions and rebalance if needed
   */
  private async tick(): Promise<void> {
    try {
      // Step 1: Check if protocol is paused
      const isPaused = await this.checkPauseStatus();
      if (isPaused) {
        console.log("⛔ [PAUSE] Protocol is paused. Exiting all positions.");
        await this.executeEmergencyExit();
        return;
      }

      // Step 2: Get current price and volatility
      const priceData = await this.getPriceData();
      if (!priceData) {
        console.log("❌ [ERROR] Failed to get price data. Skipping tick.");
        return;
      }

      // Step 3: Classify market condition
      const condition = this.classifyMarketCondition(priceData);
      console.log(
        `📊 [MARKET] Price: $${priceData.price.toFixed(2)} | Vol: ${condition.volatility.toFixed(2)}% | Action: ${condition.action}`
      );

      // Step 4: Check if rebalance is needed
      const shouldRebalance = await this.shouldRebalance(condition);
      if (!shouldRebalance) {
        console.log("⏳ [SKIP] Not enough time passed or not profitable");
        return;
      }

      // Step 5: Execute rebalancing
      await this.executeRebalancing(condition, priceData);

    } catch (error) {
      console.error("❌ [TICK ERROR]", error);
    }
  }

  /**
   * Check if protocol is paused
   * FIXED: Using paused() not isPaused()
   */
  private async checkPauseStatus(): Promise<boolean> {
    try {
      // Call the correct function name
      const paused = await this.hookContract.paused();
      return paused;
    } catch (error) {
      console.error("❌ [PAUSE CHECK ERROR]", error);
      // Default to safe behavior - treat as paused if check fails
      return true;
    }
  }

  /**
   * Get current price and oracle data
   */
  private async getPriceData(): Promise<{
    price: number;
    oracleDeviation: number;
    staleness: number;
    confidence: boolean;
  } | null> {
    try {
      // Get Chainlink price
      const chainlinkData = await this.oracleContract.getChainlinkPrice();
      const chainlinkPrice = Number(chainlinkData.price) / 1e8; // Normalize

      // Get TWAP price
      const twapData = await this.oracleContract.getTwapPrice();
      const twapPrice = Number(twapData.price) / 1e8; // Normalize

      // Calculate deviation
      const deviation = Math.abs(chainlinkPrice - twapPrice) / chainlinkPrice;
      const deviationPercent = deviation * 100;

      // Check staleness
      const chainlinkTimestamp = Number(chainlinkData.timestamp);
      const currentTime = Math.floor(Date.now() / 1000);
      const staleness = currentTime - chainlinkTimestamp;

      // Determine confidence
      const maxDeviation = 2.5; // 2.5% threshold
      const maxStaleness = 1800; // 30 minutes
      const confidence = deviationPercent < maxDeviation && staleness < maxStaleness;

      return {
        price: chainlinkPrice,
        oracleDeviation: deviationPercent,
        staleness: staleness,
        confidence: confidence,
      };
    } catch (error) {
      console.error("❌ [PRICE DATA ERROR]", error);
      return null;
    }
  }

  /**
   * Classify market condition based on volatility
   */
  private classifyMarketCondition(priceData: any): MarketCondition {
    const volatility = this.calculateVolatility();

    if (volatility < 2 && priceData.oracleDeviation < 0.5) {
      return {
        volatility,
        action: "TIGHTEN",
        range: "±0.5%",
        apy: "0.45%",
      };
    } else if (volatility < 4 && priceData.oracleDeviation < 1.5) {
      return {
        volatility,
        action: "MAINTAIN",
        range: "±2.5%",
        apy: "0.25%",
      };
    } else if (volatility < 8 && priceData.oracleDeviation < 2.4) {
      return {
        volatility,
        action: "WIDEN",
        range: "±5%",
        apy: "0.12%",
      };
    } else {
      return {
        volatility,
        action: "EXIT",
        range: "—",
        apy: "0%",
      };
    }
  }

  /**
   * Calculate 7-day rolling volatility (simplified)
   */
  private calculateVolatility(): number {
    // Placeholder - in production, track historical prices
    // For now, return simulated volatility
    return Math.random() * 10;
  }

  /**
   * Determine if rebalance should execute
   */
  private async shouldRebalance(condition: MarketCondition): Promise<boolean> {
    // Check minimum interval
    const timeSinceLastRebalance = Date.now() - this.lastRebalanceTime;
    if (timeSinceLastRebalance < this.MIN_REBALANCE_INTERVAL_MS) {
      return false;
    }

    // Check profitability (simplified)
    if (condition.action === "EXIT") {
      return true; // Always exit in extreme conditions
    }

    // Check gas price (skip if too expensive)
    const gasPrice = await this.provider.getGasPrice();
    const gasPriceGwei = Number(gasPrice) / 1e9;
    if (gasPriceGwei > 100) {
      console.log("⏳ [GAS] Price too high, skipping rebalance");
      return false;
    }

    return true;
  }

  /**
   * Execute rebalancing with DRY_RUN support
   */
  private async executeRebalancing(
    condition: MarketCondition,
    priceData: any
  ): Promise<void> {
    try {
      if (this.config.DRY_RUN) {
        console.log(`🔄 [DRY-RUN] Would rebalance to ${condition.action}`);
        console.log(`   Range: ${condition.range} | Expected APY: ${condition.apy}`);
        return;
      }

      // In production, execute actual rebalancing
      console.log(`✅ [REBALANCE] Executing ${condition.action}`);

      switch (condition.action) {
        case "TIGHTEN":
          await this.tightenRange();
          break;
        case "MAINTAIN":
          await this.maintainRange();
          break;
        case "WIDEN":
          await this.widenRange();
          break;
        case "EXIT":
          await this.exitPosition();
          break;
      }

      this.lastRebalanceTime = Date.now();
    } catch (error) {
      console.error("❌ [REBALANCE ERROR]", error);
    }
  }

  /**
   * Execute emergency exit
   */
  private async executeEmergencyExit(): Promise<void> {
    try {
      if (this.config.DRY_RUN) {
        console.log("🔄 [DRY-RUN] Would execute emergency exit");
        return;
      }

      console.log("🚨 [EMERGENCY] Exiting all positions");
      await this.exitPosition();
    } catch (error) {
      console.error("❌ [EMERGENCY EXIT ERROR]", error);
    }
  }

  /**
   * Placeholder rebalancing methods
   */
  private async tightenRange(): Promise<void> {
    console.log("  → Tightening range to ±0.5%");
    // Implementation here
  }

  private async maintainRange(): Promise<void> {
    console.log("  → Maintaining range at ±2.5%");
    // Implementation here
  }

  private async widenRange(): Promise<void> {
    console.log("  → Widening range to ±5%");
    // Implementation here
  }

  private async exitPosition(): Promise<void> {
    console.log("  → Exiting position (withdrawing liquidity)");
    // Implementation here
  }

  /**
   * Contract ABIs
   */
  private getHookABI(): string[] {
    return [
      "function paused() public view returns (bool)",
      "function getPosition() public view returns (uint256, uint256, int24, int24)",
      "function rebalance(int24 newTickLower, int24 newTickUpper) external",
    ];
  }

  private getOracleABI(): string[] {
    return [
      "function getChainlinkPrice() public view returns (uint256 price, uint256 timestamp)",
      "function getTwapPrice() public view returns (uint256 price, uint256 timestamp)",
      "function getConsensusPriceWithDeviation() public view returns (uint256 price, uint256 deviation)",
    ];
  }
}

/**
 * Main entry point
 */
async function main(): Promise<void> {
  const config: BotConfig = {
    RPC_URL: process.env.RPC_URL || "https://sepolia.infura.io/v3/YOUR_KEY",
    PRIVATE_KEY: process.env.PRIVATE_KEY || "",
    HOOK_ADDRESS: process.env.HOOK_ADDRESS || "",
    ORACLE_ADDRESS: process.env.ORACLE_ADDRESS || "",
    POSITION_MANAGER_ADDRESS: process.env.POSITION_MANAGER_ADDRESS || "",
    DRY_RUN: process.env.DRY_RUN === "true",
    CHECK_INTERVAL_MS: parseInt(process.env.CHECK_INTERVAL_MS || "300000"), // 5 minutes
  };

  if (!config.PRIVATE_KEY) {
    throw new Error("PRIVATE_KEY not set in environment");
  }

  const bot = new LPManagementBot(config);
  await bot.start();
}

main().catch(console.error);

export { LPManagementBot, BotConfig, MarketCondition };
