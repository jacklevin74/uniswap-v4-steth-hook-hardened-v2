#!/bin/bash
# Merge all 35 markdown guides into a single document for PDF conversion

echo "📚 Creating merged documentation..."

OUTPUT="COMPLETE_V2_DOCUMENTATION.md"

cat > "$OUTPUT" << 'EOF'
# Complete V2 Documentation
**Uniswap V4 stETH Hook Hardened**

**All 35 Guides | Single Document | April 2026**

---

**Repository:** https://github.com/jacklevin74/uniswap-v4-steth-hook-hardened

**Status:** ✅ Complete & Ready for Deployment

**Contents:**
- Part 1: Code Reviews & Security (5 guides)
- Part 2: Deployment Guides (7 guides)
- Part 3: Architecture & Design (4 guides)
- Part 4: Security & Vulnerabilities (4 guides)
- Part 5: Vault Economics (5 guides)
- Part 6: Operations & Monitoring (2 guides)
- Part 7: Reference & Index (8+ guides)

---

**Table of Contents:**

1. [Project Completion Summary](#1-project-completion-summary)
2. [Final Summary](#2-final-summary)
3. [Complete Architecture](#3-complete-architecture)
4. [System Architecture](#4-system-architecture)
5. [Deployment Checklist](#5-deployment-checklist)
6. [Sepolia Deployment](#6-sepolia-deployment)
7. [Monitoring & Integration](#7-monitoring--integration)
8. [Governance & DAO](#8-governance--dao)
9. [Security Audits](#9-security-audits)
10. [Vault Economics](#10-vault-economics)

---

EOF

# Add each file with section headers
echo "📄 Adding guides..."

counter=1
total=$(ls *.md 2>/dev/null | wc -l)

for file in *.md; do
    if [ -f "$file" ] && [ "$file" != "$OUTPUT" ]; then
        echo "[$counter/$total] $file"
        
        # Add page break and section header
        echo "" >> "$OUTPUT"
        echo "---" >> "$OUTPUT"
        echo "" >> "$OUTPUT"
        echo "# Section $counter: $(echo $file | sed 's/\.md//' | tr '_' ' ')" >> "$OUTPUT"
        echo "" >> "$OUTPUT"
        
        # Add file content
        cat "$file" >> "$OUTPUT"
        
        ((counter++))
    fi
done

echo ""
echo "✅ Merged documentation created!"
echo ""
echo "📁 File: $OUTPUT"
echo "📊 Size: $(wc -l < "$OUTPUT") lines"
echo "💾 Bytes: $(wc -c < "$OUTPUT") bytes"
echo ""
echo "🖨️ To convert to PDF:"
echo "   1. Upload to md2pdf.netlify.app"
echo "   2. Use pandoc: pandoc $OUTPUT -o complete_v2.pdf"
echo "   3. Print from browser (open with markdown viewer)"
