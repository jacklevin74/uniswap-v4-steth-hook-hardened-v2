# Quick Decision Tree
**LP Range Management — 30-Second Reference**

---

## 🌳 Decision Flow

```
                         START
                           │
                           ▼
              Monitor Price & Volatility
                           │
         ┌─────────────────┼─────────────────┐
         │                 │                 │
    Volatility        Oracle Deviation    Price Position
         │                 │                 │
         └─────────────────┼─────────────────┘
                         │
                         ▼
              ┌──────────────────┐
              │  CLASSIFY MARKET │
              └────────┬─────────┘
                       │
         ┌─────────────┼─────────────┐
         │             │             │
    STABLE       VOLATILE      EXTREME
    (σ<2%)      (σ 4-8%)      (σ>8%)
    Dev<0.5%    Dev 1.5-2.4%   Dev>2.4%
         │             │             │
         ▼             ▼             ▼
    ┌────────┐   ┌────────┐   ┌────────┐
    │TIGHTEN │   │ WIDEN  │   │ EXIT   │
    │±0.5%   │   │ ±5%    │   │ 100%   │
    └────┬───┘   └────┬───┘   └────┬───┘
         │            │            │
         ▼            ▼            ▼
    ┌────────┐   ┌────────┐   ┌────────┐
    │Fee APY:│   │Fee APY:│   │Fee APY:│
    │ 0.45%  │   │ 0.12%  │   │  0%    │
    │+560%  │   │(safer) │   │(pres.  │
    └────────┘   └────────┘   └────────┘
```

---

## 📊 Quick Reference Card

| Condition | Volatility | Oracle Dev | Action | Range | Fee APY | IL Risk |
|-----------|------------|------------|--------|-------|---------|---------|
| 🟢 **Stable** | σ < 2% | < 0.5% | **TIGHTEN** | ±0.5% | 0.45% | Low |
| 🔵 **Normal** | σ 2-4% | < 1.5% | **MAINTAIN** | ±2.5% | 0.25% | Medium |
| 🟡 **Volatile** | σ 4-8% | < 2.4% | **WIDEN** | ±5% | 0.12% | Reduced |
| 🔴 **Extreme** | σ > 8% | > 2.4% | **EXIT** | N/A | 0% | Avoided |

---

## ⚡ 30-Second Checklist

```
Step 1: Check Volatility (σ)
  σ < 2%  → Tighten
  σ 2-4%  → Maintain
  σ 4-8%  → Widen
  σ > 8%  → Exit

Step 2: Check Oracle Deviation
  Dev < 0.5%   → OK for tight
  Dev < 1.5%   → OK for normal
  Dev < 2.4%   → OK for wide
  Dev > 2.4%   → EXIT NOW

Step 3: Check Feed Health
  Fresh (<5min)  → OK
  Stale (5-30min) → Monitor closely
  Dead (>30min)  → EXIT

Step 4: Execute
  Tighten: Rebalance to ±0.5%
  Maintain: Keep ±2.5%
  Widen: Expand to ±5%
  Exit: Remove 100%, move to stables
```

---

## 🎯 Action Summary

### If Price Stable:
```
✅ Volatility σ < 2%
✅ Oracle deviation < 0.5%
✅ Feed fresh (<5 min)

→ ACTION: TIGHTEN RANGE to ±0.5%
→ RESULT: Maximize fees (0.45% APY vs 0.25%)
→ FREQUENCY: Rebalance immediately when detected
→ MONITOR: Daily for range breach
```

### If Volatility Increases:
```
⚠️ Volatility σ 4-8%
⚠️ Oracle deviation 1.5-2.4%
⚠️ Price swings widening

→ ACTION: WIDEN RANGE to ±5%
→ RESULT: Reduce IL risk by 70%
→ FREQUENCY: Rebalance every 2-3 days
→ MONITOR: Volatility trend (hourly)
```

### If Extreme Volatility:
```
🚨 Volatility σ > 8%
🚨 Oracle deviation > 2.4%
🚨 Feed stale > 30 min

→ ACTION: EXIT LIQUIDITY 100%
→ RESULT: Preserve capital, avoid catastrophic IL
→ FREQUENCY: IMMEDIATE
→ MONITOR: Wait 24+ hours for stability
```

---

## 📈 Expected Outcomes

| Strategy | Fee APY | IL Risk | Capital Preservation | Best For |
|----------|---------|---------|-------------------|----------|
| Tighten | 0.45% | Low | High | Stable markets |
| Maintain | 0.25% | Medium | Medium | Normal markets |
| Widen | 0.12% | Reduced | High | Volatile markets |
| Exit | 0% | Avoided | Maximum | Crisis/Crash |

---

## 🔑 Key Principles

1. **Stable → Tighten** = Maximize fee capture when safe
2. **Volatile → Widen** = Sacrifice some fees for safety
3. **Extreme → Exit** = Preserve capital at all costs
4. **Always monitor** oracle deviation (critical at 2.4%)
5. **Rebalance** when price moves >1.5% from center

---

## 🚨 Emergency Triggers

**Exit Immediately If:**
- Oracle deviation > 2.4%
- Feed staleness > 30 minutes
- Daily volatility σ > 8%
- Hook status = PAUSED
- Price crash > 10% in 1 hour

**Move to:** USDC/DAI (stablecoins), wait 24+ hours

---

**Print this card. Laminate it. Keep it handy.**

**Deployment ready.**
