import type {
  AdministrativeUnit,
  BusinessCategory,
  BusinessItem,
  DataQualityRow,
  DataSource,
  PoiCategory,
  PoiItem,
  RoadSegment,
} from '@/types';

/**
 * =========================================================================
 * DỮ LIỆU DEMO CHO PHASE 2 (XÂY DỰNG GIAO DIỆN).
 * Mọi bản ghi đều có `isDemo: true` và hiển thị nhãn DEMO rõ ràng trên UI.
 * KHÔNG được coi là số liệu thống kê thực tế.
 * Dữ liệu thật (126 ĐVHC theo NQ 1656, OSM, dân số) sẽ được thu thập ở Phase 4
 * và nạp qua PostgreSQL/PostGIS + REST API ở Phase 5 & Phase 7.
 * =========================================================================
 */

export const GLOSSARY: Record<string, { term: string; short: string; detail: string }> = {
  POI: {
    term: 'POI (Point of Interest)',
    short: 'Địa điểm có ý nghĩa trong một khu vực.',
    detail:
      'Bao gồm trường học, bệnh viện, quán ăn, siêu thị, ngân hàng, trạm xe buýt... giúp đánh giá mức độ sầm uất và tiện ích xung quanh.',
  },
  Density: {
    term: 'Mật độ (Density)',
    short: 'Số lượng trên một đơn vị diện tích (km²).',
    detail:
      'Ví dụ: Mật độ dân số = Dân số / Diện tích (km²). Giúp so sánh công bằng giữa phường nội đô diện tích nhỏ và xã ngoại thành diện tích lớn.',
  },
  Choropleth: {
    term: 'Choropleth Map (Bản đồ tô màu theo vùng)',
    short: 'Tô đậm/nhạt từng xã/phường theo giá trị chỉ số.',
    detail:
      'Màu càng đậm thể hiện giá trị càng cao (ví dụ mật độ dân số hoặc điểm tiềm năng kinh doanh).',
  },
  Clustering: {
    term: 'Clustering (Gom cụm điểm)',
    short: 'Gộp nhiều điểm ở gần nhau thành một vòng tròn có số đếm.',
    detail:
      'Khi zoom xa, hàng nghìn POI được gom thành cluster để bản đồ mượt và dễ nhìn; khi zoom gần, cluster tự tách ra.',
  },
  SpatialJoin: {
    term: 'Spatial Join (Kết nối không gian)',
    short: 'Tự động xác định một điểm tọa độ thuộc xã/phường nào.',
    detail:
      'PostGIS kiểm tra điểm (kinh độ, vĩ độ) nằm trong polygon xã/phường nào bằng hàm ST_Contains / ST_Intersects.',
  },
  WeightedScoring: {
    term: 'Weighted Scoring Model (Chấm điểm có trọng số)',
    short: 'Chuẩn hóa các tiêu chí về 0–100 rồi nhân với trọng số (tổng 100%).',
    detail:
      'Công thức: Score = Σ(Weight × Normalized Score). Minh bạch, không phải AI hộp đen, giúp xếp hạng mức độ phù hợp khu vực.',
  },
};

export const DEMO_POI_CATEGORIES: PoiCategory[] = [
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

export const DEMO_BUSINESS_CATEGORIES: BusinessCategory[] = [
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

export const DEMO_DATA_SOURCES: DataSource[] = [
  {
    id: 1,
    code: 'nq1656',
    name: 'Nghị quyết 1656/NQ-UBTVQH15 (126 ĐVHC cấp xã Hà Nội)',
    url: 'https://chinhphu.vn',
    dataType: 'boundary',
    publisher: 'Ủy ban Thường vụ Quốc hội',
    license: 'Văn bản QPPL – công khai',
    collectedAt: null,
    referenceYear: 2025,
    limitations: 'Xác định danh mục 51 phường, 75 xã hiệu lực từ 01/07/2025; chưa kèm polygon số hóa.',
    description: 'Chuẩn hành chính mới của dự án. Phase 2 đang hiển thị 20 ĐVHC mẫu (DEMO).',
    isDemo: true,
  },
  {
    id: 2,
    code: 'osm_overpass',
    name: 'OpenStreetMap qua Overpass API',
    url: 'https://www.openstreetmap.org/copyright',
    dataType: 'poi',
    publisher: 'OpenStreetMap contributors',
    license: 'ODbL 1.0',
    collectedAt: null,
    referenceYear: 2026,
    limitations: 'Dữ liệu cộng đồng, không bao phủ 100% cơ sở kinh doanh thực tế; ranh giới OSM không phải bản đồ pháp lý.',
    description: 'Nguồn dự kiến cho POI, đường phố/ngõ/ngách và địa điểm kinh doanh (Phase 4).',
    isDemo: true,
  },
  {
    id: 3,
    code: 'demo_phase2',
    name: 'Bộ dữ liệu DEMO giao diện (Phase 2)',
    url: '#',
    dataType: 'other',
    publisher: 'MarketScope Dev (tạm thời)',
    license: 'Chỉ dùng kiểm thử UI',
    collectedAt: '2026-12-18',
    referenceYear: 2025,
    limitations: 'Số liệu mô phỏng 20 xã/phường tiêu biểu để kiểm thử giao diện. Sẽ xóa bỏ khi kết nối DB thật ở Phase 7.',
    description: 'Mọi màn hình đều gắn nhãn DEMO khi đọc nguồn này.',
    isDemo: true,
  },
];

// 20 đơn vị hành chính tiêu biểu theo tên mới NQ 1656 (15 phường + 5 xã) dùng cho Phase 2 DEMO
const RAW_DEMO_UNITS: Array<{
  id: number;
  code: string;
  name: string;
  shortName: string;
  unitType: 'phuong' | 'xa';
  areaKm2: number;
  population: number | null;
  center: [number, number];
  mockPolygon: string;
  poiByCategory: Record<string, number>;
  businessByCategory: Record<string, number>;
}> = [
  {
    id: 1,
    code: '00001',
    name: 'Phường Hoàn Kiếm',
    shortName: 'Hoàn Kiếm',
    unitType: 'phuong',
    areaKm2: 1.92,
    population: 105200,
    center: [105.8525, 21.0285],
    mockPolygon: '480,290 545,285 555,345 485,355',
    poiByCategory: { education: 28, health: 22, food: 185, shopping: 132, finance: 64, lodging: 95, transport: 38, government: 26, entertainment: 41, other: 19 },
    businessByCategory: { retail: 118, food_service: 142, accommodation: 78, finance: 56, health_services: 24, education: 18, office: 135, personal_services: 45, auto_services: 8, manufacturing_craft: 5, other: 14 },
  },
  {
    id: 2,
    code: '00002',
    name: 'Phường Cửa Nam',
    shortName: 'Cửa Nam',
    unitType: 'phuong',
    areaKm2: 1.65,
    population: 68400,
    center: [105.8442, 21.0241],
    mockPolygon: '420,300 480,290 485,355 425,360',
    poiByCategory: { education: 24, health: 26, food: 120, shopping: 74, finance: 48, lodging: 42, transport: 32, government: 31, entertainment: 22, other: 15 },
    businessByCategory: { retail: 68, food_service: 86, accommodation: 32, finance: 44, health_services: 28, education: 20, office: 112, personal_services: 28, auto_services: 6, manufacturing_craft: 4, other: 12 },
  },
  {
    id: 3,
    code: '00003',
    name: 'Phường Ba Đình',
    shortName: 'Ba Đình',
    unitType: 'phuong',
    areaKm2: 2.95,
    population: 87300,
    center: [105.8342, 21.0368],
    mockPolygon: '390,235 475,230 480,290 420,300 385,280',
    poiByCategory: { education: 34, health: 29, food: 112, shopping: 66, finance: 45, lodging: 38, transport: 40, government: 52, entertainment: 25, other: 18 },
    businessByCategory: { retail: 62, food_service: 79, accommodation: 30, finance: 42, health_services: 26, education: 24, office: 128, personal_services: 32, auto_services: 9, manufacturing_craft: 4, other: 16 },
  },
  {
    id: 4,
    code: '00004',
    name: 'Phường Ngọc Hà',
    shortName: 'Ngọc Hà',
    unitType: 'phuong',
    areaKm2: 2.68,
    population: 93500,
    center: [105.8178, 21.0354],
    mockPolygon: '325,245 390,235 385,280 420,300 340,315',
    poiByCategory: { education: 32, health: 24, food: 98, shopping: 58, finance: 36, lodging: 24, transport: 35, government: 18, entertainment: 28, other: 14 },
    businessByCategory: { retail: 55, food_service: 72, accommodation: 20, finance: 31, health_services: 22, education: 25, office: 92, personal_services: 30, auto_services: 10, manufacturing_craft: 6, other: 11 },
  },
  {
    id: 5,
    code: '00005',
    name: 'Phường Giảng Võ',
    shortName: 'Giảng Võ',
    unitType: 'phuong',
    areaKm2: 2.58,
    population: 97100,
    center: [105.8152, 21.0265],
    mockPolygon: '335,315 420,300 425,360 345,365',
    poiByCategory: { education: 36, health: 22, food: 116, shopping: 72, finance: 44, lodging: 26, transport: 39, government: 14, entertainment: 24, other: 12 },
    businessByCategory: { retail: 64, food_service: 84, accommodation: 22, finance: 38, health_services: 20, education: 32, office: 118, personal_services: 34, auto_services: 8, manufacturing_craft: 5, other: 13 },
  },
  {
    id: 6,
    code: '00006',
    name: 'Phường Hai Bà Trưng',
    shortName: 'Hai Bà Trưng',
    unitType: 'phuong',
    areaKm2: 2.62,
    population: 88900,
    center: [105.8555, 21.0124],
    mockPolygon: '485,355 565,345 570,415 495,420',
    poiByCategory: { education: 42, health: 31, food: 144, shopping: 89, finance: 52, lodging: 28, transport: 42, government: 20, entertainment: 30, other: 16 },
    businessByCategory: { retail: 88, food_service: 104, accommodation: 22, finance: 45, health_services: 32, education: 35, office: 116, personal_services: 38, auto_services: 12, manufacturing_craft: 7, other: 14 },
  },
  {
    id: 7,
    code: '00007',
    name: 'Phường Đống Đa',
    shortName: 'Đống Đa',
    unitType: 'phuong',
    areaKm2: 2.08,
    population: 82400,
    center: [105.8281, 21.0168],
    mockPolygon: '425,360 485,355 495,420 420,425',
    poiByCategory: { education: 48, health: 35, food: 152, shopping: 94, finance: 49, lodging: 20, transport: 44, government: 19, entertainment: 29, other: 15 },
    businessByCategory: { retail: 92, food_service: 110, accommodation: 16, finance: 41, health_services: 34, education: 42, office: 124, personal_services: 42, auto_services: 14, manufacturing_craft: 6, other: 15 },
  },
  {
    id: 8,
    code: '00008',
    name: 'Phường Cầu Giấy',
    shortName: 'Cầu Giấy',
    unitType: 'phuong',
    areaKm2: 3.74,
    population: 108600,
    center: [105.7906, 21.0312],
    mockPolygon: '245,255 325,245 340,315 260,330',
    poiByCategory: { education: 58, health: 28, food: 168, shopping: 105, finance: 62, lodging: 34, transport: 54, government: 22, entertainment: 38, other: 21 },
    businessByCategory: { retail: 102, food_service: 126, accommodation: 28, finance: 54, health_services: 26, education: 55, office: 186, personal_services: 46, auto_services: 16, manufacturing_craft: 8, other: 20 },
  },
  {
    id: 9,
    code: '00009',
    name: 'Phường Nghĩa Đô',
    shortName: 'Nghĩa Đô',
    unitType: 'phuong',
    areaKm2: 4.32,
    population: 112400,
    center: [105.7962, 21.0468],
    mockPolygon: '260,185 355,180 365,240 325,245 245,255',
    poiByCategory: { education: 52, health: 25, food: 138, shopping: 84, finance: 46, lodging: 22, transport: 48, government: 17, entertainment: 32, other: 18 },
    businessByCategory: { retail: 82, food_service: 98, accommodation: 18, finance: 38, health_services: 24, education: 48, office: 142, personal_services: 39, auto_services: 15, manufacturing_craft: 7, other: 15 },
  },
  {
    id: 10,
    code: '00010',
    name: 'Phường Thanh Xuân',
    shortName: 'Thanh Xuân',
    unitType: 'phuong',
    areaKm2: 3.24,
    population: 106800,
    center: [105.8054, 20.9968],
    mockPolygon: '325,365 425,360 420,425 330,435',
    poiByCategory: { education: 54, health: 26, food: 148, shopping: 96, finance: 48, lodging: 18, transport: 51, government: 16, entertainment: 34, other: 17 },
    businessByCategory: { retail: 94, food_service: 108, accommodation: 14, finance: 40, health_services: 25, education: 51, office: 148, personal_services: 41, auto_services: 18, manufacturing_craft: 9, other: 16 },
  },
  {
    id: 11,
    code: '00011',
    name: 'Phường Tây Hồ',
    shortName: 'Tây Hồ',
    unitType: 'phuong',
    areaKm2: 10.52,
    population: 96200,
    center: [105.8235, 21.0642],
    mockPolygon: '355,130 475,135 475,230 390,235 365,240 355,180',
    poiByCategory: { education: 34, health: 18, food: 142, shopping: 64, finance: 28, lodging: 62, transport: 34, government: 15, entertainment: 46, other: 20 },
    businessByCategory: { retail: 58, food_service: 114, accommodation: 54, finance: 24, health_services: 16, education: 26, office: 76, personal_services: 36, auto_services: 11, manufacturing_craft: 5, other: 14 },
  },
  {
    id: 12,
    code: '00012',
    name: 'Phường Long Biên',
    shortName: 'Long Biên',
    unitType: 'phuong',
    areaKm2: 19.15,
    population: 84500,
    center: [105.8982, 21.0355],
    mockPolygon: '565,240 690,235 710,365 565,345 545,285',
    poiByCategory: { education: 36, health: 22, food: 108, shopping: 92, finance: 34, lodging: 24, transport: 45, government: 18, entertainment: 36, other: 22 },
    businessByCategory: { retail: 86, food_service: 78, accommodation: 20, finance: 28, health_services: 20, education: 28, office: 95, personal_services: 32, auto_services: 34, manufacturing_craft: 22, other: 18 },
  },
  {
    id: 13,
    code: '00013',
    name: 'Phường Hoàng Mai',
    shortName: 'Hoàng Mai',
    unitType: 'phuong',
    areaKm2: 9.04,
    population: 98400,
    center: [105.8622, 20.9742],
    mockPolygon: '495,420 595,415 615,515 480,520',
    poiByCategory: { education: 40, health: 24, food: 124, shopping: 78, finance: 36, lodging: 18, transport: 46, government: 17, entertainment: 26, other: 19 },
    businessByCategory: { retail: 76, food_service: 88, accommodation: 14, finance: 30, health_services: 22, education: 34, office: 88, personal_services: 35, auto_services: 28, manufacturing_craft: 24, other: 16 },
  },
  {
    id: 14,
    code: '00014',
    name: 'Phường Hà Đông',
    shortName: 'Hà Đông',
    unitType: 'phuong',
    areaKm2: 9.0,
    population: 142500,
    center: [105.7745, 20.9712],
    mockPolygon: '235,430 330,435 355,530 225,525',
    poiByCategory: { education: 62, health: 34, food: 156, shopping: 112, finance: 52, lodging: 24, transport: 58, government: 24, entertainment: 39, other: 22 },
    businessByCategory: { retail: 110, food_service: 118, accommodation: 20, finance: 44, health_services: 32, education: 54, office: 132, personal_services: 48, auto_services: 26, manufacturing_craft: 18, other: 19 },
  },
  {
    id: 15,
    code: '00015',
    name: 'Phường Từ Liêm',
    shortName: 'Từ Liêm',
    unitType: 'phuong',
    areaKm2: 10.18,
    population: 119600,
    center: [105.7642, 21.0215],
    mockPolygon: '155,270 245,255 260,330 325,365 235,430 155,390',
    poiByCategory: { education: 49, health: 22, food: 146, shopping: 94, finance: 48, lodging: 36, transport: 56, government: 19, entertainment: 44, other: 21 },
    businessByCategory: { retail: 92, food_service: 108, accommodation: 32, finance: 42, health_services: 21, education: 44, office: 168, personal_services: 40, auto_services: 25, manufacturing_craft: 16, other: 18 },
  },
  {
    id: 16,
    code: '00052',
    name: 'Xã Đông Anh',
    shortName: 'Đông Anh',
    unitType: 'xa',
    areaKm2: 48.68,
    population: 118200,
    center: [105.8475, 21.1382],
    mockPolygon: '440,55 615,50 630,155 475,135',
    poiByCategory: { education: 44, health: 20, food: 82, shopping: 58, finance: 24, lodging: 16, transport: 38, government: 18, entertainment: 22, other: 18 },
    businessByCategory: { retail: 64, food_service: 58, accommodation: 14, finance: 20, health_services: 18, education: 26, office: 62, personal_services: 24, auto_services: 42, manufacturing_craft: 48, other: 16 },
  },
  {
    id: 17,
    code: '00053',
    name: 'Xã Gia Lâm',
    shortName: 'Gia Lâm',
    unitType: 'xa',
    areaKm2: 25.75,
    population: 91400,
    center: [105.9365, 21.0155],
    mockPolygon: '690,235 835,245 845,405 710,365',
    poiByCategory: { education: 38, health: 18, food: 94, shopping: 68, finance: 26, lodging: 18, transport: 40, government: 15, entertainment: 28, other: 15 },
    businessByCategory: { retail: 72, food_service: 68, accommodation: 15, finance: 22, health_services: 16, education: 30, office: 66, personal_services: 26, auto_services: 32, manufacturing_craft: 36, other: 14 },
  },
  {
    id: 18,
    code: '00054',
    name: 'Xã Thanh Trì',
    shortName: 'Thanh Trì',
    unitType: 'xa',
    areaKm2: 19.95,
    population: 79800,
    center: [105.8432, 20.9355],
    mockPolygon: '355,530 480,520 570,615 390,625',
    poiByCategory: { education: 32, health: 19, food: 74, shopping: 46, finance: 18, lodging: 10, transport: 34, government: 14, entertainment: 16, other: 14 },
    businessByCategory: { retail: 52, food_service: 54, accommodation: 8, finance: 14, health_services: 16, education: 22, office: 48, personal_services: 20, auto_services: 34, manufacturing_craft: 40, other: 12 },
  },
  {
    id: 19,
    code: '00055',
    name: 'Xã Hoài Đức',
    shortName: 'Hoài Đức',
    unitType: 'xa',
    areaKm2: 16.73,
    population: 68500,
    center: [105.7042, 21.0285],
    mockPolygon: '55,280 155,270 155,390 65,415',
    poiByCategory: { education: 28, health: 14, food: 66, shopping: 44, finance: 16, lodging: 8, transport: 28, government: 12, entertainment: 14, other: 12 },
    businessByCategory: { retail: 48, food_service: 46, accommodation: 6, finance: 12, health_services: 12, education: 20, office: 44, personal_services: 18, auto_services: 28, manufacturing_craft: 34, other: 10 },
  },
  {
    id: 20,
    code: '00056',
    name: 'Xã Sóc Sơn',
    shortName: 'Sóc Sơn',
    unitType: 'xa',
    areaKm2: 68.24,
    population: null, // Cố ý để 1 đơn vị thiếu dân số để minh họa xử lý dữ liệu thiếu minh bạch
    center: [105.8495, 21.2585],
    mockPolygon: '615,50 785,45 810,165 630,155',
    poiByCategory: { education: 30, health: 14, food: 58, shopping: 36, finance: 14, lodging: 22, transport: 32, government: 14, entertainment: 20, other: 16 },
    businessByCategory: { retail: 42, food_service: 40, accommodation: 18, finance: 12, health_services: 12, education: 18, office: 34, personal_services: 15, auto_services: 30, manufacturing_craft: 28, other: 11 },
  },
];

export const DEMO_ADMIN_UNITS: AdministrativeUnit[] = RAW_DEMO_UNITS.map((u) => {
  const poiCount = Object.values(u.poiByCategory).reduce((s, v) => s + v, 0);
  const businessCount = Object.values(u.businessByCategory).reduce((s, v) => s + v, 0);
  return {
    id: u.id,
    code: u.code,
    name: u.name,
    shortName: u.shortName,
    unitType: u.unitType,
    areaKm2: u.areaKm2,
    population: u.population,
    populationYear: u.population !== null ? 2025 : null,
    populationIsEstimated: false,
    populationDensity:
      u.population !== null ? Math.round((u.population / u.areaKm2) * 10) / 10 : null,
    poiCount,
    businessCount,
    poiDensity: Math.round((poiCount / u.areaKm2) * 10) / 10,
    businessDensity: Math.round((businessCount / u.areaKm2) * 10) / 10,
    center: u.center,
    mockPolygon: u.mockPolygon,
    legalBasis: 'Nghị quyết 1656/NQ-UBTVQH15',
    effectiveDate: '2025-07-01',
    isDemo: true,
    poiByCategory: u.poiByCategory,
    businessByCategory: u.businessByCategory,
  };
});

// Sinh danh sách điểm POI mẫu phân bố quanh tâm từng xã/phường để test bảng, lọc, bán kính 500m/1km/3km
const SAMPLE_POI_TEMPLATES: Array<{
  cat: string;
  catName: string;
  sub: string;
  names: string[];
}> = [
  { cat: 'education', catName: 'Giáo dục', sub: 'school', names: ['Trường THPT Chu Văn An', 'Trường THCS Trưng Vương', 'Đại học Quốc gia Hà Nội', 'Trường Tiểu học Dịch Vọng', 'Đại học Bách khoa Hà Nội'] },
  { cat: 'health', catName: 'Y tế', sub: 'hospital', names: ['Bệnh viện Hữu nghị Việt Đức', 'Phòng khám Đa khoa Trung tâm', 'Nhà thuốc Long Châu', 'Trạm Y tế Phường'] },
  { cat: 'food', catName: 'Ăn uống', sub: 'cafe', names: ['Highlands Coffee', 'Cà phê Giảng', 'Phúc Long Coffee & Tea', 'Nhà hàng Phở Thìn', 'Bún chả Hương Liên'] },
  { cat: 'shopping', catName: 'Mua sắm', sub: 'convenience', names: ['WinMart+', 'Circle K', 'TTTM Vincom Center', 'Siêu thị GO! Thăng Long', 'Chợ Đồng Xuân'] },
  { cat: 'finance', catName: 'Tài chính', sub: 'bank', names: ['Vietcombank Chi nhánh', 'BIDV Phòng giao dịch', 'Techcombank ATM', 'MB Bank'] },
  { cat: 'transport', catName: 'Giao thông', sub: 'bus_stop', names: ['Điểm trung chuyển Xe buýt', 'Ga Metro Cát Linh', 'Bến xe Mỹ Đình', 'Trạm BRT'] },
  { cat: 'lodging', catName: 'Lưu trú', sub: 'hotel', names: ['Khách sạn Metropole', 'Lotte Hotel Hanoi', 'Khách sạn Công Đoàn'] },
  { cat: 'government', catName: 'Hành chính', sub: 'office', names: ['UBND Phường', 'Trung tâm Phục vụ Hành chính công'] },
  { cat: 'entertainment', catName: 'Giải trí', sub: 'cinema', names: ['CGV Cinemas', 'Công viên Thống Nhất', 'Rạp chiếu phim Quốc gia'] },
];

export const DEMO_POIS: PoiItem[] = (() => {
  const list: PoiItem[] = [];
  let id = 1;
  DEMO_ADMIN_UNITS.forEach((unit, uIdx) => {
    SAMPLE_POI_TEMPLATES.forEach((tpl, tIdx) => {
      const name = tpl.names[(uIdx + tIdx) % tpl.names.length];
      const offsetLng = (((uIdx * 7 + tIdx * 13) % 11) - 5) * 0.0022;
      const offsetLat = (((uIdx * 11 + tIdx * 5) % 11) - 5) * 0.0018;
      list.push({
        id: id++,
        name: `${name} – ${unit.shortName}`,
        categoryCode: tpl.cat,
        categoryName: tpl.catName,
        subcategory: tpl.sub,
        address: `Số ${(uIdx + 1) * 12 + tIdx * 5}, ${unit.name}, TP. Hà Nội`,
        lng: Number((unit.center[0] + offsetLng).toFixed(5)),
        lat: Number((unit.center[1] + offsetLat).toFixed(5)),
        adminUnitId: unit.id,
        adminUnitName: unit.name,
        sourceName: 'DEMO (Phase 2)',
        collectedAt: '2026-12-18',
        isDemo: true,
      });
    });
  });
  return list;
})();

const SAMPLE_BIZ_TEMPLATES: Array<{
  cat: string;
  catName: string;
  entityType: 'registered_enterprise' | 'branch' | 'store' | 'business_location';
  names: string[];
}> = [
  { cat: 'food_service', catName: 'Dịch vụ ăn uống', entityType: 'business_location', names: ['Cà phê Cộng', 'Quán Cà phê Góc Phố', 'Nhà hàng Sen Tây Hồ', 'Trà sữa TocoToco'] },
  { cat: 'retail', catName: 'Bán lẻ', entityType: 'store', names: ['Cửa hàng tiện lợi GS25', 'Chuỗi thời trang Canifa', 'Siêu thị Mini Mart', 'Cửa hàng Mẹ & Bé'] },
  { cat: 'office', catName: 'Văn phòng – dịch vụ CM', entityType: 'registered_enterprise', names: ['Công ty TNHH Giải pháp Số Thủ Đô', 'Công ty CP Thương mại & Logistics Hà Nội', 'Văn phòng Tư vấn Kiến trúc Việt'] },
  { cat: 'health_services', catName: 'Y tế – dược', entityType: 'store', names: ['Nhà thuốc Pharmacity', 'Nhà thuốc An Khang', 'Phòng khám Nha khoa Quốc tế'] },
  { cat: 'education', catName: 'Giáo dục – đào tạo', entityType: 'branch', names: ['Trung tâm Anh ngữ Apollo', 'Học viện Công nghệ MindX', 'Trung tâm Toán tư duy'] },
  { cat: 'finance', catName: 'Tài chính – ngân hàng', entityType: 'branch', names: ['PGD Ngân hàng ACB', 'Chi nhánh VPBank', 'Công ty Chứng khoán SSI'] },
];

export const DEMO_BUSINESSES: BusinessItem[] = (() => {
  const list: BusinessItem[] = [];
  let id = 1;
  DEMO_ADMIN_UNITS.forEach((unit, uIdx) => {
    SAMPLE_BIZ_TEMPLATES.forEach((tpl, tIdx) => {
      const baseName = tpl.names[(uIdx + tIdx) % tpl.names.length];
      const offsetLng = (((uIdx * 9 + tIdx * 7) % 11) - 5) * 0.0024;
      const offsetLat = (((uIdx * 5 + tIdx * 13) % 11) - 5) * 0.002;
      list.push({
        id: id++,
        name: `${baseName} (${unit.shortName})`,
        taxCode:
          tpl.entityType === 'registered_enterprise'
            ? `010${String(8000000 + id * 137).slice(0, 7)}`
            : null,
        entityType: tpl.entityType,
        categoryCode: tpl.cat,
        categoryName: tpl.catName,
        address: `Tầng 1, số ${(tIdx + 1) * 24 + uIdx}, ${unit.name}, TP. Hà Nội`,
        lng: Number((unit.center[0] + offsetLng).toFixed(5)),
        lat: Number((unit.center[1] + offsetLat).toFixed(5)),
        adminUnitId: unit.id,
        adminUnitName: unit.name,
        sourceName: tpl.entityType === 'registered_enterprise' ? 'DEMO CSV mẫu' : 'DEMO (OSM mô phỏng)',
        collectedAt: '2026-12-18',
        verificationStatus: id % 4 === 0 ? 'verified' : 'unverified',
        isDemo: true,
      });
    });
  });
  return list;
})();

export const DEMO_ROADS: RoadSegment[] = [
  { id: 1, name: 'Đường Tràng Tiền', roadClass: 'main', adminUnitId: 1, lengthM: 720 },
  { id: 2, name: 'Đường Điện Biên Phủ', roadClass: 'main', adminUnitId: 3, lengthM: 1450 },
  { id: 3, name: 'Đường Xuân Thủy', roadClass: 'main', adminUnitId: 8, lengthM: 1620 },
  { id: 4, name: 'Đường Nguyễn Trãi', roadClass: 'main', adminUnitId: 10, lengthM: 3200 },
  { id: 5, name: 'Ngõ 68 Cầu Giấy', roadClass: 'alley', adminUnitId: 8, lengthM: 340 },
  { id: 6, name: 'Ngách 68/53 Cầu Giấy', roadClass: 'sub_alley', adminUnitId: 8, lengthM: 120 },
  { id: 7, name: 'Đường Quang Trung', roadClass: 'main', adminUnitId: 14, lengthM: 2850 },
  { id: 8, name: 'Đường Nguyễn Văn Cừ', roadClass: 'main', adminUnitId: 12, lengthM: 2400 },
];

export const DEMO_DATA_QUALITY: DataQualityRow[] = [
  {
    dataset: 'administrative_units',
    label: 'Địa giới 126 xã/phường (NQ 1656)',
    total: DEMO_ADMIN_UNITS.length,
    missingGeometry: 0,
    invalidGeometry: 0,
    outsideHanoi: 0,
    missingSource: 0,
    duplicates: 0,
    sourceName: 'DEMO Phase 2 (20/126 ĐVHC)',
    updatedAt: '2026-12-18',
    isDemo: true,
  },
  {
    dataset: 'roads',
    label: 'Đường phố, ngõ, ngách',
    total: DEMO_ROADS.length,
    missingGeometry: 0,
    invalidGeometry: 0,
    outsideHanoi: 0,
    missingSource: 0,
    duplicates: 0,
    sourceName: 'DEMO Phase 2',
    updatedAt: '2026-12-18',
    isDemo: true,
  },
  {
    dataset: 'pois',
    label: 'Điểm quan tâm (POI)',
    total: DEMO_POIS.length,
    missingGeometry: 0,
    invalidGeometry: 0,
    outsideHanoi: 0,
    missingSource: 0,
    duplicates: 0,
    sourceName: 'DEMO Phase 2',
    updatedAt: '2026-12-18',
    isDemo: true,
  },
  {
    dataset: 'population_statistics',
    label: 'Thống kê dân số',
    total: DEMO_ADMIN_UNITS.filter((u) => u.population !== null).length,
    missingGeometry: 0,
    invalidGeometry: 0,
    outsideHanoi: 0,
    missingSource: 0,
    duplicates: 0,
    sourceName: 'DEMO Phase 2 (1 đơn vị thiếu)',
    updatedAt: '2026-12-18',
    isDemo: true,
  },
  {
    dataset: 'businesses',
    label: 'Doanh nghiệp & Địa điểm KD',
    total: DEMO_BUSINESSES.length,
    missingGeometry: 0,
    invalidGeometry: 0,
    outsideHanoi: 0,
    missingSource: 0,
    duplicates: 0,
    sourceName: 'DEMO Phase 2',
    updatedAt: '2026-12-18',
    isDemo: true,
  },
];
