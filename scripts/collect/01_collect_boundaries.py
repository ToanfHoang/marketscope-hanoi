"""
01_collect_boundaries.py – Thu thập danh mục & ranh giới GeoJSON 126 xã/phường Hà Nội
theo Nghị quyết 1656/NQ-UBTVQH15 (hiệu lực 01/07/2025).

Nguồn: https://github.com/thanglequoc/vietnamese-provinces-database (dữ liệu mở cộng đồng
tổng hợp cấu trúc 34 tỉnh/thành & 3.321 xã/phường mới năm 2025).
Lưu ý: Ranh giới số hóa từ nguồn mở chỉ dùng cho nghiên cứu/hiển thị, không phải bản đồ pháp lý.
"""
from __future__ import annotations

import io
import json
import zipfile
from datetime import date
from pathlib import Path
import requests

ROOT = Path(__file__).resolve().parents[2]
RAW_DIR = ROOT / "data" / "raw"
RAW_DIR.mkdir(parents=True, exist_ok=True)

BASE_RAW = "https://raw.githubusercontent.com/thanglequoc/vietnamese-provinces-database/master/json"
META_URL = f"{BASE_RAW}/full_json_generated_data_vn_units.json"
PROVINCE_GEOJSON_URL = f"{BASE_RAW}/geojson/01_ha_noi/01_ha_noi.geojson"
WARDS_ZIP_URL = f"{BASE_RAW}/vn_provinces_wards_geojson.zip"

HEADERS = {"User-Agent": "MarketScope-Hanoi-StudentProject/1.0"}


def download_json(url: str):
    print(f"[COLLECT] Tải {url} ...")
    resp = requests.get(url, headers=HEADERS, timeout=60)
    resp.raise_for_status()
    return resp.json()


def main() -> None:
    # 1. Tải danh mục hành chính đầy đủ và lọc riêng Thành phố Hà Nội (Code = "01")
    all_provinces = download_json(META_URL)
    hanoi = next((p for p in all_provinces if str(p.get("Code")) == "01"), None)
    if not hanoi:
        raise RuntimeError("Không tìm thấy Thành phố Hà Nội (Code='01') trong nguồn dữ liệu.")

    wards = hanoi.get("Wards", [])
    phuong_cnt = sum(1 for w in wards if str(w.get("FullName", "")).startswith("Phường"))
    xa_cnt = sum(1 for w in wards if str(w.get("FullName", "")).startswith("Xã"))
    print(f"[COLLECT] Hà Nội: tổng {len(wards)} ĐVHC cấp xã ({phuong_cnt} phường, {xa_cnt} xã).")

    meta_out = RAW_DIR / "hanoi_units_metadata.json"
    meta_out.write_text(
        json.dumps(
            {
                "collected_at": str(date.today()),
                "source_url": META_URL,
                "province": {
                    "code": hanoi.get("Code"),
                    "name": hanoi.get("FullName"),
                },
                "wards": wards,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )

    # 2. Tải polygon ranh giới toàn Thành phố Hà Nội
    province_geo = download_json(PROVINCE_GEOJSON_URL)
    (RAW_DIR / "hanoi_province.geojson").write_text(
        json.dumps(province_geo, ensure_ascii=False), encoding="utf-8"
    )

    # 3. Tải gói ZIP GeoJSON toàn quốc rồi chỉ giải nén 126 xã/phường của Hà Nội (01_ha_noi)
    print(f"[COLLECT] Tải gói GeoJSON ranh giới xã/phường: {WARDS_ZIP_URL} ...")
    zip_resp = requests.get(WARDS_ZIP_URL, headers=HEADERS, timeout=180)
    zip_resp.raise_for_status()

    ward_meta_by_code = {str(w.get("Code")): w for w in wards}
    features = []

    with zipfile.ZipFile(io.BytesIO(zip_resp.content)) as zf:
        hanoi_files = [
            name
            for name in zf.namelist()
            if "01_ha_noi/wards/" in name.replace("\\", "/") and name.endswith(".geojson")
        ]
        print(f"[COLLECT] Tìm thấy {len(hanoi_files)} file GeoJSON xã/phường Hà Nội trong gói ZIP.")
        for fname in sorted(hanoi_files):
            content = json.loads(zf.read(fname).decode("utf-8"))
            # Mỗi file có thể là Feature hoặc FeatureCollection
            file_features = (
                content.get("features", [])
                if content.get("type") == "FeatureCollection"
                else [content]
            )
            for feat in file_features:
                props = feat.get("properties") or {}
                code = str(
                    props.get("ward_code")
                    or props.get("Code")
                    or props.get("code")
                    or Path(fname).stem.split("_")[0]
                ).zfill(5)
                meta = ward_meta_by_code.get(code, {})
                full_name = meta.get("FullName") or props.get("FullName") or props.get("name") or ""
                short_name = meta.get("Name") or full_name.replace("Phường ", "").replace("Xã ", "")
                unit_type = "phuong" if full_name.startswith("Phường") else "xa"
                feat["properties"] = {
                    "code": code,
                    "name": full_name,
                    "short_name": short_name,
                    "unit_type": unit_type,
                    "province_code": "01",
                    "legal_basis": "Nghị quyết 1656/NQ-UBTVQH15",
                    "effective_date": "2025-07-01",
                    "collected_at": str(date.today()),
                }
                features.append(feat)

    out_geo = RAW_DIR / "hanoi_126_wards_raw.geojson"
    out_geo.write_text(
        json.dumps({"type": "FeatureCollection", "features": features}, ensure_ascii=False),
        encoding="utf-8",
    )
    print(f"[COLLECT] Đã lưu {len(features)} polygon xã/phường vào {out_geo}")


if __name__ == "__main__":
    main()
