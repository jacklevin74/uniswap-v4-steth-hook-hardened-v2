#!/usr/bin/env node
/**
 * Convert all Markdown documentation to PDF
 * Uses markdown-pdf for conversion
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// List of all documentation files to convert
const guides = [
  'README.md',
  'GITHUB_TO_TERMINAL_PC_GUIDE.md',
  'TERMINAL_DEPLOYMENT_GUIDE.md',
  'TERMINAL_DEVELOPMENT_GUIDE.md',
  'COMPLETE_PROJECT_SUMMARY.md',
  'MAKE_REPO_PUBLIC.md',
  'SEPOLIA_READY.md',
  'DEPLOYMENT_CHECKLIST.md',
  'SYSTEM_ARCHITECTURE.md',
  'CODE_REVIEW_VERIFICATION.md',
  'VAULT_SECURITY_AUDIT.md',
  'DYNAMIC_CAPITAL_REALLOCATION.md',
  'MONITORING_AND_INTEGRATION.md',
  'MULTICHAIN_ARCHITECTURE.md',
  'MULTICHAIN_RPC_SETUP.md',
  'LIQUIDITY_MANAGEMENT_STRATEGY.md',
  'VAULT_ECONOMICS.md',
  'GOVERNANCE_STRUCTURE.md',
  'EMERGENCY_PROCEDURES.md',
  'CONFIG_MANAGEMENT.md',
  'SECURITY_AUDIT.md',
  'FINAL_INTEGRATION_SUMMARY.md',
  'ALL_GUIDES_INDEX.md',
  'CODE_SNIPPET_REVIEW.md',
  'REBALANCING_SNIPPET_REVIEW.md',
  'COMPATIBILITY_REVIEW.md',
  'PRICE_TO_TICK_ANALYSIS.md',
  'VAULT_SHARE_MECHANICS.md',
  'VAULT_FEE_STRUCTURE.md',
  'YIELD_AGGREGATION_FLOWS.md',
  'GOVERNANCE_AND_DAO.md',
  'MULTICHAIN_DEPLOYMENT.md',
  'OPERATIONAL_FLOW_GUIDE.md',
  'DEVELOPER_SETUP_GUIDE.md',
  'QUICK_REFERENCE.md',
  'QUICK_DECISION_TREE.md',
  'FINAL_SUMMARY.md',
  'READY_FOR_DEPLOYMENT.md',
  'SEPOLIA_DEPLOYMENT.md',
  'SEPOLIA_DEPLOYMENT_TERMINAL_GUIDE.md',
  'DEPLOYMENT_GUIDE.md',
  'DEPLOYMENT_AUTHORIZATION.md',
  'VAULT_ARCHITECTURE_DIAGRAM.md',
  'DOCUMENTATION_INDEX.md',
  'PROJECT_COMPLETION_SUMMARY.md',
  'COMPLETE_ARCHITECTURE.md',
  'COMPLETE_CODE_ANALYSIS.md',
  'COMPREHENSIVE_SECURITY_AUDIT.md',
  'CONFIGURATION_PARAMETERS.md',
  'PDF_GENERATION_GUIDE.md'
];

// Create output directory
const pdfDir = './PDF_GUIDES';
if (!fs.existsSync(pdfDir)) {
  fs.mkdirSync(pdfDir);
}

// Conversion options
const options = {
  paperFormat: 'A4',
  paperOrientation: 'portrait',
  paperBorder: '1cm',
  renderDelay: 1000
};

console.log('='.repeat(60));
console.log('PDF CONVERSION TOOL');
console.log('='.repeat(60));
console.log(`\nConverting ${guides.length} guides to PDF...\n`);

let success = 0;
let failed = 0;

// Convert each guide
for (const guide of guides) {
  const baseName = path.basename(guide, '.md');
  const outputFile = path.join(pdfDir, `${baseName}.pdf`);
  
  console.log(`\nProcessing: ${guide}`);
  
  // Check if file exists
  if (!fs.existsSync(guide)) {
    console.log(`  ⚠️  Skipping (file not found)`);
    failed++;
    continue;
  }
  
  try {
    // Convert to PDF using markdown-pdf
    const cmd = `markdown-pdf "${guide}" --out "${outputFile}"`;
    execSync(cmd, { stdio: 'ignore' });
    
    // Verify output
    if (fs.existsSync(outputFile)) {
      const stats = fs.statSync(outputFile);
      const sizeKB = (stats.size / 1024).toFixed(1);
      console.log(`  ✅ Success: ${baseName}.pdf (${sizeKB} KB)`);
      success++;
    } else {
      console.log(`  ❌ Failed: Output file not created`);
      failed++;
    }
  } catch (error) {
    console.log(`  ❌ Error: ${error.message}`);
    failed++;
  }
}

console.log('\n' + '='.repeat(60));
console.log('CONVERSION COMPLETE');
console.log('='.repeat(60));
console.log(`\nTotal Guides: ${guides.length}`);
console.log(`✅ Successful: ${success}`);
console.log(`❌ Failed: ${failed}`);
console.log(`\nPDF files saved to: ${path.resolve(pdfDir)}`);

// Create index file
const indexContent = `# PDF Documentation Guides

Complete set of ${success} PDF guides converted from Markdown.

## File List

| # | Guide | Size |
|---|-------|------|
${guides.filter(g => fs.existsSync(g)).map((g, i) => {
  const baseName = path.basename(g, '.md');
  const pdfFile = `${baseName}.pdf`;
  const pdfPath = path.join(pdfDir, pdfFile);
  let size = 'N/A';
  try {
    size = (fs.statSync(pdfPath).size / 1024).toFixed(1) + ' KB';
  } catch {}
  return `| ${i + 1} | ${baseName} | ${size} |`;
}).join('\n')}

## Generated

Date: ${new Date().toISOString()}
Tool: markdown-pdf
Format: A4 Portrait

## Usage

Open PDFs with any PDF reader or browser.
All guides optimized for printing.
`;

fs.writeFileSync(path.join(pdfDir, 'INDEX.md'), indexContent);

console.log(`\nIndex file created: PDF_GUIDES/INDEX.md`);
console.log('\nDone! 🎉');
