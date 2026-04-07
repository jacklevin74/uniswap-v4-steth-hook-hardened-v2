#!/usr/bin/env python3
"""
Convert all Markdown files to PDF using available tools
Falls back to HTML if PDF generation fails
"""

import os
import subprocess
import sys
from pathlib import Path

def check_tool(tool_name):
    """Check if a command-line tool is available"""
    try:
        subprocess.run([tool_name, "--version"], capture_output=True, check=True)
        return True
    except:
        return False

def convert_with_md_to_pdf(md_file, output_dir):
    """Convert using md-to-pdf (npm)"""
    try:
        import subprocess
        output_file = Path(output_dir) / f"{md_file.stem}.pdf"
        result = subprocess.run(
            ["md-to-pdf", str(md_file), "-o", str(output_file)],
            capture_output=True,
            timeout=60
        )
        return result.returncode == 0
    except Exception as e:
        print(f"md-to-pdf failed: {e}")
        return False

def convert_with_pandoc(md_file, output_dir):
    """Convert using pandoc"""
    try:
        output_file = Path(output_dir) / f"{md_file.stem}.pdf"
        result = subprocess.run(
            [
                "pandoc",
                str(md_file),
                "-o", str(output_file),
                "--pdf-engine=xelatex",
                "-V", "geometry:margin=1in",
                "--toc",
                "--number-sections"
            ],
            capture_output=True,
            timeout=120
        )
        return result.returncode == 0
    except Exception as e:
        print(f"pandoc failed: {e}")
        return False

def convert_to_html(md_file, output_dir):
    """Fallback: Convert to HTML"""
    try:
        import markdown
        
        output_file = Path(output_dir) / f"{md_file.stem}.html"
        
        with open(md_file, 'r', encoding='utf-8') as f:
            md_content = f.read()
        
        html_content = markdown.markdown(md_content)
        
        html_template = f"""<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>{md_file.stem}</title>
    <style>
        body {{ font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 900px; margin: 0 auto; padding: 40px 20px; line-height: 1.6; }}
        h1 {{ color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px; }}
        h2 {{ color: #34495e; margin-top: 30px; }}
        h3 {{ color: #7f8c8d; }}
        code {{ background: #f8f9fa; padding: 2px 6px; border-radius: 3px; font-family: 'Courier New', monospace; }}
        pre {{ background: #f8f9fa; padding: 15px; border-radius: 5px; overflow-x: auto; }}
        blockquote {{ border-left: 4px solid #3498db; margin-left: 0; padding-left: 20px; color: #555; }}
        table {{ border-collapse: collapse; width: 100%; margin: 20px 0; }}
        th, td {{ border: 1px solid #ddd; padding: 8px; text-align: left; }}
        th {{ background: #f5f5f5; }}
    </style>
</head>
<body>
{html_content}
</body>
</html>"""
        
        with open(output_file, 'w', encoding='utf-8') as f:
            f.write(html_template)
        
        return True
    except Exception as e:
        print(f"HTML conversion failed: {e}")
        return False

def main():
    print("=" * 60)
    print("Markdown to PDF/HTML Converter")
    print("=" * 60)
    print()
    
    # Create output directory
    output_dir = Path("pdfs")
    output_dir.mkdir(exist_ok=True)
    
    # Get all markdown files
    md_files = sorted(Path(".").glob("*.md"))
    total = len(md_files)
    
    print(f"Found {total} markdown files to convert")
    print()
    
    # Check available tools
    has_md_to_pdf = check_tool("md-to-pdf")
    has_pandoc = check_tool("pandoc")
    
    if has_md_to_pdf:
        print("✓ Using: md-to-pdf")
    elif has_pandoc:
        print("✓ Using: pandoc")
    else:
        print("✗ No PDF tools found, will generate HTML instead")
    
    print()
    
    # Convert each file
    success = 0
    failed = 0
    
    for i, md_file in enumerate(md_files, 1):
        print(f"[{i}/{total}] Processing: {md_file.name}")
        
        converted = False
        
        # Try PDF conversion
        if has_md_to_pdf:
            converted = convert_with_md_to_pdf(md_file, output_dir)
        elif has_pandoc:
            converted = convert_with_pandoc(md_file, output_dir)
        
        # Fallback to HTML
        if not converted:
            print(f"   → Converting to HTML instead...")
            converted = convert_to_html(md_file, output_dir)
            if converted:
                print(f"   ✓ Generated HTML: {md_file.stem}.html")
        else:
            print(f"   ✓ Generated PDF: {md_file.stem}.pdf")
        
        if converted:
            success += 1
        else:
            failed += 1
            print(f"   ✗ Failed")
        
        print()
    
    print("=" * 60)
    print(f"Conversion complete!")
    print(f"  Success: {success}/{total}")
    print(f"  Failed: {failed}/{total}")
    print()
    print(f"Output directory: {output_dir}/")
    print()
    
    # List generated files
    files = list(output_dir.iterdir())
    if files:
        print("Generated files:")
        for f in sorted(files):
            size = f.stat().st_size / 1024  # KB
            print(f"  {f.name} ({size:.1f} KB)")
    
    print("=" * 60)

if __name__ == "__main__":
    main()
