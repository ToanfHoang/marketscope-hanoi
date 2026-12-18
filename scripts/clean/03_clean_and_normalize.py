"""
03_clean_and_normalize.py – Làm sạch, chuẩn hóa và tính toán hình học cho dữ liệu Hà Nội.
- Địa giới 126 xã/phường: sửa polygon lỗi (make_valid), tính diện tích (EPSG:32648 -> km²),
  tính điểm tâm đặt nhãn (representative_point) và tạo bản đơn giản hóa cho WebGIS.
- POI: ánh xạ tag OSM vào đúng 10 danh mục MarketScope, lọc tọa độ hợp lệ, khử trùng lặp.
- Địa điểm kinh doanh: ánh xạ vào 11 nhóm ngành, gắn rõ entity_type = 'business_location'.
- Đường phố: chuẩn hóa 5 cấp (main, secondary, local, alley, sub_alley), tính chiều dài (m).
"""
from __future__ import annotations

import json
from datetime import date
from pathlib import Path
import geopandas as gpd
import pandas as pd
from shapely.geometry import LineString, shape
from shapely.validation import make_valid

ROOT = Path(__file__).resolve().parents[2]
RAW_DIR = ROOT / "data" / "raw"
PROC_DIR = ROOT / "data" / "processed"
GEO_DIR = ROOT / "data" / "geojson"
PROC_DIR.mkdir(parents=True, exist_ok=True)
GEO_DIR.mkdir(parents=True, exist_ok=True)

# Phạm vi khung bao hợp lệ của Thành phố Hà Nội
HANOI_LAT_MIN, HANOI_LAT_MAX = 20.56, 21.39
HANOI_LNG_MIN, HANOI_LNG_MAX = 105.28, 106.03


def classify_poi(tags: dict) -> tuple[str, str]:
    amenity = tags.get("amenity", "")
    shop = tags.get("shop", "")
    tourism = tags.get("tourism", "")
    highway = tags.get("highway", "")
    railway = tags.get("railway", "")

    if amenity in {"school", "university", "college", "kindergarten", "library"}:
        return "education", amenity
    if amenity in {"hospital", "clinic", "pharmacy", "doctors"}:
        return "health", amenity
    if amenity in {"cafe", "restaurant", "fast_food", "bar", "pub"}:
        return "food", amenity
    if shop or amenity == "marketplace":
        return "shopping", shop or "marketplace"
    if amenity in {"bank", "atm"}:
        return "finance", amenity
    if tourism in {"hotel", "hostel", "guest_house"}:
        return "lodging", tourism
    if highway == "bus_stop" or railway == "station" or amenity == "bus_station":
        return "transport", highway or railway or amenity
    if amenity in {"townhall", "police", "post_office"}:
        return "government", amenity
    if amenity in {"cinema", "theatre"} or tourism in {"museum", "attraction"}:
        return "entertainment", amenity or tourism
    return "other", amenity or shop or tourism or "other"


def classify_business(tags: dict) -> tuple[str, str] | None:
    amenity = tags.get("amenity", "")
    shop = tags.get("shop", "")
    office = tags.get("office", "")
    tourism = tags.get("tourism", "")

    if office:
        return "office", office
    if amenity in {"cafe", "restaurant", "fast_food", "bar", "pub"}:
        return "food_service", amenity
    if shop in {"supermarket", "convenience", "mall", "department_store", "clothes", "fashion", "electronics", "bakery", "hardware", "bookshop", "mobile_phone"}:
        return "retail", shop
    if shop in {"beauty", "hairdresser"}:
        return "personal_services", shop
    if tourism in {"hotel", "hostel", "guest_house"}:
        return "accommodation", tourism
    if amenity == "bank":
        return "finance", "bank"
    if amenity in {"pharmacy", "clinic"}:
        return "health_services", amenity
    return None


def classify_road(highway: str, name: str) -> str:
    lower_name = (name or "").lower()
    if lower_name.startswith("ngách"):
        return "sub_alley"
    if lower_name.startswith("ngõ"):
        return "alley"
    if highway in {"trunk", "primary"}:
        return "main"
    if highway in {"secondary", "tertiary"}:
        return "secondary"
    if highway in {"residential", "unclassified", "living_street", "service"}:
        return "local"
    return "other"


def build_address(tags: dict) -> str:
    parts = [
        tags.get("addr:housenumber"),
        tags.get("addr:street"),
        tags.get("addr:subdistrict") or tags.get("addr:ward"),
    ]
    addr = ", ".join(p for p in parts if p)
    return addr if addr else "Hà Nội (từ tọa độ OSM)"


def clean_boundaries() -> None:
    raw_wards = RAW_DIR / "hanoi_126_wards_raw.geojson"
    raw_prov = RAW_DIR / "hanoi_province.geojson"
    if not raw_wards.exists():
        raise FileNotFoundError(f"Chưa có file {raw_wards}. Hãy chạy 01_collect_boundaries.py trước.")

    gdf = gpd.read_file(raw_wards)
    gdf = gdf.set_crs("EPSG:4326", allow_override=True)
    # Sửa lỗi hình học nếu có
    gdf["geometry"] = gdf["geometry"].apply(lambda g: make_valid(g) if g is not None else None)
    gdf = gdf[gdf["geometry"].notna()].copy()

    # Tính diện tích (km²) bằng hệ tọa độ UTM 48N (EPSG:32648 – đơn vị mét)
    gdf_utm = gdf.to_crs("EPSG:32648")
    gdf["area_km2_computed"] = (gdf_utm.geometry.area / 1e6).round(3)

    # Điểm đặt nhãn luôn nằm trong polygon
    rep_pts = gdf.geometry.representative_point()
    gdf["center_lng"] = rep_pts.x.round(6)
    gdf["center_lat"] = rep_pts.y.round(6)

    # Lưu bản đầy đủ cho Spatial Join
    gdf.to_file(PROC_DIR / "hanoi_126_units_full.geojson", driver="GeoJSON")

    # Tạo bản đơn giản hóa (tolerance ~0.0002 độ ≈ 22m) cho WeMap tải nhanh
    gdf_simple = gdf.copy()
    gdf_simple["geometry"] = gdf_simple.geometry.simplify(0.0002, preserve_topology=True)
    gdf_simple.to_file(GEO_DIR / "hanoi_126_units.geojson", driver="GeoJSON")

    # Xuất bảng thuộc tính CSV
    cols = [
        "code", "name", "short_name", "unit_type", "province_code",
        "area_km2_computed", "center_lng", "center_lat",
        "legal_basis", "effective_date", "collected_at",
    ]
    gdf[[c for c in cols if c in gdf.columns]].to_csv(
        PROC_DIR / "administrative_units.csv", index=False, encoding="utf-8-sig"
    )

    if raw_prov.exists():
        prov_gdf = gpd.read_file(raw_prov).set_crs("EPSG:4326", allow_override=True)
        prov_gdf["geometry"] = prov_gdf.geometry.simplify(0.0003, preserve_topology=True)
        prov_gdf.to_file(GEO_DIR / "hanoi_province.geojson", driver="GeoJSON")

    print(f"[CLEAN] Đã làm sạch {len(gdf)} xã/phường Hà Nội (tổng diện tích tính toán: {gdf['area_km2_computed'].sum():.1f} km²).")


def clean_pois_and_businesses() -> None:
    raw_file = RAW_DIR / "osm_pois_businesses.json"
    if not raw_file.exists():
        raise FileNotFoundError(f"Chưa có file {raw_file}. Hãy chạy 02_collect_osm.py trước.")

    payload = json.loads(raw_file.read_text(encoding="utf-8"))
    collected_at = payload.get("collected_at", str(date.today()))
    elements = payload.get("elements", [])

    poi_rows = []
    biz_rows = []

    for el in elements:
        tags = el.get("tags") or {}
        name = (tags.get("name") or "").strip()
        if not name:
            continue

        lat = el.get("lat") or (el.get("center") or {}).get("lat")
        lng = el.get("lon") or (el.get("center") or {}).get("lon")
        if lat is None or lng is None:
            continue
        if not (HANOI_LAT_MIN <= lat <= HANOI_LAT_MAX and HANOI_LNG_MIN <= lng <= HANOI_LNG_MAX):
            continue

        ext_id = f"{el.get('type')}/{el.get('id')}"
        address = build_address(tags)

        # 1. POI
        cat_code, subcat = classify_poi(tags)
        poi_rows.append({
            "external_id": ext_id,
            "name": name,
            "category_code": cat_code,
            "subcategory": subcat,
            "address": address,
            "lat": round(float(lat), 6),
            "lng": round(float(lng), 6),
            "source_code": "osm_overpass",
            "collected_at": collected_at,
        })

        # 2. Địa điểm kinh doanh (tách rõ entity_type = 'business_location')
        biz_cls = classify_business(tags)
        if biz_cls:
            b_cat, b_sub = biz_cls
            biz_rows.append({
                "external_id": ext_id,
                "name": name,
                "tax_code": "",
                "entity_type": "business_location",
                "category_code": b_cat,
                "subcategory": b_sub,
                "address": address,
                "lat": round(float(lat), 6),
                "lng": round(float(lng), 6),
                "verification_status": "unverified",
                "source_code": "osm_overpass",
                "collected_at": collected_at,
            })

    # Khử trùng lặp theo tên + loại trong cùng ô lưới ~20m (round 4 chữ số thập phân ~11m)
    pois_df = pd.DataFrame(poi_rows)
    if not pois_df.empty:
        pois_df["dedup_key"] = (
            pois_df["name"].str.lower()
            + "|" + pois_df["subcategory"]
            + "|" + pois_df["lat"].round(4).astype(str)
            + "|" + pois_df["lng"].round(4).astype(str)
        )
        before = len(pois_df)
        pois_df = pois_df.drop_duplicates(subset=["dedup_key"]).drop(columns=["dedup_key"])
        print(f"[CLEAN] POI: {before} -> {len(pois_df)} sau khi khử trùng lặp.")
    pois_df.to_csv(PROC_DIR / "pois_clean.csv", index=False, encoding="utf-8-sig")

    biz_df = pd.DataFrame(biz_rows)
    if not biz_df.empty:
        biz_df["dedup_key"] = (
            biz_df["name"].str.lower()
            + "|" + biz_df["category_code"]
            + "|" + biz_df["lat"].round(4).astype(str)
            + "|" + biz_df["lng"].round(4).astype(str)
        )
        before = len(biz_df)
        biz_df = biz_df.drop_duplicates(subset=["dedup_key"]).drop(columns=["dedup_key"])
        print(f"[CLEAN] Địa điểm kinh doanh (OSM): {before} -> {len(biz_df)} sau khi khử trùng lặp.")
    biz_df.to_csv(PROC_DIR / "businesses_clean.csv", index=False, encoding="utf-8-sig")


def clean_roads() -> None:
    raw_file = RAW_DIR / "osm_roads.json"
    if not raw_file.exists():
        raise FileNotFoundError(f"Chưa có file {raw_file}. Hãy chạy 02_collect_osm.py trước.")

    payload = json.loads(raw_file.read_text(encoding="utf-8"))
    collected_at = payload.get("collected_at", str(date.today()))
    rows = []
    geoms = []

    for el in payload.get("elements", []):
        if el.get("type") != "way":
            continue
        geom_pts = el.get("geometry") or []
        if len(geom_pts) < 2:
            continue
        tags = el.get("tags") or {}
        name = (tags.get("name") or "").strip()
        highway = tags.get("highway", "")
        coords = [(p["lon"], p["lat"]) for p in geom_pts]
        geoms.append(LineString(coords))
        rows.append({
            "external_id": f"way/{el.get('id')}",
            "name": name,
            "road_class": classify_road(highway, name),
            "source_tag": f"highway={highway}",
            "source_code": "osm_overpass",
            "collected_at": collected_at,
        })

    if not rows:
        print("[CLEAN] Không có đoạn đường nào.")
        return

    gdf = gpd.GeoDataFrame(rows, geometry=geoms, crs="EPSG:4326")
    gdf["length_m"] = gdf.to_crs("EPSG:32648").geometry.length.round(1)
    gdf.to_file(GEO_DIR / "hanoi_roads.geojson", driver="GeoJSON")
    print(f"[CLEAN] Đã làm sạch {len(gdf)} đoạn đường/ngõ/ngách Hà Nội.")


def main() -> None:
    clean_boundaries()
    clean_pois_and_businesses()
    clean_roads()


if __name__ == "__main__":
    main()
