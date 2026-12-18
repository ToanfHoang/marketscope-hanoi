"""
02_collect_osm.py – Thu thập dữ liệu thực tế từ OpenStreetMap qua Overpass API
cho địa bàn Thành phố Hà Nội (giấy phép ODbL 1.0, hoàn toàn hợp pháp).

Thu thập 2 tập dữ liệu thô:
1. POIs & Địa điểm kinh doanh (amenity, shop, office, tourism, healthcare, leisure, public_transport)
   -> data/raw/osm_pois_businesses.json
2. Hệ thống đường phố chính, phụ và một phần ngõ/ngách trung tâm Hà Nội
   -> data/raw/osm_roads.json

Lưu ý: Không truy vấn quá tải; có cơ chế dự phòng giữa các máy chủ Overpass công khai.
"""
from __future__ import annotations

import json
import time
from datetime import date
from pathlib import Path
import requests

ROOT = Path(__file__).resolve().parents[2]
RAW_DIR = ROOT / "data" / "raw"
RAW_DIR.mkdir(parents=True, exist_ok=True)

OVERPASS_ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
]
HEADERS = {"User-Agent": "MarketScope-Hanoi-StudentProject/1.0"}

# Khung bao phủ khu vực nội đô & lân cận Hà Nội (20.92–21.12°N, 105.72–105.94°E)
# giúp dữ liệu giàu chi tiết và tải nhanh, ổn định từ Overpass công khai.
HANOI_URBAN_BBOX = "20.92,105.72,21.12,105.94"
HANOI_CORE_BBOX = "20.99,105.79,21.05,105.87"


def run_overpass(query: str, label: str) -> dict:
    last_err = None
    for endpoint in OVERPASS_ENDPOINTS:
        try:
            print(f"[OSM] Đang tải {label} từ {endpoint} ...", flush=True)
            resp = requests.post(
                endpoint,
                data={"data": query},
                headers=HEADERS,
                timeout=50,
            )
            resp.raise_for_status()
            data = resp.json()
            print(f"[OSM] Nhận được {len(data.get('elements', []))} phần tử cho {label}.", flush=True)
            return data
        except Exception as exc:
            print(f"[OSM] Lỗi với {endpoint}: {exc}", flush=True)
            last_err = exc
            time.sleep(1)
    raise RuntimeError(f"Không thể tải {label} từ Overpass API: {last_err}")


def main() -> None:
    # 1. Truy vấn POI & Địa điểm kinh doanh (chỉ lấy đối tượng có tên để dữ liệu sạch & có nghĩa)
    poi_query = f"""
    [out:json][timeout:90];
    (
      node["name"]["amenity"~"^(school|university|college|kindergarten|hospital|clinic|pharmacy|doctors|cafe|restaurant|fast_food|bar|pub|bank|atm|bus_station|marketplace|townhall|police|post_office|cinema|theatre|library)$"]({HANOI_URBAN_BBOX});
      way["name"]["amenity"~"^(school|university|college|hospital|clinic|marketplace|bus_station|university)$"]({HANOI_URBAN_BBOX});
      node["name"]["shop"~"^(supermarket|convenience|mall|department_store|clothes|fashion|electronics|bakery|beauty|hairdresser|hardware|bookshop|mobile_phone)$"]({HANOI_URBAN_BBOX});
      node["name"]["office"]({HANOI_URBAN_BBOX});
      node["name"]["tourism"~"^(hotel|hostel|guest_house|museum|attraction)$"]({HANOI_URBAN_BBOX});
      node["name"]["highway"="bus_stop"]({HANOI_URBAN_BBOX});
      node["name"]["railway"="station"]({HANOI_URBAN_BBOX});
    );
    out center qt;
    """
    poi_data = run_overpass(poi_query, "POI & Địa điểm kinh doanh Hà Nội")
    poi_data["collected_at"] = str(date.today())
    poi_data["bbox"] = HANOI_URBAN_BBOX
    (RAW_DIR / "osm_pois_businesses.json").write_text(
        json.dumps(poi_data, ensure_ascii=False), encoding="utf-8"
    )

    time.sleep(2)

    # 2. Truy vấn đường phố chính/phụ toàn vùng đô thị + ngõ/ngách có tên ở vùng lõi
    roads_query = f"""
    [out:json][timeout:90];
    (
      way["name"]["highway"~"^(trunk|primary|secondary|tertiary)$"]({HANOI_URBAN_BBOX});
      way["name"~"^(Ngõ|Ngách)"]["highway"~"^(residential|service|living_street|unclassified)$"]({HANOI_CORE_BBOX});
    );
    out geom qt;
    """
    roads_data = run_overpass(roads_query, "Đường phố, ngõ, ngách Hà Nội")
    roads_data["collected_at"] = str(date.today())
    (RAW_DIR / "osm_roads.json").write_text(
        json.dumps(roads_data, ensure_ascii=False), encoding="utf-8"
    )
    print("[OSM] Hoàn tất thu thập dữ liệu OpenStreetMap.")


if __name__ == "__main__":
    main()
