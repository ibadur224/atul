"""
NCERT Exemplar PDF Optimizer
Compresses PDFs using pikepdf - similar to Ghostscript /ebook preset.
Removes duplicate objects, compresses streams, and linearizes for fast web view.
"""

import os
import sys
import pikepdf
from pathlib import Path

INPUT_DIR  = Path(__file__).parent / "NCERT_Exemplar_Class12_Mathematics"
OUTPUT_DIR = Path(__file__).parent / "NCERT_Exemplar_Class12_Mathematics_Optimized"

OUTPUT_DIR.mkdir(exist_ok=True)

pdf_files = sorted(INPUT_DIR.glob("*.pdf"))

if not pdf_files:
    print("No PDFs found in:", INPUT_DIR)
    sys.exit(1)

print(f"Found {len(pdf_files)} PDFs to optimize\n")
print(f"{'File':<50} {'Before':>10} {'After':>10} {'Saved':>8}")
print("-" * 82)

total_before = 0
total_after  = 0

for pdf_path in pdf_files:
    out_path = OUTPUT_DIR / pdf_path.name
    before   = pdf_path.stat().st_size

    try:
        with pikepdf.open(pdf_path) as pdf:
            pdf.save(
                out_path,
                compress_streams=True,       # Compress all content streams
                object_stream_mode=pikepdf.ObjectStreamMode.generate,  # Pack objects efficiently
                recompress_flate=True,       # Re-compress already-compressed streams
                linearize=True,              # Fast Web View - first page loads instantly
            )

        after = out_path.stat().st_size
        saved = before - after
        pct   = (saved / before * 100) if before > 0 else 0

        total_before += before
        total_after  += after

        print(f"{pdf_path.name:<50} {before/1024:>8.1f}KB {after/1024:>8.1f}KB {pct:>6.1f}%")

    except Exception as e:
        print(f"{pdf_path.name:<50} ERROR: {e}")

print("-" * 82)
total_saved = total_before - total_after
total_pct   = (total_saved / total_before * 100) if total_before > 0 else 0
print(f"{'TOTAL':<50} {total_before/1024/1024:>7.2f}MB {total_after/1024/1024:>7.2f}MB {total_pct:>6.1f}%")
print(f"\nOptimized files saved to:\n  {OUTPUT_DIR}")
