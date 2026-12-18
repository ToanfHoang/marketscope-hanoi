import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';
import { ENV } from '../config/env.js';

export interface AdminUnitRecord {
  id: number;
  code: string;
  name: string;
  shortName: string;
  unitType: 'phuong' | 'xa';
  areaKm2: number | null;
  areaKm2Computed: number | null;
  population: number | null;
  populationYear: number | null;
  populationIsEstimated: boolean;
  populationDensity: number | null;
  poiCount: number;
  businessCount: number;
  poiDensity: number | null;
  businessDensity: number | null;
  center: [number, number];
  legalBasis: string;
  effectiveDate: string;
  legacyDescription: string | null;
  isDemo: boolean;
  poiByCategory: Record<string, number>;
  businessByCategory: Record<string, number>;
  geometry: unknown;
}

export interface PoiRecord {
  id: number;
  externalId: string;
  name: string;
  categoryCode: string;
  categoryName: string;
  subcategory: string;
  address: string;
  lat: number;
  lng: number;
  adminUnitId: number | null;
  adminUnitCode: string | null;
  adminUnitName: string | null;
  outsideHanoi: boolean;
  sourceName: string;
  collectedAt: string;
  isDemo: boolean;
}

export interface BusinessRecord {
  id: number;
  externalId: string;
  name: string;
  taxCode: string | null;
  entityType: 'registered_enterprise' | 'branch' | 'store' | 'business_location';
  categoryCode: string;
  categoryName: string;
  subcategory: string;
  address: string;
  lat: number;
  lng: number;
  adminUnitId: number | null;
  adminUnitCode: string | null;
  adminUnitName: string | null;
  outsideHanoi: boolean;
  verificationStatus: 'unverified' | 'verified' | 'rejected';
  sourceName: string;
  collectedAt: string;
  isDemo: boolean;
}

export interface RoadRecord {
  id: number;
  externalId: string;
  name: string;
  roadClass: 'main' | 'secondary' | 'local' | 'alley' | 'sub_alley' | 'other';
  lengthM: number;
  adminUnitCode: string | null;
  adminUnitName: string | null;
  bbox: [number, number, number, number]; // [minLng, minLat, maxLng, maxLat]
  geometry: unknown;
}

export interface SavedScenarioRecord {
  id: string;
  name: string;
  businessType: string;
  customLabel?: string;
  description?: string;
  createdAt: string;
  weights: Array<{ criterion: string; label: string; weight: number; direction: 'positive' | 'negative' }>;
  top5: unknown[];
}

export const POI_CATEGORIES = [
  { id: 1, code: 'education', nameVi: 'Giáo dục', color: '#2563EB', icon: 'graduation-cap' },
  { id: 2, code: 'health', nameVi: 'Y tế', color: '#DC2626', icon: 'heart-pulse' },
  { id: 3, code: 'food', nameVi: 'Ăn uống', color: '#EA580C', icon: 'utensils' },
  { id: 4, code: 'shopping', nameVi: 'Mua sắm', color: '#DB2777', icon: 'shopping-bag' },
  { id: 5, code: 'finance', nameVi: 'Tài chính', color: '#059669', icon: 'landmark' },
  { id: 6, code: 'lodging', nameVi: 'Lưu trú', color: '#7C3AED', icon: 'bed' },
  { id: 7, code: 'transport', nameVi: 'Giao thông', color: '#0891B2', icon: 'bus' },
  { id: 8, code: 'government', nameVi: 'Hành chính', color: '#1E3A8A', icon: 'building-2' },
  { id: 9, code: 'entertainment', nameVi: 'Giải trí', color: '#CA8A04', icon: 'ticket' },
  { id: 10, code: 'other', nameVi: 'Khác', color: '#64748B', icon: 'map-pin' },
];

export const BUSINESS_CATEGORIES = [
  { id: 1, code: 'retail', nameVi: 'Bán lẻ', vsicSection: 'G', color: '#DB2777' },
  { id: 2, code: 'food_service', nameVi: 'Dịch vụ ăn uống', vsicSection: 'I', color: '#EA580C' },
  { id: 3, code: 'accommodation', nameVi: 'Lưu trú', vsicSection: 'I', color: '#7C3AED' },
  { id: 4, code: 'finance', nameVi: 'Tài chính – ngân hàng', vsicSection: 'K', color: '#059669' },
  { id: 5, code: 'health_services', nameVi: 'Y tế – dược', vsicSection: 'Q', color: '#DC2626' },
  { id: 6, code: 'education', nameVi: 'Giáo dục – đào tạo', vsicSection: 'P', color: '#2563EB' },
  { id: 7, code: 'office', nameVi: 'Văn phòng – dịch vụ CM', vsicSection: 'M', color: '#0F2747' },
  { id: 8, code: 'personal_services', nameVi: 'Dịch vụ cá nhân', vsicSection: 'S', color: '#0891B2' },
  { id: 9, code: 'auto_services', nameVi: 'Ô tô – xe máy – xăng dầu', vsicSection: 'G', color: '#CA8A04' },
  { id: 10, code: 'manufacturing_craft', nameVi: 'Sản xuất – thủ công', vsicSection: 'C', color: '#92400E' },
  { id: 11, code: 'other', nameVi: 'Khác', vsicSection: null, color: '#64748B' },
];

const POI_CAT_NAME = Object.fromEntries(POI_CATEGORIES.map((c) => [c.code, c.nameVi]));
const BIZ_CAT_NAME = Object.fromEntries(BUSINESS_CATEGORIES.map((c) => [c.code, c.nameVi]));

function readCsv<T = Record<string, string>>(filePath: string): T[] {
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, 'utf-8');
  return parse(raw, {
    columns: true,
    skip_empty_lines: true,
    bom: true,
  }) as T[];
}

function lineBbox(coords: number[][]): [number, number, number, number] {
  let minLng = Infinity;
  let minLat = Infinity;
  let maxLng = -Infinity;
  let maxLat = -Infinity;
  for (const [lng, lat] of coords) {
    if (lng < minLng) minLng = lng;
    if (lng > maxLng) maxLng = lng;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
  }
  return [minLng, minLat, maxLng, maxLat];
}

/**
 * Bộ đọc dữ liệu thật Hà Nội từ `data/processed/` và `data/geojson/` (kết quả Phase 4).
 * Được dùng tự động khi PostgreSQL chưa khởi chạy, đảm bảo toàn bộ 22 REST API trả dữ liệu thật 100%.
 */
export class FileDataStore {
  public provinceGeoJson: unknown = null;
  public units: AdminUnitRecord[] = [];
  public unitById = new Map<number, AdminUnitRecord>();
  public unitByCode = new Map<string, AdminUnitRecord>();
  public pois: PoiRecord[] = [];
  public businesses: BusinessRecord[] = [];
  public roads: RoadRecord[] = [];
  public validationReport: Record<string, unknown> | null = null;
  public scenarios: SavedScenarioRecord[] = [];
  public loadedAt = new Date().toISOString();
  private loaded = false;

  private scenariosPath = path.join(ENV.DATA_DIR, 'processed', 'scenarios.json');

  public load(): void {
    if (this.loaded) return;
    this.loaded = true;
    const procDir = path.join(ENV.DATA_DIR, 'processed');
    const geoDir = path.join(ENV.DATA_DIR, 'geojson');

    const provPath = path.join(geoDir, 'hanoi_province.geojson');
    if (fs.existsSync(provPath)) {
      this.provinceGeoJson = JSON.parse(fs.readFileSync(provPath, 'utf-8'));
    }

    const valPath = path.join(procDir, 'validation_report.json');
    if (fs.existsSync(valPath)) {
      this.validationReport = JSON.parse(fs.readFileSync(valPath, 'utf-8'));
    }

    // 1. Nạp dân số 2025 & đối chiếu cũ -> mới
    const popRows = readCsv(path.join(procDir, 'population_2025.csv'));
    const popByCode = new Map(popRows.map((r) => [String(r.admin_unit_code).padStart(5, '0'), r]));

    const legRows = readCsv(path.join(procDir, 'legacy_mapping_hanoi.csv'));
    const legByCode = new Map(
      legRows.map((r) => [String(r.admin_unit_code).padStart(5, '0'), r.legacy_description])
    );

    // 2. Nạp 126 xã/phường kèm polygon đơn giản hóa cho WebGIS
    const unitsGeoPath = path.join(geoDir, 'hanoi_126_units.geojson');
    if (fs.existsSync(unitsGeoPath)) {
      const fc = JSON.parse(fs.readFileSync(unitsGeoPath, 'utf-8')) as {
        features: Array<{ properties: Record<string, unknown>; geometry: unknown }>;
      };
      this.units = fc.features.map((f, idx) => {
        const p = f.properties;
        const code = String(p.code ?? '').padStart(5, '0');
        const pop = popByCode.get(code);
        const areaComputed = p.area_km2_computed ? Number(p.area_km2_computed) : null;
        const areaOfficial = pop?.area_km2_official ? Number(pop.area_km2_official) : null;
        const area = areaOfficial ?? areaComputed;
        const population = pop?.population ? Number(pop.population) : null;
        const populationDensity =
          population !== null && area && area > 0
            ? Math.round((population / area) * 10) / 10
            : null;

        const rec: AdminUnitRecord = {
          id: idx + 1,
          code,
          name: String(p.name ?? ''),
          shortName: String(p.short_name ?? ''),
          unitType: p.unit_type === 'phuong' ? 'phuong' : 'xa',
          areaKm2: area,
          areaKm2Computed: areaComputed,
          population,
          populationYear: pop?.stat_year ? Number(pop.stat_year) : null,
          populationIsEstimated: false,
          populationDensity,
          poiCount: 0,
          businessCount: 0,
          poiDensity: null,
          businessDensity: null,
          center: [Number(p.center_lng ?? 105.8342), Number(p.center_lat ?? 21.0278)],
          legalBasis: String(p.legal_basis ?? 'Nghị quyết 1656/NQ-UBTVQH15'),
          effectiveDate: String(p.effective_date ?? '2025-07-01'),
          legacyDescription: legByCode.get(code) ?? null,
          isDemo: false,
          poiByCategory: {},
          businessByCategory: {},
          geometry: f.geometry,
        };
        return rec;
      });

      this.unitById = new Map(this.units.map((u) => [u.id, u]));
      this.unitByCode = new Map(this.units.map((u) => [u.code, u]));
    }

    // 3. Nạp 10.915 POI thật đã Spatial Join
    const poiRows = readCsv(path.join(procDir, 'pois_joined.csv'));
    this.pois = poiRows.map((r, idx) => {
      const code = r.admin_unit_code ? String(r.admin_unit_code).padStart(5, '0') : null;
      const unit = code ? this.unitByCode.get(code) : undefined;
      const catCode = r.category_code || 'other';
      if (unit) {
        unit.poiCount += 1;
        unit.poiByCategory[catCode] = (unit.poiByCategory[catCode] ?? 0) + 1;
      }
      return {
        id: idx + 1,
        externalId: r.external_id,
        name: r.name,
        categoryCode: catCode,
        categoryName: POI_CAT_NAME[catCode] ?? 'Khác',
        subcategory: r.subcategory || '',
        address: r.address || '',
        lat: Number(r.lat),
        lng: Number(r.lng),
        adminUnitId: unit?.id ?? null,
        adminUnitCode: code,
        adminUnitName: unit?.name ?? null,
        outsideHanoi: r.outside_hanoi === 'True' || r.outside_hanoi === 'true' || !unit,
        sourceName: 'OpenStreetMap (Overpass API)',
        collectedAt: r.collected_at || '2026-12-18',
        isDemo: false,
      };
    });

    // 4. Nạp 6.726 địa điểm kinh doanh thật đã Spatial Join
    const bizRows = readCsv(path.join(procDir, 'businesses_joined.csv'));
    this.businesses = bizRows.map((r, idx) => {
      const code = r.admin_unit_code ? String(r.admin_unit_code).padStart(5, '0') : null;
      const unit = code ? this.unitByCode.get(code) : undefined;
      const catCode = r.category_code || 'other';
      if (unit) {
        unit.businessCount += 1;
        unit.businessByCategory[catCode] = (unit.businessByCategory[catCode] ?? 0) + 1;
      }
      return {
        id: idx + 1,
        externalId: r.external_id,
        name: r.name,
        taxCode: r.tax_code || null,
        entityType: (r.entity_type as BusinessRecord['entityType']) || 'business_location',
        categoryCode: catCode,
        categoryName: BIZ_CAT_NAME[catCode] ?? 'Khác',
        subcategory: r.subcategory || '',
        address: r.address || '',
        lat: Number(r.lat),
        lng: Number(r.lng),
        adminUnitId: unit?.id ?? null,
        adminUnitCode: code,
        adminUnitName: unit?.name ?? null,
        outsideHanoi: r.outside_hanoi === 'True' || r.outside_hanoi === 'true' || !unit,
        verificationStatus: (r.verification_status as BusinessRecord['verificationStatus']) || 'unverified',
        sourceName: 'OpenStreetMap (Overpass API)',
        collectedAt: r.collected_at || '2026-12-18',
        isDemo: false,
      };
    });

    // Cập nhật mật độ POI và mật độ doanh nghiệp cho 126 xã/phường
    for (const u of this.units) {
      if (u.areaKm2 && u.areaKm2 > 0) {
        u.poiDensity = Math.round((u.poiCount / u.areaKm2) * 10) / 10;
        u.businessDensity = Math.round((u.businessCount / u.areaKm2) * 10) / 10;
      }
    }

    // 5. Nạp 14.134 đoạn đường/ngõ/ngách thật
    const roadsPath = path.join(procDir, 'roads_joined.geojson');
    if (fs.existsSync(roadsPath)) {
      const fc = JSON.parse(fs.readFileSync(roadsPath, 'utf-8')) as {
        features: Array<{
          properties: Record<string, unknown>;
          geometry: { type: string; coordinates: number[][] };
        }>;
      };
      this.roads = fc.features.map((f, idx) => {
        const p = f.properties;
        const coords = f.geometry?.type === 'LineString' ? f.geometry.coordinates : [];
        return {
          id: idx + 1,
          externalId: String(p.external_id ?? ''),
          name: String(p.name ?? ''),
          roadClass: (p.road_class as RoadRecord['roadClass']) ?? 'other',
          lengthM: Number(p.length_m ?? 0),
          adminUnitCode: p.admin_unit_code ? String(p.admin_unit_code).padStart(5, '0') : null,
          adminUnitName: p.admin_unit_name ? String(p.admin_unit_name) : null,
          bbox: coords.length > 0 ? lineBbox(coords) : [0, 0, 0, 0],
          geometry: f.geometry,
        };
      });
    }

    // 6. Nạp kịch bản đã lưu
    if (fs.existsSync(this.scenariosPath)) {
      try {
        this.scenarios = JSON.parse(fs.readFileSync(this.scenariosPath, 'utf-8')) as SavedScenarioRecord[];
      } catch {
        this.scenarios = [];
      }
    }

    console.log(
      `[STORE] Đã nạp dữ liệu thật Hà Nội: ${this.units.length} xã/phường, ${this.pois.length} POI, ${this.businesses.length} địa điểm KD, ${this.roads.length} đoạn đường.`
    );
  }

  public saveScenarios(): void {
    try {
      fs.writeFileSync(this.scenariosPath, JSON.stringify(this.scenarios, null, 2), 'utf-8');
    } catch {
      // Môi trường serverless (Netlify Functions) có hệ thống file chỉ-đọc -> bỏ qua ghi đĩa
    }
  }

  public getDataSources() {
    return [
      {
        id: 1,
        code: 'nq1656',
        name: 'Nghị quyết 1656/NQ-UBTVQH15 (126 ĐVHC cấp xã Hà Nội)',
        url: 'https://chinhphu.vn',
        dataType: 'boundary',
        publisher: 'Ủy ban Thường vụ Quốc hội',
        license: 'Văn bản QPPL – công khai',
        collectedAt: '2026-12-18',
        referenceYear: 2025,
        limitations: 'Xác định danh mục 51 phường, 75 xã hiệu lực từ 01/07/2025.',
        description: 'Chuẩn hành chính mới áp dụng thống nhất toàn hệ thống MarketScope.',
      },
      {
        id: 2,
        code: 'vn_provinces_open_2025',
        name: 'Vietnamese Provinces Database (GeoJSON 126 xã/phường Hà Nội 2025)',
        url: 'https://github.com/thanglequoc/vietnamese-provinces-database',
        dataType: 'boundary',
        publisher: 'Cộng đồng mã nguồn mở (thanglequoc)',
        license: 'MIT / Open Data',
        collectedAt: '2026-12-18',
        referenceYear: 2025,
        limitations: 'Ranh giới số hóa cộng đồng phục vụ hiển thị & phân tích, không phải bản đồ pháp lý.',
        description: 'Polygon ranh giới 126 xã/phường và đối chiếu đơn vị trước sáp nhập.',
      },
      {
        id: 3,
        code: 'bnv_2896_2025',
        name: 'Công văn 2896/BNV-CQĐP ngày 27/05/2025 (Diện tích & Dân số 2025)',
        url: 'https://vi.wikipedia.org/wiki/Danh_s%C3%A1ch_%C4%91%C6%A1n_v%E1%BB%8B_h%C3%A0nh_ch%C3%ADnh_thu%E1%BB%99c_th%C3%A0nh_ph%E1%BB%91_H%C3%A0_N%E1%BB%99i',
        dataType: 'population',
        publisher: 'Bộ Nội vụ / Wikipedia tiếng Việt',
        license: 'Văn bản công khai / CC BY-SA 4.0',
        collectedAt: '2026-12-18',
        referenceYear: 2025,
        limitations: 'Số liệu diện tích tự nhiên và quy mô dân số tại thời điểm trình Đề án năm 2025.',
        description: 'Đủ 126/126 xã/phường Hà Nội (8.807.523 người; 3.359,77 km²).',
      },
      {
        id: 4,
        code: 'osm_overpass',
        name: 'OpenStreetMap qua Overpass API (POI, Đường phố, Địa điểm KD)',
        url: 'https://www.openstreetmap.org/copyright',
        dataType: 'poi',
        publisher: 'OpenStreetMap contributors',
        license: 'ODbL 1.0',
        collectedAt: '2026-12-18',
        referenceYear: 2026,
        limitations: 'Dữ liệu cộng đồng, không bao phủ 100% cơ sở kinh doanh thực tế; địa điểm KD không phải doanh nghiệp đăng ký.',
        description: '10.915 POI, 6.726 địa điểm kinh doanh và 14.134 đoạn đường/ngõ/ngách tại Hà Nội.',
      },
    ];
  }
}

export const fileDataStore = new FileDataStore();
