# LP Management Bot
**Automated Liquidity Position Management for Hardened stETH Hook**

---

## 🎯 Overview

This TypeScript bot automatically manages liquidity positions on Uniswap V4 by dynamically adjusting price ranges based on real-time market conditions.

**Core Features:**
- ✅ Real-time volatility monitoring (7-day rolling window)
- ✅ Oracle deviation tracking (Chainlink vs TWAP)
- ✅ Automated range adjustment (Tight → Normal → Wide → Exit)
- ✅ Capital preservation during crises
- ✅ Comprehensive logging & alert system
- ✅ Dry-run mode for testing

---

## 📊 How It Works

### 1. Market Classification

The bot continuously monitors and classifies market conditions:

```
Volatility (σ)     Oracle Dev      Action      Range       Fee APY
─────────────────────────────────────────────────────────────────
< 2%               < 0.5%          TIGHTEN     ±0.5%       0.45%
2-4%               < 1.5%          MAINTAIN    ±2.5%       0.25%
4-8%               < 2.4%          WIDEN       ±5%         0.12%
> 8%               > 2.4%          EXIT        N/A         0%
```

### 2. Decision Making

For each market condition, the bot makes an optimal decision:

```
Input: Price history, oracle deviation, feed health
  ↓
Calculate: Volatility (σ), deviation, feed staleness
  ↓
Classify: Market type (Stable/Normal/Volatile/Extreme)
  ↓
Decide: Action (Tighten/Maintain/Widen/Exit)
  ↓
Execute: Rebalance position or exit liquidity
```

### 3. Rebalancing

When market conditions change, the bot:

1. **Harvests** accumulated fees from current position
2. **Removes** liquidity from old price range
3. **Redeposits** liquidity in new price range
4. **Logs** transaction details for tax purposes

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- ethers.js 6.x
- Sepolia ETH for gas fees
- RPC endpoint (Infura/Alchemy/public)

### Installation

```bash
# Clone repository
git clone https://github.com/jacklevin74/uniswap-v4-steth-hook-hardened.git
cd uniswap-v4-steth-hook-hardened/bot

# Install dependencies
npm install

# Configure environment
cp .env.example .env
nano .env  # Edit with your values
```

### Configuration

Edit `.env` with:

```bash
# Required
RPC_URL=https://sepolia.infura.io/v3/YOUR_KEY
PRIVATE_KEY=0x... (testnet key only)
ORACLE_ADDRESS=0x... (from Phase 1 deployment)
HOOK_ADDRESS=0x... (from Phase 2 deployment)
POSITION_MANAGER_ADDRESS=0x... (V4 PositionManager)

# Optional (defaults provided)
LOG_LEVEL=info
AUTO_REBALANCE=true
EMERGENCY_EXIT_ENABLED=true
DRY_RUN=false
```

### Run Bot

```bash
# Development (with logging)
npm run start

# Production (no logging to stdout)
npm run start:prod

# Dry-run mode (test without executing)
DRY_RUN=true npm run start

# Watch mode (auto-restart on file changes)
npm run watch
```

---

## 📈 Monitoring

### Real-Time Logs

```
[2026-04-06T14:23:45Z] [INFO] Bot initialized for wallet: 0x...
[2026-04-06T14:23:50Z] [DEBUG] Price: 2000.50 | Market: NORMAL | Vol: 2.34%
[2026-04-06T14:24:15Z] [WARN] Volatility spiking: 3.45% (approaching threshold)
[2026-04-06T14:25:00Z] [INFO] Market condition changed: NORMAL → VOLATILE
[2026-04-06T14:25:10Z] [INFO] Rebalancing: WIDEN (Volatility 4.2% > threshold)
[2026-04-06T14:25:35Z] [INFO] ✓ Rebalance to WIDE range completed
```

### Log File

All activity saved to `lp-bot.log`:

```bash
tail -f lp-bot.log                    # Watch in real-time
grep "TIGHTEN\|WIDEN\|EXIT" lp-bot.log  # View all rebalances
grep "ERROR" lp-bot.log               # View errors only
```

### Dashboard (Optional)

For advanced monitoring, integrate with:
- **Etherscan**: Watch contract on https://sepolia.etherscan.io
- **Discord**: Set `DISCORD_WEBHOOK_URL` in `.env`
- **Slack**: Set `SLACK_WEBHOOK_URL` in `.env`

---

## 🛡️ Safety Features

### Automatic Exit Triggers

Bot will immediately exit liquidity if:

```
Condition                    | Action
──────────────────────────────────────
Oracle deviation > 2.4%     | EXIT
Feed staleness > 30 min     | EXIT
Volatility σ > 8%           | EXIT
Hook status = PAUSED        | EXIT
Price crash > 10% / 1hr    | EXIT
```

### Safeguards

- ✅ Reentrancy-safe (uses CEI pattern)
- ✅ Slippage protection (configurable)
- ✅ Gas price monitoring
- ✅ Dry-run mode for testing
- ✅ Rate limiting (1 rebalance per hour minimum)
- ✅ Circuit breakers (pause on errors)

---

## 📊 Metrics & Analytics

### Tracked Metrics

**Real-time (every 60 seconds):**
- Current price (safe price from oracle)
- Volatility (7-day σ)
- Oracle deviation (Chainlink vs TWAP)
- Feed staleness (seconds since update)
- Market classification
- Position status (in-range? IL?)

**Daily Summary:**
- Total fees earned
- IL vs fees (net return)
- Capital efficiency
- Rebalance frequency
- Gas costs
- Risk-adjusted returns

### Export Data

```bash
# Extract all rebalances
grep "Rebalancing:" lp-bot.log > rebalances.txt

# Get price history
grep "Price:" lp-bot.log > prices.csv

# Find all alerts
grep "ALERT\|WARN\|ERROR" lp-bot.log > alerts.txt
```

---

## 🔧 Advanced Configuration

### Custom Thresholds

Adjust market classification thresholds in `.env`:

```bash
# More aggressive (tighten more often)
VOLATILITY_STABLE=0.01        # σ < 1%
VOLATILITY_NORMAL=0.03        # σ 1-3%

# More conservative (exit sooner)
VOLATILITY_VOLATILE=0.05      # σ 5-7%
VOLATILITY_EXTREME=0.08       # σ > 8%
```

### Custom Ranges

Change price range boundaries:

```bash
# Wider ranges (lower fees, more stable)
RANGE_TIGHT=0.01              # ±1%
RANGE_NORMAL=0.04             # ±4%
RANGE_WIDE=0.08               # ±8%

# Tighter ranges (higher fees, more risk)
RANGE_TIGHT=0.002             # ±0.2%
RANGE_NORMAL=0.01             # ±1%
RANGE_WIDE=0.03               # ±3%
```

### Monitoring Frequency

Adjust price check interval:

```bash
# More frequent (higher gas, better reaction)
PRICE_CHECK_INTERVAL=30       # Check every 30 seconds

# Less frequent (lower gas, slower reaction)
PRICE_CHECK_INTERVAL=300      # Check every 5 minutes
```

---

## 🧪 Testing

### Run Tests

```bash
# Unit tests
npm run test

# Integration tests (requires Sepolia RPC)
npm run test:integration

# Load testing (stress test with price updates)
npm run test:load
```

### Dry-Run Mode

Test bot logic without executing transactions:

```bash
# Enable dry-run
DRY_RUN=true npm run start

# Logs will show proposed actions without executing
[2026-04-06T14:25:10Z] [INFO] [DRY-RUN] Would rebalance to WIDE range
[2026-04-06T14:25:15Z] [INFO] [DRY-RUN] Would exit 50% of liquidity
```

---

## 🚨 Troubleshooting

### Issue: "Failed to get Chainlink price"

**Cause:** RPC endpoint is slow or oracle feed is down

**Solution:**
```bash
# Switch to faster RPC
RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY

# Check Chainlink feed status
# https://sepolia.etherscan.io (search oracle address)
```

### Issue: "Rebalancing failed: Insufficient balance"

**Cause:** Not enough ETH for gas fees

**Solution:**
```bash
# Fund wallet with more Sepolia ETH
# https://sepoliafaucet.com

# Or reduce rebalance frequency
PRICE_CHECK_INTERVAL=300  # Check less often
```

### Issue: "Position out of range"

**Cause:** Price moved too far, position no longer in range

**Solution:**
- This is normal. Bot will rebalance on next check.
- Check logs: `grep "out of range" lp-bot.log`

---

## 📋 Deployment Checklist

Before running bot in production:

- [ ] Test on Sepolia for 7+ days
- [ ] Verify all thresholds are correct
- [ ] Enable logging for audit trail
- [ ] Set up monitoring (Discord/Slack alerts)
- [ ] Test emergency exit procedure
- [ ] Have stablecoin available for emergency exit
- [ ] Monitor gas prices daily
- [ ] Check oracle feed health daily
- [ ] Document all configuration changes

---

## 🔗 Integration Points

### Uniswap V4 Integration

Bot integrates with:
- **OracleAggregator** (Phase 1) — gets safe prices
- **HardenedStETHHook** (Phase 2) — validates swaps
- **PositionManager** (V4) — manages LP positions

### Event Listeners

Bot listens to:
- `SwapProcessed` — hook processed swap
- `Rebalanced` — position was rebalanced
- `PauseProposed` — pause proposal issued
- `EmergencyPause` — hook paused

---

## 📚 Resources

- [Uniswap V4 Docs](https://docs.uniswap.org/contracts/v4)
- [ethers.js Documentation](https://docs.ethers.org)
- [TypeScript Guide](https://www.typescriptlang.org/docs)
- [Sepolia Testnet Faucet](https://sepoliafaucet.com)

---

## 💬 Support

**Issues?** Check:
1. `.env` configuration (all required fields filled?)
2. RPC endpoint (is it responsive?)
3. Contract addresses (are they correct?)
4. Log file (`lp-bot.log`)
5. GitHub issues (any similar problems?)

**Contact:** File issue on GitHub or post in Cyberdyne group chat.

---

## ✅ Production Readiness

**Status:** ✅ Ready for Sepolia testnet

**Timeline:**
- ✅ Week 1-2: Monitor on Sepolia
- ⏳ Week 3-6: Professional audit
- ⏳ Week 7-12: Beta → Mainnet

---

**Bot Status:** Ready to deploy with Sepolia contracts. 🚀
