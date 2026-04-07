# Governance Structure
**Hardened stETH Hook v2.0 — Multi-Layer Governance Model**

---

## 🏛️ Complete Governance Architecture

```
                    USERS
                     │
        ┌────────────┼────────────┐
        │            │            │
    Deposit       Withdraw      Claim Rewards
        │            │            │
        └────────────┼────────────┘
                     │
                     ▼
            ┌──────────────────┐
            │   VAULT (ERC4626)│
            │                  │
            │ • Shares (ERC20) │
            │ • Total Assets   │
            │ • Fee Shares     │
            └────────┬─────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
        ▼                         ▼
   GOVERNANCE                BOT OPERATIONS
   (Optional DAO)            (Automated)
        │                         │
        │ Protocol upgrades       │ Market monitoring
        │ Parameter changes       │ Range rebalancing
        │ Emergency pause         │ Fee harvesting
        │ Treasury management     │ Emergency exit
        │                         │
        └────────────┬────────────┘
                     │
                     ▼
        ┌──────────────────────────┐
        │  LP STRATEGY ENGINE      │
        │                          │
        │  • Oracle Aggregator     │
        │  • Market Classification │
        │  • Rebalancing Logic     │
        │  • Emergency Pause       │
        └────────────┬─────────────┘
                     │
                     ▼
        ┌──────────────────────────┐
        │  UNISWAP V4 POOL + HOOK  │
        │                          │
        │  • Swap Processing       │
        │  • Fee Collection        │
        │  • Liquidity Positions   │
        └──────────────────────────┘
```

---

## 📊 Three-Layer Governance Model

### Layer 1: User Level

**Vault (ERC4626 Standard)**

```solidity
contract Vault is ERC4626 {
  // Users own VAULT shares (ERC20 token)
  mapping(address => uint256) shareBalance;
  
  // Functions
  function deposit(uint256 amount) → uint256 shares {
    // User sends stETH/ETH
    // Receives proportional vault shares
    // Shares entitle user to % of all fees
  }
  
  function withdraw(uint256 shares) → uint256 amount {
    // User sends vault shares
    // Receives proportional stETH/ETH
  }
  
  function claimRewards() {
    // User claims earned fees
    // Paid in stETH/ETH proportional to shares
  }
}
```

**User Incentives:**
- Share ownership = proportional fee claims
- APY from trading fees (0.12-0.45% depending on market)
- No governance token required
- Passive yield generation

---

### Layer 2: Protocol Level

**Bot + Hook Governance (Multisig-Controlled)**

```
Controlled by: Multisig Wallet (3-of-5 or similar)
Power: Protocol-level decisions only
Actions:
  ✓ Emergency pause (instant)
  ✓ Propose timelock pause (2-day wait)
  ✓ Unpause protocol
  ✗ Cannot access user funds
  ✗ Cannot change core logic
```

**Multisig Signers (Suggested):**
- Jack Levin (repository owner)
- H T Armstrong (deployer)
- 3x external signers (security experts)

**Multisig Responsibilities:**
```
Week 1-2 (Sepolia):
  ├─ Monitor oracle health
  ├─ Verify bot performance
  ├─ Respond to emergency triggers
  └─ Approve profitability metrics

Week 3-6 (Audit):
  ├─ Coordinate with auditors
  ├─ Review findings
  └─ Approve fixes

Week 7-12 (Beta → Mainnet):
  ├─ Monitor TVL growth
  ├─ Manage liquidity strategy
  ├─ Handle governance upgrades (future)
  └─ Coordinate with community
```

---

### Layer 3: DAO Level (Optional, Future)

**Governance Token (Optional Implementation)**

```solidity
contract ProtocolGovernance {
  // Optional governance layer
  
  mapping(address => uint256) governanceTokens;
  
  function proposeParameterChange(
    string memory parameter,
    uint256 newValue
  ) {
    // Requires GOVERNANCE_TOKEN
    // Proposed change goes to voting
    // 7-day voting period
    // Requires 50% + 1 approval
    // 2-day timelock after approval
  }
  
  function vote(uint256 proposalId, bool support) {
    // Governance token = 1 vote
    // Snapshot-based voting
    // Delegation supported
  }
}
```

**Potential DAO Capabilities (Future):**
- Parameter adjustments (volatility thresholds)
- Strategy changes (fee structures)
- Treasury management
- Emergency protocols
- Protocol upgrades

**DAO NOT Required for:**
- Immediate launch (multisig sufficient)
- User fund access (vault controls this)
- Core safety mechanisms (built-in)

---

## 🔐 Permission Matrix

| Action | User | Bot | Multisig | DAO | Lock |
|--------|------|-----|----------|-----|------|
| Deposit/Withdraw | ✅ | ❌ | ❌ | ❌ | No |
| Claim Rewards | ✅ | ❌ | ❌ | ❌ | No |
| Rebalance Position | ❌ | ✅ | ❌ | ❌ | No |
| Harvest Fees | ❌ | ✅ | ❌ | ❌ | No |
| Emergency Pause | ❌ | ❌ | ✅ | ❌ | Instant |
| Propose Pause | ❌ | ❌ | ✅ | ❌ | 2-day delay |
| Change Parameters | ❌ | ❌ | ❌ | ✅ | 7-day vote |
| Upgrade Contract | ❌ | ❌ | ✅ | ✅ | Multisig or DAO |
| Access User Funds | ❌ | ❌ | ❌ | ❌ | IMPOSSIBLE |

---

## 🚀 Governance Rollout Plan

### Phase 1: Launch (Week 0-2) — Multisig Only

```
Governance Structure:
  └─ Multisig (Jack + H T Armstrong + 3 externals)
     ├─ Emergency pause authority
     ├─ Parameter monitoring
     └─ Operational control

Decisions:
  ✓ Start/stop bot
  ✓ Pause protocol in emergency
  ✓ Monitor performance
  
No DAO Required
Users fully protected by ERC4626 vault
```

### Phase 2: Growth (Week 3-12) — Multisig + Community

```
Governance Structure:
  ├─ Multisig (operational control)
  └─ Community (voluntary governance)

Decisions:
  ✓ Multisig: Protocol safety
  ✓ Community: Parameter suggestions
  ✓ Community: Strategy proposals
  
DAO Optional (not required for launch)
Can be added if community demands
```

### Phase 3: Maturity (Month 3+) — Decentralized

```
Governance Structure:
  ├─ Multisig (emergency actions only)
  ├─ DAO (strategic decisions)
  └─ Community (voting power)

Decisions:
  ✓ DAO: All parameter changes
  ✓ DAO: Strategy upgrades
  ✓ DAO: Treasury allocation
  ✓ Multisig: Emergency only
  
Full decentralization possible
Multisig reduced to 1-of-1 emergency key (or removed)
```

---

## 💰 Revenue & Fee Structure

### Fee Breakdown

```
Trading Fee Collected: 0.01% - 1% (Uniswap V4 standard)
                │
                ├─ 70%  → Vault (distributed to LP shareholders)
                ├─ 20%  → Operational costs (gas, infrastructure)
                ├─ 5%   → Protocol treasury (DAO/multisig)
                └─ 5%   → Emergency reserves
```

### Vault Fee Distribution

```
User Share Entitlement = (User Shares / Total Shares) × (Vault Fees)

Example:
  Total vault fees: 100 stETH
  User's shares: 10% of total
  User's entitled fees: 10 stETH
  
  Can claim as:
    - Automatic compounding (default)
    - Manual withdrawal
    - Governance voting power (future)
```

### Protocol Treasury (DAO-Controlled)

```
Annual Budget Allocation:
  ├─ Infrastructure: 40%
  ├─ Security audits: 20%
  ├─ Development: 20%
  ├─ Marketing: 15%
  └─ Reserve: 5%

Example (Year 1):
  Total fees: $500k
  Protocol share (5%): $25k
  
  Allocation:
    ├─ Infrastructure: $10k
    ├─ Security: $5k
    ├─ Development: $5k
    ├─ Marketing: $3.75k
    └─ Reserve: $1.25k
```

---

## 🛡️ Safety & Checks

### Immutable Protections

```solidity
// These CAN'T be changed, even by multisig or DAO:

✓ User fund access (vault controls everything)
✓ Reentrancy protection (CEI pattern)
✓ Oracle validation (2.5% deviation limit)
✓ Emergency exit logic (can't be disabled)
✓ Invariant enforcement (no value creation)
```

### Governance Safeguards

```
Multisig Actions:
  ✓ Emergency pause: 0-delay (instant)
  ✓ Unpause: Requires new proposal
  
DAO Proposals:
  ✓ Voting period: 7 days
  ✓ Timelock: 2 days
  ✓ Quorum: 50% + 1
  ✓ Execution delay: Min 2 days after approval
  
Vault Protections:
  ✓ User withdrawals: Always available
  ✓ Fee claims: Always available
  ✓ Share ownership: Immutable (ERC20)
```

---

## 📋 Governance Checklist

### At Launch

- [ ] Multisig wallet created (3-of-5)
- [ ] Signers identified and confirmed
- [ ] Key management procedures documented
- [ ] Emergency response plan published
- [ ] Communication channels established

### Week 1-2 (Sepolia)

- [ ] Monitor bot performance
- [ ] Verify oracle health
- [ ] Test emergency pause (dry-run)
- [ ] Collect performance metrics
- [ ] Community updates

### Week 3-6 (Audit)

- [ ] Coordinate with audit firm
- [ ] Review findings with community
- [ ] Implement recommended changes
- [ ] Prepare DAO structure (optional)

### Week 7-12 (Beta → Mainnet)

- [ ] Launch on mainnet
- [ ] Monitor for issues
- [ ] Prepare governance token (if desired)
- [ ] Begin DAO governance (optional)
- [ ] Plan long-term decentralization

---

## 🎯 Governance Philosophy

### Core Principles

1. **User Funds First**
   - Users always own their shares
   - Users can always withdraw
   - Users cannot be locked out

2. **Decentralization Path**
   - Start: Multisig (fast decisions)
   - Grow: DAO voting (community control)
   - Goal: Decentralized autonomous protocol

3. **Safety Over Speed**
   - Emergency pause: instant
   - Normal changes: 2-7 day delays
   - Users: always protected

4. **Transparency**
   - All proposals public
   - All votes transparent
   - All treasury spending tracked

---

## 📞 Governance Contacts

### Phase 1: Multisig

**Jack Levin**
- Role: Repository owner, signer
- Availability: 24/7 for emergencies
- Decisions: Protocol safety

**H T Armstrong**
- Role: Deployer, signer
- Availability: 24/7 for emergencies
- Decisions: Operational control

**3x External Signers**
- Role: Independent oversight
- Availability: TBD
- Decisions: Emergency consensus

### Phase 2-3: DAO

- Governance token holders vote
- Transparent on-chain voting
- Community-driven decisions

---

## ✅ Summary

**Governance Model:**
- **Phase 1 (Launch):** Multisig only
- **Phase 2 (Growth):** Multisig + DAO optional
- **Phase 3 (Mature):** Fully decentralized DAO

**User Protection:**
- Always able to withdraw
- Always earn fees proportional to shares
- Can't be locked out or have funds seized

**Protocol Control:**
- Multisig for immediate safety
- DAO for long-term strategy
- Immutable protections for core logic

**Roadmap:**
- Week 0: Multisig established
- Week 1-12: Multisig-only control
- Month 3+: DAO governance (optional)
- Year 1+: Full decentralization (optional)

**Ready for launch with multisig.** ✅
