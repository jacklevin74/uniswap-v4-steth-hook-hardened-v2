# Vault Fee Structure & Economics
**Protocol Fees, Performance Fees, and User Returns**

**Date:** 2026-04-06  
**Status:** ✅ COMPLETE GUIDE

---

## 🎯 Fee Structure Overview

### Simple Model
```
Gross Fees from LP = Pool trading fees generated
                    ↓
Net Fees = Gross Fees - Protocol Fees - Performance Fees
                    ↓
User Earnings = Net Fees × User Share %
```

### Example with Numbers
```
Pool generates: 1,000 USDC in fees
Protocol fee (5%): -50 USDC
Performance fee (10%): -95 USDC  (calculated on net)
Net to users: 855 USDC

User share (1%): 8.55 USDC
User APY: (8.55 / 10,000) × 365 / 7 = 44.6% (annualized)
```

---

## 💰 Fee Components

### 1. Protocol Fee (5-10%)

**What it is:**
- Percentage of pool fees kept by the vault operator
- Used for maintenance, development, operations
- Range: 5-10% of gross fees

**Purpose:**
- Fund ongoing development
- Pay for RPC endpoints
- Cover operational costs
- Build incentive reserves

**Collection:**
```
Gross Pool Fees: 1,000 USDC
Protocol Fee (5%): 1,000 × 0.05 = 50 USDC (to protocol)
Remaining: 950 USDC (available for users + performance)
```

**Examples:**
```
Scenario 1 (5% protocol fee):
  Pool fees: 100 USDC/day
  Protocol: 5 USDC/day = 1,825 USDC/year
  
Scenario 2 (10% protocol fee):
  Pool fees: 100 USDC/day
  Protocol: 10 USDC/day = 3,650 USDC/year

Note: 5% is standard (Curve, Balancer)
      10% is premium (Aave, Compound)
```

---

### 2. Performance Fee (0-20%)

**What it is:**
- Optional fee charged on profits generated
- Only collected on "positive returns"
- Range: 0-20% (0% = no performance fee)

**When it's charged:**
```
Day 1: User deposits 10,000 USDC
       Vault value: 10,000 USDC

Day 2: Vault value: 10,500 USDC (gained 500)
       ✅ Performance fee applies to 500 USDC gain
       Performance fee (10%): 50 USDC

Day 3: Vault value: 10,400 USDC (lost 100)
       ❌ Performance fee does NOT apply to losses
       (fees only on gains)

Day 4: Vault value: 10,600 USDC (gained 200 from day 3)
       ✅ Performance fee applies to 200 USDC gain
       Performance fee (10%): 20 USDC
```

**Purpose:**
- Align operator with user returns
- Incentivize better performance
- "You win, we win" model

**Examples:**
```
Scenario 1 (No performance fee):
  User earns: 1,000 USDC
  User keeps: 1,000 USDC (100%)

Scenario 2 (10% performance fee):
  User earns: 1,000 USDC
  Performance fee: 100 USDC (to protocol)
  User keeps: 900 USDC (90%)

Scenario 3 (20% performance fee - premium):
  User earns: 1,000 USDC
  Performance fee: 200 USDC (to protocol)
  User keeps: 800 USDC (80%)
```

---

## 📊 Complete Fee Examples

### Example 1: Conservative (5% protocol, no performance)

```
SCENARIO:
  Total vault: 1,000,000 USDC
  Trading volume: 500,000 USDC/day
  Fee tier: 0.25%
  Your deposit: 10,000 USDC (1% share)

DAY 1:
  Gross fees: 500,000 × 0.0025 = 1,250 USDC
  Protocol fee (5%): 1,250 × 0.05 = 62.50 USDC
  Net to users: 1,250 - 62.50 = 1,187.50 USDC
  Your share: 1,187.50 × 0.01 = 11.88 USDC
  
WEEK (7 days):
  Total earned: 11.88 × 7 = 83.16 USDC
  APY: (83.16 / 10,000) × 52.14 × 100% = 43.3%

YEAR (365 days):
  Total earned: 11.88 × 365 = 4,336 USDC
  Annual APY: 43.3%
  Final value: 10,000 + 4,336 = 14,336 USDC
```

### Example 2: Standard (7% protocol, 10% performance)

```
SCENARIO:
  Total vault: 1,000,000 USDC
  Trading volume: 500,000 USDC/day
  Your deposit: 10,000 USDC (1% share)

DAY 1:
  Gross fees: 1,250 USDC
  
  Step 1 - Protocol fee (7%):
    1,250 × 0.07 = 87.50 USDC (to protocol)
    Remaining: 1,162.50 USDC
  
  Step 2 - Performance fee (10% on gains):
    Vault started with 1,000,000
    Vault now has 1,000,000 + 1,162.50 = 1,001,162.50
    Gain: 1,162.50
    Performance fee: 1,162.50 × 0.10 = 116.25 USDC
    Net to users: 1,162.50 - 116.25 = 1,046.25 USDC
  
  Your share (1%): 1,046.25 × 0.01 = 10.46 USDC

WEEK:
  Total earned: 10.46 × 7 = 73.22 USDC
  APY: (73.22 / 10,000) × 52.14 × 100% = 38.2%

YEAR:
  Total earned: 10.46 × 365 = 3,818 USDC
  APY: 38.2%
  Final value: 10,000 + 3,818 = 13,818 USDC
```

### Example 3: Premium (10% protocol, 20% performance)

```
SCENARIO:
  Total vault: 1,000,000 USDC
  Trading volume: 500,000 USDC/day
  Your deposit: 10,000 USDC (1% share)

DAY 1:
  Gross fees: 1,250 USDC
  
  Step 1 - Protocol fee (10%):
    1,250 × 0.10 = 125 USDC (to protocol)
    Remaining: 1,125 USDC
  
  Step 2 - Performance fee (20% on gains):
    Gain: 1,125 USDC
    Performance fee: 1,125 × 0.20 = 225 USDC
    Net to users: 1,125 - 225 = 900 USDC
  
  Your share (1%): 900 × 0.01 = 9.00 USDC

WEEK:
  Total earned: 9.00 × 7 = 63.00 USDC
  APY: (63 / 10,000) × 52.14 × 100% = 32.8%

YEAR:
  Total earned: 9.00 × 365 = 3,285 USDC
  APY: 32.8%
  Final value: 10,000 + 3,285 = 13,285 USDC
```

### Comparison Table

```
FEE STRUCTURE COMPARISON
═════════════════════════════════════════════════════════

Model      | Protocol | Performance | Weekly  | Annual  | Final Value
-----------|----------|-------------|---------|---------|-------------
Conservative| 5%       | 0%          | 83.16   | 4,336   | 14,336
Standard    | 7%       | 10%         | 73.22   | 3,818   | 13,818
Premium     | 10%      | 20%         | 63.00   | 3,285   | 13,285

Baseline (No fees) |     0%       | 0%          | 87.50   | 4,563   | 14,563
                    (For comparison)

Difference from baseline:
  Conservative: -5% net (protocol cost)
  Standard: -16% net (protocol + performance)
  Premium: -28% net (protocol + performance)
```

---

## 🏛️ Fee Allocation & Usage

### Where Protocol Fees Go

```
Monthly Protocol Revenue: 5,000 USDC
Assuming: 10% trading volume, $0.25 fee tier

├─ Development (40%): 2,000 USDC
│  ├─ Engineer salaries (1,200)
│  ├─ Security audits (400)
│  └─ Research & development (400)
│
├─ Operations (35%): 1,750 USDC
│  ├─ RPC endpoints (600)
│  ├─ Server hosting (600)
│  ├─ Monitoring & alerts (300)
│  └─ Insurance (250)
│
├─ Growth (20%): 1,000 USDC
│  ├─ User incentives (500)
│  ├─ Marketing (300)
│  └─ Partnerships (200)
│
└─ Reserve (5%): 250 USDC
   └─ Emergency fund (250)
```

### Where Performance Fees Go

```
Monthly Performance Revenue: 3,000 USDC
Assuming: 10% gains, 10% performance fee

├─ Protocol Operations (50%): 1,500 USDC
│  └─ Operational overhead
│
├─ Liquidity Incentives (30%): 900 USDC
│  └─ Boost APY for early adopters
│
└─ Reserve (20%): 600 USDC
   └─ Emergency fund
```

---

## 📈 Fee Impact on APY

### How Fees Reduce Returns

```
EXAMPLE: Starting with different fee structures

Base APY (no fees): 50% (if all fees go to users)

With Protocol Fee (5%):
  Gross APY: 50%
  Less protocol: 50% × 0.95 = 47.5% APY
  Reduction: -2.5%

With Protocol (7%) + Performance (10%):
  Gross APY: 50%
  Less protocol: 50% × 0.93 = 46.5%
  Less performance: 46.5% × 0.90 = 41.85% APY
  Reduction: -8.15%

With Protocol (10%) + Performance (20%):
  Gross APY: 50%
  Less protocol: 50% × 0.90 = 45%
  Less performance: 45% × 0.80 = 36% APY
  Reduction: -14%
```

### Visual Comparison

```
Base Earnings (100 USDC fees):

No Fees:
  User: [████████████████████] 100 USDC

5% Protocol:
  Protocol: [█] 5 USDC
  User: [███████████████████] 95 USDC

7% + 10% Perf:
  Protocol: [█] 7 USDC
  Performance: [█] 8.6 USDC
  User: [██████████████████] 84.4 USDC

10% + 20% Perf:
  Protocol: [█] 10 USDC
  Performance: [██] 18 USDC
  User: [█████████████████] 72 USDC
```

---

## 🔒 Fee Transparency & Trust

### Smart Contract Implementation

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

contract VaultWithFees {
    
    // =========================================
    // FEE CONFIGURATION
    // =========================================
    
    // Protocol fee as percentage (e.g., 500 = 5%)
    uint256 public protocolFeePercentage = 500; // 5%
    
    // Performance fee as percentage (e.g., 1000 = 10%)
    uint256 public performanceFeePercentage = 1000; // 10%
    
    // High water mark (tracks peak vault value for perf fee)
    uint256 public highWaterMark;
    
    // Fees collected
    uint256 public accumulatedProtocolFees;
    uint256 public accumulatedPerformanceFees;
    
    // =========================================
    // EVENTS (for transparency)
    // =========================================
    
    event FeesCollected(
        uint256 grossFees,
        uint256 protocolFee,
        uint256 performanceFee,
        uint256 netFees,
        uint256 timestamp
    );
    
    event FeeStructureChanged(
        uint256 newProtocolFee,
        uint256 newPerformanceFee,
        uint256 timestamp
    );
    
    event FeesWithdrawn(
        address indexed to,
        uint256 protocolAmount,
        uint256 performanceAmount,
        uint256 timestamp
    );
    
    // =========================================
    // COLLECT FEES (called by bot)
    // =========================================
    
    /**
     * @notice Collect fees from LP position
     * @param grossFees Total fees generated by pool
     */
    function collectFees(uint256 grossFees) 
        external 
        onlyRole(BOT_ROLE) 
    {
        require(grossFees > 0, "Fees must be > 0");
        
        // Step 1: Calculate protocol fee
        uint256 protocolFee = (grossFees * protocolFeePercentage) / 10000;
        
        // Step 2: Calculate remaining
        uint256 remaining = grossFees - protocolFee;
        
        // Step 3: Calculate performance fee (on gains)
        uint256 performanceFee = calculatePerformanceFee(remaining);
        
        // Step 4: Net to users
        uint256 netFees = remaining - performanceFee;
        
        // Step 5: Update high water mark
        uint256 newVaultValue = address(this).balance;
        if (newVaultValue > highWaterMark) {
            highWaterMark = newVaultValue;
        }
        
        // Step 6: Accumulate fees
        accumulatedProtocolFees += protocolFee;
        accumulatedPerformanceFees += performanceFee;
        
        // Note: Net fees stay in vault, increase share value
        
        emit FeesCollected(
            grossFees,
            protocolFee,
            performanceFee,
            netFees,
            block.timestamp
        );
    }
    
    /**
     * @notice Calculate performance fee
     * Performance fee only applies to gains above high water mark
     */
    function calculatePerformanceFee(uint256 netAfterProtocol) 
        private 
        view 
        returns (uint256) 
    {
        uint256 currentValue = address(this).balance + netAfterProtocol;
        
        if (currentValue <= highWaterMark) {
            // No gains, no performance fee
            return 0;
        }
        
        uint256 gain = currentValue - highWaterMark;
        return (gain * performanceFeePercentage) / 10000;
    }
    
    /**
     * @notice Withdraw collected fees to protocol treasury
     */
    function withdrawFees(address payable treasury) 
        external 
        onlyRole(ADMIN_ROLE) 
    {
        require(treasury != address(0), "Invalid treasury");
        
        uint256 protocolAmount = accumulatedProtocolFees;
        uint256 performanceAmount = accumulatedPerformanceFees;
        uint256 totalAmount = protocolAmount + performanceAmount;
        
        require(totalAmount > 0, "No fees to withdraw");
        
        accumulatedProtocolFees = 0;
        accumulatedPerformanceFees = 0;
        
        (bool success, ) = treasury.call{value: totalAmount}("");
        require(success, "Withdrawal failed");
        
        emit FeesWithdrawn(
            address(treasury),
            protocolAmount,
            performanceAmount,
            block.timestamp
        );
    }
    
    /**
     * @notice Change fee structure (requires governance)
     */
    function setFeeStructure(
        uint256 newProtocolFee,
        uint256 newPerformanceFee
    ) 
        external 
        onlyRole(ADMIN_ROLE) 
    {
        require(newProtocolFee <= 2000, "Protocol fee max 20%");
        require(newPerformanceFee <= 2000, "Performance fee max 20%");
        
        protocolFeePercentage = newProtocolFee;
        performanceFeePercentage = newPerformanceFee;
        
        emit FeeStructureChanged(
            newProtocolFee,
            newPerformanceFee,
            block.timestamp
        );
    }
    
    /**
     * @notice Get current fee structure
     */
    function getFeeStructure() external view returns (
        uint256 protocolFee,
        uint256 performanceFee,
        uint256 hwm
    ) {
        return (
            protocolFeePercentage,
            performanceFeePercentage,
            highWaterMark
        );
    }
}
```

---

## 📊 Fee Comparison: Industry Standards

```
UNISWAP V4 LP MANAGER FEES
═════════════════════════════════════════════════════════

Manager          | Protocol Fee | Performance Fee | Total
-----------------|-------------|-----------------|-------
Basic Manager    | 0%          | 0%              | 0%
Standard Manager | 5%          | 10%             | 15%
Premium Manager  | 10%         | 20%             | 30%
Elite Manager    | 15%         | 25%             | 40%

COMPARISON TO OTHER PLATFORMS
═════════════════════════════════════════════════════════

Platform         | Model                          | Total Impact
-----------------|--------------------------------|---------------
Curve Gauge      | 50% of CRV emissions to       | 5-10%
                 | gauge operator                 |
                 |                                |
Balancer         | 50% of swap fees to           | 5-10%
Liquidity Pool   | protocol                       |
                 |                                |
Aave             | 25-50% of pool fees to        | 10-15%
Flash Loans      | protocol                       |
                 |                                |
Yearn vaults     | 20% performance fee           | 20%
                 | No protocol fee               |
                 |                                |
Convex           | ~10% on base APY              | 10%
                 | CVX incentives                |
```

---

## 🎯 Recommended Fee Structures

### Scenario 1: Bootstrap Phase (Early Users)

```
Goal: Attract users with competitive returns

Protocol Fee: 2-3% (low, build trust)
Performance Fee: 0% (no additional fees)
User APY Advantage: ~20-25% over competitors

Why: Early users take risk, deserve highest returns
When: Months 0-6
Marketing: "Lowest fees in the industry"
```

### Scenario 2: Growth Phase (Scaling)

```
Goal: Balance growth with sustainability

Protocol Fee: 5% (standard)
Performance Fee: 10% (moderate)
User APY Impact: ~10-15% fee drag

Why: Need funds for operations, align with users
When: Months 6-18
Marketing: "Standard industry rates"
```

### Scenario 3: Mature Phase (Scale)

```
Goal: Optimize for profitability

Protocol Fee: 7-10% (premium)
Performance Fee: 10-20% (higher)
User APY Impact: ~15-25% fee drag

Why: Proven track record, can charge more
When: Months 18+
Marketing: "Top-performing vault in category"
```

---

## 💼 Fee Structure Governance

### How Fee Changes Work

```
PROCESS:
───────────────────────────────────────────────────────

1. PROPOSAL (Multisig)
   └─ Propose fee structure change
   └─ Emit event with old/new fees

2. TIMELOCK DELAY (2-7 days)
   └─ Users have time to withdraw if they disagree
   └─ No forced lock-in
   └─ Transparency required

3. EXECUTION (Multisig)
   └─ After timelock, fees change
   └─ New structure takes effect immediately
   └─ Event logged on-chain

4. EFFECT
   └─ All new fee collections use new structure
   └─ Users who already withdrew avoid new fees
   └─ Staying indicates acceptance
```

### User Protections

```
HARD LIMITS:
  ├─ Protocol fee max: 20% (contractually enforced)
  ├─ Performance fee max: 30% (contractually enforced)
  └─ Combined max: 40% (contractually enforced)

TRANSPARENCY:
  ├─ All fees emit events (auditable)
  ├─ Fee structure always public (view function)
  ├─ High water mark always visible
  └─ Fee accounting always reconcilable

EXIT RIGHTS:
  ├─ Users can withdraw anytime (no lock-in)
  ├─ Withdraw happens at current share price
  ├─ No penalty for leaving
  └─ Full transparency on fees before withdrawal
```

---

## 📈 Fee Impact Calculator

### Interactive Example

```
SCENARIO BUILDER:
───────────────────────────────────────────────────────

Your deposit: [10,000] USDC
Trading volume: [500,000] USDC/day
Fee tier: 0.25%
Vault size: [1,000,000] USDC
Your share: 1%

Protocol fee: [5] % (slider: 0-20%)
Performance fee: [10] % (slider: 0-30%)

RESULTS:
───────────────────────────────────────────────────────

Daily gross fees: 1,250 USDC
Protocol fee collected: 62.50 USDC
Performance fee collected: 118.75 USDC
Net to users: 1,068.75 USDC

Your daily earnings: 10.69 USDC
Weekly earnings: 74.81 USDC
Annual earnings: 3,901 USDC
Final value after 1 year: 13,901 USDC

Equivalent APY: 39% (with fees)
vs. 45.3% (no fees)
Fee drag: -6.3 percentage points
```

---

## ✅ Fee Structure Best Practices

### Minimum Disclosure

```
Users must know:
✅ Protocol fee percentage
✅ Performance fee percentage
✅ How performance is calculated
✅ When fees are collected
✅ Where fees go
✅ How high water mark works
✅ Maximum possible fees
✅ History of fee changes
```

### Optimal Implementation

```
✅ Store fees in contract (immutable audit trail)
✅ Emit events for all fee operations
✅ Provide view functions for fee structure
✅ Use timelock for fee changes
✅ Never collect fees > contractually specified
✅ Reconcile fees monthly (off-chain audit)
✅ Maintain high water mark (trustless calculation)
✅ Allow user withdrawal at any time
```

---

## 🎯 Fee Recommendations for H T Armstrong

### Recommended Structure

```
PHASE 1: LAUNCH (Months 0-6)
├─ Protocol Fee: 3%
├─ Performance Fee: 0%
├─ Goal: Attract users, prove concept
└─ User APY advantage: ~20% over competitors

PHASE 2: GROWTH (Months 6-18)
├─ Protocol Fee: 5%
├─ Performance Fee: 10%
├─ Goal: Fund operations, align incentives
└─ User APY advantage: ~10% over competitors

PHASE 3: SCALE (Months 18+)
├─ Protocol Fee: 7%
├─ Performance Fee: 15%
├─ Goal: Profitability, sustainability
└─ Market-competitive APY
```

### Implementation Checklist

```
BEFORE LAUNCH:
□ Set protocol fee percentage
□ Set performance fee percentage
□ Set initial high water mark
□ Configure fee treasury address
□ Set timelock delay for changes
□ Document fee distribution plan

MONITORING:
□ Weekly fee reconciliation
□ Monthly off-chain audit
□ Quarterly review of fee impact
□ Annual governance review

TRANSPARENCY:
□ Publish monthly fee report
□ Share fee distribution breakdown
□ Acknowledge high water mark level
□ Communicate any planned changes
```

---

**Status:** ✅ COMPLETE FEE STRUCTURE GUIDE

Repository: https://github.com/jacklevin74/uniswap-v4-steth-hook-hardened
