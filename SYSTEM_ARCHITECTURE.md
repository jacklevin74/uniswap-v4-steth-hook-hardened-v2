# System Architecture
**Hardened stETH Hook v2.0 — Complete System Design**

---

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    External Systems                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐ │
│  │  Chainlink   │    │  Uniswap V3  │    │  Ethereum    │ │
│  │   Feed       │    │   Pool       │    │   RPC        │ │
│  │  (ETH/USD)   │    │   (TWAP)     │    │              │ │
│  └──────┬───────┘    └──────┬───────┘    └──────┬───────┘ │
│         │                   │                    │         │
└─────────┼───────────────────┼────────────────────┼─────────┘
          │                   │                    │
          └───────────────────┼────────────────────┘
                              │
                    ┌─────────▼─────────┐
                    │ Sepolia RPC       │
                    │ (Alchemy/Infura)  │
                    └────────┬──────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
        ▼                    ▼                    ▼
   ┌─────────────┐  ┌────────────────┐  ┌─────────────┐
   │ Oracle      │  │ Hook Contract  │  │  Events &   │
   │ Aggregator  │  │                │  │  Logs       │
   │             │  │ • Swap Logic   │  │             │
   │ • Chainlink │  │ • Governance   │  │ • SwapProc. │
   │   Price     │  │ • Pause Mech.  │  │ • PauseProc │
   │ • TWAP      │  │ • Reentrancy   │  │ • Unpaused  │
   │   Price     │  │   Protection   │  │             │
   │ • Deviation │  │ • Invariant    │  │ (Etherscan) │
   │   Checks    │  │   Enforcement  │  │             │
   │             │  │                │  │             │
   └──────┬──────┘  └────────┬───────┘  └─────────────┘
          │                  │
          └──────────────────┘
                    │
        ┌───────────▼──────────┐
        │  Uniswap V4 Pool     │
        │  Manager / Hook Core │
        │                      │
        │ • Swap Execution     │
        │ • Delta Calculation  │
        │ • Callback Handling  │
        └──────────────────────┘
                    │
        ┌───────────▼──────────┐
        │  Liquidity Pools     │
        │  (stETH <-> ETH)     │
        │  (Composable LPs)    │
        └──────────────────────┘
```

---

## 📊 Data Flow Diagram

### Swap Execution Flow

```
User / Bot Initiates Swap
        │
        ▼
┌──────────────────────────────────┐
│ Uniswap V4 PoolManager           │
│ • Pool: stETH/ETH                │
│ • Hook: HardenedStETHHook        │
└──────────┬───────────────────────┘
           │
           ▼ (beforeSwap hook called)
┌──────────────────────────────────┐
│ HardenedStETHHook.beforeSwap()   │
│                                  │
│ 1. Check if paused              │
│    └─ Revert if paused          │
│                                  │
│ 2. Acquire reentrancy lock      │
│    └─ locked = true             │
│                                  │
│ 3. Parse swap parameters        │
│    └─ amount0, amount1 from data│
└──────────┬───────────────────────┘
           │
           ▼
┌──────────────────────────────────┐
│ OracleAggregator.getSafePrice()  │
│                                  │
│ 1. Call Chainlink feed          │
│    └─ latestRoundData()         │
│                                  │
│ 2. Check staleness              │
│    └─ updatedAt >= 1 hour old?  │
│    └─ Return: Revert if stale   │
│                                  │
│ 3. Call TWAP oracle (slot0)     │
│    └─ Get sqrtPriceX96          │
│                                  │
│ 4. Calculate deviation          │
│    └─ |cl - twap| / cl < 2.5%?  │
│    └─ Return: Revert if breach  │
│                                  │
│ 5. Return safe price            │
│    └─ Geometric mean of both    │
└──────────┬───────────────────────┘
           │
           ▼ (price validated)
┌──────────────────────────────────┐
│ Delta Validation & Bounds        │
│                                  │
│ 1. Calculate deltas             │
│    └─ delta0 = amount0 * price  │
│    └─ delta1 = amount1 * price  │
│                                  │
│ 2. Enforce MAX_DELTA            │
│    └─ |delta0| < 1e24?          │
│    └─ Return: Revert if breach  │
│                                  │
│ 3. Enforce MAX_AMOUNT           │
│    └─ |amount0| < 1e26?         │
│    └─ Return: Revert if breach  │
└──────────┬───────────────────────┘
           │
           ▼ (validation passed)
┌──────────────────────────────────┐
│ Invariant Enforcement            │
│                                  │
│ 1. Calculate pool invariant     │
│    └─ |delta0| + |delta1|       │
│                                  │
│ 2. Check invariant              │
│    └─ Invariant < swap amounts? │
│    └─ Return: Revert if breach  │
│                                  │
│ 3. Emit SwapProcessed event     │
│    └─ Log all calculations      │
└──────────┬───────────────────────┘
           │
           ▼ (hook validation complete)
┌──────────────────────────────────┐
│ Uniswap V4 Pool Manager          │
│ • Execute actual token swap      │
│ • Transfer liquidity             │
│ • Update pool state              │
└──────────┬───────────────────────┘
           │
           ▼
┌──────────────────────────────────┐
│ HardenedStETHHook.afterSwap()    │
│                                  │
│ 1. Release reentrancy lock      │
│    └─ locked = false            │
│                                  │
│ 2. No additional validation     │
│    (all done in beforeSwap)     │
└──────────┬───────────────────────┘
           │
           ▼
┌──────────────────────────────────┐
│ Swap Complete                    │
│ • Tokens transferred             │
│ • Event logged                   │
│ • State updated                  │
└──────────────────────────────────┘
```

---

## 🔐 Security Layers (Defense in Depth)

```
Layer 1: Pause Mechanism
  ├─ Emergency pause (instant)
  ├─ Proposal pause (2-day timelock)
  └─ Only multisig can control
       │
       ▼
Layer 2: Reentrancy Protection
  ├─ locked flag (nonReentrant modifier)
  ├─ Set before external calls
  └─ Released after all execution
       │
       ▼
Layer 3: Oracle Validation
  ├─ Chainlink feed staleness check
  ├─ TWAP price validation
  ├─ Deviation threshold (2.5%)
  └─ Geometric mean consensus
       │
       ▼
Layer 4: Amount Bounds Checking
  ├─ MAX_AMOUNT (1e26) check
  ├─ Overflow protection
  └─ Safe arithmetic
       │
       ▼
Layer 5: Delta Calculation & Validation
  ├─ Signed integer handling
  ├─ MAX_DELTA (1e24) enforcement
  └─ Absolute value checks
       │
       ▼
Layer 6: Invariant Enforcement
  ├─ Pool value preservation check
  ├─ No value creation allowed
  └─ Mathematical soundness
       │
       ▼
Layer 7: Event Logging
  ├─ Full audit trail
  ├─ Etherscan visibility
  └─ Off-chain indexing support
```

---

## 📍 Contract Deployment Architecture

### OracleAggregator Contract

**Location:** `src/OracleAggregator.sol`  
**Purpose:** Dual-feed price validation

```
┌─────────────────────────────────────────────┐
│         OracleAggregator Contract           │
├─────────────────────────────────────────────┤
│                                             │
│  State Variables:                          │
│  ├─ chainlink: AggregatorV3Interface       │
│  ├─ twap: ITWAP                            │
│  ├─ MAX_DEVIATION: 2.5e15 (2.5%)          │
│  ├─ stalenessThreshold: 1 hour             │
│  └─ admin: address                         │
│                                             │
│  Functions:                                │
│  ├─ constructor(chainlink, twap)          │
│  ├─ getChainlinkPrice() → uint256          │
│  ├─ getTWAPPrice() → uint256               │
│  ├─ getSafePrice() → uint256               │
│  └─ setStalenessThreshold(threshold)      │
│                                             │
│  External Calls:                           │
│  ├─ Chainlink.latestRoundData()           │
│  └─ TWAP.slot0()                          │
│                                             │
└─────────────────────────────────────────────┘
         ▲              ▲
         │              │
    Chainlink       Uniswap V3
    ETH/USD        TWAP Pool
```

### HardenedStETHHook Contract

**Location:** `src/HardenedStETHHook.sol`  
**Purpose:** V4 Hook with governance + protection

```
┌─────────────────────────────────────────────┐
│      HardenedStETHHook Contract             │
├─────────────────────────────────────────────┤
│                                             │
│  State Variables:                          │
│  ├─ locked: bool (reentrancy guard)        │
│  ├─ paused: bool                           │
│  ├─ multisig: address (governance)         │
│  ├─ oracle: IOracleAggregator              │
│  ├─ poolManager: address                   │
│  ├─ MAX_DELTA: 1e24                        │
│  ├─ MAX_AMOUNT: 1e26                       │
│  ├─ TIMELOCK: 2 days                       │
│  └─ pauseProposalTime: mapping             │
│                                             │
│  Hooks (Uniswap V4):                       │
│  ├─ beforeSwap()  [validation]             │
│  └─ afterSwap()   [cleanup]                │
│                                             │
│  Governance:                               │
│  ├─ emergencyPause()   [instant]           │
│  ├─ proposeTimelockPause()  [2-day wait]   │
│  ├─ executePause()     [execute after 2d]  │
│  └─ unpause()          [resume swaps]      │
│                                             │
│  Modifiers:                                │
│  ├─ nonReentrant()     [reentrancy guard]  │
│  ├─ onlyPool()         [only PoolManager]  │
│  ├─ onlyMultisig()     [governance only]   │
│  └─ notPaused()        [revert if paused]  │
│                                             │
│  Events:                                   │
│  ├─ SwapProcessed(amount0, amount1, ...)   │
│  ├─ PauseProposed(executeTime)             │
│  ├─ PauseExecuted()                        │
│  ├─ EmergencyPauseExecuted()               │
│  └─ Unpaused()                             │
│                                             │
└─────────────────────────────────────────────┘
         ▲              ▲
         │              │
   OracleAggregator  Uniswap V4
   (price oracle)    PoolManager
```

---

## 🔄 State Transitions

### Pause Mechanism State Machine

```
                  ┌──────────────┐
                  │   UNPAUSED   │
                  │   (paused=F) │
                  └──────┬───────┘
                         │
          ┌──────────────┼──────────────┐
          │                             │
          │ emergencyPause()            │ proposeTimelockPause()
          │ (instant)                   │ (propose 2-day wait)
          │                             │
          ▼                             ▼
    ┌──────────────┐            ┌──────────────┐
    │   PAUSED     │            │  TIMELOCK    │
    │   (paused=T) │            │  PENDING     │
    └──────┬───────┘            └──────┬───────┘
           │                           │
           │                           │ (wait 2 days)
           │                           │ executePause()
           │                           │
           │                           ▼
           │                    ┌──────────────┐
           │                    │   PAUSED     │
           │                    │  (paused=T)  │
           │                    └──────┬───────┘
           │                           │
           └───────────┬───────────────┘
                       │
                       │ unpause()
                       │ (multisig only)
                       │
                       ▼
                ┌──────────────┐
                │   UNPAUSED   │
                │  (paused=F)  │
                └──────────────┘
```

---

## 🧪 Testing Architecture

```
test/
├── HookTest.sol (13 tests)
│   ├─ Oracle Tests (4)
│   │  ├─ Convergence
│   │  ├─ Tolerance (2.5%)
│   │  ├─ Deviation rejection
│   │  └─ Staleness check
│   │
│   ├─ Hook Logic Tests (4)
│   │  ├─ Swap processing
│   │  ├─ Amount bounds
│   │  ├─ Max delta enforcement
│   │  └─ Invariant enforcement
│   │
│   ├─ Governance Tests (3)
│   │  ├─ Emergency pause
│   │  ├─ Multisig-only pause
│   │  └─ Unpause functionality
│   │
│   ├─ Timelock Tests (1)
│   │  └─ 2-day pause proposal
│   │
│   └─ Reentrancy Tests (1)
│      └─ Reentry guard
│
└── MockOracle.sol
    └─ Test-only oracle mock
       ├─ Chainlink price setter
       └─ TWAP price setter
```

---

## 📈 Data Flow Summary

### Request → Response Chain

```
1. External: Bot/User initiates swap
   └─ Calls: PoolManager.swap()

2. Hook: beforeSwap() validation triggered
   ├─ Check pause status
   ├─ Acquire reentrancy lock
   ├─ Query oracle for safe price
   │  ├─ Chainlink feed
   │  ├─ TWAP pool
   │  └─ Deviation check
   ├─ Validate delta bounds
   ├─ Check invariant preservation
   └─ Emit SwapProcessed event

3. Pool: Actual swap execution
   ├─ Transfer tokens
   ├─ Update pool state
   └─ Return final amounts

4. Hook: afterSwap() cleanup
   └─ Release reentrancy lock

5. Result: Swap completes or reverts
   ├─ Success: Events logged, state updated
   └─ Failure: Revert with reason
```

---

## 🌐 Integration Points

### External Dependencies

```
Chainlink (ETH/USD Feed)
  ├─ Network: Sepolia
  ├─ Address: 0x694AA1769357215DE4FAC081bf1f309aDC325306
  ├─ Interface: AggregatorV3Interface
  ├─ Method: latestRoundData()
  └─ Used by: OracleAggregator

Uniswap V3 Pool (TWAP Source)
  ├─ Network: Sepolia
  ├─ Pair: stETH/ETH
  ├─ Interface: ITWAP (slot0 accessor)
  ├─ Method: slot0()
  └─ Used by: OracleAggregator

Uniswap V4 PoolManager
  ├─ Network: Sepolia
  ├─ Type: Hook receiver
  ├─ Callback: beforeSwap() / afterSwap()
  ├─ Interface: IPoolManager
  └─ Used by: HardenedStETHHook
```

---

## 🔌 Deployment Architecture

### Sepolia Testnet Setup

```
┌──────────────────────────────────────────┐
│        Ethereum Sepolia Testnet          │
├──────────────────────────────────────────┤
│                                          │
│  Deployer Wallet                         │
│  └─ Address: 0x... (generate new)        │
│  └─ Funded: 2-5 Sepolia ETH              │
│  └─ Private Key: Stored securely offline │
│                                          │
│  RPC Endpoint                            │
│  ├─ Infura: https://sepolia.infura...   │
│  ├─ Alchemy: https://eth-sepolia...     │
│  └─ Public: https://rpc.sepolia.org     │
│                                          │
│  Governance Multisig                     │
│  ├─ Type: Gnosis Safe (3-of-5)          │
│  ├─ Owners: Jack + H T Armstrong + ...  │
│  └─ Used by: Pause mechanism             │
│                                          │
│  Contracts Deployed                      │
│  ├─ OracleAggregator                    │
│  │  └─ Connected to: Chainlink feed     │
│  │  └─ Connected to: Uniswap V3 TWAP    │
│  └─ HardenedStETHHook                   │
│     └─ Connected to: OracleAggregator   │
│     └─ Connected to: Uniswap V4 PM      │
│                                          │
│  Monitoring & Logs                       │
│  ├─ Etherscan block explorer            │
│  ├─ Event logs & transactions           │
│  ├─ Alert system (optional)             │
│  └─ Weekly reports                      │
│                                          │
└──────────────────────────────────────────┘
```

---

## ✅ Architecture Validation

| Component | Status | Notes |
|-----------|--------|-------|
| Oracle aggregation | ✅ | Dual-feed with consensus |
| Hook integration | ✅ | V4 standard compliant |
| Reentrancy guard | ✅ | CEI pattern correct |
| Pause mechanism | ✅ | Timelock + emergency |
| Governance | ✅ | Multisig-controlled |
| Event logging | ✅ | Full audit trail |
| Data validation | ✅ | All bounds enforced |
| External calls | ✅ | Safe patterns used |
| State transitions | ✅ | Atomic operations |
| Error handling | ✅ | Clear revert messages |

---

## 🎯 Summary

**Complete system architecture with:**
- ✅ Clear separation of concerns
- ✅ Defense-in-depth security
- ✅ External system integration
- ✅ Fail-safe mechanisms
- ✅ Observable state transitions
- ✅ Testable components

**Ready for Sepolia deployment.**
