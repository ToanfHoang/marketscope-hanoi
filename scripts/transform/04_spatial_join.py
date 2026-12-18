"""
04_spatial_join.py – Thực hiện Spatial Join bằng GeoPandas + Shapely.
Mục tiêu:
  Xác định mỗi POI, Địa điểm kinh doanh và đoạn Đường thuộc xã/phường nào trong
  126 đơn vị hành chính mới của Hà Nội (theo Nghị quyết 1656/NQ-UBTVQH15).

Thuật toán:
  1. Chuyển tọa độ (lng, lat) thành Point WGS84 (EPSG:4326).
  2. Chạy Spatial Join (predicate='within') với 126 polygon xã/phường.
  3. Điểm nằm đúng trên đường ranh giới -> kiểm tra bổ sung với predicate='intersects'.
  4. Điểm vẫn không khớp -> đánh dấu outside_hanoi = True (admin_unit_code = None).
  5. Tổng hợp số lượng POI & doanh nghiệp theo từng xã/phường.
"""
from __future__ import annotations

import json
from pathlib import Path
import geopandas as gpd
import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
PROC_DIR = ROOT / "data" / "processed"
GEO_DIR = ROOT / "data" / "geojson"


def spatial_join_points(csv_in: Path, csv_out: Path, units_gdf: gpd.GeoDataFrame, label: str) -> pd.DataFrame:
    df = pd.read_csv(csv_in)
    if df.empty:
        print(f"[SJOIN] {label}: tập rỗng.")
        df.to_csv(csv_out, index=False, encoding="utf-8-sig")
        return df

    pts_gdf = gpd.GeoDataFrame(
        df,
        geometry=gpd.points_from_xy(df["lng"], df["lat"]),
        crs="EPSG:4326",
    )

    units_slim = units_gdf[["code", "name", "geometry"]].rename(
        columns={"code": "admin_unit_code", "name": "admin_unit_name"}
    )

    # Bước 1: Spatial Join bằng predicate='within' (nhanh nhờ chỉ mục R-tree)
    joined = gpd.sjoin(pts_gdf, units_slim, how="left", predicate="within")
    joined = joined[~joined.index.duplicated(keep="first")]

    # Bước 2: Điểm nằm đúng trên đường ranh giới -> kiểm tra thêm bằng 'intersects'
    missing_mask = joined["admin_unit_code"].isna()
    if missing_mask.any():
        fallback = gpd.sjoin(
            pts_gdf.loc[missing_mask], units_slim, how="left", predicate="intersects"
        )
        fallback = fallback[~fallback.index.duplicated(keep="first")]
        joined.loc[missing_mask, "admin_unit_code"] = fallback["admin_unit_code"]
        joined.loc[missing_mask, "admin_unit_name"] = fallback["admin_unit_name"]

    joined["outside_hanoi"] = joined["admin_unit_code"].isna()
    out_df = pd.DataFrame(joined.drop(columns=["geometry", "index_right"], errors="ignore"))
    out_df.to_csv(csv_out, index=False, encoding="utf-8-sig")

    inside = int((~out_df["outside_hanoi"]).sum())
    outside = int(out_df["outside_hanoi"].sum())
    print(f"[SJOIN] {label}: {inside} điểm gắn được xã/phường, {outside} điểm ngoài ranh giới Hà Nội.")
    return out_df


def spatial_join_roads(units_gdf: gpd.GeoDataFrame) -> None:
    roads_in = GEO_DIR / "hanoi_roads.geojson"
    if not roads_in.exists():
        print("[SJOIN] Chưa có hanoi_roads.geojson, bỏ qua.")
        return

    roads_gdf = gpd.read_file(roads_in).set_crs("EPSG:4326", allow_override=True)
    # Gán đoạn đường vào xã/phường chứa điểm đại diện (representative_point) nằm trên đoạn đường
    pts = roads_gdf.copy()
    pts["geometry"] = roads_gdf.geometry.representative_point()

    units_slim = units_gdf[["code", "name", "geometry"]].rename(
        columns={"code": "admin_unit_code", "name": "admin_unit_name"}
    )
    joined = gpd.sjoin(pts[["geometry"]], units_slim, how="left", predicate="intersects")
    joined = joined[~joined.index.duplicated(keep="first")]

    roads_gdf["admin_unit_code"] = joined["admin_unit_code"].values
    roads_gdf["admin_unit_name"] = joined["admin_unit_name"].values
    roads_gdf.to_file(PROC_DIR / "roads_joined.geojson", driver="GeoJSON")
    inside = int(roads_gdf["admin_unit_code"].notna().sum())
    print(f"[SJOIN] Đường phố: {inside}/{len(roads_gdf)} đoạn gắn được xã/phường.")


def main() -> None:
    units_path = PROC_DIR / "hanoi_126_units_full.geojson"
    if not units_path.exists():
        raise FileNotFoundError(f"Chưa có {units_path}. Hãy chạy 03_clean_and_normalize.py trước.")

    units_gdf = gpd.read_file(units_path).set_crs("EPSG:4326", allow_override=True)
    pois_df = spatial_join_points(
        PROC_DIR / "pois_clean.csv", PROC_DIR / "pois_joined.csv", units_gdf, "POI"
    )
    biz_df = spatial_join_points(
        PROC_DIR / "businesses_clean.csv", PROC_DIR / "businesses_joined.csv", units_gdf, "Địa điểm KD"
    )
    spatial_join_roads(units_gdf)

    # Tổng hợp thống kê thực tế theo từng xã/phường (để kiểm tra nhanh)
    poi_counts = (
        pois_df[~pois_df["outside_hanoi"]].groupby("admin_unit_code").size().to_dict()
        if not pois_df.empty
        else {}
    )
    biz_counts = (
        biz_df[~biz_df["outside_hanoi"]].groupby("admin_unit_code").size().to_dict()
        if not biz_df.empty
        else {}
    )
    summary = []
    for _, row in units_gdf.iterrows():
        code = str(row["code"])
        summary.append({
            "code": code,
            "name": row["name"],
            "unit_type": row["unit_type"],
            "area_km2_computed": float(row["area_km2_computed"]),
            "poi_count": int(poi_counts.get(code, 0)),
            "business_count": int(biz_counts.get(code, 0)),
        })
    (PROC_DIR / "unit_summary.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"[SJOIN] Đã xuất thống kê tổng hợp 126 xã/phường vào {PROC_DIR / 'unit_summary.json'}.")


if __name__ == "__main__":
    main()
