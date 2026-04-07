# Dynamic Capital Reallocation & Gas Optimization
**Intelligent Capital Allocation Across Multi-Chain Infrastructure**

**Version:** V2  
**Last Updated:** 2026-04-06  
**Status:** ✅ Ready for Implementation

---

## 📋 Table of Contents

1. [Reallocation Strategy](#reallocation-strategy)
2. [Gas Monitoring](#gas-monitoring)
3. [Yield Tracking](#yield-tracking)
4. [Dynamic Allocation Algorithm](#dynamic-allocation-algorithm)
5. [Bridge Optimization](#bridge-optimization)
6. [Capital Movement Triggers](#capital-movement-triggers)
7. [Profitability Calculations](#profitability-calculations)
8. [Automated Reallocation](#automated-reallocation)

---

## 🎯 Reallocation Strategy

### Core Principles

```typescript
// bot/allocation/AllocationStrategy.ts

export enum AllocationStrategy {
    // Passive strategies
    EQUAL_WEIGHT = "equal_weight",           // 25/25/25/25
    RISK_PARITY = "risk_parity",            // Weight by inverse volatility
    
    // Active strategies
    APY_TRACKING = "apy_tracking",          // Weight by expected APY
    GAS_OPTIMIZED = "gas_optimized",        // Minimize total gas spend
    YIELD_FIRST = "yield_first",            // Maximize absolute yield
    
    // Hybrid strategies
    APY_WITH_GAS = "apy_with_gas",          // APY adjusted for gas costs
    CAPITAL_EFFICIENCY = "capital_efficiency", // Maximize risk-adj returns
}

export interface AllocationConfig {
    strategy: AllocationStrategy;
    rebalanceFrequency: number;             // Hours
    minRebalanceAmount: bigint;             // Min amount to trigger
    minAPYDifference: number;               // % difference to trigger
    maxDeviation: number;                   // % from target allocation
    considerGasCosts: boolean;
    considerBridgeFees: boolean;
}
```

### Allocation Decision Framework

```
┌─────────────────────────────────────────────────────┐
│ CURRENT STATE                                       │
├─────────────────────────────────────────────────────┤
│ Ethereum:  $100k (Gas: 150 Gwei)  APY: 2.0%        │
│ Arbitrum:  $150k (Gas: 0.5 Gwei)  APY: 4.5%        │
│ Optimism:  $120k (Gas: 0.8 Gwei)  APY: 4.0%        │
│ Base:      $ 80k (Gas: 0.6 Gwei)  APY: 3.8%        │
│ Total:     $450k                                     │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│ ANALYSIS                                            │
├─────────────────────────────────────────────────────┤
│ Ethereum gas too high (150 Gwei)                    │
│ → Cost per transaction: ~$2000                      │
│ → Monthly drag: ~$60k (13% of APY)                  │
│                                                      │
│ Arbitrum yield highest (4.5%)                       │
│ → Cost per transaction: ~$0.20                      │
│ → Monthly drag: ~$6                                 │
│                                                      │
│ Opportunity: Shift $50k from ETH → ARB              │
│ → Gain: +0.25% APY ($112.50/month)                 │
│ → Cost: -$20 bridge fee                             │
│ → Net: +$92.50/month benefit                        │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│ DECISION: REALLOCATE                                │
├─────────────────────────────────────────────────────┤
│ Action: Move $50k ETH → Arbitrum                    │
│ Expected Improvement: +0.25% monthly yield          │
│ Risk: Bridge liquidity, execution slippage          │
│ Timeline: Execute over 4 transactions               │
│ Status: APPROVED - Expected ROI in 1 week           │
└─────────────────────────────────────────────────────┘
```

---

## 📊 Gas Monitoring

### Real-Time Gas Price Tracking

```typescript
// bot/gas/GasMonitor.ts

export interface GasMetrics {
    chainId: number;
    name: string;
    
    // Current gas
    gasPrice: bigint;              // Gwei
    baseFee: bigint;
    priorityFee: bigint;
    
    // Cost estimates
    swapGasCost: bigint;           // ETH for swap
    rebalanceGasCost: bigint;      // ETH for rebalance
    harvestGasCost: bigint;        // ETH for harvest
    
    // Trends
    avgGasPrice24h: bigint;
    avgGasPrice7d: bigint;
    peakGasPrice24h: bigint;
    
    // Status
    status: "cheap" | "normal" | "expensive" | "critical";
    costPercentageOfAPY: number;   // % of annual yield consumed by gas
}

export class GasMonitor {
    private gasHistory: Map<number, GasMetrics[]> = new Map();
    
    async getGasMetrics(chainId: number): Promise<GasMetrics> {
        const provider = await this.rpcProvider.getProvider(chainId);
        const feeData = await provider.getFeeData();
        
        // Get gas prices
        const gasPrice = feeData.gasPrice || 0n;
        const baseFee = feeData.maxFeePerGas || 0n;
        const priorityFee = feeData.maxPriorityFeePerGas || 0n;
        
        // Estimate costs
        const swapGasCost = gasPrice * BigInt(150000); // Typical swap: 150k gas
        const rebalanceGasCost = gasPrice * BigInt(300000); // Rebalance: 300k gas
        const harvestGasCost = gasPrice * BigInt(100000); // Harvest: 100k gas
        
        // Get historical averages
        const history = this.gasHistory.get(chainId) || [];
        const avg24h = this.getAverageGasPrice(history, 24);
        const avg7d = this.getAverageGasPrice(history, 7 * 24);
        const peak24h = this.getPeakGasPrice(history, 24);
        
        // Determine status
        let status: "cheap" | "normal" | "expensive" | "critical";
        if (gasPrice < avg24h * 0.7n) {
            status = "cheap";
        } else if (gasPrice < avg24h) {
            status = "normal";
        } else if (gasPrice < avg24h * 1.5n) {
            status = "expensive";
        } else {
            status = "critical";
        }
        
        // Calculate cost as % of APY
        const chainConfig = SUPPORTED_CHAINS[chainId];
        const estimatedMonthlyAPY = this.getEstimatedAPY(chainId) / 12;
        const monthlyGasCost = (swapGasCost * 4n) / 1e18n; // 4 swaps per month
        const costPercentage = (Number(monthlyGasCost) / Number(estimatedMonthlyAPY)) * 100;
        
        const metrics: GasMetrics = {
            chainId,
            name: chainConfig.name,
            gasPrice,
            baseFee,
            priorityFee,
            swapGasCost,
            rebalanceGasCost,
            harvestGasCost,
            avgGasPrice24h: avg24h,
            avgGasPrice7d: avg7d,
            peakGasPrice24h: peak24h,
            status,
            costPercentageOfAPY: costPercentage,
        };
        
        // Record in history
        if (!this.gasHistory.has(chainId)) {
            this.gasHistory.set(chainId, []);
        }
        this.gasHistory.get(chainId)!.push({
            ...metrics,
            gasPrice: gasPrice, // Record at this point in time
        });
        
        return metrics;
    }
    
    /// Check if gas is too high to operate
    async isGasTooHigh(chainId: number): Promise<boolean> {
        const metrics = await this.getGasMetrics(chainId);
        
        // If cost is >20% of APY, consider gas too high
        return metrics.costPercentageOfAPY > 20;
    }
    
    /// Find cheapest chain for operation
    async findCheapestChain(): Promise<number> {
        const chains = [1, 42161, 10, 8453]; // ETH, ARB, OPT, BASE
        let cheapestChain = chains[0];
        let lowestCost = Number.MAX_SAFE_INTEGER;
        
        for (const chainId of chains) {
            const metrics = await this.getGasMetrics(chainId);
            const effectiveCost = metrics.costPercentageOfAPY;
            
            if (effectiveCost < lowestCost) {
                lowestCost = effectiveCost;
                cheapestChain = chainId;
            }
        }
        
        return cheapestChain;
    }
    
    /// Display gas dashboard
    async displayGasDashboard(): Promise<void> {
        const chains = [1, 42161, 10, 8453];
        
        console.clear();
        console.log(`
╔══════════════════════════════════════════════════════════════╗
║            Multi-Chain Gas Price Dashboard                   ║
║                ${new Date().toLocaleString()}            ║
╚══════════════════════════════════════════════════════════════╝
        `);
        
        for (const chainId of chains) {
            const metrics = await this.getGasMetrics(chainId);
            const gasPriceGwei = Number(ethers.formatUnits(metrics.gasPrice, 9));
            const swapCostEth = Number(ethers.formatEther(metrics.swapGasCost));
            
            console.log(`
┌──────────────────────────────────────────────────────────────┐
│ ${metrics.name.padEnd(54)}                │
├──────────────────────────────────────────────────────────────┤
│ Gas Price:           ${gasPriceGwei.toFixed(1).padStart(42)} Gwei     │
│ 24h Avg:             ${Number(ethers.formatUnits(metrics.avgGasPrice24h, 9)).toFixed(1).padStart(42)} Gwei     │
│ 24h Peak:            ${Number(ethers.formatUnits(metrics.peakGasPrice24h, 9)).toFixed(1).padStart(42)} Gwei     │
│ Status:              ${metrics.status.toUpperCase().padStart(41)}      │
│                                                               │
│ Swap Cost:           ${swapCostEth.toFixed(4).padStart(39)} ETH      │
│ Cost % of APY:       ${metrics.costPercentageOfAPY.toFixed(1).padStart(40)}%      │
│                                                               │
│ Recommendation:      ${this.getRecommendation(metrics).padStart(40)}  │
└──────────────────────────────────────────────────────────────┘
            `);
        }
    }
    
    private getRecommendation(metrics: GasMetrics): string {
        if (metrics.status === "cheap") {
            return "Execute operations NOW";
        } else if (metrics.status === "normal") {
            return "Safe to execute";
        } else if (metrics.status === "expensive") {
            return "Wait for cheaper gas";
        } else {
            return "DEFER all operations";
        }
    }
}
```

---

## 📈 Yield Tracking

### Real-Time APY Measurement

```typescript
// bot/yield/YieldTracker.ts

export interface ChainYield {
    chainId: number;
    name: string;
    
    // Position data
    tvl: bigint;
    positionSize: bigint;
    
    // Yield data
    feeCollected24h: bigint;
    feeCollected7d: bigint;
    feeCollected30d: bigint;
    
    // APY calculations
    apy24h: number;            // Extrapolated APY from 24h
    apy7d: number;             // Extrapolated APY from 7 days
    apy30d: number;            // Most reliable (30 day average)
    
    // Adjusted APY (accounting for gas)
    netAPY: number;            // APY after gas costs
    gasAdjustedAPY: number;
    
    // Status
    status: "excellent" | "good" | "fair" | "poor";
}

export class YieldTracker {
    private yieldHistory: Map<number, ChainYield[]> = new Map();
    
    async trackYield(chainId: number): Promise<ChainYield> {
        const vault = this.getVault(chainId);
        const gasMonitor = this.gasMonitor;
        
        // Get position data
        const tvl = await vault.getTotalAssets();
        const positionSize = await vault.getPositionValue();
        
        // Get fees collected
        const feeCollected = await vault.getUnharvestedFees();
        
        // Update history
        if (!this.yieldHistory.has(chainId)) {
            this.yieldHistory.set(chainId, []);
        }
        
        const history = this.yieldHistory.get(chainId)!;
        
        // Calculate yields
        const fee24h = this.calculateRecentFees(history, 24);
        const fee7d = this.calculateRecentFees(history, 7 * 24);
        const fee30d = this.calculateRecentFees(history, 30 * 24);
        
        // Calculate APY
        const apy24h = (Number(fee24h) / Number(tvl)) * 365 * 100;
        const apy7d = (Number(fee7d) / Number(tvl)) * 52 * 100;
        const apy30d = (Number(fee30d) / Number(tvl)) * 12 * 100;
        
        // Get gas costs
        const gasMetrics = await gasMonitor.getGasMetrics(chainId);
        const monthlyGasCost = this.estimateMonthlyGasCost(chainId);
        const gasAdjustedAPY = apy30d - (monthlyGasCost / Number(tvl)) * 100;
        
        // Determine status
        let status: "excellent" | "good" | "fair" | "poor";
        if (apy30d > 10) {
            status = "excellent";
        } else if (apy30d > 5) {
            status = "good";
        } else if (apy30d > 2) {
            status = "fair";
        } else {
            status = "poor";
        }
        
        const yieldData: ChainYield = {
            chainId,
            name: SUPPORTED_CHAINS[chainId].name,
            tvl,
            positionSize,
            feeCollected24h: fee24h,
            feeCollected7d: fee7d,
            feeCollected30d: fee30d,
            apy24h,
            apy7d,
            apy30d,
            netAPY: apy30d,
            gasAdjustedAPY,
            status,
        };
        
        history.push(yieldData);
        
        // Keep only last 30 days
        if (history.length > 30 * 24) {
            history.shift();
        }
        
        return yieldData;
    }
    
    /// Get yield comparison across all chains
    async compareYields(): Promise<ChainYield[]> {
        const chains = [1, 42161, 10, 8453];
        const yields: ChainYield[] = [];
        
        for (const chainId of chains) {
            const yieldData = await this.trackYield(chainId);
            yields.push(yieldData);
        }
        
        // Sort by APY descending
        return yields.sort((a, b) => b.apy30d - a.apy30d);
    }
}
```

---

## 🔄 Dynamic Allocation Algorithm

### Intelligent Capital Rebalancing

```typescript
// bot/allocation/DynamicAllocator.ts

export class DynamicAllocator {
    async calculateOptimalAllocation(): Promise<AllocationPlan> {
        // Step 1: Gather current data
        const yieldData = await this.yieldTracker.compareYields();
        const gasMetrics = await Promise.all([1, 42161, 10, 8453].map(
            chainId => this.gasMonitor.getGasMetrics(chainId)
        ));
        const currentAllocation = await this.getCurrentAllocation();
        
        // Step 2: Score each chain
        const scores = this.scoreChains(yieldData, gasMetrics);
        
        // Step 3: Calculate optimal weights
        const optimalWeights = this.calculateWeights(scores);
        
        // Step 4: Plan movements
        const movements = this.planMovements(
            currentAllocation,
            optimalWeights
        );
        
        // Step 5: Validate and estimate costs
        const plan = await this.validateAndEstimateCosts(movements);
        
        return plan;
    }
    
    /// Score each chain (0-100)
    private scoreChains(
        yields: ChainYield[],
        gasMetrics: GasMetrics[]
    ): Map<number, number> {
        const scores = new Map<number, number>();
        
        // Find max APY for normalization
        const maxAPY = Math.max(...yields.map(y => y.apy30d));
        
        for (const yieldData of yields) {
            // Score based on yield (0-70 points)
            const yieldScore = (yieldData.apy30d / maxAPY) * 70;
            
            // Find corresponding gas metrics
            const gas = gasMetrics.find(g => g.chainId === yieldData.chainId);
            
            // Score based on gas efficiency (0-30 points)
            let gasScore = 30;
            if (gas) {
                if (gas.status === "expensive" || gas.status === "critical") {
                    gasScore = 5;
                } else if (gas.status === "normal") {
                    gasScore = 20;
                } else if (gas.status === "cheap") {
                    gasScore = 30;
                }
            }
            
            const totalScore = yieldScore + gasScore;
            scores.set(yieldData.chainId, totalScore);
        }
        
        return scores;
    }
    
    /// Calculate optimal allocation weights
    private calculateWeights(scores: Map<number, number>): Map<number, number> {
        const weights = new Map<number, number>();
        const totalScore = Array.from(scores.values()).reduce((a, b) => a + b, 0);
        
        for (const [chainId, score] of scores) {
            const weight = score / totalScore;
            weights.set(chainId, weight);
        }
        
        return weights;
    }
    
    /// Plan capital movements
    private planMovements(
        current: Map<number, bigint>,
        optimal: Map<number, number>
    ): Movement[] {
        const movements: Movement[] = [];
        const totalCapital = Array.from(current.values()).reduce((a, b) => a + b, 0n);
        
        for (const [chainId, optimalWeight] of optimal) {
            const optimalAmount = (totalCapital * BigInt(Math.floor(optimalWeight * 10000))) / 10000n;
            const currentAmount = current.get(chainId) || 0n;
            
            if (optimalAmount > currentAmount) {
                // Need to move capital TO this chain
                movements.push({
                    type: "deposit",
                    sourceChain: 1, // Move from Ethereum
                    targetChain: chainId,
                    amount: optimalAmount - currentAmount,
                });
            } else if (optimalAmount < currentAmount) {
                // Need to move capital FROM this chain
                movements.push({
                    type: "withdraw",
                    sourceChain: chainId,
                    targetChain: 1, // Move to Ethereum
                    amount: currentAmount - optimalAmount,
                });
            }
        }
        
        return movements;
    }
    
    /// Validate movements and estimate costs
    private async validateAndEstimateCosts(
        movements: Movement[]
    ): Promise<AllocationPlan> {
        let totalCost = 0n;
        let totalBridgeFees = 0n;
        let estimatedTimeMinutes = 0;
        
        for (const movement of movements) {
            // Estimate gas cost
            const gasCost = await this.estimateGasCost(movement);
            totalCost += gasCost;
            
            // Estimate bridge fee
            const bridgeFee = await this.estimateBridgeFee(movement);
            totalBridgeFees += bridgeFee;
            
            // Estimate execution time
            estimatedTimeMinutes += movement.type === "deposit" ? 30 : 20;
        }
        
        return {
            movements,
            totalGasCost: totalCost,
            totalBridgeFees,
            estimatedExecutionTime: estimatedTimeMinutes,
            expectedBenefit: await this.calculateExpectedBenefit(movements),
            roi: this.calculateROI(totalCost + totalBridgeFees),
        };
    }
}

interface AllocationPlan {
    movements: Movement[];
    totalGasCost: bigint;
    totalBridgeFees: bigint;
    estimatedExecutionTime: number;
    expectedBenefit: number;
    roi: number; // % of investment returned per month
}

interface Movement {
    type: "deposit" | "withdraw";
    sourceChain: number;
    targetChain: number;
    amount: bigint;
}
```

---

## 🌉 Bridge Optimization

### Smart Bridge Selection

```typescript
// bot/bridge/BridgeOptimizer.ts

export class BridgeOptimizer {
    async selectOptimalBridge(
        sourceChain: number,
        targetChain: number,
        amount: bigint
    ): Promise<BridgeOption> {
        const options = await this.getBridgeOptions(
            sourceChain,
            targetChain,
            amount
        );
        
        // Score by: speed, cost, liquidity
        const scored = options.map(opt => ({
            option: opt,
            score: this.scoreBridge(opt),
        }));
        
        // Return best option
        return scored.sort((a, b) => b.score - a.score)[0].option;
    }
    
    private getBridgeOptions(
        sourceChain: number,
        targetChain: number,
        amount: bigint
    ): Promise<BridgeOption[]> {
        const options: BridgeOption[] = [];
        
        if (sourceChain === 1 && targetChain === 42161) {
            // Ethereum to Arbitrum
            options.push({
                name: "Arbitrum Retryable",
                fee: (amount * 5n) / 10000n, // 0.05%
                speed: "6-12 hours",
                liquidity: "Excellent",
                minAmount: 0n,
            },
            {
                name: "Stargate",
                fee: (amount * 8n) / 10000n, // 0.08%
                speed: "1-5 minutes",
                liquidity: "Good",
                minAmount: ethers.parseEther("1"),
            },
            {
                name: "Across",
                fee: (amount * 1n) / 1000n, // 0.1%
                speed: "2-10 minutes",
                liquidity: "Good",
                minAmount: 0n,
            });
        }
        
        // Similar options for other routes...
        
        return Promise.resolve(options);
    }
    
    private scoreBridge(option: BridgeOption): number {
        let score = 0;
        
        // Fee score (lower is better, 0-30 points)
        if (option.fee < ethers.parseEther("0.01")) score += 30;
        else if (option.fee < ethers.parseEther("0.05")) score += 25;
        else score += 15;
        
        // Speed score (0-40 points)
        if (option.speed === "1-5 minutes") score += 40;
        else if (option.speed === "6-12 hours") score += 20;
        else score += 30;
        
        // Liquidity score (0-30 points)
        if (option.liquidity === "Excellent") score += 30;
        else if (option.liquidity === "Good") score += 25;
        else score += 15;
        
        return score;
    }
}

interface BridgeOption {
    name: string;
    fee: bigint;
    speed: string;
    liquidity: string;
    minAmount: bigint;
}
```

---

## ⚡ Capital Movement Triggers

### Automatic Reallocation Conditions

```typescript
// bot/allocation/ReallocationTriggers.ts

export class ReallocationTriggers {
    async checkTriggers(): Promise<ReallocationSignal | null> {
        const checks = [
            await this.checkGasPriceTrigger(),
            await this.checkAPYDifferenceTrigger(),
            await this.checkVolumeShiftTrigger(),
            await this.checkRiskTrigger(),
        ];
        
        // Return first triggered signal
        return checks.find(c => c !== null) || null;
    }
    
    /// Trigger 1: Gas prices too high on Ethereum
    private async checkGasPriceTrigger(): Promise<ReallocationSignal | null> {
        const ethMetrics = await this.gasMonitor.getGasMetrics(1);
        
        // If gas is >100 Gwei AND cost is >10% of APY
        if (
            Number(ethers.formatUnits(ethMetrics.gasPrice, 9)) > 100 &&
            ethMetrics.costPercentageOfAPY > 10
        ) {
            const ethBalance = await this.getCurrentAllocation(1);
            const moveAmount = (ethBalance * 30n) / 100n; // Move 30% to L2
            
            return {
                type: "gas_spike",
                severity: "high",
                action: "Move liquidity from Ethereum to L2",
                amount: moveAmount,
                estimatedSavings: ethMetrics.costPercentageOfAPY * 0.3,
            };
        }
        
        return null;
    }
    
    /// Trigger 2: APY difference > threshold
    private async checkAPYDifferenceTrigger(): Promise<ReallocationSignal | null> {
        const yields = await this.yieldTracker.compareYields();
        
        // Sort by APY
        yields.sort((a, b) => b.apy30d - a.apy30d);
        
        const highestAPY = yields[0].apy30d;
        const lowestAPY = yields[yields.length - 1].apy30d;
        const difference = highestAPY - lowestAPY;
        
        // If difference > 2% (threshold)
        if (difference > 2.0) {
            const worstAllocation = await this.getCurrentAllocation(
                yields[yields.length - 1].chainId
            );
            const moveAmount = (worstAllocation * 25n) / 100n; // Move 25%
            
            return {
                type: "apy_difference",
                severity: "medium",
                action: `Move from ${yields[yields.length - 1].name} to ${yields[0].name}`,
                amount: moveAmount,
                estimatedSavings: difference * 0.25, // Expected APY gain from 25% moved
            };
        }
        
        return null;
    }
    
    /// Trigger 3: Volume shift detected
    private async checkVolumeShiftTrigger(): Promise<ReallocationSignal | null> {
        // Check if trading volume shifted significantly
        const volumes = await this.getPoolVolumes();
        
        // If volume shifted >20% to another chain
        const volumeShift = this.calculateVolumeShift(volumes);
        if (volumeShift.percentage > 20) {
            return {
                type: "volume_shift",
                severity: "low",
                action: `Allocate more to ${volumeShift.highestVolumeChain}`,
                amount: 0n, // Manual review suggested
                estimatedSavings: 0.5, // Estimated 0.5% APY improvement
            };
        }
        
        return null;
    }
    
    /// Trigger 4: Risk-based reallocation
    private async checkRiskTrigger(): Promise<ReallocationSignal | null> {
        // Check validator health, bridge status, etc
        const risks = await this.assessChainRisks();
        
        for (const risk of risks) {
            if (risk.score > 70) { // High risk
                const allocation = await this.getCurrentAllocation(risk.chainId);
                const moveAmount = (allocation * 50n) / 100n; // Move 50% away
                
                return {
                    type: "risk_increase",
                    severity: "critical",
                    action: `De-risk by moving 50% from chain ${risk.chainId}`,
                    amount: moveAmount,
                    estimatedSavings: 0, // Safety-focused, not yield-focused
                };
            }
        }
        
        return null;
    }
}

interface ReallocationSignal {
    type: string;
    severity: "low" | "medium" | "high" | "critical";
    action: string;
    amount: bigint;
    estimatedSavings: number;
}
```

---

## 💰 Profitability Calculations

### Real Return After All Costs

```typescript
// bot/analytics/ProfitabilityCalculator.ts

export class ProfitabilityCalculator {
    async calculateNetProfitability(
        chainId: number,
        monthsProjed: number = 12
    ): Promise<ProfitabilityReport> {
        const yieldData = await this.yieldTracker.trackYield(chainId);
        const gasMetrics = await this.gasMonitor.getGasMetrics(chainId);
        
        // Base calculations
        const grossAPY = yieldData.apy30d;
        const monthlyGrossAPY = grossAPY / 12;
        const monthlyGrossYield = (yieldData.tvl * BigInt(Math.floor(monthlyGrossAPY * 10000))) / 10000n / 100n;
        
        // Costs
        const monthlyGasCost = this.estimateMonthlyGasCost(chainId);
        const managementFee = (yieldData.tvl * 100n) / 1000000n; // 1% annual / 12
        const performanceFeeEstimate = (monthlyGrossYield * 200n) / 10000n; // 20% of profit
        
        // Net
        const monthlyNetYield = monthlyGrossYield - monthlyGasCost - managementFee - performanceFeeEstimate;
        const netAPY = (Number(monthlyNetYield) / Number(yieldData.tvl)) * 100 * 12;
        
        // Projections
        let projectedYield = 0n;
        let projectedCosts = 0n;
        for (let i = 0; i < monthsProjed; i++) {
            projectedYield += monthlyNetYield;
            projectedCosts += monthlyGasCost;
        }
        
        return {
            chainId,
            chainName: yieldData.name,
            tvl: yieldData.tvl,
            
            grossAPY,
            monthlyGrossYield,
            
            costs: {
                monthlyGas: monthlyGasCost,
                monthlyManagementFee: managementFee,
                monthlyPerformanceFee: performanceFeeEstimate,
                monthlyTotal: monthlyGasCost + managementFee + performanceFeeEstimate,
            },
            
            netAPY,
            monthlyNetYield,
            monthlyNetAPY: (Number(monthlyNetYield) / Number(yieldData.tvl)) * 100,
            
            projections: {
                months: monthsProjed,
                projectedYield,
                projectedCosts,
                projectedNet: projectedYield - projectedCosts,
            },
            
            breakeven: {
                monthsTillBreakEven: this.calculateBreakevenMonths(
                    monthlyNetYield,
                    monthlyGasCost
                ),
                worthwhile: Number(monthlyNetYield) > 0,
            },
        };
    }
}

interface ProfitabilityReport {
    chainId: number;
    chainName: string;
    tvl: bigint;
    
    grossAPY: number;
    monthlyGrossYield: bigint;
    
    costs: {
        monthlyGas: bigint;
        monthlyManagementFee: bigint;
        monthlyPerformanceFee: bigint;
        monthlyTotal: bigint;
    };
    
    netAPY: number;
    monthlyNetYield: bigint;
    monthlyNetAPY: number;
    
    projections: {
        months: number;
        projectedYield: bigint;
        projectedCosts: bigint;
        projectedNet: bigint;
    };
    
    breakeven: {
        monthsTillBreakEven: number;
        worthwhile: boolean;
    };
}
```

---

## 🤖 Automated Reallocation

### Autonomous Rebalancing Agent

```typescript
// bot/agent/ReallocationAgent.ts

export class ReallocationAgent {
    private approvalThreshold = ethers.parseEther("10000"); // Require approval for >$10k moves
    
    async startAutonomousReallocation(): Promise<void> {
        // Check triggers every 6 hours
        setInterval(async () => {
            console.log("[REALLOCATION] Checking allocation triggers...");
            
            const signal = await this.triggers.checkTriggers();
            
            if (signal) {
                console.log(`
                    🔔 Reallocation Signal Detected:
                    Type: ${signal.type}
                    Severity: ${signal.severity}
                    Action: ${signal.action}
                    Amount: ${ethers.formatEther(signal.amount)} stETH
                    Est. Savings: ${signal.estimatedSavings.toFixed(2)}%
                `);
                
                // Check if this needs approval
                if (signal.amount > this.approvalThreshold) {
                    console.log("[APPROVAL REQUIRED] Waiting for governance...");
                    await this.requestGovernanceApproval(signal);
                } else {
                    console.log("[AUTO-APPROVED] Executing reallocation...");
                    await this.executeReallocation(signal);
                }
            }
        }, 6 * 60 * 60 * 1000);
    }
    
    private async executeReallocation(signal: ReallocationSignal): Promise<void> {
        try {
            // Calculate optimal plan
            const plan = await this.dynamicAllocator.calculateOptimalAllocation();
            
            // Execute movements
            for (const movement of plan.movements) {
                console.log(`Executing ${movement.type}: ${ethers.formatEther(movement.amount)} stETH`);
                
                if (movement.type === "deposit") {
                    await this.depositToL2(movement);
                } else {
                    await this.withdrawFromL2(movement);
                }
            }
            
            console.log(`✅ Reallocation complete. Estimated benefit: +${plan.expectedBenefit.toFixed(2)}%`);
        } catch (error) {
            console.error("❌ Reallocation failed:", error);
            await this.alertFailure(signal);
        }
    }
}
```

---

## ✅ Checklist

- [ ] Gas monitor configured for all chains
- [ ] Yield tracker recording historical data
- [ ] Dynamic allocator calculating optimal weights
- [ ] Bridge optimizer selecting best routes
- [ ] Triggers configured and monitoring
- [ ] Profitability calculator verified
- [ ] Reallocation agent running autonomously
- [ ] Governance approval system working
- [ ] Alerts configured for major moves
- [ ] Dashboard displaying recommendations

---

**Status:** ✅ Dynamic reallocation system ready for deployment

**Next:** [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md) → Production Monitoring 🚀
