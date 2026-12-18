"""
05_validate_quality.py – Kiểm định chất lượng dữ liệu theo Phần 4.5 của thiết kế:
  - Đủ 126 ĐVHC cấp xã (51 phường, 75 xã), không trùng mã hành chính.
  - Geometry hợp lệ (is_valid = True).
  - Tọa độ POI / địa điểm kinh doanh hợp lệ và nằm trong phạm vi Hà Nội.
  - Không trùng external_id.
  - Đầy đủ nguồn dữ liệu và ngày thu thập.

Xuất báo cáo chi tiết ra data/processed/validation_report.json.
"""
from __future__ import annotations

import json
from datetime import date
from pathlib import Path
import geopandas as gpd
import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
PROC_DIR = ROOT / "data" / "processed"
GEO_DIR = ROOT / "data" / "geojson"


def main() -> None:
    report: dict = {"validated_at": str(date.today()), "checks": {}, "passed": True}

    # 1. Kiểm tra 126 đơn vị hành chính
    units_gdf = gpd.read_file(PROC_DIR / "hanoi_126_units_full.geojson")
    total_units = len(units_gdf)
    phuong_cnt = int((units_gdf["unit_type"] == "phuong").sum())
    xa_cnt = int((units_gdf["unit_type"] == "xa").sum())
    dup_codes = int(units_gdf["code"].duplicated().sum())
    invalid_geoms = int((~units_gdf.geometry.is_valid).sum())
    missing_sources = int(units_gdf["legal_basis"].isna().sum()) if "legal_basis" in units_gdf else 0

    units_ok = (total_units == 126 and phuong_cnt == 51 and xa_cnt == 75 and dup_codes == 0 and invalid_geoms == 0)
    report["checks"]["administrative_units"] = {
        "total": total_units,
        "phuong": phuong_cnt,
        "xa": xa_cnt,
        "duplicate_codes": dup_codes,
        "invalid_geometry": invalid_geoms,
        "missing_source": missing_sources,
        "passed": units_ok,
    }
    if not units_ok:
        report["passed"] = False

    # 2. Kiểm tra POI
    pois_df = pd.read_csv(PROC_DIR / "pois_joined.csv")
    poi_outside = int(pois_df["outside_hanoi"].sum()) if not pois_df.empty else 0
    poi_dup_ext = int(pois_df["external_id"].duplicated().sum()) if not pois_df.empty else 0
    poi_missing_src = int(pois_df["source_code"].isna().sum()) if not pois_df.empty else 0
    report["checks"]["pois"] = {
        "total": len(pois_df),
        "inside_hanoi": len(pois_df) - poi_outside,
        "outside_hanoi": poi_outside,
        "duplicate_external_id": poi_dup_ext,
        "missing_source": poi_missing_src,
        "by_category": pois_df["category_code"].value_counts().to_dict() if not pois_df.empty else {},
        "passed": poi_dup_ext == 0 and poi_missing_src == 0,
    }

    # 3. Kiểm tra Địa điểm kinh doanh (OSM)
    biz_df = pd.read_csv(PROC_DIR / "businesses_joined.csv")
    biz_outside = int(biz_df["outside_hanoi"].sum()) if not biz_df.empty else 0
    biz_dup_ext = int(biz_df["external_id"].duplicated().sum()) if not biz_df.empty else 0
    report["checks"]["businesses"] = {
        "total": len(biz_df),
        "inside_hanoi": len(biz_df) - biz_outside,
        "outside_hanoi": biz_outside,
        "duplicate_external_id": biz_dup_ext,
        "entity_types": biz_df["entity_type"].value_counts().to_dict() if not biz_df.empty else {},
        "passed": biz_dup_ext == 0,
    }

    # 4. Kiểm tra Đường phố
    roads_path = PROC_DIR / "roads_joined.geojson"
    if roads_path.exists():
        roads_gdf = gpd.read_file(roads_path)
        roads_invalid = int((~roads_gdf.geometry.is_valid).sum())
        report["checks"]["roads"] = {
            "total": len(roads_gdf),
            "invalid_geometry": roads_invalid,
            "by_class": roads_gdf["road_class"].value_counts().to_dict(),
            "passed": roads_invalid == 0,
        }

    # 5. Dân số chính thức 2025 (Công văn 2896/BNV-CQĐP)
    pop_path = PROC_DIR / "population_2025.csv"
    if pop_path.exists():
        pop_df = pd.read_csv(pop_path, dtype={"admin_unit_code": str})
        valid_pop = int(pop_df["population"].notna().sum())
        total_pop = int(pop_df["population"].dropna().sum())
        total_area_official = round(float(pop_df["area_km2_official"].dropna().sum()), 2)
        pop_ok = valid_pop == 126
        report["checks"]["population"] = {
            "total_units": len(pop_df),
            "matched_units": valid_pop,
            "missing_units": len(pop_df) - valid_pop,
            "stat_year": 2025,
            "total_population": total_pop,
            "total_area_km2_official": total_area_official,
            "source": "Công văn 2896/BNV-CQĐP (27/05/2025) qua Wikipedia tiếng Việt",
            "passed": pop_ok,
        }
        if not pop_ok:
            report["passed"] = False
    else:
        report["checks"]["population"] = {"status": "missing_file", "passed": False}
        report["passed"] = False

    # 6. Đối chiếu đơn vị trước sáp nhập
    leg_path = PROC_DIR / "legacy_mapping_hanoi.csv"
    if leg_path.exists():
        leg_df = pd.read_csv(leg_path, dtype={"admin_unit_code": str})
        report["checks"]["legacy_mapping"] = {
            "mapped_units": len(leg_df),
            "passed": len(leg_df) == 126,
        }

    out = PROC_DIR / "validation_report.json"
    out.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False, indent=2))
    print(f"[VALIDATE] Đã lưu báo cáo tại {out}")


if __name__ == "__main__":
    main()
