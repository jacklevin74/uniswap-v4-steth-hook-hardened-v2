#!/bin/bash
# Generate PDFs from all Markdown files
# Usage: ./generate-pdfs.sh

set -e

echo "🚀 Generating PDFs from Markdown documentation..."

# Create output directory
mkdir -p pdfs

# Count files
total=0
for file in *.md; do
    if [ -f "$file" ]; then
        ((total++))
    fi
done

echo "📄 Found $total markdown files"
echo ""

# Convert each markdown file
counter=1
for file in *.md; do
    if [ -f "$file" ]; then
        filename=$(basename "$file" .md)
        echo "[$counter/$total] Converting: $file → pdfs/${filename}.pdf"
        
        # Check if pandoc is available
        if command -v pandoc &> /dev/null; then
            pandoc "$file" \
                -o "pdfs/${filename}.pdf" \
                --pdf-engine=xelatex \
                -V geometry:margin=1in \
                -V colorlinks=true \
                -V linkcolor=blue \
                -V urlcolor=blue \
                --toc \
                --number-sections 2>/dev/null || \
            pandoc "$file" \
                -o "pdfs/${filename}.pdf" \
                --pdf-engine=pdflatex \
                -V geometry:margin=1in \
                --toc 2>/dev/null || \
            echo "⚠️  Skipped $file (pandoc/LaTeX not available)"
        else
            echo "⚠️  Pandoc not installed. Install with:"
            echo "    Ubuntu/Debian: sudo apt-get install pandoc texlive-xetex"
            echo "    macOS: brew install pandoc"
            echo "    Or use md-to-pdf: npm install -g md-to-pdf"
            exit 1
        fi
        
        ((counter++))
    fi
done

echo ""
echo "✅ PDF generation complete!"
echo ""
echo "📁 Output directory: ./pdfs/"
echo ""

# List generated files
if [ -d "pdfs" ] && [ "$(ls -A pdfs/*.pdf 2>/dev/null)" ]; then
    echo "Generated PDFs:"
    ls -lh pdfs/*.pdf | awk '{print "  ", $9, "→", $5}'
    echo ""
    echo "Total size: $(du -sh pdfs/ | cut -f1)"
else
    echo "⚠️  No PDFs generated. Check errors above."
fi
