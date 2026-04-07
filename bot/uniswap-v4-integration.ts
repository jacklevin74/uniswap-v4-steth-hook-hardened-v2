/**
 * Uniswap V4 Integration Module
 * Position management, liquidity operations, and pool interactions
 * 
 * Handles:
 * - Position creation/modification
 * - Liquidity addition/removal
 * - Range rebalancing
 * - Fee harvesting
 * - Hook integration
 */

import { ethers } from "ethers";
import dotenv from "dotenv";

dotenv.config();

// =========================================
// TYPES & INTERFACES
// =========================================

interface PositionData {
  tokenId: bigint;
  lowerTick: number;
  upperTick: number;
  liquidity: bigint;
  feeGrowthInside0: bigint;
  feeGrowthInside1: bigint;
  tokensOwed0: bigint;
  tokensOwed1: bigint;
}

interface LiquidityOperation {
  type: "ADD" | "REMOVE" | "REBALANCE";
  tickLower: number;
  tickUpper: number;
  liquidity: bigint;
  recipient: string;
  deadline: number;
}

interface PoolState {
  sqrtPriceX96: bigint;
  tick: number;
  liquidity: bigint;
  protocolFee: bigint;
  hookFee: bigint;
}

interface SwapData {
  amount0: bigint;
  amount1: bigint;
  swapFee: bigint;
  timestamp: number;
}

// =========================================
// V4 ABIS (Simplified for Key Functions)
// =========================================

const POSITION_MANAGER_ABI = [
  // Position queries
  "function positions(uint256 tokenId) view returns (bytes96)",
  "function balanceOf(address owner) view returns (uint256)",
  "function tokenOfOwnerByIndex(address owner, uint256 index) view returns (uint256)",
  
  // Position modifications
  "function modifyPosition(bytes32 poolId, int24 tickLower, int24 tickUpper, int256 liquidityDelta, bytes calldata hookData) external payable returns (bytes4 selector)",
  
  // Fee harvesting
  "function collect(bytes32 poolId, int24 tickLower, int24 tickUpper, uint128 amount0Max, uint128 amount1Max) external returns (uint128 amount0, uint128 amount1)",
  
  // Swap operations
  "function swap(bytes32 poolId, bool zeroForOne, int256 amountSpecified, uint160 sqrtPriceLimitX96, bytes calldata hookData) external payable returns (int256 amount0, int256 amount1)",
];

const POOL_MANAGER_ABI = [
  // Pool state
  "function getPoolState(bytes32 poolId) view returns (uint160 sqrtPriceX96, int24 tick, uint128 liquidity, uint24 protocolFee, uint24 hookFee)",
  "function getSlot0(bytes32 poolId) view returns (uint160 sqrtPriceX96, int24 tick, uint24 protocolFee, uint24 hookFee)",
  
  // Hook integration
  "function setHookFee(bytes32 poolId, uint24 fee) external",
  "function hookData(bytes32 poolId) view returns (address hook, bytes memory data)",
];

const ORACLE_ABI = [
  "function getSafePrice() view returns (uint256)",
  "function getChainlinkPrice() view returns (uint256)",
  "function getTWAPPrice() view returns (uint256)",
];

// =========================================
// V4 INTEGRATION CLASS
// =========================================

class UniswapV4Integration {
  private provider: ethers.JsonRpcProvider;
  private wallet: ethers.Wallet;
  private positionManager: ethers.Contract;
  private poolManager: ethers.Contract;
  private oracle: ethers.Contract;
  
  private poolId: string;
  private oracleAddress: string;
  private hookAddress: string;
  private positions: Map<number, PositionData> = new Map();

  constructor(
    positionManagerAddress: string,
    poolManagerAddress: string,
    oracleAddress: string,
    hookAddress: string,
    poolId: string
  ) {
    this.provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
    this.wallet = new ethers.Wallet(process.env.PRIVATE_KEY || "", this.provider);
    
    this.positionManager = new ethers.Contract(
      positionManagerAddress,
      POSITION_MANAGER_ABI,
      this.wallet
    );
    
    this.poolManager = new ethers.Contract(
      poolManagerAddress,
      POOL_MANAGER_ABI,
      this.wallet
    );
    
    this.oracle = new ethers.Contract(
      oracleAddress,
      ORACLE_ABI,
      this.provider
    );

    this.poolId = poolId;
    this.oracleAddress = oracleAddress;
    this.hookAddress = hookAddress;
  }

  // =========================================
  // POOL STATE QUERIES
  // =========================================

  /**
   * Get current pool state
   */
  async getPoolState(): Promise<PoolState> {
    try {
      const [sqrtPriceX96, tick, liquidity, protocolFee, hookFee] =
        await this.poolManager.getSlot0(this.poolId);

      return {
        sqrtPriceX96: BigInt(sqrtPriceX96),
        tick: Number(tick),
        liquidity: BigInt(liquidity),
        protocolFee: BigInt(protocolFee),
        hookFee: BigInt(hookFee),
      };
    } catch (err) {
      console.error("Failed to get pool state:", err);
      throw err;
    }
  }

  /**
   * Convert price to tick range
   * Used to translate percentage-based ranges to tick bounds
   */
  priceToTick(price: number, basePrice: number, spacing: number = 1): number {
    const sqrtPrice = Math.sqrt(price / basePrice);
    const tick = Math.log(sqrtPrice) / Math.log(1.0001);
    return Math.round(tick / spacing) * spacing;
  }

  /**
   * Calculate tick range from current price and percentage range
   * Example: currentPrice=2000, range=±2.5% → tick lower/upper bounds
   */
  calculateTickRange(
    currentPrice: number,
    rangePercent: number,
    spacing: number = 1
  ): { lower: number; upper: number } {
    const lowerPrice = currentPrice * (1 - rangePercent);
    const upperPrice = currentPrice * (1 + rangePercent);

    const lowerTick = this.priceToTick(lowerPrice, currentPrice, spacing);
    const upperTick = this.priceToTick(upperPrice, currentPrice, spacing);

    return { lower: lowerTick, upper: upperTick };
  }

  // =========================================
  // ORACLE INTEGRATION
  // =========================================

  /**
   * Get safe price from oracle
   */
  async getSafePrice(): Promise<bigint> {
    try {
      const price = await this.oracle.getSafePrice();
      return BigInt(price);
    } catch (err) {
      console.error("Failed to get safe price:", err);
      throw err;
    }
  }

  /**
   * Check if oracle price is safe for trading
   */
  async isOracleSafe(): Promise<boolean> {
    try {
      const [chainlink, twap] = await Promise.all([
        this.oracle.getChainlinkPrice(),
        this.oracle.getTWAPPrice(),
      ]);

      const deviation = Math.abs(
        (Number(chainlink) - Number(twap)) / Number(chainlink)
      );

      // Safe if deviation < 2.5% (hook's safety threshold)
      return deviation < 0.025;
    } catch (err) {
      console.error("Failed to check oracle safety:", err);
      return false;
    }
  }

  // =========================================
  // POSITION MANAGEMENT
  // =========================================

  /**
   * Get user's LP positions
   */
  async getUserPositions(): Promise<PositionData[]> {
    try {
      const balance = await this.positionManager.balanceOf(this.wallet.address);
      const positions: PositionData[] = [];

      for (let i = 0; i < Number(balance); i++) {
        const tokenId = await this.positionManager.tokenOfOwnerByIndex(
          this.wallet.address,
          i
        );
        const posData = await this.getPositionData(Number(tokenId));
        positions.push(posData);
      }

      return positions;
    } catch (err) {
      console.error("Failed to get user positions:", err);
      return [];
    }
  }

  /**
   * Get detailed position data
   */
  async getPositionData(tokenId: number): Promise<PositionData> {
    try {
      const positionData = await this.positionManager.positions(tokenId);
      
      // Decode packed position data (V4 uses bytes96 encoding)
      // In production, use proper decoding based on V4 spec
      // This is simplified for demonstration
      
      return {
        tokenId: BigInt(tokenId),
        lowerTick: 0, // Would decode from positionData
        upperTick: 0, // Would decode from positionData
        liquidity: BigInt(0), // Would decode from positionData
        feeGrowthInside0: BigInt(0),
        feeGrowthInside1: BigInt(0),
        tokensOwed0: BigInt(0),
        tokensOwed1: BigInt(0),
      };
    } catch (err) {
      console.error(`Failed to get position data for ${tokenId}:`, err);
      throw err;
    }
  }

  /**
   * Check if position is in range
   */
  async isPositionInRange(tokenId: number): Promise<boolean> {
    try {
      const position = await this.getPositionData(tokenId);
      const poolState = await this.getPoolState();

      // Position is in-range if: lowerTick <= currentTick < upperTick
      return (
        position.lowerTick <= poolState.tick &&
        poolState.tick < position.upperTick
      );
    } catch (err) {
      console.error("Failed to check if position in range:", err);
      return false;
    }
  }

  // =========================================
  // LIQUIDITY OPERATIONS
  // =========================================

  /**
   * Add liquidity to a position
   * Used for: initial position creation or adding to existing range
   */
  async addLiquidity(
    tickLower: number,
    tickUpper: number,
    amount0: bigint,
    amount1: bigint,
    minAmount0: bigint = BigInt(0),
    minAmount1: bigint = BigInt(0)
  ): Promise<string> {
    try {
      // Check oracle safety first
      const oracleSafe = await this.isOracleSafe();
      if (!oracleSafe) {
        throw new Error("Oracle deviation too high - unsafe to add liquidity");
      }

      console.log(
        `Adding liquidity: tick range [${tickLower}, ${tickUpper}]`
      );

      // Set deadline (5 minutes from now)
      const deadline = Math.floor(Date.now() / 1000) + 300;

      // Prepare hook data (empty for basic operation)
      const hookData = "0x";

      // Build modifyPosition call
      // In production, calculate actual liquidity delta from amounts
      const liquidityDelta = BigInt(1000000); // Placeholder

      const tx = await this.positionManager.modifyPosition(
        this.poolId,
        tickLower,
        tickUpper,
        liquidityDelta,
        hookData,
        {
          gasLimit: 500000, // Estimate
          gasPrice: await this.provider.getGasPrice(),
        }
      );

      const receipt = await tx.wait();
      console.log(`✓ Liquidity added: ${receipt?.transactionHash}`);

      return receipt?.transactionHash || "";
    } catch (err) {
      console.error("Failed to add liquidity:", err);
      throw err;
    }
  }

  /**
   * Remove liquidity from a position
   * Used for: position reduction or closing
   */
  async removeLiquidity(
    tickLower: number,
    tickUpper: number,
    liquidity: bigint,
    minAmount0: bigint = BigInt(0),
    minAmount1: bigint = BigInt(0)
  ): Promise<string> {
    try {
      console.log(
        `Removing liquidity: ${liquidity} from [${tickLower}, ${tickUpper}]`
      );

      const deadline = Math.floor(Date.now() / 1000) + 300;
      const hookData = "0x";

      // Negative liquidity = removal
      const liquidityDelta = -liquidity;

      const tx = await this.positionManager.modifyPosition(
        this.poolId,
        tickLower,
        tickUpper,
        liquidityDelta,
        hookData,
        {
          gasLimit: 500000,
          gasPrice: await this.provider.getGasPrice(),
        }
      );

      const receipt = await tx.wait();
      console.log(`✓ Liquidity removed: ${receipt?.transactionHash}`);

      return receipt?.transactionHash || "";
    } catch (err) {
      console.error("Failed to remove liquidity:", err);
      throw err;
    }
  }

  /**
   * Rebalance position to new tick range
   * Steps: Remove from old range → Add to new range
   */
  async rebalancePosition(
    oldTickLower: number,
    oldTickUpper: number,
    oldLiquidity: bigint,
    newTickLower: number,
    newTickUpper: number,
    newLiquidity: bigint
  ): Promise<{ remove: string; add: string }> {
    try {
      console.log("Rebalancing position...");

      // Step 1: Remove from old range
      const removeTx = await this.removeLiquidity(
        oldTickLower,
        oldTickUpper,
        oldLiquidity
      );

      // Step 2: Harvest fees before adding new position
      await this.harvestFees(oldTickLower, oldTickUpper);

      // Step 3: Add to new range
      const addTx = await this.addLiquidity(
        newTickLower,
        newTickUpper,
        BigInt(0), // Amounts will be determined by swap
        BigInt(0)
      );

      console.log(`✓ Rebalance complete`);

      return { remove: removeTx, add: addTx };
    } catch (err) {
      console.error("Failed to rebalance position:", err);
      throw err;
    }
  }

  // =========================================
  // FEE HARVESTING
  // =========================================

  /**
   * Harvest accumulated fees from position
   */
  async harvestFees(
    tickLower: number,
    tickUpper: number
  ): Promise<{ amount0: bigint; amount1: bigint }> {
    try {
      console.log(
        `Harvesting fees from [${tickLower}, ${tickUpper}]`
      );

      // Claim all fees (max uint128)
      const maxUint128 = (BigInt(2) ** BigInt(128)) - BigInt(1);

      const tx = await this.positionManager.collect(
        this.poolId,
        tickLower,
        tickUpper,
        maxUint128,
        maxUint128
      );

      const receipt = await tx.wait();
      
      // Parse collected amounts from receipt
      // In production, decode event logs to get actual amounts
      console.log(`✓ Fees harvested: ${receipt?.transactionHash}`);

      return {
        amount0: BigInt(0), // Would extract from event
        amount1: BigInt(0),
      };
    } catch (err) {
      console.error("Failed to harvest fees:", err);
      throw err;
    }
  }

  // =========================================
  // SWAP OPERATIONS (For Rebalancing)
  // =========================================

  /**
   * Swap tokens to adjust token ratio before rebalancing
   * Example: If position needs more token0, swap token1 for token0
   */
  async swap(
    zeroForOne: boolean,
    amountIn: bigint,
    minAmountOut: bigint = BigInt(0)
  ): Promise<string> {
    try {
      console.log(
        `Swapping: ${zeroForOne ? "token0->token1" : "token1->token0"}`
      );

      const deadline = Math.floor(Date.now() / 1000) + 300;
      const hookData = "0x";

      // sqrtPriceLimitX96: no price limit (will use hook protection)
      const sqrtPriceLimitX96 = BigInt(0);

      const tx = await this.positionManager.swap(
        this.poolId,
        zeroForOne,
        amountIn,
        sqrtPriceLimitX96,
        hookData
      );

      const receipt = await tx.wait();
      console.log(`✓ Swap executed: ${receipt?.transactionHash}`);

      return receipt?.transactionHash || "";
    } catch (err) {
      console.error("Failed to swap:", err);
      throw err;
    }
  }

  // =========================================
  // GAS ESTIMATION & OPTIMIZATION
  // =========================================

  /**
   * Estimate gas for liquidity operation
   */
  async estimateGas(operation: LiquidityOperation): Promise<bigint> {
    try {
      let gasEstimate: bigint;

      if (operation.type === "ADD") {
        gasEstimate = BigInt(350000); // Typical add liquidity
      } else if (operation.type === "REMOVE") {
        gasEstimate = BigInt(250000); // Typical remove liquidity
      } else {
        // REBALANCE = remove + add
        gasEstimate = BigInt(600000);
      }

      return gasEstimate;
    } catch (err) {
      console.error("Failed to estimate gas:", err);
      return BigInt(1000000); // Safety estimate
    }
  }

  /**
   * Get current gas price
   */
  async getGasPrice(): Promise<bigint> {
    try {
      const feeData = await this.provider.getFeeData();
      return feeData.gasPrice || BigInt(0);
    } catch (err) {
      console.error("Failed to get gas price:", err);
      return BigInt(0);
    }
  }

  /**
   * Calculate transaction cost
   */
  async estimateTxCost(
    operation: LiquidityOperation
  ): Promise<{ gas: bigint; gasPrice: bigint; totalCost: bigint }> {
    const gas = await this.estimateGas(operation);
    const gasPrice = await this.getGasPrice();
    const totalCost = gas * gasPrice;

    return { gas, gasPrice, totalCost };
  }

  // =========================================
  // HOOK INTEGRATION
  // =========================================

  /**
   * Check hook status (paused?)
   */
  async isHookPaused(): Promise<boolean> {
    try {
      const hookContract = new ethers.Contract(
        this.hookAddress,
        ["function paused() view returns (bool)"],
        this.provider
      );

      return await hookContract.paused();
    } catch (err) {
      console.error("Failed to check hook status:", err);
      return false;
    }
  }

  /**
   * Wait for hook to be unpaused (with timeout)
   */
  async waitForHookUnpaused(maxWaitSeconds: number = 600): Promise<boolean> {
    const startTime = Date.now();

    while (Date.now() - startTime < maxWaitSeconds * 1000) {
      const paused = await this.isHookPaused();
      if (!paused) {
        return true;
      }
      console.log("Hook still paused... waiting 30 seconds");
      await new Promise((r) => setTimeout(r, 30000));
    }

    console.error("Hook did not unpause within timeout");
    return false;
  }

  // =========================================
  // UTILITY FUNCTIONS
  // =========================================

  /**
   * Format position range for logging
   */
  formatRange(tickLower: number, tickUpper: number): string {
    const priceLower = Math.pow(1.0001, tickLower);
    const priceUpper = Math.pow(1.0001, tickUpper);
    return `[${priceLower.toFixed(2)} - ${priceUpper.toFixed(2)}]`;
  }

  /**
   * Log position state
   */
  async logPositionState(): Promise<void> {
    const positions = await this.getUserPositions();
    const poolState = await this.getPoolState();

    console.log(`\n=== Position State ===`);
    console.log(`Current Tick: ${poolState.tick}`);
    console.log(`Pool Liquidity: ${poolState.liquidity}`);
    console.log(`Positions: ${positions.length}`);

    for (const pos of positions) {
      const inRange = await this.isPositionInRange(Number(pos.tokenId));
      console.log(
        `  Token #${pos.tokenId}: ${this.formatRange(
          pos.lowerTick,
          pos.upperTick
        )} ${inRange ? "[IN RANGE]" : "[OUT OF RANGE]"}`
      );
    }
  }
}

// =========================================
// EXPORTS
// =========================================

export {
  UniswapV4Integration,
  PositionData,
  LiquidityOperation,
  PoolState,
  SwapData,
};
