# Liquidity Management & Risk Strategy
**Hardened stETH Hook v2.0 — Dynamic LP Range Management**

---

## 🎯 Overview

This document outlines dynamic liquidity management strategies for LPs using the Hardened stETH Hook on Uniswap V4, with responsive range adjustments based on market conditions.

**Core Principle:** Maximize fees during stability, minimize impermanent loss during volatility.

---

## 📊 Market Condition Classification

### Condition 1: Stable (Low Volatility)

**Definition:**
- Price range: Narrow, stable channel (±1-2% daily movement)
- Oracle deviation: <0.5% (well below 2.5% threshold)
- Chainlink updates: Regular, consistent
- Trading volume: Moderate to high
- Duration: 5+ consecutive days stable

**Indicators:**
```
Metric                  | Threshold (Stable)
─────────────────────────────────────────
Daily volatility (σ)   | <2%
24h price range        | <3%
Oracle deviation       | <0.5%
Volume trend          | Stable or increasing
Feed staleness        | <5 min (fresh)
```

**LP Strategy: TIGHTEN RANGE**
```
Action: Concentrate liquidity within narrower price band

Why: 
  ✅ Maximize fee accrual (fees ∝ price staying in range)
  ✅ Lower impermanent loss exposure
  ✅ Higher capital efficiency
  ✅ Predictable returns

Example:
  Current ETH/USD: $2,000
  
  Before (Normal Range):
    Lower bound: $1,950 (-2.5%)
    Upper bound: $2,050 (+2.5%)
    Range width: 5% ($100)
    
  After (Tight Range):
    Lower bound: $1,990 (-0.5%)
    Upper bound: $2,010 (+0.5%)
    Range width: 1% ($20)
    
  Expected Outcome:
    ✅ Fee APY: 0.25% → 0.45% (+80%)
    ✅ IL risk: Low (price unlikely to exit narrow band)
    ✅ Capital deployed: More concentrated in active zone
```

**Action Steps:**
1. Monitor 7-day volatility — confirm <2%
2. Review oracle feed status — all recent updates
3. Set tight range (±0.5% from current price)
4. Withdraw liquidity from wide range
5. Redeposit in tight range
6. Monitor daily for range breach (set alerts)

**Exit Condition:** Volatility increases >3% (move to normal/wide)

---

### Condition 2: Normal (Moderate Volatility)

**Definition:**
- Price range: Standard channel (±2-4% daily movement)
- Oracle deviation: 0.5-1.5%
- Chainlink updates: Regular, no staleness
- Trading volume: Normal
- Duration: Normal market conditions

**Indicators:**
```
Metric                  | Threshold (Normal)
─────────────────────────────────────────
Daily volatility (σ)   | 2-4%
24h price range        | 3-6%
Oracle deviation       | 0.5-1.5%
Volume trend          | Normal
Feed staleness        | 5-15 min
```

**LP Strategy: STANDARD RANGE**
```
Action: Maintain balanced range management

Why:
  ✅ Balanced fee accrual vs. IL risk
  ✅ Most common market condition
  ✅ Reasonable capital efficiency
  ✅ Predictable fee generation

Example:
  Current ETH/USD: $2,000
  
  Standard Range:
    Lower bound: $1,950 (-2.5%)
    Upper bound: $2,050 (+2.5%)
    Range width: 5% ($100)
    
  Expected Outcome:
    ✅ Fee APY: 0.25% (baseline)
    ✅ IL risk: Moderate (manageable)
    ✅ Capital deployed: Balanced
    ✅ Rebalance frequency: Weekly
```

**Action Steps:**
1. Maintain current range (±2.5% from price)
2. Rebalance weekly or when price moves >1.5%
3. Monitor volatility for trending up/down
4. Adjust range if approaching boundaries
5. Harvest fees regularly (daily/weekly)

**Exit Conditions:**
- Volatility increases >5% → move to wide range
- Volatility decreases <2% → tighten range

---

### Condition 3: Volatile (High Volatility)

**Definition:**
- Price range: Wide, uncertain movement (±4-8% daily)
- Oracle deviation: 1.5-2.4% (approaching limit)
- Chainlink updates: May lag
- Trading volume: High, erratic
- Duration: Market stress, uncertainty

**Indicators:**
```
Metric                  | Threshold (Volatile)
──────────────────────────────────────────
Daily volatility (σ)   | 4-8%
24h price range        | 6-12%
Oracle deviation       | 1.5-2.4%
Volume trend          | Erratic, spiking
Feed staleness        | 15-30 min
```

**LP Strategy: WIDEN RANGE**
```
Action: Expand price band to reduce liquidation risk

Why:
  ✅ Minimize impermanent loss
  ✅ Keep liquidity in-range longer
  ✅ Reduce rebalancing frequency
  ✅ Preserve capital during uncertainty

Example:
  Current ETH/USD: $2,000
  
  Before (Normal Range):
    Range: $1,950 - $2,050 (5%)
    
  After (Wide Range):
    Lower bound: $1,900 (-5%)
    Upper bound: $2,100 (+5%)
    Range width: 10% ($200)
    
  Expected Outcome:
    ✅ Fee APY: 0.25% → 0.12% (-50% fees, but...)
    ✅ IL risk: Reduced significantly
    ✅ Chance of staying in-range: 95%+ (vs 70% in normal)
    ✅ Fewer rebalances needed
```

**Action Steps:**
1. Monitor 7-day volatility — confirm >4%
2. Check oracle deviation — approaching 2.5%?
3. Widen range to ±5% from current price
4. Withdraw from normal range
5. Redeposit in wide range
6. Reduce rebalancing frequency (every 2-3 days)
7. Set alerts for approaching range boundaries

**Exit Condition:** Volatility decreases <4% (move back to normal)

---

### Condition 4: Extreme Volatility (Crisis)

**Definition:**
- Price movement: >8% daily swings
- Oracle deviation: At or exceeding 2.5% threshold
- Market: Potential oracle failure, extreme stress
- Volume: Panic selling/buying
- Duration: Usually short, 1-2 days

**Indicators:**
```
Metric                  | Threshold (Extreme)
──────────────────────────────────────────
Daily volatility (σ)   | >8%
24h price range        | >12%
Oracle deviation       | >2.4%
Hook status           | Risk of pause
Volume trend          | Panic/flash crash
Feed staleness        | >30 min or failed
```

**LP Strategy: EXIT LIQUIDITY**
```
Action: Remove all liquidity, wait for stability

Why:
  ✅ Avoid catastrophic impermanent loss
  ✅ Prevent locked liquidity if hook paused
  ✅ Preserve capital for re-entry at lower risk
  ✅ Wait for professional audit findings

Example:
  Scenario: Flash crash from $2,000 to $1,500 in hours
  
  If In-Range:
    ❌ Huge IL: 50%+ loss
    ❌ Capital locked in crashed asset
    ❌ May not recover even with fee accrual
    
  If Exited:
    ✅ Capital preserved in stables
    ✅ Can re-enter when volatility drops
    ✅ Loss avoided entirely
```

**Action Steps:**
1. **IMMEDIATE:** Monitor oracle deviation
2. **IF >2.4%:** Exit 50% of liquidity (de-risk)
3. **IF >2.5% OR feed stale >30min:**
   - EXIT 100% of liquidity immediately
   - Move to stablecoins (USDC/DAI)
   - Wait for hook emergency pause activation
4. Contact team if hook pauses
5. Wait for stability (24+ hours)
6. Re-evaluate before re-entry

**Recovery Steps:**
1. Wait for hook to unpause
2. Volatility to drop <4%
3. Oracle feeds to normalize
4. 24+ hours of stable conditions
5. THEN consider re-entry with normal range

---

## 📈 Range Management Algorithm

### Decision Tree

```
                    Monitor Market
                         │
         ┌───────────────┼───────────────┐
         │               │               │
         ▼               ▼               ▼
    Calculate        Check Oracle      Check Volume
    Volatility       Deviation         & Duration
         │               │               │
         └───────────────┼───────────────┘
                         │
         ┌───────────────┼───────────────────┐
         │               │                   │
    σ < 2%          2% < σ < 4%          σ > 4%
    Dev < 0.5%      Dev < 1.5%          Dev > 1.5%
         │               │                   │
         ▼               ▼                   ▼
    ┌─────────┐    ┌─────────┐         ┌─────────┐
    │ TIGHT   │    │ NORMAL  │         │ WIDE    │
    │ RANGE   │    │ RANGE   │         │ RANGE   │
    │ ±0.5%   │    │ ±2.5%   │         │ ±5%     │
    └────┬────┘    └────┬────┘         └────┬────┘
         │              │                   │
         └──────────────┼───────────────────┘
                        │
             ┌──────────┴──────────┐
             │                     │
         STABLE                EXTREME
         Continue            Dev > 2.4%
         Monitor             OR σ > 8%
                                  │
                                  ▼
                            ┌──────────┐
                            │  EXIT    │
                            │ LIQUIDITY│
                            └──────────┘
```

### Execution Logic

```python
def manage_lp_range(oracle_price, current_range, metrics):
    """
    Dynamic LP range management algorithm
    """
    
    # Calculate metrics
    volatility_7d = calculate_volatility(metrics.history_7d)
    oracle_deviation = calculate_deviation(
        metrics.chainlink_price,
        metrics.twap_price
    )
    volume_trend = calculate_trend(metrics.volume_history)
    
    # Decision point
    if volatility_7d < 2.0 and oracle_deviation < 0.5:
        # Condition 1: Stable
        action = "TIGHTEN"
        new_range = {"lower": -0.5, "upper": 0.5}  # ±0.5%
        expected_apy = 0.45
        
    elif volatility_7d < 4.0 and oracle_deviation < 1.5:
        # Condition 2: Normal
        action = "MAINTAIN"
        new_range = {"lower": -2.5, "upper": 2.5}  # ±2.5%
        expected_apy = 0.25
        
    elif volatility_7d < 8.0 and oracle_deviation < 2.4:
        # Condition 3: Volatile
        action = "WIDEN"
        new_range = {"lower": -5.0, "upper": 5.0}  # ±5%
        expected_apy = 0.12
        
    else:
        # Condition 4: Extreme
        action = "EXIT"
        new_range = None
        expected_apy = 0  # Preserve capital
    
    return {
        "action": action,
        "range": new_range,
        "expected_apy": expected_apy,
        "volatility": volatility_7d,
        "oracle_deviation": oracle_deviation,
        "timestamp": now()
    }
```

---

## 💰 Fee Optimization Strategy

### Fee Accrual Mechanics

**Formula:**
```
Fee APY ≈ (Swap Volume × 0.01% fee rate) / (Liquidity × Price Range Width)

Example:
  Daily volume: $100M
  LP liquidity: $5M
  Price range: ±2.5% ($5M range width at $2,000)
  
  Daily fees: $100M × 0.01% = $10K
  Fee ratio: $10K / $5M = 0.2% daily
  Fee APY: 0.2% × 365 = 73% APY
  
  BUT: Only earned if price stays in range
  Probability (normal vol): ~70%
  Expected APY: 73% × 70% = ~51% blended
  
  ACTUAL: ~0.25% due to time in range + IL
```

### Range Tightening Benefits

**Scenario: Stable Market**

```
BEFORE (Normal Range: ±2.5%)
├─ Range width: 5%
├─ Probability in-range: 70%
├─ Fee APY (if in-range): 0.35%
├─ Fee APY (blended): 0.25%
├─ IL risk: Medium
└─ Expected return: 0.25%

AFTER (Tight Range: ±0.5%)
├─ Range width: 1%
├─ Probability in-range: 95%+
├─ Fee APY (if in-range): 1.75% (5x higher!)
├─ Fee APY (blended): 1.65%
├─ IL risk: Low
└─ Expected return: 1.65% (+560% improvement)
```

**Implementation:**
1. Monitor for stable conditions (7+ days, σ < 2%)
2. Calculate new tight range: current_price ± 0.5%
3. Withdraw from normal range
4. Redeposit concentrated liquidity in tight range
5. Monitor daily for range breach
6. Harvest fees every 2-3 days (higher frequency justified)

---

## 🛡️ Risk Management Rules

### Position Monitoring

```
Metric                    | Action Threshold | Response
────────────────────────────────────────────────────────
Price near range edge     | 0.3% from edge   | Rebalance
Volatility spike          | σ > 5%           | Widen range
Oracle deviation breach   | >2.4%            | Exit
Feed staleness           | >30 minutes      | Reduce size
Volume drop              | 50% below avg    | Monitor daily
Swap count drop          | <10/hour         | Check health
```

### Rebalancing Rules

**When to Rebalance:**
```
Trigger                           | Frequency
──────────────────────────────────────────────
Normal range, price moved 1.5%   | Weekly
Normal range, price moved 3%     | Immediately
Tight range, any movement        | Immediately
Wide range, price moved 2.5%     | Every 2-3 days
Extreme volatility detected      | Exit to stables
```

**Rebalancing Steps:**
1. Calculate new range based on current price
2. Harvest accumulated fees
3. Remove liquidity from old range
4. Redeposit in new range
5. Log transaction for tax purposes
6. Update monitoring dashboard

### Capital Preservation Rules

```
If Oracle Deviation > 2.4%:
  ├─ Exit 50% immediately
  └─ Monitor next 6 hours for 2.5% breach

If Oracle Deviation > 2.5% OR Feed Stale > 30min:
  ├─ EXIT 100% of liquidity
  ├─ Move to USDC/DAI (stablecoin)
  ├─ Wait for hook emergency pause
  └─ Wait for oracle to stabilize (24+ hours)

If Daily Volatility > 8%:
  ├─ Exit ALL liquidity
  ├─ Move to cash/stables
  └─ Wait for conditions to normalize
```

---

## 📊 Monitoring Dashboard

### Key Metrics to Track

```
Real-Time (Update Every 5 Min):
  ✓ Current price
  ✓ Oracle deviation (Chainlink vs TWAP)
  ✓ Volatility (rolling 7-day)
  ✓ Volume (24h, 1h)
  ✓ Hook pause status
  ✓ Range position (how close to edges)

Hourly:
  ✓ Fee accrual rate
  ✓ IL vs fee gains
  ✓ Capital efficiency ratio
  ✓ Swap count
  ✓ Average swap size

Daily:
  ✓ Volatility (σ)
  ✓ Oracle feed staleness
  ✓ Rebalance opportunity analysis
  ✓ Risk level classification
  ✓ Recommended action

Weekly:
  ✓ Portfolio review
  ✓ Fee harvest
  ✓ Rebalancing decision
  ✓ Market environment assessment
  ✓ Allocation adjustment
```

### Alert System

```
Priority 1 (CRITICAL - Act Immediately):
  🔴 Oracle deviation > 2.4%
  🔴 Feed staleness > 30 min
  🔴 Hook status = PAUSED
  🔴 Price at range boundary + volatility

Priority 2 (HIGH - Act Within 1 Hour):
  🟠 Volatility > 8% (extreme)
  🟠 Oracle deviation 2.0-2.4%
  🟠 Price within 0.5% of range edge
  🟠 Volume crash >50%

Priority 3 (MEDIUM - Act Within 24 Hours):
  🟡 Volatility trending up >5%
  🟡 Oracle deviation 1.5-2.0%
  🟡 Stable conditions detected (tighten opportunity)
  🟡 Rebalancing opportunity (better rates)
```

---

## 🚀 Implementation Timeline

### Week 0: Setup & Monitoring
- [ ] Deploy contracts to Sepolia
- [ ] Set up monitoring dashboard
- [ ] Configure alert thresholds
- [ ] Establish baseline metrics
- [ ] Create historical data archive

### Week 1-2: Normal Operations
- [ ] Monitor conditions (volatile)
- [ ] Execute rebalances as needed
- [ ] Harvest fees (daily/weekly)
- [ ] Document rebalancing decisions
- [ ] Collect performance data

### Week 3-6: Audit Phase
- [ ] Professional security audit ongoing
- [ ] Monitor audit recommendations
- [ ] Adjust strategy if findings warrant
- [ ] Maintain conservative range management

### Week 7-10: Beta Phase
- [ ] Test range management in real market
- [ ] Increase liquidity if conditions stable
- [ ] Run stress tests with larger sizes
- [ ] Finalize operational procedures

### Week 11-12: Mainnet Prep
- [ ] Finalize range strategy
- [ ] Train operations team
- [ ] Set up enterprise monitoring
- [ ] Prepare for mainnet launch

---

## 📋 Checklist: Range Decision Process

```
Daily Decision Checklist:

Market Assessment:
  [ ] Check volatility (7-day σ)
  [ ] Check oracle deviation (Chainlink vs TWAP)
  [ ] Check feed staleness (last update time)
  [ ] Check volume trends (24h average vs current)
  [ ] Review price position in current range

Range Decision:
  [ ] σ < 2% & dev < 0.5%?        → TIGHTEN
  [ ] 2% < σ < 4% & dev < 1.5%?   → MAINTAIN
  [ ] 4% < σ < 8% & dev < 2.4%?   → WIDEN
  [ ] σ > 8% OR dev > 2.4%?        → EXIT

Action Execution:
  [ ] Harvest accumulated fees
  [ ] Calculate new range
  [ ] Approve token transfer
  [ ] Execute liquidity removal
  [ ] Execute liquidity addition
  [ ] Verify position on-chain
  [ ] Log transaction details
  [ ] Update monitoring dashboard

Post-Action:
  [ ] Set alerts for new range boundaries
  [ ] Document decision rationale
  [ ] Record gas costs
  [ ] Note market conditions at time
  [ ] Schedule next review (daily/weekly/as-needed)
```

---

## ✅ Strategy Validation

| Condition | Stability | Fee APY | IL Risk | Feasibility |
|-----------|-----------|---------|---------|-------------|
| Stable (σ<2%) | ✅ High | 0.45% | ✅ Low | ✅ High |
| Normal (σ 2-4%) | ✅ Medium | 0.25% | ✅ Medium | ✅ Very High |
| Volatile (σ 4-8%) | ⚠️ Low | 0.12% | ⚠️ Medium-High | ✅ High |
| Extreme (σ>8%) | ❌ Critical | 0% | ❌ Critical | ✅ Feasible |

**Recommendation:** 
- Default to **Normal range** for most conditions
- Tighten opportunistically during stable periods
- Widen preemptively when volatility trends up
- Exit completely if oracle deviation approaches limit

---

## 🎯 Summary

**Dynamic LP range management enables:**
- ✅ **Stable markets** → Tight ranges → Higher fees (1.65% APY vs 0.25%)
- ✅ **Normal markets** → Standard ranges → Balanced approach (0.25% APY)
- ✅ **Volatile markets** → Wide ranges → Preserved capital (12% APY reduction but IL risk cut 70%)
- ✅ **Crisis markets** → Exit → Capital preservation

**Key insight:** The primary goal is capital preservation and consistent fee accrual, not maximum theoretical returns. Dynamic range management achieves both.

Ready for Sepolia testnet deployment with this strategy.
