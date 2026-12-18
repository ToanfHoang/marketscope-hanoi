-- =====================================================================
-- 002_tables.sql – Bảng dữ liệu MarketScope
-- Hệ tọa độ lưu trữ: EPSG:4326 (WGS84 – kinh độ/vĩ độ, giống GPS và WeMap).
-- Khi cần tính mét/km² thì chuyển (ST_Transform) sang EPSG:32648
-- (UTM zone 48N – múi chiếu phủ Hà Nội, đơn vị mét) hoặc ép kiểu ::geography.
-- =====================================================================

-- ---------- 1. Nguồn dữ liệu: mọi bản ghi đều phải trỏ về đây ----------
CREATE TABLE data_sources (
    id              SERIAL PRIMARY KEY,
    code            VARCHAR(50)  NOT NULL UNIQUE,      -- vd 'nq1656', 'osm_overpass'
    name            VARCHAR(255) NOT NULL,
    url             TEXT,
    data_type       VARCHAR(50)  NOT NULL,             -- boundary | road | poi | population | business | other
    publisher       VARCHAR(255),
    license         VARCHAR(255),                      -- vd 'ODbL 1.0', 'Văn bản QPPL – công khai'
    collected_at    DATE,
    reference_year  INT,                               -- năm số liệu (dân số...)
    limitations     TEXT,                              -- mô tả giới hạn – bắt buộc hiển thị trên UI
    description     TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- 2. Tỉnh/thành (chỉ Hà Nội, nhưng thiết kế mở rộng được) ----------
CREATE TABLE provinces (
    id              SERIAL PRIMARY KEY,
    code            VARCHAR(10)  NOT NULL UNIQUE,      -- mã ĐVHC cấp tỉnh
    name            VARCHAR(255) NOT NULL,
    area_km2        NUMERIC(12,3),                     -- diện tích chính thức (nếu có nguồn)
    geom            geometry(MultiPolygon, 4326),
    source_id       INT REFERENCES data_sources(id),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_provinces_geom ON provinces USING GIST (geom);

-- ---------- 3. 126 xã/phường theo NQ 1656/NQ-UBTVQH15 (hiệu lực 01/07/2025) ----------
CREATE TABLE administrative_units (
    id                  SERIAL PRIMARY KEY,
    code                VARCHAR(10)  NOT NULL UNIQUE,  -- mã ĐVHC cấp xã mới
    name                VARCHAR(255) NOT NULL,         -- vd 'Phường Hoàn Kiếm'
    short_name          VARCHAR(255),                  -- vd 'Hoàn Kiếm' (dùng làm nhãn bản đồ)
    unit_type           VARCHAR(10)  NOT NULL CHECK (unit_type IN ('phuong','xa')),
    province_id         INT NOT NULL REFERENCES provinces(id),
    area_km2_official   NUMERIC(12,3),                 -- diện tích theo văn bản chính thức
    area_km2_computed   NUMERIC(12,3),                 -- diện tích tính từ polygon (ST_Area) – để đối chiếu
    geom                geometry(MultiPolygon, 4326),  -- ranh giới (có thể NULL nếu chưa có)
    geom_simplified     geometry(MultiPolygon, 4326),  -- bản đơn giản hóa để gửi lên bản đồ cho nhẹ
    centroid            geometry(Point, 4326),         -- điểm đặt nhãn (ST_PointOnSurface)
    legal_basis         VARCHAR(255) DEFAULT 'Nghị quyết 1656/NQ-UBTVQH15',
    effective_date      DATE DEFAULT DATE '2025-07-01',
    source_id           INT REFERENCES data_sources(id),          -- nguồn danh mục (tên, mã, loại)
    boundary_source_id  INT REFERENCES data_sources(id),          -- nguồn polygon (có thể khác)
    is_demo             BOOLEAN NOT NULL DEFAULT false,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_admin_units_geom ON administrative_units USING GIST (geom);
CREATE INDEX idx_admin_units_name_trgm ON administrative_units USING GIN (name gin_trgm_ops);

-- ---------- 3b. Đối chiếu địa giới cũ (trước 01/07/2025) → mới ----------
CREATE TABLE legacy_units (
    id              SERIAL PRIMARY KEY,
    code            VARCHAR(10) NOT NULL UNIQUE,       -- mã xã/phường cũ
    name            VARCHAR(255) NOT NULL,
    district_name   VARCHAR(255),                      -- quận/huyện cũ (chỉ mang tính lịch sử)
    unit_type       VARCHAR(20),                       -- phuong | xa | thi_tran
    valid_to        DATE DEFAULT DATE '2025-06-30',
    source_id       INT REFERENCES data_sources(id)
);
CREATE TABLE legacy_unit_mappings (
    legacy_unit_id  INT NOT NULL REFERENCES legacy_units(id) ON DELETE CASCADE,
    admin_unit_id   INT NOT NULL REFERENCES administrative_units(id) ON DELETE CASCADE,
    mapping_type    VARCHAR(10) NOT NULL CHECK (mapping_type IN ('full','partial')),
    -- 'full'   : toàn bộ đơn vị cũ nhập vào đơn vị mới -> có thể cộng dân số
    -- 'partial': chỉ một phần -> KHÔNG được cộng dân số nếu không có số liệu phân bổ
    note            TEXT,
    PRIMARY KEY (legacy_unit_id, admin_unit_id)
);

-- ---------- 4. Dân số theo xã/phường ----------
CREATE TABLE population_statistics (
    id              SERIAL PRIMARY KEY,
    admin_unit_id   INT NOT NULL REFERENCES administrative_units(id) ON DELETE CASCADE,
    population      INT CHECK (population IS NULL OR population >= 0),
    stat_year       INT NOT NULL,                      -- năm số liệu – bắt buộc hiển thị
    area_km2        NUMERIC(12,3),                     -- diện tích đi kèm số liệu (cùng nguồn)
    is_estimated    BOOLEAN NOT NULL DEFAULT false,    -- true nếu nội suy/phân bổ
    method          TEXT,                              -- mô tả cách có số liệu
    source_id       INT NOT NULL REFERENCES data_sources(id),
    is_demo         BOOLEAN NOT NULL DEFAULT false,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (admin_unit_id, stat_year, source_id)
);

-- ---------- 5. Đường phố, ngõ, ngách ----------
CREATE TABLE roads (
    id              BIGSERIAL PRIMARY KEY,
    external_id     VARCHAR(50),                       -- vd 'way/123456' từ OSM
    name            VARCHAR(255),
    road_class      VARCHAR(20) NOT NULL
                    CHECK (road_class IN ('main','secondary','local','alley','sub_alley','other')),
    -- main: trunk/primary | secondary: secondary/tertiary | local: residential/unclassified
    -- alley (ngõ) / sub_alley (ngách): service/living_street/footway có tên "Ngõ"/"Ngách"
    source_tag      VARCHAR(50),                       -- giá trị gốc, vd highway=primary
    geom            geometry(MultiLineString, 4326) NOT NULL,
    length_m        NUMERIC(12,1),                     -- ST_Length(geom::geography)
    admin_unit_id   INT REFERENCES administrative_units(id),  -- xã/phường chứa trung điểm đoạn đường
    source_id       INT NOT NULL REFERENCES data_sources(id),
    collected_at    DATE,
    UNIQUE (source_id, external_id)
);
CREATE INDEX idx_roads_geom ON roads USING GIST (geom);
CREATE INDEX idx_roads_class ON roads (road_class);

-- ---------- 6. POI ----------
CREATE TABLE poi_categories (
    id              SERIAL PRIMARY KEY,
    code            VARCHAR(30) NOT NULL UNIQUE,       -- education, health, food, ...
    name_vi         VARCHAR(100) NOT NULL,
    color           VARCHAR(7)  NOT NULL,              -- màu hiển thị trên bản đồ
    icon            VARCHAR(50),                       -- tên icon lucide
    sort_order      INT NOT NULL DEFAULT 0
);

CREATE TABLE pois (
    id              BIGSERIAL PRIMARY KEY,
    external_id     VARCHAR(50),                       -- vd 'node/987654'
    name            VARCHAR(255),
    category_id     INT NOT NULL REFERENCES poi_categories(id),
    subcategory     VARCHAR(50),                       -- loại chi tiết, vd 'cafe', 'school', 'pharmacy'
    address         TEXT,
    geom            geometry(Point, 4326) NOT NULL,
    latitude        DOUBLE PRECISION GENERATED ALWAYS AS (ST_Y(geom)) STORED,
    longitude       DOUBLE PRECISION GENERATED ALWAYS AS (ST_X(geom)) STORED,
    admin_unit_id   INT REFERENCES administrative_units(id),  -- gán bằng spatial join
    tags            JSONB,                             -- thuộc tính gốc (giữ lại để truy vết)
    source_id       INT NOT NULL REFERENCES data_sources(id),
    collected_at    DATE NOT NULL,
    is_demo         BOOLEAN NOT NULL DEFAULT false,
    UNIQUE (source_id, external_id)
);
CREATE INDEX idx_pois_geom ON pois USING GIST (geom);
CREATE INDEX idx_pois_category ON pois (category_id);
CREATE INDEX idx_pois_subcategory ON pois (subcategory);
CREATE INDEX idx_pois_admin ON pois (admin_unit_id);
CREATE INDEX idx_pois_name_trgm ON pois USING GIN (name gin_trgm_ops);

-- ---------- 7. Doanh nghiệp / địa điểm kinh doanh ----------
CREATE TABLE business_categories (
    id              SERIAL PRIMARY KEY,
    code            VARCHAR(30) NOT NULL UNIQUE,       -- retail, food_service, office, ...
    name_vi         VARCHAR(100) NOT NULL,
    vsic_section    VARCHAR(5),                        -- mã ngành cấp 1 VSIC 2018 (nếu ánh xạ được)
    color           VARCHAR(7) NOT NULL,
    sort_order      INT NOT NULL DEFAULT 0
);

CREATE TABLE businesses (
    id                  BIGSERIAL PRIMARY KEY,
    external_id         VARCHAR(50),
    name                VARCHAR(255) NOT NULL,
    tax_code            VARCHAR(20),                   -- mã số doanh nghiệp – NULL nếu không có
    entity_type         VARCHAR(30) NOT NULL CHECK (entity_type IN
                        ('registered_enterprise','branch','store','business_location')),
    -- registered_enterprise: doanh nghiệp đăng ký (có mã số DN)
    -- branch: chi nhánh / VPĐD; store: cửa hàng thuộc chuỗi
    -- business_location: địa điểm kinh doanh quan sát được (vd từ OSM) – KHÔNG phải DN đăng ký
    category_id         INT NOT NULL REFERENCES business_categories(id),
    subcategory         VARCHAR(50),
    address             TEXT,
    geom                geometry(Point, 4326),         -- NULL nếu chưa geocode được
    latitude            DOUBLE PRECISION GENERATED ALWAYS AS (ST_Y(geom)) STORED,
    longitude           DOUBLE PRECISION GENERATED ALWAYS AS (ST_X(geom)) STORED,
    geocode_method      VARCHAR(30),                   -- source_coordinates | wemap_geocode | manual
    admin_unit_id       INT REFERENCES administrative_units(id),
    verification_status VARCHAR(20) NOT NULL DEFAULT 'unverified'
                        CHECK (verification_status IN ('unverified','verified','rejected')),
    tags                JSONB,
    source_id           INT NOT NULL REFERENCES data_sources(id),
    collected_at        DATE NOT NULL,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    is_demo             BOOLEAN NOT NULL DEFAULT false,
    UNIQUE (source_id, external_id)
);
CREATE INDEX idx_businesses_geom ON businesses USING GIST (geom);
CREATE INDEX idx_businesses_category ON businesses (category_id);
CREATE INDEX idx_businesses_admin ON businesses (admin_unit_id);
CREATE INDEX idx_businesses_name_trgm ON businesses USING GIN (name gin_trgm_ops);

-- ---------- 8. Kịch bản phân tích (Decision Support) ----------
CREATE TABLE analysis_scenarios (
    id              SERIAL PRIMARY KEY,
    name            VARCHAR(255) NOT NULL,
    business_type   VARCHAR(50)  NOT NULL,             -- convenience_store | cafe | restaurant | pharmacy | education_center | fashion | custom
    custom_label    VARCHAR(255),                      -- tên ngành khi chọn 'custom'
    description     TEXT,
    data_snapshot   JSONB,                             -- năm dân số, ngày dữ liệu POI tại thời điểm chạy
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE scenario_weights (
    scenario_id     INT NOT NULL REFERENCES analysis_scenarios(id) ON DELETE CASCADE,
    criterion_code  VARCHAR(50) NOT NULL,              -- population_density, schools, competitors...
    weight          NUMERIC(5,2) NOT NULL CHECK (weight >= 0 AND weight <= 100),
    direction       VARCHAR(10) NOT NULL CHECK (direction IN ('positive','negative')),
    PRIMARY KEY (scenario_id, criterion_code)
);

CREATE TABLE scenario_results (
    scenario_id      INT NOT NULL REFERENCES analysis_scenarios(id) ON DELETE CASCADE,
    admin_unit_id    INT NOT NULL REFERENCES administrative_units(id),
    rank             INT,
    total_score      NUMERIC(6,2),                     -- 0–100; NULL nếu không đủ dữ liệu
    criterion_scores JSONB NOT NULL,                   -- {criterion: {raw, normalized, weighted, missing}}
    explanation      TEXT,
    PRIMARY KEY (scenario_id, admin_unit_id)
);

-- ---------- 9. Import & chất lượng dữ liệu (Module 7) ----------
CREATE TABLE import_jobs (
    id              SERIAL PRIMARY KEY,
    dataset         VARCHAR(30) NOT NULL,              -- pois | businesses | population | ...
    file_name       VARCHAR(255),
    file_format     VARCHAR(10) CHECK (file_format IN ('csv','geojson')),
    status          VARCHAR(20) NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','validating','completed','failed')),
    total_rows      INT DEFAULT 0,
    inserted_rows   INT DEFAULT 0,
    duplicate_rows  INT DEFAULT 0,
    error_rows      INT DEFAULT 0,
    source_id       INT REFERENCES data_sources(id),
    started_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    finished_at     TIMESTAMPTZ
);

CREATE TABLE import_errors (
    id              BIGSERIAL PRIMARY KEY,
    job_id          INT NOT NULL REFERENCES import_jobs(id) ON DELETE CASCADE,
    row_number      INT,
    field           VARCHAR(50),
    error_code      VARCHAR(50),                       -- INVALID_COORD | OUTSIDE_HANOI | MISSING_FIELD | DUPLICATE
    message         TEXT NOT NULL
);
