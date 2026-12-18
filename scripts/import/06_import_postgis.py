"""
06_import_postgis.py – Nạp toàn bộ dữ liệu thật đã làm sạch vào PostgreSQL + PostGIS.
Chạy ở Phase 5 sau khi đã cài PostgreSQL + PostGIS và điền DATABASE_URL trong .env.

Quy trình:
  1. Chạy các file schema (001_extensions .. 004_views) và seeds (001_categories, 002_data_sources).
  2. Ghi nhận nguồn dữ liệu ranh giới cộng đồng (thanglequoc/vietnamese-provinces-database).
  3. Nạp tỉnh Hà Nội, 126 xã/phường, đường phố, POI và địa điểm kinh doanh.
  4. Chạy `SELECT * FROM reassign_admin_units();` để đối chiếu Spatial Join trực tiếp trên PostGIS.
"""
from __future__ import annotations

import json
import os
from datetime import date
from pathlib import Path
import geopandas as gpd
import pandas as pd
import psycopg2
from psycopg2.extras import execute_values
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[2]
load_dotenv(ROOT / ".env")

PROC_DIR = ROOT / "data" / "processed"
GEO_DIR = ROOT / "data" / "geojson"
SCHEMA_DIR = ROOT / "database" / "schema"
SEEDS_DIR = ROOT / "database" / "seeds"


def run_sql_file(cur, path: Path) -> None:
    print(f"[IMPORT] Thực thi {path.name} ...")
    cur.execute(path.read_text(encoding="utf-8"))


def main() -> None:
    db_url = os.getenv("DATABASE_URL")
    if not db_url:
        raise RuntimeError("Thiếu biến DATABASE_URL trong file .env.")

    conn = psycopg2.connect(db_url)
    conn.autocommit = False
    try:
        with conn.cursor() as cur:
            # 1. Schema & seeds
            for sql_file in sorted(SCHEMA_DIR.glob("*.sql")):
                run_sql_file(cur, sql_file)
            for seed_file in sorted(SEEDS_DIR.glob("*.sql")):
                run_sql_file(cur, seed_file)

            # Cập nhật nguồn dữ liệu ranh giới mở & ngày thu thập thực tế
            today = str(date.today())
            cur.execute(
                """
                INSERT INTO data_sources (code, name, url, data_type, publisher, license, collected_at, reference_year, limitations, description)
                VALUES (%s, %s, %s, 'boundary', %s, %s, %s, 2025, %s, %s)
                ON CONFLICT (code) DO UPDATE SET collected_at = EXCLUDED.collected_at
                """,
                (
                    "vn_provinces_open_2025",
                    "Vietnamese Provinces Database (2025 – 34 tỉnh, 3.321 xã/phường)",
                    "https://github.com/thanglequoc/vietnamese-provinces-database",
                    "Cộng đồng mã nguồn mở (thanglequoc)",
                    "MIT / Open Data",
                    today,
                    "Ranh giới số hóa cộng đồng phục vụ hiển thị & phân tích, không thay thế bản đồ địa giới pháp lý.",
                    "Ranh giới GeoJSON 126 xã/phường Hà Nội theo NQ 1656/NQ-UBTVQH15.",
                ),
            )
            cur.execute(
                """
                INSERT INTO data_sources (code, name, url, data_type, publisher, license, collected_at, reference_year, limitations, description)
                VALUES (%s, %s, %s, 'population', %s, %s, %s, 2025, %s, %s)
                ON CONFLICT (code) DO UPDATE SET collected_at = EXCLUDED.collected_at
                """,
                (
                    "bnv_2896_2025",
                    "Công văn 2896/BNV-CQĐP ngày 27/05/2025 của Bộ Nội vụ (tổng hợp qua Wikipedia tiếng Việt)",
                    "https://vi.wikipedia.org/wiki/Danh_s%C3%A1ch_%C4%91%C6%A1n_v%E1%BB%8B_h%C3%A0nh_ch%C3%ADnh_thu%E1%BB%99c_th%C3%A0nh_ph%E1%BB%91_H%C3%A0_N%E1%BB%99i",
                    "Bộ Nội vụ / Wikipedia tiếng Việt",
                    "Văn bản công khai / CC BY-SA 4.0",
                    today,
                    "Số liệu diện tích tự nhiên và quy mô dân số năm 2025 tại thời điểm trình Đề án sắp xếp 126 ĐVHC cấp xã.",
                    "Diện tích chính thức (3.359,77 km²) và dân số 2025 (8.807.523 người) của đủ 126 xã/phường Hà Nội.",
                ),
            )
            cur.execute("UPDATE data_sources SET collected_at = %s WHERE code IN ('nq1656', 'osm_overpass')", (today,))

            cur.execute("SELECT code, id FROM data_sources")
            source_ids = dict(cur.fetchall())
            cur.execute("SELECT code, id FROM poi_categories")
            poi_cat_ids = dict(cur.fetchall())
            cur.execute("SELECT code, id FROM business_categories")
            biz_cat_ids = dict(cur.fetchall())

            # 2. Tỉnh Hà Nội
            prov_gdf = gpd.read_file(GEO_DIR / "hanoi_province.geojson")
            prov_geom_wkt = prov_gdf.geometry.unary_union.wkt
            cur.execute(
                """
                INSERT INTO provinces (code, name, geom, source_id)
                VALUES ('01', 'Thành phố Hà Nội', ST_Multi(ST_SetSRID(ST_GeomFromText(%s), 4326)), %s)
                ON CONFLICT (code) DO UPDATE SET geom = EXCLUDED.geom
                RETURNING id
                """,
                (prov_geom_wkt, source_ids["vn_provinces_open_2025"]),
            )
            province_id = cur.fetchone()[0]

            # 3. 126 xã/phường
            units_gdf = gpd.read_file(PROC_DIR / "hanoi_126_units_full.geojson")
            for _, row in units_gdf.iterrows():
                cur.execute(
                    """
                    INSERT INTO administrative_units
                      (code, name, short_name, unit_type, province_id, geom, source_id, boundary_source_id, is_demo)
                    VALUES (%s, %s, %s, %s, %s, ST_Multi(ST_SetSRID(ST_GeomFromText(%s), 4326)), %s, %s, false)
                    ON CONFLICT (code) DO UPDATE SET
                      name = EXCLUDED.name,
                      short_name = EXCLUDED.short_name,
                      geom = EXCLUDED.geom,
                      is_demo = false
                    """,
                    (
                        str(row["code"]),
                        row["name"],
                        row["short_name"],
                        row["unit_type"],
                        province_id,
                        row.geometry.wkt,
                        source_ids["nq1656"],
                        source_ids["vn_provinces_open_2025"],
                    ),
                )
            print(f"[IMPORT] Đã nạp {len(units_gdf)} xã/phường Hà Nội.")

            # 3b. Dân số & diện tích chính thức năm 2025 (126 xã/phường)
            pop_path = PROC_DIR / "population_2025.csv"
            if pop_path.exists():
                cur.execute("SELECT code, id FROM administrative_units")
                unit_ids = dict(cur.fetchall())
                pop_df = pd.read_csv(pop_path, dtype={"admin_unit_code": str})
                for _, pr in pop_df.iterrows():
                    uid = unit_ids.get(str(pr["admin_unit_code"]))
                    if not uid or pd.isna(pr["population"]):
                        continue
                    cur.execute(
                        "UPDATE administrative_units SET area_km2_official = %s WHERE id = %s",
                        (float(pr["area_km2_official"]), uid),
                    )
                    cur.execute(
                        """
                        INSERT INTO population_statistics
                          (admin_unit_id, population, stat_year, area_km2, is_estimated, method, source_id, is_demo)
                        VALUES (%s, %s, %s, %s, false, %s, %s, false)
                        ON CONFLICT (admin_unit_id, stat_year, source_id) DO UPDATE SET
                          population = EXCLUDED.population,
                          area_km2 = EXCLUDED.area_km2
                        """,
                        (
                            uid,
                            int(pr["population"]),
                            int(pr["stat_year"]),
                            float(pr["area_km2_official"]),
                            "Số liệu chính thức theo Công văn 2896/BNV-CQĐP (27/05/2025)",
                            source_ids["bnv_2896_2025"],
                        ),
                    )
                print(f"[IMPORT] Đã nạp dân số & diện tích chính thức 2025 cho {len(pop_df)} xã/phường.")

            # 4. POI (trigger trong PostGIS sẽ tự chạy Spatial Join khi INSERT)
            pois_df = pd.read_csv(PROC_DIR / "pois_joined.csv")
            poi_values = [
                (
                    r["external_id"],
                    r["name"],
                    poi_cat_ids.get(r["category_code"], poi_cat_ids["other"]),
                    r["subcategory"],
                    r["address"],
                    float(r["lng"]),
                    float(r["lat"]),
                    source_ids["osm_overpass"],
                    r["collected_at"],
                )
                for _, r in pois_df.iterrows()
            ]
            execute_values(
                cur,
                """
                INSERT INTO pois (external_id, name, category_id, subcategory, address, geom, source_id, collected_at, is_demo)
                VALUES %s
                ON CONFLICT (source_id, external_id) DO NOTHING
                """,
                poi_values,
                template="(%s, %s, %s, %s, %s, ST_SetSRID(ST_MakePoint(%s, %s), 4326), %s, %s, false)",
                page_size=500,
            )
            print(f"[IMPORT] Đã nạp {len(poi_values)} POI.")

            # 5. Địa điểm kinh doanh (OSM)
            biz_df = pd.read_csv(PROC_DIR / "businesses_joined.csv")
            biz_values = [
                (
                    r["external_id"],
                    r["name"],
                    r["entity_type"],
                    biz_cat_ids.get(r["category_code"], biz_cat_ids["other"]),
                    r["subcategory"],
                    r["address"],
                    float(r["lng"]),
                    float(r["lat"]),
                    "source_coordinates",
                    r["verification_status"],
                    source_ids["osm_overpass"],
                    r["collected_at"],
                )
                for _, r in biz_df.iterrows()
            ]
            execute_values(
                cur,
                """
                INSERT INTO businesses
                  (external_id, name, entity_type, category_id, subcategory, address, geom, geocode_method, verification_status, source_id, collected_at, is_demo)
                VALUES %s
                ON CONFLICT (source_id, external_id) DO NOTHING
                """,
                biz_values,
                template="(%s, %s, %s, %s, %s, %s, ST_SetSRID(ST_MakePoint(%s, %s), 4326), %s, %s, %s, %s, false)",
                page_size=500,
            )
            print(f"[IMPORT] Đã nạp {len(biz_values)} địa điểm kinh doanh.")

            # 6. Đường phố
            roads_gdf = gpd.read_file(PROC_DIR / "roads_joined.geojson")
            road_values = [
                (
                    r["external_id"],
                    r["name"],
                    r["road_class"],
                    r["source_tag"],
                    r.geometry.wkt,
                    float(r["length_m"]),
                    source_ids["osm_overpass"],
                    r["collected_at"],
                )
                for _, r in roads_gdf.iterrows()
            ]
            execute_values(
                cur,
                """
                INSERT INTO roads (external_id, name, road_class, source_tag, geom, length_m, source_id, collected_at)
                VALUES %s
                ON CONFLICT (source_id, external_id) DO NOTHING
                """,
                road_values,
                template="(%s, %s, %s, %s, ST_Multi(ST_SetSRID(ST_GeomFromText(%s), 4326)), %s, %s, %s)",
                page_size=500,
            )
            print(f"[IMPORT] Đã nạp {len(road_values)} đoạn đường.")

            # 7. Kiểm chứng Spatial Join hàng loạt trên PostGIS
            cur.execute("SELECT * FROM reassign_admin_units();")
            print("[IMPORT] Kết quả PostGIS Spatial Join:", cur.fetchall())

        conn.commit()
        print("[IMPORT] Hoàn tất nạp dữ liệu vào PostgreSQL + PostGIS!")
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


if __name__ == "__main__":
    main()
