"""
run_pipeline.py – Chạy tuần tự toàn bộ Data Pipeline MarketScope:
  1. Collect boundaries (126 xã/phường Hà Nội)
  2. Collect OSM (POI, đường phố, địa điểm kinh doanh)
  3. Clean & Normalize
  4. Spatial Join
  5. Validate Quality

Cách chạy:
  .venv/Scripts/python.exe scripts/run_pipeline.py
  .venv/Scripts/python.exe scripts/run_pipeline.py --skip-collect
"""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

SCRIPTS_DIR = Path(__file__).resolve().parent
PYTHON = sys.executable

STEPS = [
    ("collect", SCRIPTS_DIR / "collect" / "01_collect_boundaries.py"),
    ("collect", SCRIPTS_DIR / "collect" / "02_collect_osm.py"),
    ("process", SCRIPTS_DIR / "clean" / "03_clean_and_normalize.py"),
    ("collect", SCRIPTS_DIR / "collect" / "02b_collect_population_and_legacy.py"),
    ("process", SCRIPTS_DIR / "transform" / "04_spatial_join.py"),
    ("process", SCRIPTS_DIR / "validate" / "05_validate_quality.py"),
]


def main() -> None:
    skip_collect = "--skip-collect" in sys.argv
    for stage, script in STEPS:
        if skip_collect and stage == "collect":
            print(f"[SKIP] {script.name}")
            continue
        print(f"\n=== Chạy {script.relative_to(SCRIPTS_DIR)} ===")
        subprocess.run([PYTHON, str(script)], check=True)
    print("\n=== HOÀN TẤT DATA PIPELINE ===")


if __name__ == "__main__":
    main()
