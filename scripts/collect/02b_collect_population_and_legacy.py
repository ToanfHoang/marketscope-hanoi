"""
02b_collect_population_and_legacy.py – Thu thập:
1. Diện tích tự nhiên chính thức (km²) & Quy mô dân số năm 2025 của đủ 126 xã/phường Hà Nội
   từ Wikipedia tiếng Việt (trang 'Danh sách đơn vị hành chính thuộc thành phố Hà Nội',
   trích dẫn Công văn số 2896/BNV-CQĐP ngày 27/05/2025 của Bộ Nội vụ – giấy phép CC BY-SA 4.0).
2. Thông tin đối chiếu đơn vị hành chính cũ trước sáp nhập (`truocsapnhap`) từ
   thanglequoc/vietnamese-provinces-database (`sapnhapbando_geo_objects.sql`).

Không tự suy đoán bất kỳ con số nào; nếu đơn vị nào không khớp sẽ báo rõ để kiểm tra.
"""
from __future__ import annotations

import json
import re
import unicodedata
from datetime import date
from pathlib import Path
import pandas as pd
import requests

ROOT = Path(__file__).resolve().parents[2]
RAW_DIR = ROOT / "data" / "raw"
PROC_DIR = ROOT / "data" / "processed"
RAW_DIR.mkdir(parents=True, exist_ok=True)
PROC_DIR.mkdir(parents=True, exist_ok=True)

HEADERS = {"User-Agent": "MarketScope-Hanoi-StudentProject/1.0"}
WIKI_API = "https://vi.wikipedia.org/w/api.php?action=parse&pageid=16501167&prop=wikitext&format=json"
LEGACY_SQL_URL = (
    "https://raw.githubusercontent.com/thanglequoc/vietnamese-provinces-database/master/"
    "dataset-generation-scripts/resources/gis/sapnhapbando_geo_objects.sql"
)


def norm_key(text: str) -> str:
    s = unicodedata.normalize("NFC", text).strip().lower()
    # Chuẩn hóa vị trí dấu thanh tiếng Việt cũ/mới và dấu gạch ngang
    s = s.replace("hoà", "hòa").replace("toà", "tòa").replace("–", "-").replace("—", "-")
    s = re.sub(r"\s*-\s*", " - ", s)
    s = re.sub(r"\s+", " ", s)
    return s


def parse_vn_float(cell: str) -> float | None:
    clean = re.sub(r"<ref[^>]*>.*?</ref>|<ref[^/>]*/>", "", cell, flags=re.S)
    clean = re.sub(r"\{\{.*?\}\}", "", clean).strip()
    m = re.search(r"(\d[\d\.,]*)", clean)
    if not m:
        return None
    raw = m.group(1)
    # Số thập phân tiếng Việt dùng dấu phẩy (vd: 2,97 -> 2.97)
    raw = raw.replace(".", "").replace(",", ".")
    return float(raw)


def parse_vn_int(cell: str) -> int | None:
    clean = re.sub(r"<ref[^>]*>.*?</ref>|<ref[^/>]*/>", "", cell, flags=re.S)
    clean = re.sub(r"\{\{.*?\}\}", "", clean).strip()
    m = re.search(r"(\d[\d\.\,]*)", clean)
    if not m:
        return None
    digits = re.sub(r"[^\d]", "", m.group(1))
    return int(digits) if digits else None


def clean_wiki_link(cell: str) -> str:
    clean = re.sub(r"<ref[^>]*>.*?</ref>|<ref[^/>]*/>", "", cell, flags=re.S)
    # [[Ba Đình (phường)|Ba Đình]] -> Ba Đình ; [[Bạch Mai]] -> Bạch Mai
    m = re.search(r"\[\[(?:[^|\]]*\|)?([^\]]+)\]\]", clean)
    if m:
        return m.group(1).strip()
    return re.sub(r"['\[\]]", "", clean).strip()


def collect_population() -> None:
    print("[POP] Đang tải bảng diện tích & dân số 2025 từ Wikipedia (nguồn CV 2896/BNV-CQĐP) ...")
    resp = requests.get(WIKI_API, headers=HEADERS, timeout=40)
    resp.raise_for_status()
    wikitext = resp.json()["parse"]["wikitext"]["*"]
    (RAW_DIR / "wiki_hanoi_126_wikitext.txt").write_text(wikitext, encoding="utf-8")

    # Chỉ cắt bảng đầu tiên ("Danh sách các đơn vị hành chính thuộc thành phố Hà Nội hiện nay")
    start = wikitext.find("{| class=\"wikitable")
    end = wikitext.find("\n|}", start)
    table_text = wikitext[start:end]

    current_type = None
    parsed_rows = []
    for block in table_text.split("\n|-"):
        lines = [ln.strip() for ln in block.splitlines() if ln.strip().startswith("|")]
        if not lines:
            continue
        joined = " ".join(lines)
        if "'''Phường (51)'''" in joined:
            current_type = "phuong"
            continue
        if "'''Xã (75)'''" in joined:
            current_type = "xa"
            continue
        if current_type is None or len(lines) < 4:
            continue

        # Bỏ ký tự '|' đầu mỗi dòng
        cells = [ln[1:].strip() for ln in lines]
        # Dòng đầu là STT (số nguyên)
        if not re.match(r"^\d+$", cells[0]):
            continue
        short_name = clean_wiki_link(cells[1])
        area_km2 = parse_vn_float(cells[2])
        population = parse_vn_int(cells[3])
        full_name = f"{'Phường' if current_type == 'phuong' else 'Xã'} {short_name}"
        parsed_rows.append({
            "unit_type": current_type,
            "short_name": short_name,
            "full_name": full_name,
            "area_km2_official": area_km2,
            "population_2025": population,
        })

    print(f"[POP] Đọc được {len(parsed_rows)} dòng từ bảng chính thức.")

    # Đối chiếu vào 126 mã ĐVHC đã thu thập ở bước 01
    units_df = pd.read_csv(PROC_DIR / "administrative_units.csv", dtype={"code": str})
    pop_lookup = {
        (r["unit_type"], norm_key(r["short_name"])): r for r in parsed_rows
    }

    today = str(date.today())
    out_rows = []
    unmatched = []
    for _, u in units_df.iterrows():
        key = (u["unit_type"], norm_key(str(u["short_name"])))
        match = pop_lookup.get(key)
        if not match:
            unmatched.append(f"{u['code']} - {u['name']}")
            out_rows.append({
                "admin_unit_code": u["code"],
                "admin_unit_name": u["name"],
                "unit_type": u["unit_type"],
                "area_km2_official": None,
                "population": None,
                "stat_year": 2025,
                "population_density": None,
                "is_estimated": False,
                "source_code": "bnv_2896_2025",
                "collected_at": today,
            })
        else:
            area = match["area_km2_official"]
            pop = match["population_2025"]
            density = round(pop / area, 1) if (pop is not None and area and area > 0) else None
            out_rows.append({
                "admin_unit_code": u["code"],
                "admin_unit_name": u["name"],
                "unit_type": u["unit_type"],
                "area_km2_official": area,
                "population": pop,
                "stat_year": 2025,
                "population_density": density,
                "is_estimated": False,
                "source_code": "bnv_2896_2025",
                "collected_at": today,
            })

    pop_df = pd.DataFrame(out_rows)
    pop_df.to_csv(PROC_DIR / "population_2025.csv", index=False, encoding="utf-8-sig")
    matched_cnt = int(pop_df["population"].notna().sum())
    print(f"[POP] Khớp thành công {matched_cnt}/{len(units_df)} xã/phường. Tổng dân số 2025: {int(pop_df['population'].sum()):,} người.")
    if unmatched:
        print(f"[POP] Chưa khớp ({len(unmatched)}): {unmatched[:10]}")


def collect_legacy_mapping() -> None:
    print("[LEGACY] Đang tải dữ liệu đối chiếu đơn vị trước sáp nhập ...")
    resp = requests.get(LEGACY_SQL_URL, headers=HEADERS, timeout=40)
    resp.raise_for_status()
    sql_text = resp.text

    units_df = pd.read_csv(PROC_DIR / "administrative_units.csv", dtype={"code": str})
    hanoi_codes = set(units_df["code"].astype(str))
    code_to_name = dict(zip(units_df["code"].astype(str), units_df["name"]))

    # Khớp các dòng INSERT: ('ma', 'ten', 'magoc', 'malk', 'truocsapnhap', ...)
    pattern = re.compile(
        r"\('([^']*)',\s*'([^']*)',\s*'01',\s*'([^']*)',\s*'((?:[^']|'')*)',\s*"
    )
    rows = []
    for m in pattern.finditer(sql_text):
        ward_code = m.group(1).zfill(5)
        if ward_code in hanoi_codes:
            rows.append({
                "admin_unit_code": ward_code,
                "admin_unit_name": code_to_name[ward_code],
                "legacy_description": m.group(4).replace("''", "'"),
                "source_code": "vn_provinces_open_2025",
            })

    legacy_df = pd.DataFrame(rows).drop_duplicates(subset=["admin_unit_code"])
    legacy_df.to_csv(PROC_DIR / "legacy_mapping_hanoi.csv", index=False, encoding="utf-8-sig")
    print(f"[LEGACY] Đã trích xuất đối chiếu trước sáp nhập cho {len(legacy_df)}/126 xã/phường Hà Nội.")


def main() -> None:
    collect_population()
    collect_legacy_mapping()


if __name__ == "__main__":
    main()
