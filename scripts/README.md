# Data Pipeline – MarketScope (Hà Nội)

Bộ script Python xử lý dữ liệu không gian cho Hà Nội theo cấu trúc hành chính mới **126 xã/phường** (Nghị quyết 1656/NQ-UBTVQH15).

## Cài đặt môi trường

```powershell
python -m venv .venv
.\.venv\Scripts\pip.exe install -r scripts\requirements.txt
```

## Chạy toàn bộ pipeline

```powershell
# Chạy đủ 5 bước (tải mới từ Internet + xử lý + kiểm định)
.\.venv\Scripts\python.exe scripts\run_pipeline.py

# Chạy lại phần xử lý mà không tải lại dữ liệu thô
.\.venv\Scripts\python.exe scripts\run_pipeline.py --skip-collect
```

## Thứ tự các script

1. `scripts/collect/01_collect_boundaries.py` – Tải danh mục & 126 polygon xã/phường Hà Nội (51 phường, 75 xã).
2. `scripts/collect/02_collect_osm.py` – Tải POI, địa điểm kinh doanh và đường phố/ngõ/ngách từ OpenStreetMap (Overpass API).
3. `scripts/clean/03_clean_and_normalize.py` – Làm sạch hình học, tính diện tích (`EPSG:32648`), chuẩn hóa 10 nhóm POI / 11 ngành KD / 5 cấp đường, khử trùng lặp.
4. `scripts/transform/04_spatial_join.py` – Chạy Spatial Join (GeoPandas `within` + `intersects`) gán `admin_unit_code` cho từng POI, địa điểm KD và đoạn đường.
5. `scripts/validate/05_validate_quality.py` – Kiểm định 126 ĐVHC, tọa độ trong Hà Nội, geometry hợp lệ → xuất `data/processed/validation_report.json`.
6. `scripts/import/06_import_postgis.py` – Nạp toàn bộ dữ liệu thật vào PostgreSQL + PostGIS (dùng ở Phase 5).
