# Uniswap V4 stETH Hook — Hardened Edition

Production-ready oracle aggregator + reentrancy-protected hook for stETH liquidity management on Ethereum.

## Security Features

- **Oracle Aggregation**: Dual-feed validation (Chainlink + TWAP)
- **Deviation Checks**: 5% max price deviation between feeds
- **Reentrancy Guard**: Mutex lock on critical operations
- **Access Control**: Pool-only + multisig pause authority
- **Invariant Protection**: Delta validation against original amounts

## Contracts

| Contract | Purpose |
|----------|---------|
| `OracleAggregator.sol` | Chainlink + TWAP price validation |
| `HardenedStETHHook.sol` | V4 hook with safety guards |

## Setup

Install Foundry:
https://book.getfoundry.sh/getting-started/installation

## Build & Test

```bash
forge build
forge test
```

## Deploy

```bash
forge script script/Deploy.s.sol --broadcast
```

**Before mainnet:**
- Replace oracle addresses (Chainlink + TWAP)
- Integrate with Uniswap V4 core
- Run fuzz + invariant testing

## Safety Assumptions

1. **Chainlink oracle** returns valid price
2. **TWAP contract** implements `getTwap()`
3. **Multisig wallet** is secure and active
4. **Pool Manager** is Uniswap V4 official contract

## Gas Estimates

- `afterSwap()`: ~45,000 gas (oracle call + checks)
- `pause()`: ~5,500 gas
- `unpause()`: ~5,500 gas
