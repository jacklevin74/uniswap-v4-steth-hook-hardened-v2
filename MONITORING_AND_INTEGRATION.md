# Monitoring and Integration Guide
**Real-time Vault Monitoring, Bot Integration, and Live Tracking**

**Date:** 2026-04-06  
**Status:** ✅ COMPLETE INTEGRATION GUIDE

---

## 🎯 System Overview

```
COMPLETE MONITORING ARCHITECTURE:
═════════════════════════════════════════════════════════

User Interface
    ↓
Monitoring Server (Node.js + TypeScript)
    ├─ Vault balance tracker
    ├─ LP position monitor
    ├─ Fee accumulation watcher
    ├─ Bot status checker
    └─ Alert system
    ↓
Smart Contracts (On-Chain)
    ├─ Vault (ERC4626)
    ├─ Hook (Validation)
    ├─ Oracle (Dual-feed)
    └─ LP Positions
    ↓
Off-Chain Data
    ├─ Real-time prices
    ├─ Trading volume
    ├─ Volatility metrics
    └─ Fee calculations
```

---

## 🔍 VAULT BALANCE MONITORING

### 1.1 Basic Vault Balance Tracker

```typescript
// vault-monitor.ts
import { ethers } from "ethers";

const VAULT_ADDRESS = "0x..."; // Your vault contract
const SEPOLIA_RPC = "https://sepolia.infura.io/v3/YOUR_KEY";
const provider = new ethers.JsonRpcProvider(SEPOLIA_RPC);

// Vault ABI (minimal)
const VAULT_ABI = [
  "function totalDeposits() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function totalSupply() view returns (uint256)",
  "function getVaultStatus() view returns (uint256 balance, uint256 deposits, uint256 fees, bool isPaused, address currentBot)",
  "event Deposited(address indexed user, uint256 amount, uint256 timestamp)",
  "event Withdrawn(address indexed user, uint256 amount, uint256 timestamp)",
  "event DeployedToLP(uint256 amount, uint256 timestamp)",
  "event RebalanceExecuted(uint256 oldRange, uint256 newRange, uint256 timestamp)"
];

const vault = new ethers.Contract(VAULT_ADDRESS, VAULT_ABI, provider);

// Get current vault balance
async function getVaultBalance() {
  try {
    const totalDeposits = await vault.totalDeposits();
    const balance = await provider.getBalance(VAULT_ADDRESS);
    const status = await vault.getVaultStatus();
    
    console.log(`
    ═══════════════════════════════════════════════
    VAULT BALANCE REPORT
    ═══════════════════════════════════════════════
    Contract Balance:      ${ethers.formatEther(balance)} ETH
    Total Deposits:        ${ethers.formatEther(totalDeposits)} ETH
    Accumulated Fees:      ${ethers.formatEther(status.fees)} ETH
    Vault Status:          ${status.isPaused ? "PAUSED ⚠️" : "ACTIVE ✅"}
    Current Bot:           ${status.currentBot}
    ═══════════════════════════════════════════════
    `);
    
    return {
      balance: ethers.formatEther(balance),
      deposits: ethers.formatEther(totalDeposits),
      fees: ethers.formatEther(status.fees),
      isPaused: status.isPaused
    };
  } catch (error) {
    console.error("Error fetching vault balance:", error);
  }
}

// Call every 60 seconds
setInterval(() => {
  getVaultBalance();
}, 60000);

export { getVaultBalance };
```

### 1.2 Real-Time Balance Streaming

```typescript
// vault-stream.ts
import { ethers } from "ethers";

interface VaultMetrics {
  timestamp: number;
  balance: string;
  deposits: string;
  fees: string;
  sharePrice: string;
  userCount: number;
  isPaused: boolean;
}

class VaultMonitor {
  private vault: ethers.Contract;
  private provider: ethers.JsonRpcProvider;
  private metrics: VaultMetrics[] = [];
  
  constructor(vaultAddress: string, rpcUrl: string) {
    this.provider = new ethers.JsonRpcProvider(rpcUrl);
    this.vault = new ethers.Contract(vaultAddress, VAULT_ABI, this.provider);
  }
  
  // Stream metrics every 30 seconds
  async streamMetrics(interval: number = 30000) {
    setInterval(async () => {
      const metric = await this.getMetrics();
      this.metrics.push(metric);
      
      // Keep last 1440 metrics (12 hours at 30s intervals)
      if (this.metrics.length > 1440) {
        this.metrics.shift();
      }
      
      // Emit to dashboard
      this.emitMetric(metric);
    }, interval);
  }
  
  private async getMetrics(): Promise<VaultMetrics> {
    const balance = await this.provider.getBalance(this.vault.getAddress());
    const totalDeposits = await this.vault.totalDeposits();
    const totalSupply = await this.vault.totalSupply();
    const status = await this.vault.getVaultStatus();
    
    const sharePrice = totalSupply > 0 
      ? (parseInt(balance) + parseInt(status.fees)) / parseInt(totalSupply)
      : 0;
    
    return {
      timestamp: Date.now(),
      balance: ethers.formatEther(balance),
      deposits: ethers.formatEther(totalDeposits),
      fees: ethers.formatEther(status.fees),
      sharePrice: sharePrice.toFixed(6),
      userCount: 0, // Would need separate tracking
      isPaused: status.isPaused
    };
  }
  
  private emitMetric(metric: VaultMetrics) {
    console.log(`
    [${new Date(metric.timestamp).toISOString()}]
    Balance: ${metric.balance} ETH
    Fees: ${metric.fees} ETH
    Share Price: ${metric.sharePrice} ETH
    Status: ${metric.isPaused ? "⚠️ PAUSED" : "✅ ACTIVE"}
    `);
  }
  
  // Get historical metrics
  getMetricsHistory(hours: number = 1) {
    const cutoff = Date.now() - (hours * 60 * 60 * 1000);
    return this.metrics.filter(m => m.timestamp > cutoff);
  }
}

export { VaultMonitor };
```

---

## 📊 LP POSITION MONITORING

### 2.1 Track Active Liquidity Position

```typescript
// lp-position-monitor.ts
import { ethers } from "ethers";

interface LPPosition {
  lowerTick: number;
  upperTick: number;
  liquidity: bigint;
  fees0: string;
  fees1: string;
  inRange: boolean;
}

async function getLPPosition(
  poolAddress: string,
  nftTokenId: number,
  positionManagerAddress: string,
  provider: ethers.JsonRpcProvider
): Promise<LPPosition> {
  
  const POSITION_MANAGER_ABI = [
    "function positions(uint256 tokenId) view returns (uint96 nonce, address operator, address token0, address token1, uint24 fee, int24 tickLower, int24 tickUpper, uint128 liquidity, uint256 feeGrowthInside0LastX128, uint256 feeGrowthInside1LastX128, uint128 tokensOwed0, uint128 tokensOwed1)",
    "function collect(tuple(uint256 tokenId, address recipient, uint128 amount0Max, uint128 amount1Max) params) external returns (uint256, uint256)",
    "function decreaseLiquidity(tuple(uint256 tokenId, uint128 liquidity, uint256 amount0Min, uint256 amount1Min, uint256 deadline) params) external returns (uint256, uint256)",
    "function increaseLiquidity(tuple(uint256 tokenId, uint256 amount0Desired, uint256 amount1Desired, uint256 amount0Min, uint256 amount1Min, uint256 deadline) params) external returns (uint128, uint256, uint256)"
  ];
  
  const positionManager = new ethers.Contract(
    positionManagerAddress,
    POSITION_MANAGER_ABI,
    provider
  );
  
  const position = await positionManager.positions(nftTokenId);
  
  // Get current price to check if in range
  const poolABI = ["function slot0() view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, uint8 feeProtocol, bool unlocked)"];
  const pool = new ethers.Contract(poolAddress, poolABI, provider);
  const slot0 = await pool.slot0();
  
  const inRange = slot0.tick >= position.tickLower && slot0.tick <= position.tickUpper;
  
  return {
    lowerTick: position.tickLower,
    upperTick: position.tickUpper,
    liquidity: position.liquidity,
    fees0: ethers.formatUnits(position.tokensOwed0, 18),
    fees1: ethers.formatUnits(position.tokensOwed1, 6),
    inRange
  };
}

export { getLPPosition, LPPosition };
```

### 2.2 Fee Accumulation Tracker

```typescript
// fee-tracker.ts
import { ethers } from "ethers";

interface FeeAccumulation {
  timestamp: number;
  dailyFees: string;
  weeklyfees: string;
  monthlyFees: string;
  totalFees: string;
  apy: string;
}

class FeeTracker {
  private feeHistory: { timestamp: number; amount: string }[] = [];
  
  // Listen for fee collection events
  async listenForFees(
    vaultAddress: string,
    provider: ethers.JsonRpcProvider
  ) {
    const vault = new ethers.Contract(vaultAddress, VAULT_ABI, provider);
    
    // Listen for FeesCollected event
    vault.on("FeesCollected", (grossFees, protocolFee, performanceFee, netFees, timestamp) => {
      this.recordFees({
        timestamp: timestamp.toNumber(),
        amount: ethers.formatEther(netFees)
      });
      
      console.log(`
      💰 FEES COLLECTED
      ═══════════════════════════════════════════════
      Gross: ${ethers.formatEther(grossFees)} ETH
      Protocol (7%): ${ethers.formatEther(protocolFee)} ETH
      Performance (10%): ${ethers.formatEther(performanceFee)} ETH
      Net to Users: ${ethers.formatEther(netFees)} ETH
      Time: ${new Date(timestamp * 1000).toISOString()}
      ═══════════════════════════════════════════════
      `);
    });
  }
  
  private recordFees(entry: { timestamp: number; amount: string }) {
    this.feeHistory.push(entry);
  }
  
  // Calculate APY based on fee history
  calculateAPY(principalEth: number): FeeAccumulation {
    const now = Date.now() / 1000;
    const oneDayAgo = now - 86400;
    const oneWeekAgo = now - (7 * 86400);
    const oneMonthAgo = now - (30 * 86400);
    
    const dailyFees = this.feeHistory
      .filter(f => f.timestamp > oneDayAgo)
      .reduce((sum, f) => sum + parseFloat(f.amount), 0);
    
    const weeklyFees = this.feeHistory
      .filter(f => f.timestamp > oneWeekAgo)
      .reduce((sum, f) => sum + parseFloat(f.amount), 0);
    
    const monthlyFees = this.feeHistory
      .filter(f => f.timestamp > oneMonthAgo)
      .reduce((sum, f) => sum + parseFloat(f.amount), 0);
    
    const totalFees = this.feeHistory
      .reduce((sum, f) => sum + parseFloat(f.amount), 0);
    
    // APY = (monthly fees / principal) × 12
    const monthlyAPY = (monthlyFees / principalEth) * 12 * 100;
    
    return {
      timestamp: Date.now(),
      dailyFees: dailyFees.toFixed(4),
      weeklyfees: weeklyFees.toFixed(4),
      monthlyFees: monthlyFees.toFixed(4),
      totalFees: totalFees.toFixed(4),
      apy: monthlyAPY.toFixed(2)
    };
  }
}

export { FeeTracker, FeeAccumulation };
```

---

## 🤖 BOT STATUS MONITORING

### 3.1 Bot Health Check

```typescript
// bot-monitor.ts
import axios from "axios";

interface BotStatus {
  isRunning: boolean;
  lastUpdate: number;
  lastRebalance: number;
  volatility: number;
  strategy: string;
  positionHealth: string;
}

class BotMonitor {
  private botApiUrl: string;
  
  constructor(botApiUrl: string = "http://localhost:3001") {
    this.botApiUrl = botApiUrl;
  }
  
  // Check if bot is running and healthy
  async getBotStatus(): Promise<BotStatus> {
    try {
      const response = await axios.get(`${this.botApiUrl}/status`, {
        timeout: 5000
      });
      
      return {
        isRunning: response.data.running,
        lastUpdate: response.data.lastUpdate,
        lastRebalance: response.data.lastRebalance,
        volatility: response.data.volatility,
        strategy: response.data.strategy,
        positionHealth: response.data.health
      };
    } catch (error) {
      console.error("Bot health check failed:", error);
      return {
        isRunning: false,
        lastUpdate: 0,
        lastRebalance: 0,
        volatility: 0,
        strategy: "UNKNOWN",
        positionHealth: "ERROR"
      };
    }
  }
  
  // Monitor bot in real-time
  async monitorBot(interval: number = 60000) {
    setInterval(async () => {
      const status = await this.getBotStatus();
      
      if (!status.isRunning) {
        console.error("⚠️ BOT IS DOWN!");
        // Alert system
        this.sendAlert({
          severity: "CRITICAL",
          message: "LP Management Bot is not responding",
          timestamp: Date.now()
        });
      } else {
        console.log(`
        🤖 BOT STATUS
        ═══════════════════════════════════════════════
        Status: ✅ RUNNING
        Last Update: ${new Date(status.lastUpdate).toISOString()}
        Last Rebalance: ${new Date(status.lastRebalance).toISOString()}
        Current Strategy: ${status.strategy}
        Volatility (σ): ${status.volatility.toFixed(2)}%
        Position Health: ${status.positionHealth}
        ═══════════════════════════════════════════════
        `);
      }
    }, interval);
  }
  
  private async sendAlert(alert: any) {
    console.log("ALERT:", alert);
    // Would send to email, Slack, Discord, etc.
  }
}

export { BotMonitor, BotStatus };
```

### 3.2 Bot API Server

```typescript
// bot-api-server.ts
import express from "express";

const app = express();

interface BotState {
  running: boolean;
  lastUpdate: number;
  lastRebalance: number;
  volatility: number;
  strategy: string;
  health: string;
  position: {
    lowerTick: number;
    upperTick: number;
    liquidity: string;
  };
}

let botState: BotState = {
  running: true,
  lastUpdate: Date.now(),
  lastRebalance: Date.now(),
  volatility: 2.5,
  strategy: "NORMAL",
  health: "OPTIMAL",
  position: {
    lowerTick: 74100,
    upperTick: 77900,
    liquidity: "1000"
  }
};

// Endpoint: Get bot status
app.get("/status", (req, res) => {
  res.json(botState);
});

// Endpoint: Get detailed metrics
app.get("/metrics", (req, res) => {
  res.json({
    status: botState,
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    timestamp: Date.now()
  });
});

// Endpoint: Update bot state (called by bot itself)
app.post("/update", express.json(), (req, res) => {
  botState = {
    ...botState,
    ...req.body,
    lastUpdate: Date.now()
  };
  res.json({ success: true });
});

// Endpoint: Alert endpoint
app.post("/alert", express.json(), (req, res) => {
  console.log("🚨 ALERT FROM BOT:", req.body);
  // Handle alert
  res.json({ success: true });
});

app.listen(3001, () => {
  console.log("Bot API server running on port 3001");
});

export { app };
```

---

## 📈 DASHBOARD INTEGRATION

### 4.1 Real-Time Dashboard

```typescript
// dashboard-server.ts
import express from "express";
import { VaultMonitor } from "./vault-monitor";
import { FeeTracker } from "./fee-tracker";
import { BotMonitor } from "./bot-monitor";

const app = express();

const vaultMonitor = new VaultMonitor(
  "0x...", // vault address
  "https://sepolia.infura.io/v3/YOUR_KEY"
);

const feeTracker = new FeeTracker();
const botMonitor = new BotMonitor("http://localhost:3001");

// Dashboard data endpoint
app.get("/dashboard", async (req, res) => {
  const vaultMetrics = await vaultMonitor.getMetrics?.() || {};
  const botStatus = await botMonitor.getBotStatus();
  const feeData = feeTracker.calculateAPY(10); // 10 ETH principal
  
  res.json({
    vault: vaultMetrics,
    bot: botStatus,
    fees: feeData,
    timestamp: Date.now()
  });
});

// Historical data endpoint
app.get("/history/:hours", (req, res) => {
  const hours = parseInt(req.params.hours) || 24;
  const history = vaultMonitor.getMetricsHistory(hours);
  res.json(history);
});

app.listen(3000, () => {
  console.log("Dashboard API running on port 3000");
});

export { app };
```

### 4.2 HTML Dashboard

```html
<!-- dashboard.html -->
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Vault Dashboard</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { background: #0f0f1e; color: #fff; font-family: 'Courier New'; }
    
    .dashboard {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 20px;
      padding: 20px;
    }
    
    .card {
      background: #1a1a2e;
      border: 1px solid #16c784;
      border-radius: 8px;
      padding: 20px;
      box-shadow: 0 0 20px rgba(22, 199, 132, 0.1);
    }
    
    .card h3 { color: #16c784; margin-bottom: 15px; }
    .card .value { font-size: 24px; font-weight: bold; margin: 10px 0; }
    .card .label { font-size: 12px; color: #888; text-transform: uppercase; }
    
    .status-ok { color: #16c784; }
    .status-warning { color: #ffa500; }
    .status-error { color: #ff4444; }
    
    .chart-container {
      position: relative;
      height: 300px;
    }
  </style>
</head>
<body>
  <div class="dashboard">
    <!-- Vault Status Card -->
    <div class="card">
      <h3>💰 Vault Status</h3>
      <div class="label">Total Balance</div>
      <div class="value" id="balance">-</div>
      <div class="label">Total Deposits</div>
      <div class="value" id="deposits">-</div>
      <div class="label">Accumulated Fees</div>
      <div class="value" id="fees">-</div>
    </div>
    
    <!-- Bot Status Card -->
    <div class="card">
      <h3>🤖 Bot Status</h3>
      <div class="label">Status</div>
      <div class="value status-ok" id="bot-status">ONLINE</div>
      <div class="label">Strategy</div>
      <div class="value" id="bot-strategy">-</div>
      <div class="label">Last Rebalance</div>
      <div class="value" id="bot-rebalance">-</div>
    </div>
    
    <!-- APY Card -->
    <div class="card">
      <h3>📊 Performance</h3>
      <div class="label">Daily APY</div>
      <div class="value" id="daily-apy">-</div>
      <div class="label">Monthly APY</div>
      <div class="value" id="monthly-apy">-</div>
      <div class="label">Projected Annual</div>
      <div class="value" id="annual-apy">-</div>
    </div>
    
    <!-- Chart -->
    <div class="card" style="grid-column: 1 / -1;">
      <h3>📈 Balance History (24h)</h3>
      <div class="chart-container">
        <canvas id="balanceChart"></canvas>
      </div>
    </div>
  </div>
  
  <script>
    const API_URL = "http://localhost:3000";
    
    async function updateDashboard() {
      try {
        const response = await fetch(`${API_URL}/dashboard`);
        const data = await response.json();
        
        // Update vault data
        document.getElementById("balance").textContent = 
          parseFloat(data.vault.balance).toFixed(4) + " ETH";
        document.getElementById("deposits").textContent = 
          parseFloat(data.vault.deposits).toFixed(4) + " ETH";
        document.getElementById("fees").textContent = 
          parseFloat(data.vault.fees).toFixed(4) + " ETH";
        
        // Update bot data
        document.getElementById("bot-status").textContent = 
          data.bot.isRunning ? "✅ ONLINE" : "❌ OFFLINE";
        document.getElementById("bot-status").className = 
          data.bot.isRunning ? "value status-ok" : "value status-error";
        document.getElementById("bot-strategy").textContent = data.bot.strategy;
        document.getElementById("bot-rebalance").textContent = 
          new Date(data.bot.lastRebalance).toLocaleTimeString();
        
        // Update APY data
        document.getElementById("daily-apy").textContent = 
          (parseFloat(data.fees.dailyFees) / 10 * 365 * 100).toFixed(2) + "%";
        document.getElementById("monthly-apy").textContent = 
          data.fees.apy + "%";
        
      } catch (error) {
        console.error("Dashboard update failed:", error);
      }
    }
    
    // Update every 30 seconds
    setInterval(updateDashboard, 30000);
    updateDashboard(); // Initial load
  </script>
</body>
</html>
```

---

## 🚨 ALERT SYSTEM

### 5.1 Alert Manager

```typescript
// alert-manager.ts
import nodemailer from "nodemailer";
import axios from "axios";

interface Alert {
  severity: "INFO" | "WARNING" | "CRITICAL";
  title: string;
  message: string;
  timestamp: number;
  data?: any;
}

class AlertManager {
  private alerts: Alert[] = [];
  private emailTransport: any;
  private discordWebhook: string;
  
  constructor(discordWebhook: string) {
    this.discordWebhook = discordWebhook;
    
    // Setup email (optional)
    this.emailTransport = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }
  
  // Send alert
  async send(alert: Alert) {
    this.alerts.push(alert);
    
    // Log
    console.log(`[${alert.severity}] ${alert.title}: ${alert.message}`);
    
    // Discord notification
    if (alert.severity !== "INFO") {
      await this.sendDiscord(alert);
    }
    
    // Email on critical
    if (alert.severity === "CRITICAL") {
      await this.sendEmail(alert);
    }
  }
  
  private async sendDiscord(alert: Alert) {
    const color = {
      "INFO": 3447003,      // blue
      "WARNING": 16776960,  // yellow
      "CRITICAL": 15158332  // red
    }[alert.severity];
    
    await axios.post(this.discordWebhook, {
      embeds: [{
        title: alert.title,
        description: alert.message,
        color: color,
        timestamp: new Date(alert.timestamp).toISOString(),
        fields: alert.data ? [
          {
            name: "Details",
            value: JSON.stringify(alert.data, null, 2),
            inline: false
          }
        ] : []
      }]
    });
  }
  
  private async sendEmail(alert: Alert) {
    await this.emailTransport.sendMail({
      to: process.env.ALERT_EMAIL,
      subject: `[${alert.severity}] ${alert.title}`,
      html: `
        <h2>${alert.title}</h2>
        <p>${alert.message}</p>
        <p><strong>Time:</strong> ${new Date(alert.timestamp).toISOString()}</p>
        ${alert.data ? `<pre>${JSON.stringify(alert.data, null, 2)}</pre>` : ""}
      `
    });
  }
  
  // Get alert history
  getHistory(hours: number = 24): Alert[] {
    const cutoff = Date.now() - (hours * 60 * 60 * 1000);
    return this.alerts.filter(a => a.timestamp > cutoff);
  }
}

export { AlertManager, Alert };
```

### 5.2 Alert Triggers

```typescript
// alert-triggers.ts
import { AlertManager } from "./alert-manager";

const alerts = new AlertManager(process.env.DISCORD_WEBHOOK || "");

// Monitor vault balance
export async function checkVaultBalance(balance: number, threshold: number = 0.5) {
  if (balance < threshold) {
    await alerts.send({
      severity: "WARNING",
      title: "Low Vault Balance",
      message: `Vault balance (${balance} ETH) below threshold (${threshold} ETH)`,
      timestamp: Date.now(),
      data: { balance, threshold }
    });
  }
}

// Monitor bot connectivity
export async function checkBotConnectivity(isConnected: boolean) {
  if (!isConnected) {
    await alerts.send({
      severity: "CRITICAL",
      title: "Bot Disconnected",
      message: "LP Management Bot is not responding to health checks",
      timestamp: Date.now()
    });
  }
}

// Monitor volatility
export async function checkVolatility(volatility: number, max: number = 8) {
  if (volatility > max) {
    await alerts.send({
      severity: "WARNING",
      title: "High Volatility Detected",
      message: `Volatility (${volatility}%) exceeds threshold (${max}%)`,
      timestamp: Date.now(),
      data: { volatility, threshold: max }
    });
  }
}

// Monitor fees not being collected
export async function checkFeeCollection(hoursSinceLastFee: number) {
  if (hoursSinceLastFee > 2) {
    await alerts.send({
      severity: "WARNING",
      title: "No Recent Fee Collection",
      message: `No fees collected in last ${hoursSinceLastFee} hours`,
      timestamp: Date.now(),
      data: { hoursSinceLastFee }
    });
  }
}

// Monitor position health
export async function checkPositionHealth(inRange: boolean, strategy: string) {
  if (!inRange) {
    await alerts.send({
      severity: "WARNING",
      title: "Position Out of Range",
      message: `Current strategy is ${strategy} but position is out of range`,
      timestamp: Date.now(),
      data: { inRange, strategy }
    });
  }
}

// Monitor oracle feeds
export async function checkOracleHealth(feedStale: boolean, deviation: number) {
  if (feedStale) {
    await alerts.send({
      severity: "CRITICAL",
      title: "Oracle Feed Stale",
      message: "Price feed has not updated in > 30 minutes",
      timestamp: Date.now()
    });
  }
  
  if (deviation > 2.4) {
    await alerts.send({
      severity: "CRITICAL",
      title: "Oracle Deviation Critical",
      message: `Oracle deviation (${deviation}%) exceeds safe threshold (2.4%)`,
      timestamp: Date.now(),
      data: { deviation }
    });
  }
}

export { alerts };
```

---

## 🔧 INTEGRATION CHECKLIST

### Before Going Live

```
VAULT INTEGRATION:
□ Deploy vault contract to Sepolia
□ Configure vault contract address in monitoring
□ Set up event listeners for Deposited, Withdrawn, FeesCollected
□ Verify vault balance tracking working
□ Test deposit/withdrawal flow end-to-end

BOT INTEGRATION:
□ Deploy bot to server
□ Configure bot API endpoints
□ Set up bot health checks (every 60s)
□ Configure rebalancing thresholds
□ Test rebalancing logic on testnet

MONITORING INTEGRATION:
□ Deploy monitoring server
□ Configure dashboard URL
□ Set up real-time metrics collection
□ Verify fee tracking working
□ Test chart data streaming

ALERT INTEGRATION:
□ Configure Discord webhook
□ Set up email notifications
□ Configure alert thresholds
□ Test critical alerts
□ Verify alert delivery working

DATABASE INTEGRATION:
□ Set up metrics database (PostgreSQL recommended)
□ Configure data retention (30 days minimum)
□ Set up backups
□ Test data recovery

SECURITY:
□ Secure API keys (use environment variables)
□ Enable HTTPS on monitoring server
□ Set up authentication for dashboard
□ Configure firewall rules
□ Test security with penetration testing
```

---

## 📊 METRICS TO TRACK

**Real-Time Metrics:**
- ✅ Vault balance (every 30s)
- ✅ Total deposits (every 30s)
- ✅ Accumulated fees (every 30s)
- ✅ Share price (calculated, every 30s)
- ✅ Bot status (every 60s)
- ✅ Position health (every 60s)
- ✅ Current strategy (every 60s)
- ✅ Volatility (every 60s)

**Daily Metrics:**
- ✅ Daily fees earned
- ✅ Daily APY
- ✅ Number of rebalances
- ✅ Average gas spent
- ✅ Number of new users

**Weekly Metrics:**
- ✅ Weekly fees earned
- ✅ Weekly APY
- ✅ TVL growth
- ✅ Rebalance frequency
- ✅ Fee distribution

**Monthly Metrics:**
- ✅ Monthly fees earned
- ✅ Monthly APY
- ✅ Total unique users
- ✅ User churn
- ✅ Gas efficiency

---

**Status:** ✅ COMPLETE MONITORING AND INTEGRATION GUIDE

Repository: https://github.com/jacklevin74/uniswap-v4-steth-hook-hardened
