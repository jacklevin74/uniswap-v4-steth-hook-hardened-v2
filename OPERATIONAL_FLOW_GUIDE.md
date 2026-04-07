# Complete Operational Flow Guide
**End-to-End: User Deposit → Profit Withdrawal**

**Date:** 2026-04-06  
**Status:** ✅ COMPLETE OPERATIONAL GUIDE

---

## 🎯 System Overview

```
COMPLETE FLOW (6 Steps):
═════════════════════════════════════════════════════════

Step 1: Users Deposit ETH
        └─ Direct to vault contract
        └─ Mint vault shares

Step 2: Bot Reads Vault Balance
        └─ Check current holdings
        └─ Monitor liquidity position
        └─ Assess market conditions

Step 3: Bot Deploys Liquidity
        └─ Approve Uniswap router
        └─ Add to LP position
        └─ Begin fee accumulation

Step 4: Fees Accumulate
        └─ Pool trading generates fees
        └─ Unclaimed fees in pool
        └─ Share value increases

Step 5: Bot Rebalances
        └─ Monitor volatility
        └─ Harvest fees
        └─ Adjust LP range
        └─ Optimize for market

Step 6: Users Withdraw + Profit
        └─ Claim accumulated fees
        └─ Burn vault shares
        └─ Receive principal + gains
        └─ Exit with profit
```

---

## 📋 STEP 1: USERS DEPOSIT ETH

### 1.1 User Initiates Deposit

```
USER WALLET:
├─ Has: 10 ETH
├─ Wants to: Earn LP fees
├─ Action: Send 1 ETH to vault

CONTRACT CALL:
└─ vault.deposit{value: 1 ETH}()
```

### 1.2 Deposit Processing

```
VAULT CONTRACT LOGIC:
═════════════════════════════════════════════════════════

Input: msg.value = 1 ETH

Step 1: VALIDATE
  require(msg.value > 0)                    ✓ Pass
  require(balances[user] exists)            ✓ Create if not
  require(!paused())                        ✓ Contract active

Step 2: CALCULATE SHARES
  if (totalShares == 0) {
    sharesToMint = msg.value
    // First deposit: 1:1 ratio
    sharesToMint = 1 ETH = 1 share
  } else {
    // Later deposits: account for accumulated value
    currentValue = balances + accumulatedFees
    sharesToMint = (msg.value / currentValue) × totalShares
  }

Step 3: UPDATE STATE
  balances[user] += 1 ETH
  totalShares += 1 share
  totalDeposits += 1 ETH

Step 4: EMIT EVENT
  emit Deposited(user, 1 ETH, 1 share, timestamp)

RESULT:
  User: 1 ETH → 1 vault share
  Vault: +1 ETH in contract
  Status: Ready for deployment
```

### 1.3 Multiple Users Deposit

```
TIMELINE:
═════════════════════════════════════════════════════════

T0 (Alice):
  Deposit: 10 ETH
  Shares: 10 (1:1 ratio, first depositor)
  Total vault: 10 ETH

T1 (Bob, 1 hour later):
  Pool has generated: 0.25 ETH in fees (during liquidity)
  Vault value: 10 + 0.25 = 10.25 ETH
  Deposit: 10 ETH
  Shares: (10 / 10.25) × 10 = 9.76 shares (Bob pays premium)
  Total vault: 20 ETH + 0.25 ETH fees

T2 (Charlie, 2 hours later):
  Pool has generated: 0.50 ETH more (0.75 total)
  Vault value: 20 + 0.75 = 20.75 ETH
  Deposit: 10 ETH
  Shares: (10 / 20.75) × 19.76 = 9.52 shares
  Total vault: 30 ETH + 0.75 ETH fees

SHARE BREAKDOWN:
  Alice: 10 shares (50.76% of vault)
  Bob: 9.76 shares (49.47% of vault)
  Charlie: 9.52 shares (48.28% of vault)
  
⚠️ NOTE: Late depositors buy in at higher share price
         This fairly compensates early depositors
```

---

## 🤖 STEP 2: BOT READS VAULT BALANCE

### 2.1 Bot Monitoring Loop

```
BOT EXECUTION CYCLE (Every 60 seconds):
═════════════════════════════════════════════════════════

function botMonitoringLoop() {
  // Every 60 seconds
  setInterval(async () => {
    
    // STEP 1: Check vault balance
    const vaultBalance = await vault.getVaultBalance();
    console.log(`Vault balance: ${vaultBalance} ETH`);
    
    // STEP 2: Check current position
    const position = await vault.getPosition();
    console.log(`Position: ${position.lowerTick} - ${position.upperTick}`);
    
    // STEP 3: Get oracle prices
    const { price, volatility, deviation } = 
      await oracle.getMarketConditions();
    console.log(`Price: ${price}, Vol: ${volatility}, Dev: ${deviation}`);
    
    // STEP 4: Classify market
    const strategy = classifyMarket(volatility, deviation);
    console.log(`Strategy: ${strategy}`);
    
    // STEP 5: Check if rebalance needed
    if (shouldRebalance(strategy, position)) {
      await executeRebalance(strategy);
    }
    
  }, 60000); // Every 60 seconds
}
```

### 2.2 Vault Balance Check

```
CONTRACT STATE:
═════════════════════════════════════════════════════════

Scenario: After Alice deposits 10 ETH

vault.getVaultBalance():
  └─ address(vault).balance = 10 ETH ✓

vault.getTotalDeposits():
  └─ totalDeposits = 10 ETH ✓

vault.getAccumulatedFees():
  └─ accumulatedFees = 0 ETH (none collected yet) ✓

vault.getPosition():
  └─ Returns: {
       lowerTick: 0,
       upperTick: 0,
       liquidity: 0
     }
  └─ Status: No position yet (waiting for deployment) ✓

BOT DECISION:
  ├─ Balance available: 10 ETH ✓
  ├─ No active position: Deploy now
  ├─ Market conditions: Check oracle
  └─ Action: Execute deployment
```

### 2.3 Monitoring Continues

```
AS MORE USERS DEPOSIT:
═════════════════════════════════════════════════════════

T0: vault.balance = 10 ETH (Alice)
T1: vault.balance = 20 ETH (Bob joins)
T2: vault.balance = 30 ETH (Charlie joins)

BOT MONITORING:
  Every 60s: Reads vault.balance
  
  If balance > deployed_amount:
    └─ Extra capital available
    └─ Can increase position size
    └─ Or wait for rebalance
  
  If balance < expected:
    └─ Emergency check
    └─ Verify position health
    └─ Alert if issues detected
```

---

## 💧 STEP 3: BOT DEPLOYS LIQUIDITY

### 3.1 Deployment Decision

```
BOT DECISION LOGIC:
═════════════════════════════════════════════════════════

Checklist before deploying:
  ✓ Vault has funds: 10 ETH available
  ✓ Oracle is healthy: Price feed active
  ✓ No active position: Can deploy new
  ✓ Market conditions: Volatility < 8%
  ✓ Gas prices: Reasonable (< 50 gwei)
  ✓ Rate limiting: Last deploy > 1 hour ago

All checks pass → EXECUTE DEPLOYMENT
```

### 3.2 Deployment Execution

```
BOT CALLS: vault.deployToLP(10 ETH)

Step 1: VAULT APPROVES ROUTER
  vault.approveRouter(10 ETH)
  └─ Uniswap router now has permission
  └─ Can spend up to 10 ETH

Step 2: VAULT CALLS POSITION MANAGER
  positionManager.addLiquidity({
    pool: 0x... (stETH/USDC)
    lowerTick: 74100,
    upperTick: 77900,
    amount0: 5 ETH,
    amount1: 5 ETH worth of USDC,
    minAmount0: 4.9 ETH,
    minAmount1: 4.9 ETH worth,
    deadline: now + 1 hour
  })

Step 3: UNISWAP EXECUTES
  ├─ Takes 5 ETH from vault
  ├─ Takes 5 ETH worth USDC from vault (swapped)
  ├─ Mints LP position
  ├─ Returns position NFT to vault
  └─ Vault now has: 0 ETH left, 1 LP position

Step 4: VAULT UPDATES STATE
  position = {
    lowerTick: 74100,
    upperTick: 77900,
    liquidity: 1000 (example),
    owner: vault
  }
  deployedAmount = 10 ETH
  status = "DEPLOYED"

Step 5: EMIT EVENT
  emit DeployedToLP(10 ETH, lowerTick, upperTick)

RESULT:
  ✓ 10 ETH converted to LP tokens
  ✓ Position active and earning fees
  ✓ Bot monitoring now tracks position
```

### 3.3 Multiple Deployments

```
SCENARIO: Three deposits, staged deployment

T0 (Alice): Deposit 10 ETH
  Bot: Deploy 10 ETH immediately
  Status: 10 ETH deployed, 0 pending

T1 (Bob): Deposit 10 ETH
  Bot: Now have 10 ETH + fees earned
  Decision: Wait for next rebalance window
  Status: 10 ETH deployed, pending rebalance

T2 (Charlie): Deposit 10 ETH
  Bot: Now have 10 ETH + more pending
  Decision: Rebalance when strategy changes
  Status: 10 ETH deployed, 20 ETH accumulated
  
REBALANCE TRIGGER:
  Volatility increased to 3.5%
  Strategy: NORMAL (was TIGHT)
  Action: 
    ├─ Harvest current position fees
    ├─ Remove old position (±0.5%)
    ├─ Add new position (±2.5%)
    ├─ Increase liquidity with pending 20 ETH
    └─ New position size: 30 ETH
```

---

## 💰 STEP 4: FEES ACCUMULATE

### 4.1 How Fees Are Generated

```
UNISWAP V4 POOL ACTIVITY:
═════════════════════════════════════════════════════════

Vault LP Position:
  Range: [74100 : 77900]
  Liquidity: 1000 units
  Unclaimed fees: 0 ETH initially

Trading Activity:
  Trader 1: Swaps 100 USDC → 0.08 ETH
    Fee: 100 × 0.25% = 0.25 USDC (collected)
  
  Trader 2: Swaps 0.5 ETH → 625 USDC
    Fee: 0.5 × 0.25% = 0.00125 ETH (collected)
  
  Trader 3: Swaps 200 USDC → 0.16 ETH
    Fee: 200 × 0.25% = 0.50 USDC (collected)

VAULT POSITION ACCUMULATION:
  Each trade within range generates fee
  Fees accumulate in pool (not yet claimed)
  
  Daily volume: 100 ETH
  Fee tier: 0.25%
  Daily fees: 100 × 0.0025 = 0.25 ETH
  
  To vault share (10% of total): 0.025 ETH/day
```

### 4.2 Fee Accumulation Over Time

```
WEEK 1: ACCUMULATION
═════════════════════════════════════════════════════════

Day 1:
  Pool fees: 0.25 ETH
  Vault share (10%): 0.025 ETH
  Unclaimed in pool: 0.025 ETH
  Vault value: 10 ETH + 0.025 ETH = 10.025 ETH

Day 2:
  Pool fees: 0.25 ETH
  Vault share (10%): 0.025 ETH
  Unclaimed in pool: 0.050 ETH (cumulative)
  Vault value: 10 ETH + 0.050 ETH = 10.050 ETH

Day 3:
  Pool fees: 0.25 ETH
  Vault share (10%): 0.025 ETH
  Unclaimed in pool: 0.075 ETH
  Vault value: 10 ETH + 0.075 ETH = 10.075 ETH

... (continues)

Day 7 (end of week):
  Total pool fees: 1.75 ETH
  Vault accumulated: 0.175 ETH
  Vault value: 10 ETH + 0.175 ETH = 10.175 ETH
  
USER VIEW (Alice with 1 share):
  Initial: 10 ETH
  After 1 week: 10.175 ETH
  Earned: 0.175 ETH (1.75% weekly)
  APY: ~91% (if sustained)
```

### 4.3 Share Value Increases

```
SHARE VALUE MECHANISM:
═════════════════════════════════════════════════════════

Day 1:
  Vault value: 10 ETH
  Total shares: 1
  Share price: 10 ETH / 1 share = 10 ETH per share

Day 7 (after fee accumulation):
  Vault value: 10.175 ETH
  Total shares: 1 (unchanged!)
  Share price: 10.175 ETH / 1 share = 10.175 ETH per share
  
  User gain: 10.175 - 10.000 = 0.175 ETH per share ✓

User automatically benefits without needing to do anything!
Share value represents both principal + accumulated fees.
```

---

## 🔄 STEP 5: BOT REBALANCES

### 5.1 Rebalance Trigger

```
BOT MONITORING (Every 60 seconds):
═════════════════════════════════════════════════════════

T = 0 hours:
  Market: Stable (σ = 1.5%)
  Strategy: TIGHT (range ±0.5%)
  Position: [74,000 : 75,800]
  Status: Optimal

T = 12 hours:
  Market: Normal (σ = 2.8%)
  Strategy: Needs update → NORMAL (range ±2.5%)
  Position: Still TIGHT [74,000 : 75,800] (outdated!)
  
  BOT DECISION: REBALANCE NEEDED ✓
```

### 5.2 Rebalance Execution

```
BOT CALLS: vault.rebalance(newStrategy)

Step 1: HARVEST CURRENT FEES
  positionManager.collectFees(oldPosition)
  └─ Returns accumulated fees: 0.175 ETH
  └─ Added to vault balance

Step 2: REMOVE OLD POSITION
  positionManager.decreaseLiquidity(
    oldLowerTick: 74000,
    oldUpperTick: 75800,
    liquidity: 1000
  )
  └─ Returns: 5 ETH + 5 ETH worth USDC
  └─ Vault now has: 5 + 5 = 10 ETH worth assets

Step 3: HARVEST MORE FEES
  positionManager.collectFees(oldPosition)
  └─ Any remaining fees from old position
  └─ Add to vault

Step 4: ADD NEW POSITION
  positionManager.addLiquidity({
    lowerTick: 73850 (±2.5% for NORMAL),
    upperTick: 78150,
    amount: 10 ETH + accumulated
  })
  └─ Creates new, wider position
  └─ Better for normal volatility

Step 5: UPDATE STATE
  position = {
    lowerTick: 73850,
    upperTick: 78150,
    status: "ACTIVE"
  }
  lastRebalance = now

Step 6: EMIT EVENT
  emit Rebalanced(
    oldRange: [74000:75800],
    newRange: [73850:78150],
    feesHarvested: 0.175 ETH,
    timestamp
  )

RESULT:
  ✓ Fees harvested: 0.175 ETH
  ✓ Position adjusted: Wider range for normal market
  ✓ Better fee capture going forward
  ✓ Vault value: 10.175 ETH (fees now in vault)
```

### 5.3 Rebalance Schedule

```
TYPICAL REBALANCING PATTERN:
═════════════════════════════════════════════════════════

Week 1:
  Day 1: Volatility 1.5% → TIGHT (±0.5%)
  Day 3: Volatility 2.8% → NORMAL (±2.5%)
    Rebalance: Expand range, harvest 0.175 ETH
  Day 6: Volatility 1.8% → TIGHT (±0.5%)
    Rebalance: Tighten range, harvest 0.120 ETH

Week 2:
  Day 10: Volatility 3.2% → NORMAL (±2.5%)
    Rebalance: Expand range, harvest 0.150 ETH
  Day 14: Volatility 2.1% → TIGHT (±0.5%)
    Rebalance: Tighten range, harvest 0.110 ETH

TOTAL FEES COLLECTED IN 2 WEEKS:
  Week 1: 0.175 + 0.120 = 0.295 ETH
  Week 2: 0.150 + 0.110 = 0.260 ETH
  Total: 0.555 ETH (5.55% on 10 ETH in 2 weeks)
  Annualized: ~144% APY

REBALANCE FREQUENCY:
  Normal conditions: 1-2 times per week
  Volatile conditions: 3-4 times per week
  Stable conditions: 0-1 times per week
```

---

## 💸 STEP 6: USERS WITHDRAW + PROFIT

### 6.1 User Views Their Balance

```
USER CHECKING ACCOUNT (2 weeks later):
═════════════════════════════════════════════════════════

Alice deposited: 10 ETH
Alice's vault shares: 10

Query vault:
  vault.getUserValue(alice) = ?

Calculation:
  Total vault value: 10 ETH (principal) + 0.555 ETH (fees) 
                   = 10.555 ETH
  Alice's share: 10 shares / 10 total shares = 100%
  Alice's value: 10.555 ETH

Alice's earnings:
  Gain: 10.555 - 10.000 = 0.555 ETH
  Percentage: 5.55% (in 2 weeks)
  APY: 144% (if sustained)
  
Status: ✓ Profitable ✓ Ready to withdraw
```

### 6.2 Withdrawal Execution

```
ALICE CALLS: vault.withdraw(10 shares)
             // Burn all her shares

Step 1: VALIDATE
  require(alice.shares >= 10)              ✓ Pass
  require(vault.balance > 10.555 ETH)      ✓ Pass

Step 2: CALCULATE WITHDRAWAL AMOUNT
  totalVaultValue = 10.555 ETH
  totalShares = 10
  
  aliceWithdrawAmount = (10 / 10) × 10.555
                      = 10.555 ETH

Step 3: UPDATE STATE
  alice.shares = 0 (burned)
  totalShares = 0
  totalDeposits -= 10 (principal returned)
  accumulatedFees -= 0.555 (fees distributed)

Step 4: TRANSFER FUNDS
  vault sends 10.555 ETH to alice's wallet
  └─ 10.000 ETH principal
  └─ 0.555 ETH profit

Step 5: EMIT EVENT
  emit Withdrawn(alice, 10 ETH, 0.555 ETH)

RESULT:
  ✓ Alice receives: 10.555 ETH
  ✓ Original deposit: 10 ETH (returned)
  ✓ Profit: 0.555 ETH (earned)
  ✓ Return: 5.55% in 2 weeks
```

### 6.3 Partial Withdrawals

```
SCENARIO: Alice wants profit, keeps principal

Alice withdraws: 0.555 ETH in fees
Alice keeps: 10 ETH in principal

Query fees:
  vault.getUserFees(alice) = 0.555 ETH

Alice calls: vault.claimFees()
  └─ Vault sends: 0.555 ETH to alice

Result:
  Alice: +0.555 ETH (in wallet)
  Alice's remaining shares: 10
  Remaining vault value: 10 ETH
  
Alice continues earning on the 10 ETH!
```

### 6.4 Multiple Users Withdrawing

```
SCENARIO: All three users withdraw after 2 weeks

Alice (first depositor):
  Deposit: 10 ETH
  Shares: 10 (50.76%)
  Earned: 0.555 × 0.5076 = 0.281 ETH
  Withdraws: 10.281 ETH
  Return: 2.81% (equivalent APY: 73%)

Bob (second depositor, 1 hour later):
  Deposit: 10 ETH
  Shares: 9.76 (49.47%)
  Earned: 0.555 × 0.4947 = 0.275 ETH
  Withdraws: 10.275 ETH
  Return: 2.75% (equivalent APY: 72%)

Charlie (third depositor, 2 hours later):
  Deposit: 10 ETH
  Shares: 9.52 (48.28%) 
  Earned: 0.555 × 0.4828 = 0.268 ETH
  Withdraws: 10.268 ETH
  Return: 2.68% (equivalent APY: 70%)

TOTAL WITHDRAWAL:
  Vault paid out: 30.824 ETH
  Vault received: 30 ETH (deposits)
  Protocol profit: 0 (fees already allocated)
  Status: ✓ All withdrawals honored ✓

⚠️ NOTE: Later depositors earn slightly less
         because they paid premium on entry
         This is mathematically fair
```

---

## 🔐 EMERGENCY SCENARIOS

### Emergency #1: Oracle Failure

```
SCENARIO: Chainlink feed goes offline

Detection:
  Bot checks: oracle.lastUpdated()
  If > 30 minutes old:
    └─ Feed is stale
    └─ SAFETY TRIGGERED

Bot Action:
  Step 1: PAUSE VAULT
    vault.pause()
    └─ No new deposits allowed
    └─ No rebalancing

  Step 2: HARVEST ALL FEES
    position.collectFees()
    └─ Secure any accumulated fees
    └─ Protect user earnings

  Step 3: EVALUATE OPTIONS
    - Wait for feed recovery (max 2 hours)
    - Manual override by multisig
    - Exit position if necessary

  Step 4: EXECUTE RECOVERY
    If feed resumes:
      vault.unpause()
      Continue normally
    
    If feed fails:
      vault.emergencyExit()
      Convert to stablecoin
      Preserve capital

User Impact:
  ✓ Funds protected
  ✓ Fees secured
  ✓ Can withdraw anytime
  ✓ No forced losses
```

### Emergency #2: Extreme Volatility

```
SCENARIO: stETH drops 10% in 30 minutes

Detection:
  Bot checks: price change > 10% in 30 min
  └─ EMERGENCY SIGNAL

Bot Action:
  Step 1: PREPARE EXIT
    Harvest all fees immediately
    Calculate liquidation price
    Prepare to exit

  Step 2: EXECUTION
    if volatility > 8%:
      strategy = EXIT
      removeLiquidity(all)
      swapToStablecoin(eth → usdc)
      Result: All capital in USDC (preserved)

User Impact:
  ✓ Capital preserved in stablecoin
  ✓ No forced liquidation
  ✓ Can recover when price stabilizes
  ✗ Opportunity cost (fees not earned during drop)
```

### Emergency #3: Contract Exploit

```
SCENARIO: Vulnerability discovered in code

Detection:
  Security monitoring alerts multisig
  Multisig team investigates
  Confirms vulnerability

Multisig Action:
  Step 1: PAUSE (if not already)
    vault.pause()
    └─ No transactions allowed

  Step 2: NOTIFY USERS
    Announce emergency pause
    Explain timelock delay
    Give users time to prepare

  Step 3: WITHDRAW DELAY
    Timelock: 2-7 days
    Users can withdraw anytime
    Capital not at risk (locked in vault)

  Step 4: FIX & REDEPLOY
    Engineers fix vulnerability
    Deploy new contract
    Migrate user funds
    Resume operations

User Impact:
  ✓ Funds never at risk (locked in contract)
  ✓ Can withdraw anytime during pause
  ✓ Timelock allows careful fix
  ✗ Operations halted temporarily
```

---

## 📊 COMPLETE 30-DAY SCENARIO

### Week 1: Launch & Deposits

```
Day 1 (Monday):
  Vault launches
  Alice deposits: 10 ETH
  Bot deploys: 10 ETH to LP
  Strategy: TIGHT (σ = 1.2%)

Day 2:
  Pool volume: 50 ETH traded
  Fees generated: 0.125 ETH
  Vault share: 0.0125 ETH
  Vault value: 10.0125 ETH

Day 3 (Wednesday):
  Bob deposits: 10 ETH
  Vault balance: 20.0125 ETH
  Alice's share: 50.06% (premium paid)
  Bob's share: 49.94%

Day 4:
  Pool volume: 75 ETH
  Fees: 0.1875 ETH
  Vault fees: 0.1875 ETH
  Vault value: 20.20 ETH

Day 5 (Friday):
  Volatility increased: 2.8%
  Strategy change: TIGHT → NORMAL
  Bot rebalances: Harvest 0.2 ETH, adjust range
  Vault value: 20.2 ETH (fees secured)

Day 7 (Sunday):
  Week 1 summary:
    Total fees: 0.45 ETH
    APY: ~117%
    Alice earned: 0.227 ETH (50.06% of 0.45)
    Bob earned: 0.223 ETH (49.94% of 0.45)
```

### Week 2: Growth & Optimization

```
Day 10 (Wednesday):
  Charlie deposits: 10 ETH
  Vault value: 30.45 ETH
  Alice: 33.37%
  Bob: 32.89%
  Charlie: 33.74%

Day 14 (Sunday):
  Week 2 summary:
    Total fees: 0.52 ETH
    All users earning fees
    Vault value: 30.97 ETH
    
  Alice: 30.97 × 0.3337 = 10.327 ETH
  Bob: 30.97 × 0.3289 = 10.191 ETH
  Charlie: 30.97 × 0.3374 = 10.452 ETH
```

### Week 3-4: Scaling & Stability

```
Days 21-28:
  More users join
  Vault grows to: 50 ETH
  Market stabilizes
  Fewer rebalances
  More consistent fees

Day 28 (Sunday):
  4-week summary:
    Total fees: 1.8 ETH
    Alice earned: 0.600 ETH (33.3%)
    Alice value: 10.6 ETH
    Alice return: 6% in 4 weeks
    APY: 78%
```

---

## 📈 OPERATIONAL DASHBOARD

### Live Status View

```
VAULT OPERATIONAL DASHBOARD:
═════════════════════════════════════════════════════════

[REAL-TIME METRICS]
Vault Balance:        50.75 ETH
Total Users:          25
Total Shares:         240
Share Price:          0.2115 ETH per share
Average APY:          45-65% (varies with volume)

[LIQUIDITY POSITION]
Lower Tick:           73,850
Upper Tick:           78,150
Liquidity:            5,000 units
Strategy:             NORMAL (±2.5%)
Position Health:      ✓ Optimal

[FEE TRACKING]
Today's Fees:         0.15 ETH
Week's Fees:          1.05 ETH
Month's Fees:         4.2 ETH
Total Fees Collected: 8.7 ETH

[MARKET CONDITIONS]
Current Price:        $1,234.56
24h Volatility:       2.3%
Oracle Deviation:     0.8%
Feed Staleness:       12 seconds
Status:               ✓ Healthy

[PROTOCOL FEES]
Protocol 7%:          0.609 ETH
Performance 10%:      0.870 ETH
User Share:           7.221 ETH (remaining)

[VAULT HEALTH]
Invariant Check:      ✓ Pass (50.75 = 50.75)
Solvency:             ✓ 100%
Last Rebalance:       2 hours ago
Uptime:               99.97%

[RECENT TRANSACTIONS]
20:45 - Alice withdrew 10.327 ETH
20:30 - Rebalance executed (0.15 ETH harvested)
20:15 - Charlie claimed 0.2 ETH fees
20:00 - New deposit from Dana (5 ETH)
```

### Monitoring Alerts

```
ALERT SYSTEM:
═════════════════════════════════════════════════════════

✓ Green (Normal):
  - Volatility 0-3%
  - Oracle healthy
  - Fees accumulating
  - Position optimal
  
⚠️ Yellow (Monitor):
  - Volatility 3-6% (may need rebalance)
  - Oracle deviation > 1.5%
  - Feed slightly stale (10-20 min)
  - Position approaching outer range
  
🔴 Red (Emergency):
  - Volatility > 8% (exit triggered)
  - Oracle deviation > 2.4%
  - Feed stale > 30 minutes
  - Price crash > 10% in 1 hour
  - Contract vulnerability detected
```

---

## ✅ OPERATIONAL CHECKLIST

### Daily Operations

```
□ Bot monitoring active (check logs)
□ Vault balance matches expected
□ Liquidity position healthy
□ Oracle feeds healthy
□ No emergency alerts
□ Fee accumulation ongoing
□ Share value increasing
```

### Weekly Operations

```
□ Generate weekly fee report
□ Verify fee distributions
□ Check rebalance history
□ Monitor gas costs
□ Review user deposits/withdrawals
□ Update metrics dashboard
□ Validate invariants
```

### Monthly Operations

```
□ Complete monthly audit
□ Publish fee breakdown
□ Analyze APY performance
□ Review emergency procedures
□ Update documentation
□ Security check
□ Governance review
```

---

**Status:** ✅ COMPLETE OPERATIONAL GUIDE

Repository: https://github.com/jacklevin74/uniswap-v4-steth-hook-hardened
