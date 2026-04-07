# Vault Share Mechanics & APY Calculations
**How Users Earn Fees Through Vault Shares**

**Date:** 2026-04-06  
**Status:** ✅ COMPLETE GUIDE

---

## 🎯 Core Concept: Vault Shares

### Simple Definition
```
User Share % = User Deposit / Total Vault Deposits
User Fee Earnings = Total Pool Fees × User Share %
```

### Example
```
Scenario:
  Total vault deposits: 1,000,000 USDC
  User A deposit: 10,000 USDC
  Total pool fees collected: 1,000 USDC
  
Calculation:
  User A share = 10,000 / 1,000,000 = 0.01 (1%)
  User A fees = 1,000 × 0.01 = 10 USDC
```

---

## 📊 Complete Vault Economics Example

### Week 1: Initial State

```
VAULT STATE:
═════════════════════════════════════════════════════════

Total Deposits: 0 USDC
Total Shares: 0
Total Fees: 0 USDC
```

---

### Week 1: User A Deposits

```
USER A DEPOSITS 10,000 USDC
═════════════════════════════════════════════════════════

Transaction:
  └─ User A: sends 10,000 USDC to vault
  
Vault processing:
  └─ Receives: 10,000 USDC
  └─ Creates: 10,000 vault shares
  └─ Assigns: All shares to User A
  
New vault state:
  Total Deposits: 10,000 USDC
  Total Shares: 10,000
  User A: 10,000 shares (100%)
  
Shares breakdown:
  User A share % = 10,000 / 10,000 = 100%
```

---

### Week 1: Pool Generates Fees

```
UNISWAP V4 POOL ACTIVITY
═════════════════════════════════════════════════════════

Trading volume: 100,000 USDC swapped
Fee tier: 0.25%
Fees generated: 100,000 × 0.0025 = 250 USDC

Fee distribution:
  └─ To vault LP position: 250 USDC
  └─ Unclaimed in pool: 250 USDC
```

---

### Week 1: Bot Harvests Fees

```
BOT COLLECTS FEES
═════════════════════════════════════════════════════════

Action:
  └─ Bot calls: pool.collectFees()
  └─ Returns: 250 USDC to vault
  
Vault state updates:
  Total Deposits: 10,000 USDC (unchanged)
  Total Fees: 250 USDC (accumulated)
  User A fees: 10,000 / 10,000 × 250 = 250 USDC
  
User A position:
  Original deposit: 10,000 USDC
  Earned fees: 250 USDC
  Total value: 10,250 USDC
```

---

### Week 2: User B Joins

```
USER B DEPOSITS 5,000 USDC
═════════════════════════════════════════════════════════

Before deposit:
  Total Deposits: 10,000 USDC
  Total Fees: 250 USDC
  User A: 10,000 shares (100%)

User B deposits:
  └─ User B: sends 5,000 USDC to vault
  
Vault processing:
  └─ Receives: 5,000 USDC
  └─ Creates: 5,000 vault shares
  └─ Assigns: All shares to User B
  
New vault state:
  Total Deposits: 15,000 USDC
  Total Shares: 15,000
  Total Fees: 250 USDC (unchanged, accumulated earlier)
  
Shares breakdown:
  User A: 10,000 / 15,000 = 66.67%
  User B: 5,000 / 15,000 = 33.33%
  
Fee ownership:
  User A: 250 × 0.6667 = 166.67 USDC
  User B: 250 × 0.3333 = 83.33 USDC
  
⚠️ NOTE: User B gets no fees (they joined after fees were earned)
           Fees only go to users who deposited before fees were earned
```

---

### Week 2: More Trading, More Fees

```
WEEK 2 POOL ACTIVITY
═════════════════════════════════════════════════════════

New trading volume: 150,000 USDC swapped
Fees generated: 150,000 × 0.0025 = 375 USDC

Fee distribution to vault:
  └─ 375 USDC added to vault fees
  
Updated vault state:
  Total Deposits: 15,000 USDC
  Total Fees: 250 + 375 = 625 USDC
  
Fee ownership (pro-rata by shares):
  User A: 625 × 0.6667 = 416.67 USDC
  User B: 625 × 0.3333 = 208.33 USDC
  
⚠️ IMPORTANT: User B now benefits from Week 2 fees
              Even though they didn't deposit in Week 1
```

---

### Week 2: Fee Distribution

```
OPTION 1: DISTRIBUTE FEES TO USERS (Weekly)
═════════════════════════════════════════════════════════

User A claims fees:
  Claimable: 416.67 USDC
  User A calls: vault.claimFees()
  Vault sends: 416.67 USDC to User A
  
User B claims fees:
  Claimable: 208.33 USDC
  User B calls: vault.claimFees()
  Vault sends: 208.33 USDC to User B
  
Vault state after distribution:
  Total Deposits: 15,000 USDC (unchanged)
  Total Fees: 0 (distributed)
  User A: 10,000 shares
  User B: 5,000 shares

OPTION 2: REINVEST FEES (Compounding)
═════════════════════════════════════════════════════════

Fees stay in vault, automatically reinvested:
  Total Deposits: 15,000 + 625 = 15,625 USDC
  Total Fees: 0 (now part of deposits)
  
New share values:
  User A shares: 10,000
  User A deposit value: 10,000 × (15,625 / 15,000) = 10,416.67 USDC
  
  User B shares: 5,000
  User B deposit value: 5,000 × (15,625 / 15,000) = 5,208.33 USDC

⚠️ KEY DIFFERENCE:
   Option 1: Users receive 625 USDC in cash
   Option 2: Users' share value increases by 625 USDC
   Both are equivalent, just different distributions
```

---

## 💰 APY Calculation

### Method 1: Simple APY (Annual Projection)

```
FORMULA:
  APY = (Fees Earned / Deposit) × (365 / Days) × 100%

EXAMPLE 1: User A after 1 week
  Deposit: 10,000 USDC
  Fees earned: 250 USDC (first week only)
  Days elapsed: 7
  
  APY = (250 / 10,000) × (365 / 7) × 100%
      = 0.025 × 52.14 × 100%
      = 130.9% APY

EXAMPLE 2: User A after 2 weeks
  Deposit: 10,000 USDC
  Fees earned: 625 USDC
  Days elapsed: 14
  
  APY = (625 / 10,000) × (365 / 14) × 100%
      = 0.0625 × 26.07 × 100%
      = 162.9% APY
```

### Method 2: Compounded APY (Realistic)

```
FORMULA (with compounding):
  APY = [(Final Value / Initial Value)^(365 / Days) - 1] × 100%

EXAMPLE: User A after 1 month (30 days)
  Initial value: 10,000 USDC
  Fees earned: ~1,500 USDC (4 weeks × 375/week)
  Final value: 11,500 USDC
  
  APY = [(11,500 / 10,000)^(365 / 30) - 1] × 100%
      = [1.15^12.17 - 1] × 100%
      = [5.09 - 1] × 100%
      = 409% APY

⚠️ NOTE: This assumes trading volume stays constant
         In reality, volume varies daily/weekly
```

### Method 3: Average APY (Conservative)

```
CONSERVATIVE ESTIMATE:
  Assume: 0.25% fee tier, 50% of capital earning fees per day
  
  Daily fees: TVL × 0.25% × 0.5 = 0.00125 × TVL
  Annual fees: 0.00125 × 365 = 45.6% per year
  
REALISTIC RANGE:
  Conservative: 10-15% APY
  Normal: 15-25% APY
  Strong market: 25-50% APY
  Bull market: 50%+ APY
```

---

## 📈 Fee Distribution Methods

### Method A: Fees Stay in Vault (Compounding)

```
MECHANICS:
═════════════════════════════════════════════════════════

Week 0: User deposits 10,000 USDC
  └─ Vault holds: 10,000 USDC
  └─ User gets: 10,000 shares
  └─ Share value: 1.0 USDC per share

Week 1: Fees earned 250 USDC
  └─ Vault now holds: 10,250 USDC
  └─ User still has: 10,000 shares
  └─ New share value: 10,250 / 10,000 = 1.025 USDC per share
  └─ User value: 10,000 × 1.025 = 10,250 USDC

Week 2: More fees earned 375 USDC
  └─ Vault now holds: 10,625 USDC
  └─ User still has: 10,000 shares
  └─ New share value: 10,625 / 10,000 = 1.0625 USDC per share
  └─ User value: 10,000 × 1.0625 = 10,625 USDC

BENEFIT:
  Compounding effect (fees earn fees)
  Automatic reinvestment
  No claim transactions needed

DRAWBACK:
  User doesn't receive cash
  Only realizes gains on withdrawal
```

### Method B: Fees Distributed Weekly

```
MECHANICS:
═════════════════════════════════════════════════════════

Week 0: User deposits 10,000 USDC
  └─ Vault holds: 10,000 USDC
  └─ User gets: 10,000 shares

Week 1: Fees earned 250 USDC
  └─ Vault distributes: 250 USDC to all users pro-rata
  └─ User receives: 250 USDC (in cash)
  └─ Vault now holds: 10,000 USDC (fees removed)
  └─ User value: 10,000 USDC + 250 USDC = 10,250 USDC

Week 2: More fees earned 375 USDC
  └─ Vault distributes: 375 USDC to all users pro-rata
  └─ User receives: 375 USDC (in cash)
  └─ Vault now holds: 10,000 USDC (fees removed again)
  └─ User value: 10,000 USDC + 625 USDC = 10,625 USDC

BENEFIT:
  Transparent (users see cash earnings)
  Can reinvest elsewhere if desired
  Clear accounting

DRAWBACK:
  No compounding
  User must track earnings
  Transaction fees for distributions
```

### Method C: Hybrid (Fees + Compounding)

```
MECHANICS:
═════════════════════════════════════════════════════════

Week 0: User deposits 10,000 USDC
  └─ Vault holds: 10,000 USDC
  └─ Share value: 1.0 USDC

Week 1: Fees earned 250 USDC
  └─ 50% distributed (125 USDC), 50% reinvested (125 USDC)
  └─ User receives: 125 USDC (in cash)
  └─ Vault holds: 10,125 USDC
  └─ Share value: 10,125 / 10,000 = 1.0125 USDC
  └─ User value: 10,000 × 1.0125 + 125 = 10,250 USDC

Week 2: More fees earned 375 USDC
  └─ 50% distributed (187.50 USDC), 50% reinvested (187.50 USDC)
  └─ User receives: 187.50 USDC (in cash)
  └─ Vault holds: 10,312.50 USDC
  └─ Share value: 10,312.50 / 10,000 = 1.03125 USDC
  └─ User value: 10,000 × 1.03125 + 312.50 = 10,625 USDC

BENEFIT:
  Both compounding AND cash returns
  Flexible (users can choose ratio)
  Best of both worlds
```

---

## 🎯 Real-World Scenario: 3-Month Journey

```
SCENARIO: Alice's 3-Month Investment
═════════════════════════════════════════════════════════

MONTH 1: DEPOSITS 10,000 USDC
─────────────────────────────────
Week 1: 100,000 USDC volume → 250 USDC fees
  User share: 100%
  Alice earns: 250 USDC
  APY: 130%

Week 2: 150,000 USDC volume → 375 USDC fees
  Alice cumulative: 625 USDC
  APY: 162%

Week 3: 125,000 USDC volume → 312.50 USDC fees
  Alice cumulative: 937.50 USDC
  APY: 122%

Week 4: 175,000 USDC volume → 437.50 USDC fees
  Alice cumulative: 1,375 USDC
  APY: 142%

Month 1 total: 1,375 USDC earned
Vault state:
  Total deposits: 10,000 USDC
  Total fees: 1,375 USDC
  Alice value: 11,375 USDC
  Accumulated APY: 13.75% (for 1 month)

─────────────────────────────────
MONTH 2: BOB DEPOSITS 5,000 USDC
─────────────────────────────────
Now vault has:
  Total deposits: 15,000 USDC
  Alice share: 10,000 / 15,000 = 66.67%
  Bob share: 5,000 / 15,000 = 33.33%

Week 5: 200,000 USDC volume → 500 USDC fees
  Alice earns: 500 × 0.6667 = 333.35 USDC
  Bob earns: 500 × 0.3333 = 166.65 USDC
  Alice cumulative: 1,708.35 USDC

Week 6-8: Similar pattern
  Average fees/week: 450 USDC
  Alice gets: ~300 USDC/week
  Bob gets: ~150 USDC/week

Month 2 total:
  Alice: +1,200 USDC → Total: 2,575 USDC
  Bob: +600 USDC → Total: 5,600 USDC

─────────────────────────────────
MONTH 3: CHARLIE JOINS, ALICE WITHDRAWS
─────────────────────────────────
Charlie deposits: 3,000 USDC
New shares:
  Alice: 10,000 / 18,000 = 55.56%
  Bob: 5,000 / 18,000 = 27.78%
  Charlie: 3,000 / 18,000 = 16.67%

Week 9-12: Continued trading
  Average fees/week: 480 USDC
  Alice gets: 480 × 0.5556 = 266.68 USDC/week
  Bob gets: 480 × 0.2778 = 133.34 USDC/week
  Charlie gets: 480 × 0.1667 = 80.00 USDC/week

Month 3 total (4 weeks):
  Alice: +1,067 USDC → Total: 3,575 USDC
  Bob: +533 USDC → Total: 6,133 USDC
  Charlie: +320 USDC → Total: 3,320 USDC

─────────────────────────────────
FINAL RESULTS (3 months)
─────────────────────────────────
Alice:
  Deposit: 10,000 USDC
  Earnings: 3,575 USDC
  Final value: 13,575 USDC
  Return: 35.75% (3 months)
  Annualized APY: ~143% (if sustained)

Bob:
  Deposit: 5,000 USDC
  Earnings: 1,133 USDC (joined month 2)
  Final value: 6,133 USDC
  Return: 22.67% (2 months)
  Annualized APY: ~135% (if sustained)

Charlie:
  Deposit: 3,000 USDC
  Earnings: 320 USDC (joined month 3)
  Final value: 3,320 USDC
  Return: 10.67% (1 month)
  Annualized APY: ~128% (if sustained)

⚠️ IMPORTANT OBSERVATIONS:
  1. Early depositors earn more (more time to earn)
  2. As vault grows, individual % returns decrease
  3. APY varies with trading volume
  4. Consistent trading = consistent earnings
```

---

## 📊 Smart Contract Implementation

### Share Accounting

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

contract VaultWithShares {
    
    // =========================================
    // STATE
    // =========================================
    
    // User → Vault Shares (not deposits!)
    mapping(address => uint256) public userShares;
    
    // Total vault shares issued
    uint256 public totalShares;
    
    // Total vault deposits (tracked separately for invariant)
    uint256 public totalDeposits;
    
    // Accumulated fees (not yet distributed)
    uint256 public accumulatedFees;
    
    // =========================================
    // DEPOSIT: Mint Shares
    // =========================================
    
    /**
     * When user deposits, we mint shares proportional to their deposit
     * Early depositors get 1:1 ratio
     * Later depositors get ratio adjusted by accumulated fees
     */
    function deposit() external payable {
        require(msg.value > 0, "Deposit > 0");
        
        uint256 sharesToMint;
        
        if (totalShares == 0) {
            // First deposit: 1:1 ratio
            sharesToMint = msg.value;
        } else {
            // Later deposits: account for accumulated fees
            // shares_to_mint = (deposit / current_vault_value) × total_shares
            uint256 currentVaultValue = totalDeposits + accumulatedFees;
            sharesToMint = (msg.value * totalShares) / currentVaultValue;
        }
        
        // Mint shares to user
        userShares[msg.sender] += sharesToMint;
        totalShares += sharesToMint;
        totalDeposits += msg.value;
        
        emit Deposited(msg.sender, msg.value, sharesToMint);
    }
    
    // =========================================
    // WITHDRAW: Burn Shares
    // =========================================
    
    /**
     * When user withdraws, we burn their shares
     * They get back: (shares / totalShares) × vaultValue
     */
    function withdraw(uint256 sharesToBurn) external {
        require(userShares[msg.sender] >= sharesToBurn, "Insufficient shares");
        
        // Calculate user's portion of vault
        uint256 totalVaultValue = totalDeposits + accumulatedFees;
        uint256 userValue = (sharesToBurn * totalVaultValue) / totalShares;
        
        // Update state
        userShares[msg.sender] -= sharesToBurn;
        totalShares -= sharesToBurn;
        totalDeposits -= userValue; // Reduce tracked deposits
        
        // Send funds
        (bool success, ) = payable(msg.sender).call{value: userValue}("");
        require(success, "Transfer failed");
        
        emit Withdrawn(msg.sender, userValue, sharesToBurn);
    }
    
    // =========================================
    // FEES: Accumulate and Distribute
    // =========================================
    
    /**
     * Bot calls this when collecting fees from pool
     */
    function addFees(uint256 feeAmount) external onlyRole(BOT_ROLE) {
        accumulatedFees += feeAmount;
        emit FeesAccumulated(feeAmount);
    }
    
    /**
     * Users can claim their share of fees
     */
    function claimFees() external {
        if (accumulatedFees == 0) return;
        
        // User's fee share = (userShares / totalShares) × accumulatedFees
        uint256 userFeeShare = (userShares[msg.sender] * accumulatedFees) / totalShares;
        
        // Subtract from accumulated fees
        accumulatedFees -= userFeeShare;
        
        // Send to user
        (bool success, ) = payable(msg.sender).call{value: userFeeShare}("");
        require(success, "Transfer failed");
        
        emit FeesClaimed(msg.sender, userFeeShare);
    }
    
    // =========================================
    // VIEW: Calculate User's Value
    // =========================================
    
    /**
     * What is user's total vault value?
     * = (userShares / totalShares) × (totalDeposits + accumulatedFees)
     */
    function getUserValue(address user) external view returns (uint256) {
        if (totalShares == 0) return 0;
        
        uint256 vaultTotal = totalDeposits + accumulatedFees;
        return (userShares[user] * vaultTotal) / totalShares;
    }
    
    /**
     * What is user's earned fees?
     */
    function getUserFees(address user) external view returns (uint256) {
        if (totalShares == 0) return 0;
        
        return (userShares[user] * accumulatedFees) / totalShares;
    }
    
    /**
     * User's share percentage
     */
    function getUserSharePercentage(address user) external view returns (uint256) {
        if (totalShares == 0) return 0;
        
        return (userShares[user] * 10000) / totalShares; // In basis points
    }
}
```

---

## 🎓 Key Insights

### 1. Shares Are Better Than Tracking Deposits

**Why shares instead of tracking deposits?**

```
❌ TRACKING DEPOSITS:
   User deposits: 10,000 USDC
   Fees earned: 1,000 USDC
   Total value: 11,000 USDC
   Problem: Need to track each user's fees separately
   
✅ TRACKING SHARES:
   User deposit: 10,000 USDC → 10,000 shares
   Fees earned: 1,000 USDC (increases vault value)
   User shares: 10,000 (unchanged!)
   Share value: 1.10 USDC per share (was 1.0)
   User value: 10,000 × 1.10 = 11,000 USDC
   
   Benefit: Automatic fee distribution!
            Just burn shares on withdrawal
```

### 2. Share Value Increases With Fees

```
Time 0: Vault has 100 USDC, 100 shares
        Share value = 100 / 100 = 1.0 USDC per share

Time 1: Vault earns 25 USDC in fees
        Vault now has 125 USDC, still 100 shares
        Share value = 125 / 100 = 1.25 USDC per share
        
        User with 1 share:
        - Initially worth: 1.0 USDC
        - Now worth: 1.25 USDC
        - Gained: 0.25 USDC (their share of fees)
```

### 3. Late Depositors Pay For Early Gains

```
Vault starts with:
  10 shares @ 2.0 USDC each = 20 USDC total value

Early user (owns 10 shares):
  Value: 20 USDC

New user deposits 10 USDC:
  Vault now has: 30 USDC total value
  New user gets: 10 / 30 × 10 = 3.33 shares (not 10!)
  
  Why? Because early user already earned gains
  Early user: 10 shares @ 3.0 per share = 30 USDC
  
  Fairness: Late depositor buys at premium (3.0 vs 2.0)
            This premium compensates early depositors
```

### 4. Total Fee Distribution is Zero-Sum

```
Vault earns 100 USDC in fees

User A (50% share): Gets 50 USDC
User B (30% share): Gets 30 USDC
User C (20% share): Gets 20 USDC

Total distributed: 50 + 30 + 20 = 100 USDC ✓

This is guaranteed by shares:
  (A_shares / total) × 100 +
  (B_shares / total) × 100 +
  (C_shares / total) × 100 =
  (A + B + C) / total × 100 = 100
```

---

## 💡 Advanced Topics

### Rebalancing Impact on Shares

```
SCENARIO: Bot rebalances LP position

Before:
  Vault value: 15,000 USDC
  Total shares: 10,000
  Share price: 1.50 USDC

Rebalancing happens (no money in/out):
  Vault value: Still 15,000 USDC (no fees/losses)
  Total shares: Still 10,000
  Share price: Still 1.50 USDC

⚠️ IMPORTANT: Rebalancing doesn't change share value
             It changes the position, not the total value
             Share value only changes with fees or losses
```

### Impermanent Loss Impact

```
SCENARIO: stETH price drops 5%, causing IL

Before:
  Vault value: 10,000 USDC
  Total shares: 10,000
  Share price: 1.0 USDC

IL occurs:
  Vault value: 9,500 USDC (5% loss)
  Total shares: 10,000
  Share price: 0.95 USDC
  
  User loss: Their shares worth less
             10,000 shares × (0.95 - 1.0) = -500 USDC

On withdrawal:
  User withdraws all 10,000 shares
  Gets: 10,000 × 0.95 = 9,500 USDC
  Loss: 500 USDC (realized)
```

### Gas Optimization: Batch Claims

```
EXPENSIVE (per-user):
  100 users × claim() calls = 100 transactions
  Cost: ~2300 gas each = 230K gas total

OPTIMIZED (batch):
  1 admin call = claims for all users
  Cost: ~50K gas
  
  Savings: ~180K gas per distribution
  At 30 gwei: ~$5.40 saved per distribution
  Weekly: ~$280 saved per month
```

---

## ✅ Implementation Checklist

Before deploying vault:

```
SHARE MECHANICS:
□ Mint shares on deposit
□ Burn shares on withdrawal
□ Track total shares
□ Calculate share value correctly
□ Handle first deposit (1:1 ratio)
□ Handle later deposits (fee-adjusted)

FEE ACCOUNTING:
□ Accumulate fees in contract
□ Calculate user fee share
□ Allow fee claims
□ Emit events on fee accumulation
□ Emit events on fee claims

VIEW FUNCTIONS:
□ getUserValue() - current total value
□ getUserFees() - current claimable fees
□ getUserShares() - shares owned
□ getSharePrice() - vault value / total shares
□ getVaultStats() - total value, shares, etc.

EDGE CASES:
□ First deposit (totalShares = 0)
□ Division by zero (if totalShares = 0)
□ Rounding (share amounts always integer)
□ Dust (very small amounts)
```

---

## 📞 FAQ

### Q: Why do early depositors earn more?
**A:** They own a larger share. If vault starts with 1 user with 100%, they get 100% of fees until someone deposits. Later, they own less % but still keep what they earned.

### Q: What if I deposit after fees are earned?
**A:** Your shares are worth more (you pay premium), but that's fair. You're buying in at higher share price, so you benefit from that premium relative to future fees.

### Q: Can share price go down?
**A:** Yes, if:
1. Impermanent loss occurs (price movement)
2. Smart contract is exploited
3. Liquidation happens
4. LP range is hit hard

### Q: How often should I claim fees?
**A:** 
- Weekly is common (batched distributions)
- Daily if fees are large
- Less often if fees are small (gas costs matter)

### Q: What if I forget to claim?
**A:** Unclaimed fees just accumulate. Your share value increases anyway (fees are in vault). You can claim anytime.

### Q: Can admin steal my fees?
**A:** No, shares are trustless. Your fee share = (your shares / total shares) × accumulated fees. You can verify with public functions.

---

**Status:** ✅ COMPLETE GUIDE WITH EXAMPLES & CODE

Repository: https://github.com/jacklevin74/uniswap-v4-steth-hook-hardened
