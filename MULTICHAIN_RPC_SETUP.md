# Multi-Chain RPC Setup & Configuration
**Complete RPC Provider Configuration Guide**

**Version:** V2  
**Last Updated:** 2026-04-06  
**Status:** ✅ Ready for Configuration

---

## 📋 Table of Contents

1. [RPC Provider Overview](#rpc-provider-overview)
2. [Infura Setup](#infura-setup)
3. [Alchemy Setup](#alchemy-setup)
4. [QuickNode Setup](#quicknode-setup)
5. [Fallback Configuration](#fallback-configuration)
6. [Connection Management](#connection-management)
7. [Health Monitoring](#health-monitoring)
8. [Production Configuration](#production-configuration)

---

## 🌐 RPC Provider Overview

### Supported Chains & Networks

```typescript
// bot/config/chains.ts

export enum ChainId {
    ETHEREUM = 1,
    SEPOLIA = 11155111,
    ARBITRUM = 42161,
    ARBITRUM_SEPOLIA = 421614,
    OPTIMISM = 10,
    OPTIMISM_SEPOLIA = 11155420,
    BASE = 8453,
    BASE_SEPOLIA = 84532,
}

export interface ChainConfig {
    id: ChainId;
    name: string;
    testnet: boolean;
    explorerUrl: string;
    blockTime: number;        // seconds
    confirmations: number;    // blocks needed for finality
    rpcUrls: {
        primary: string;
        fallback: string[];
    };
}

export const SUPPORTED_CHAINS: Record<ChainId, ChainConfig> = {
    // Ethereum Mainnet
    [ChainId.ETHEREUM]: {
        id: ChainId.ETHEREUM,
        name: "Ethereum Mainnet",
        testnet: false,
        explorerUrl: "https://etherscan.io",
        blockTime: 12,
        confirmations: 12,
        rpcUrls: {
            primary: process.env.ETH_RPC_PRIMARY!,
            fallback: [
                process.env.ETH_RPC_FALLBACK_1!,
                process.env.ETH_RPC_FALLBACK_2!,
            ],
        },
    },
    
    // Sepolia Testnet
    [ChainId.SEPOLIA]: {
        id: ChainId.SEPOLIA,
        name: "Sepolia Testnet",
        testnet: true,
        explorerUrl: "https://sepolia.etherscan.io",
        blockTime: 12,
        confirmations: 1,
        rpcUrls: {
            primary: process.env.SEPOLIA_RPC_PRIMARY!,
            fallback: [
                process.env.SEPOLIA_RPC_FALLBACK_1!,
                process.env.SEPOLIA_RPC_FALLBACK_2!,
            ],
        },
    },
    
    // Arbitrum Mainnet
    [ChainId.ARBITRUM]: {
        id: ChainId.ARBITRUM,
        name: "Arbitrum One",
        testnet: false,
        explorerUrl: "https://arbiscan.io",
        blockTime: 0.25, // L2 - very fast
        confirmations: 1,
        rpcUrls: {
            primary: process.env.ARB_RPC_PRIMARY!,
            fallback: [
                process.env.ARB_RPC_FALLBACK_1!,
                process.env.ARB_RPC_FALLBACK_2!,
            ],
        },
    },
    
    // Arbitrum Sepolia
    [ChainId.ARBITRUM_SEPOLIA]: {
        id: ChainId.ARBITRUM_SEPOLIA,
        name: "Arbitrum Sepolia",
        testnet: true,
        explorerUrl: "https://sepolia.arbiscan.io",
        blockTime: 0.25,
        confirmations: 1,
        rpcUrls: {
            primary: process.env.ARB_SEPOLIA_RPC_PRIMARY!,
            fallback: [
                process.env.ARB_SEPOLIA_RPC_FALLBACK_1!,
            ],
        },
    },
    
    // Optimism Mainnet
    [ChainId.OPTIMISM]: {
        id: ChainId.OPTIMISM,
        name: "Optimism",
        testnet: false,
        explorerUrl: "https://optimistic.etherscan.io",
        blockTime: 2,
        confirmations: 1,
        rpcUrls: {
            primary: process.env.OPT_RPC_PRIMARY!,
            fallback: [
                process.env.OPT_RPC_FALLBACK_1!,
                process.env.OPT_RPC_FALLBACK_2!,
            ],
        },
    },
    
    // Optimism Sepolia
    [ChainId.OPTIMISM_SEPOLIA]: {
        id: ChainId.OPTIMISM_SEPOLIA,
        name: "Optimism Sepolia",
        testnet: true,
        explorerUrl: "https://sepolia-optimistic.etherscan.io",
        blockTime: 2,
        confirmations: 1,
        rpcUrls: {
            primary: process.env.OPT_SEPOLIA_RPC_PRIMARY!,
            fallback: [
                process.env.OPT_SEPOLIA_RPC_FALLBACK_1!,
            ],
        },
    },
    
    // Base Mainnet
    [ChainId.BASE]: {
        id: ChainId.BASE,
        name: "Base",
        testnet: false,
        explorerUrl: "https://basescan.org",
        blockTime: 2,
        confirmations: 1,
        rpcUrls: {
            primary: process.env.BASE_RPC_PRIMARY!,
            fallback: [
                process.env.BASE_RPC_FALLBACK_1!,
                process.env.BASE_RPC_FALLBACK_2!,
            ],
        },
    },
    
    // Base Sepolia
    [ChainId.BASE_SEPOLIA]: {
        id: ChainId.BASE_SEPOLIA,
        name: "Base Sepolia",
        testnet: true,
        explorerUrl: "https://sepolia.basescan.org",
        blockTime: 2,
        confirmations: 1,
        rpcUrls: {
            primary: process.env.BASE_SEPOLIA_RPC_PRIMARY!,
            fallback: [
                process.env.BASE_SEPOLIA_RPC_FALLBACK_1!,
            ],
        },
    },
};
```

---

## 🔑 Infura Setup

### Create Infura API Key

**Step 1: Create Account**
```
1. Go to https://infura.io
2. Sign up for free account
3. Verify email
4. Create new API key
```

**Step 2: Create API Key**
```
Dashboard → Create new key
  Name: "stETH Hook Bot"
  Network: Mainnet (primary)
  Add networks: Arbitrum, Optimism, Base
  Save
```

### Infura RPC URLs

```bash
# .env.infura

# Ethereum Mainnet
ETH_RPC_PRIMARY=https://mainnet.infura.io/v3/YOUR_INFURA_KEY
ETH_RPC_FALLBACK_1=https://mainnet.infura.io/v3/YOUR_BACKUP_KEY_1

# Sepolia Testnet
SEPOLIA_RPC_PRIMARY=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
SEPOLIA_RPC_FALLBACK_1=https://sepolia.infura.io/v3/YOUR_BACKUP_KEY_1

# Arbitrum Mainnet
ARB_RPC_PRIMARY=https://arbitrum-mainnet.infura.io/v3/YOUR_INFURA_KEY
ARB_RPC_FALLBACK_1=https://arbitrum-mainnet.infura.io/v3/YOUR_BACKUP_KEY_1

# Arbitrum Sepolia
ARB_SEPOLIA_RPC_PRIMARY=https://arbitrum-sepolia.infura.io/v3/YOUR_INFURA_KEY

# Optimism Mainnet
OPT_RPC_PRIMARY=https://optimism-mainnet.infura.io/v3/YOUR_INFURA_KEY
OPT_RPC_FALLBACK_1=https://optimism-mainnet.infura.io/v3/YOUR_BACKUP_KEY_1

# Optimism Sepolia
OPT_SEPOLIA_RPC_PRIMARY=https://optimism-sepolia.infura.io/v3/YOUR_INFURA_KEY

# Base Mainnet
BASE_RPC_PRIMARY=https://base-mainnet.infura.io/v3/YOUR_INFURA_KEY
BASE_RPC_FALLBACK_1=https://base-mainnet.infura.io/v3/YOUR_BACKUP_KEY_1

# Base Sepolia
BASE_SEPOLIA_RPC_PRIMARY=https://base-sepolia.infura.io/v3/YOUR_INFURA_KEY
```

---

## 🔬 Alchemy Setup

### Create Alchemy API Keys

**Step 1: Create Account**
```
1. Go to https://alchemy.com
2. Sign up for free account
3. Create workspace: "stETH Hook Bot"
4. Create apps for each chain
```

**Step 2: Create Apps**
```
For each network:
  Create new app → Select network → Get API key
  
Networks:
  • Ethereum Mainnet
  • Sepolia Testnet
  • Arbitrum One
  • Arbitrum Sepolia
  • Optimism
  • Optimism Sepolia
  • Base
  • Base Sepolia
```

### Alchemy RPC URLs

```bash
# .env.alchemy

# Ethereum Mainnet
ETH_RPC_ALCHEMY=https://eth-mainnet.g.alchemy.com/v2/YOUR_ALCHEMY_KEY

# Sepolia Testnet
SEPOLIA_RPC_ALCHEMY=https://eth-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_KEY

# Arbitrum Mainnet
ARB_RPC_ALCHEMY=https://arb-mainnet.g.alchemy.com/v2/YOUR_ALCHEMY_KEY

# Arbitrum Sepolia
ARB_SEPOLIA_RPC_ALCHEMY=https://arb-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_KEY

# Optimism Mainnet
OPT_RPC_ALCHEMY=https://opt-mainnet.g.alchemy.com/v2/YOUR_ALCHEMY_KEY

# Optimism Sepolia
OPT_SEPOLIA_RPC_ALCHEMY=https://opt-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_KEY

# Base Mainnet
BASE_RPC_ALCHEMY=https://base-mainnet.g.alchemy.com/v2/YOUR_ALCHEMY_KEY

# Base Sepolia
BASE_SEPOLIA_RPC_ALCHEMY=https://base-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_KEY
```

---

## ⚡ QuickNode Setup

### Create QuickNode Endpoints

**Step 1: Create Account**
```
1. Go to https://quicknode.com
2. Sign up for free account
3. Create provider: "stETH Hook Bot"
4. Add endpoints for each chain
```

**Step 2: Add Endpoints**
```
For each chain:
  Add endpoint → Select network → Customize → Copy URL
  
Enable:
  • Archive (for historical data)
  • Trace (for transaction tracing)
  • Debug (for debugging)
```

### QuickNode RPC URLs

```bash
# .env.quicknode

# Ethereum Mainnet
ETH_RPC_QUICKNODE=https://YOUR_QUICKNODE_ID.quiknode.pro/YOUR_TOKEN

# Arbitrum Mainnet
ARB_RPC_QUICKNODE=https://YOUR_QUICKNODE_ID.arb-mainnet.quiknode.pro/YOUR_TOKEN

# Optimism Mainnet
OPT_RPC_QUICKNODE=https://YOUR_QUICKNODE_ID.opt-mainnet.quiknode.pro/YOUR_TOKEN

# Base Mainnet
BASE_RPC_QUICKNODE=https://YOUR_QUICKNODE_ID.base-mainnet.quiknode.pro/YOUR_TOKEN
```

---

## 🔄 Fallback Configuration

### Smart RPC Provider with Failover

```typescript
// bot/providers/RpcProvider.ts

export class RpcProvider {
    private providers: Map<ChainId, ethers.JsonRpcProvider> = new Map();
    private fallbackProviders: Map<ChainId, ethers.JsonRpcProvider[]> = new Map();
    private healthChecks: Map<ChainId, HealthCheck> = new Map();
    
    constructor() {
        this.initializeProviders();
        this.startHealthMonitoring();
    }
    
    private initializeProviders(): void {
        for (const [chainId, config] of Object.entries(SUPPORTED_CHAINS)) {
            const id = parseInt(chainId) as ChainId;
            
            // Primary provider
            const primary = new ethers.JsonRpcProvider(
                config.rpcUrls.primary,
                id
            );
            this.providers.set(id, primary);
            
            // Fallback providers
            const fallbacks = config.rpcUrls.fallback.map(
                url => new ethers.JsonRpcProvider(url, id)
            );
            this.fallbackProviders.set(id, fallbacks);
            
            // Initialize health check
            this.healthChecks.set(id, {
                chainId: id,
                status: "healthy",
                lastCheck: 0,
                failureCount: 0,
                latency: 0,
            });
        }
    }
    
    /// Get provider for chain (with automatic fallback)
    async getProvider(chainId: ChainId): Promise<ethers.JsonRpcProvider> {
        const primary = this.providers.get(chainId);
        
        if (!primary) {
            throw new Error(`Unsupported chain: ${chainId}`);
        }
        
        // Check if primary is healthy
        try {
            const health = await this.checkProviderHealth(primary);
            if (health.healthy) {
                return primary;
            }
        } catch (error) {
            console.warn(`Primary provider unhealthy for chain ${chainId}`);
        }
        
        // Try fallback providers
        const fallbacks = this.fallbackProviders.get(chainId) || [];
        for (const fallback of fallbacks) {
            try {
                const health = await this.checkProviderHealth(fallback);
                if (health.healthy) {
                    console.log(`Switched to fallback provider for chain ${chainId}`);
                    return fallback;
                }
            } catch (error) {
                continue;
            }
        }
        
        // All providers failed
        throw new Error(
            `All providers failed for chain ${chainId}. Check configuration.`
        );
    }
    
    /// Check provider health
    private async checkProviderHealth(
        provider: ethers.JsonRpcProvider
    ): Promise<HealthStatus> {
        const start = Date.now();
        
        try {
            // Get latest block
            const block = await provider.getBlockNumber();
            const latency = Date.now() - start;
            
            // Get block age
            const blockData = await provider.getBlock(block);
            const blockAge = Date.now() / 1000 - (blockData?.timestamp || 0);
            
            // Provider is unhealthy if block is too old
            if (blockAge > 300) { // 5 minutes
                return {
                    healthy: false,
                    latency,
                    blockAge,
                    reason: "Block too old",
                };
            }
            
            return {
                healthy: true,
                latency,
                blockAge,
            };
        } catch (error) {
            return {
                healthy: false,
                latency: Date.now() - start,
                reason: String(error),
            };
        }
    }
    
    /// Get all healthy providers for a chain
    async getHealthyProviders(chainId: ChainId): Promise<ethers.JsonRpcProvider[]> {
        const allProviders = [
            this.providers.get(chainId),
            ...(this.fallbackProviders.get(chainId) || []),
        ].filter(Boolean) as ethers.JsonRpcProvider[];
        
        const healthy = [];
        
        for (const provider of allProviders) {
            try {
                const health = await this.checkProviderHealth(provider);
                if (health.healthy) {
                    healthy.push(provider);
                }
            } catch (error) {
                continue;
            }
        }
        
        return healthy;
    }
    
    /// Start continuous health monitoring
    private startHealthMonitoring(): void {
        setInterval(async () => {
            for (const [chainId, config] of Object.entries(SUPPORTED_CHAINS)) {
                const id = parseInt(chainId) as ChainId;
                const provider = this.providers.get(id);
                
                if (!provider) continue;
                
                try {
                    const health = await this.checkProviderHealth(provider);
                    const check = this.healthChecks.get(id);
                    
                    if (check) {
                        check.status = health.healthy ? "healthy" : "unhealthy";
                        check.lastCheck = Date.now();
                        check.latency = health.latency;
                        
                        if (!health.healthy) {
                            check.failureCount++;
                        } else {
                            check.failureCount = 0;
                        }
                        
                        // Alert if provider has repeated failures
                        if (check.failureCount > 3) {
                            console.error(
                                `Provider for chain ${id} has failed ${check.failureCount} times`
                            );
                            await this.notifyFailure(id, health);
                        }
                    }
                } catch (error) {
                    console.error(`Health check failed for chain ${id}:`, error);
                }
            }
        }, 60000); // Every minute
    }
    
    /// Get health status for all chains
    getHealthStatus(): Map<ChainId, HealthCheck> {
        return this.healthChecks;
    }
}
```

---

## 🔗 Connection Management

### Initialize Bot with Multi-Chain Providers

```typescript
// bot/index.ts

import { RpcProvider } from "./providers/RpcProvider";
import { SUPPORTED_CHAINS, ChainId } from "./config/chains";

class StETHHookBot {
    private rpcProvider: RpcProvider;
    private vaults: Map<ChainId, Vault> = new Map();
    private bots: Map<ChainId, LPBot> = new Map();
    
    async initialize(): Promise<void> {
        console.log("🚀 Initializing stETH Hook Bot with Multi-Chain Support");
        
        // Initialize RPC provider
        this.rpcProvider = new RpcProvider();
        
        // Initialize vaults and bots for each chain
        const chainsToRun = [
            ChainId.SEPOLIA,        // Testnet
            ChainId.ARBITRUM_SEPOLIA,
            ChainId.OPTIMISM_SEPOLIA,
            ChainId.BASE_SEPOLIA,
        ];
        
        for (const chainId of chainsToRun) {
            try {
                await this.initializeChain(chainId);
            } catch (error) {
                console.error(`Failed to initialize chain ${chainId}:`, error);
            }
        }
        
        console.log("✅ Bot initialized successfully");
    }
    
    private async initializeChain(chainId: ChainId): Promise<void> {
        const config = SUPPORTED_CHAINS[chainId];
        console.log(`\n📦 Initializing ${config.name}...`);
        
        // Get provider for this chain
        const provider = await this.rpcProvider.getProvider(chainId);
        console.log(`  ✓ Connected to RPC`);
        
        // Initialize vault
        const vault = new Vault(
            CHAIN_VAULT_ADDRESSES[chainId],
            provider
        );
        this.vaults.set(chainId, vault);
        console.log(`  ✓ Vault initialized: ${CHAIN_VAULT_ADDRESSES[chainId]}`);
        
        // Initialize bot
        const bot = new LPBot({
            provider,
            vaultAddress: CHAIN_VAULT_ADDRESSES[chainId],
            chainId,
            privateKey: process.env.BOT_PRIVATE_KEY!,
            config: BOT_CONFIG[chainId],
        });
        
        this.bots.set(chainId, bot);
        console.log(`  ✓ Bot initialized`);
        
        // Start bot operations
        await bot.start();
        console.log(`  ✓ Bot started for ${config.name}`);
    }
    
    /// Get provider for a specific chain
    async getProvider(chainId: ChainId): Promise<ethers.JsonRpcProvider> {
        return this.rpcProvider.getProvider(chainId);
    }
    
    /// Get vault for a specific chain
    getVault(chainId: ChainId): Vault | undefined {
        return this.vaults.get(chainId);
    }
    
    /// Get status of all chains
    async getStatus(): Promise<Map<ChainId, ChainStatus>> {
        const status = new Map<ChainId, ChainStatus>();
        
        for (const [chainId, vault] of this.vaults) {
            const provider = await this.rpcProvider.getProvider(chainId);
            const blockNumber = await provider.getBlockNumber();
            const balance = await provider.getBalance(BOT_ADDRESS);
            
            status.set(chainId, {
                chainId,
                blockNumber,
                botBalance: balance,
                vaultTVL: await vault.getTotalAssets(),
                activeBots: 1,
                lastUpdate: Date.now(),
            });
        }
        
        return status;
    }
}

// Start bot
async function main() {
    const bot = new StETHHookBot();
    await bot.initialize();
    
    // Print status every 5 minutes
    setInterval(async () => {
        const status = await bot.getStatus();
        console.log("\n📊 System Status:");
        for (const [chainId, chainStatus] of status) {
            const config = SUPPORTED_CHAINS[chainId];
            console.log(`
  ${config.name}:
    Block: ${chainStatus.blockNumber}
    Bot Balance: ${ethers.formatEther(chainStatus.botBalance)} ETH
    Vault TVL: ${ethers.formatEther(chainStatus.vaultTVL)} stETH
            `);
        }
    }, 5 * 60 * 1000);
}

main().catch(console.error);
```

---

## 👁️ Health Monitoring

### RPC Health Dashboard

```typescript
// bot/monitoring/RpcHealthMonitor.ts

export class RpcHealthMonitor {
    async displayHealthDashboard(): Promise<void> {
        const health = this.rpcProvider.getHealthStatus();
        
        console.clear();
        console.log(`
╔══════════════════════════════════════════════════════════════╗
║              RPC Provider Health Dashboard                   ║
║                  ${new Date().toLocaleString()}             ║
╚══════════════════════════════════════════════════════════════╝

┌──────────────────────────────────────────────────────────────┐
│ ETHEREUM (Mainnet)                                           │
├──────────────────────────────────────────────────────────────┤
│ Status:        ${health.get(ChainId.ETHEREUM)?.status === "healthy" ? "✅ HEALTHY" : "❌ UNHEALTHY"}                       │
│ Latency:       ${health.get(ChainId.ETHEREUM)?.latency}ms                      │
│ Failures:      ${health.get(ChainId.ETHEREUM)?.failureCount}                         │
│ Last Check:    ${new Date(health.get(ChainId.ETHEREUM)?.lastCheck || 0).toLocaleTimeString()}        │
└──────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│ ARBITRUM                                                     │
├──────────────────────────────────────────────────────────────┤
│ Status:        ${health.get(ChainId.ARBITRUM)?.status === "healthy" ? "✅ HEALTHY" : "❌ UNHEALTHY"}                       │
│ Latency:       ${health.get(ChainId.ARBITRUM)?.latency}ms                      │
│ Failures:      ${health.get(ChainId.ARBITRUM)?.failureCount}                         │
│ Last Check:    ${new Date(health.get(ChainId.ARBITRUM)?.lastCheck || 0).toLocaleTimeString()}        │
└──────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│ OPTIMISM                                                     │
├──────────────────────────────────────────────────────────────┤
│ Status:        ${health.get(ChainId.OPTIMISM)?.status === "healthy" ? "✅ HEALTHY" : "❌ UNHEALTHY"}                       │
│ Latency:       ${health.get(ChainId.OPTIMISM)?.latency}ms                      │
│ Failures:      ${health.get(ChainId.OPTIMISM)?.failureCount}                         │
│ Last Check:    ${new Date(health.get(ChainId.OPTIMISM)?.lastCheck || 0).toLocaleTimeString()}        │
└──────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│ BASE                                                         │
├──────────────────────────────────────────────────────────────┤
│ Status:        ${health.get(ChainId.BASE)?.status === "healthy" ? "✅ HEALTHY" : "❌ UNHEALTHY"}                       │
│ Latency:       ${health.get(ChainId.BASE)?.latency}ms                      │
│ Failures:      ${health.get(ChainId.BASE)?.failureCount}                         │
│ Last Check:    ${new Date(health.get(ChainId.BASE)?.lastCheck || 0).toLocaleTimeString()}        │
└──────────────────────────────────────────────────────────────┘

Overall: ${Array.from(health.values()).every(h => h.status === "healthy") ? "✅ ALL HEALTHY" : "⚠️  SOME ISSUES"}
        `);
    }
}
```

---

## 🚀 Production Configuration

### .env.production

```bash
# Production RPC Configuration
# ====================

# ETHEREUM MAINNET
ETH_RPC_PRIMARY=https://mainnet.infura.io/v3/YOUR_PRODUCTION_KEY
ETH_RPC_FALLBACK_1=https://eth-mainnet.g.alchemy.com/v2/YOUR_ALCHEMY_KEY
ETH_RPC_FALLBACK_2=https://YOUR_QUICKNODE_ID.quiknode.pro/YOUR_TOKEN

# ARBITRUM MAINNET
ARB_RPC_PRIMARY=https://arbitrum-mainnet.infura.io/v3/YOUR_PRODUCTION_KEY
ARB_RPC_FALLBACK_1=https://arb-mainnet.g.alchemy.com/v2/YOUR_ALCHEMY_KEY
ARB_RPC_FALLBACK_2=https://YOUR_QUICKNODE_ID.arb-mainnet.quiknode.pro/YOUR_TOKEN

# OPTIMISM MAINNET
OPT_RPC_PRIMARY=https://optimism-mainnet.infura.io/v3/YOUR_PRODUCTION_KEY
OPT_RPC_FALLBACK_1=https://opt-mainnet.g.alchemy.com/v2/YOUR_ALCHEMY_KEY
OPT_RPC_FALLBACK_2=https://YOUR_QUICKNODE_ID.opt-mainnet.quiknode.pro/YOUR_TOKEN

# BASE MAINNET
BASE_RPC_PRIMARY=https://base-mainnet.infura.io/v3/YOUR_PRODUCTION_KEY
BASE_RPC_FALLBACK_1=https://base-mainnet.g.alchemy.com/v2/YOUR_ALCHEMY_KEY
BASE_RPC_FALLBACK_2=https://YOUR_QUICKNODE_ID.base-mainnet.quiknode.pro/YOUR_TOKEN

# RPC Configuration
RPC_TIMEOUT=30000              # 30 seconds
RPC_MAX_RETRIES=3
RPC_HEALTH_CHECK_INTERVAL=60000 # 1 minute
RPC_FALLBACK_THRESHOLD=3       # Switch after 3 failures

# Wallet Configuration
BOT_PRIVATE_KEY=0x...
BOT_ADDRESS=0x...

# Vault Addresses
VAULT_ETH=0x...
VAULT_ARB=0x...
VAULT_OPT=0x...
VAULT_BASE=0x...

# Alerts
ALERT_WEBHOOK_URL=https://your-webhook-url
ALERT_EMAIL=your-email@example.com
```

### Docker Configuration

```dockerfile
# Dockerfile.prod

FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy bot code
COPY bot ./bot
COPY contracts ./contracts

# Use production env
ENV NODE_ENV=production

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD node -e "require('http').get('http://localhost:3000/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Run bot
CMD ["node", "bot/index.ts"]
```

---

## ✅ Checklist

- [ ] Infura account created & keys generated
- [ ] Alchemy account created & apps configured
- [ ] QuickNode account created & endpoints added
- [ ] .env files configured for all chains
- [ ] RpcProvider initialized
- [ ] Health monitoring started
- [ ] Fallback providers tested
- [ ] All chain RPCs verified working
- [ ] Latency measured for each chain
- [ ] Production configuration prepared

---

**Status:** ✅ Multi-chain RPC setup ready for deployment

**Next:** [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md) → Sepolia Testing 🚀
