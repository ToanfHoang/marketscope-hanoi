export type UnitType = 'phuong' | 'xa';

export type EntityType =
  | 'registered_enterprise'
  | 'branch'
  | 'store'
  | 'business_location';

export type VerificationStatus = 'unverified' | 'verified' | 'rejected';

export interface DataSource {
  id: number;
  code: string;
  name: string;
  url: string;
  dataType: 'boundary' | 'road' | 'poi' | 'population' | 'business' | 'other';
  publisher: string;
  license: string;
  collectedAt: string | null;
  referenceYear: number | null;
  limitations: string;
  description: string;
  isDemo?: boolean;
}

export interface AdministrativeUnit {
  id: number;
  code: string;
  name: string;
  shortName: string;
  unitType: UnitType;
  areaKm2: number | null;
  population: number | null;
  populationYear: number | null;
  populationIsEstimated?: boolean;
  populationDensity: number | null;
  poiCount: number;
  businessCount: number;
  poiDensity: number | null;
  businessDensity: number | null;
  center: [number, number]; // [lng, lat]
  // Tọa độ mô phỏng cho khung bản đồ Phase 2 (0-1000 x 0-700)
  mockPolygon?: string;
  legalBasis: string;
  effectiveDate: string;
  legacyDescription?: string | null;
  isDemo: boolean;
  poiByCategory?: Record<string, number>;
  businessByCategory?: Record<string, number>;
}

export interface PoiCategory {
  id: number;
  code: string;
  nameVi: string;
  color: string;
  icon: string;
  count?: number;
}

export interface PoiItem {
  id: number;
  name: string;
  categoryCode: string;
  categoryName: string;
  subcategory: string;
  address: string;
  lat: number;
  lng: number;
  adminUnitId: number;
  adminUnitName: string;
  sourceName: string;
  collectedAt: string;
  isDemo: boolean;
}

export interface BusinessCategory {
  id: number;
  code: string;
  nameVi: string;
  vsicSection: string | null;
  color: string;
  count?: number;
}

export interface BusinessItem {
  id: number;
  name: string;
  taxCode: string | null;
  entityType: EntityType;
  categoryCode: string;
  categoryName: string;
  address: string;
  lat: number;
  lng: number;
  adminUnitId: number;
  adminUnitName: string;
  sourceName: string;
  collectedAt: string;
  verificationStatus: VerificationStatus;
  isDemo: boolean;
}

export interface RoadSegment {
  id: number;
  name: string;
  roadClass: 'main' | 'secondary' | 'local' | 'alley' | 'sub_alley';
  adminUnitId: number;
  lengthM: number;
}

export type BusinessFocusType =
  | 'convenience_store'
  | 'cafe'
  | 'restaurant'
  | 'pharmacy'
  | 'education_center'
  | 'fashion'
  | 'custom';

export interface ScoringCriterionWeight {
  criterion: string;
  label: string;
  weight: number; // 0-100, tổng = 100
  direction: 'positive' | 'negative';
}

export interface CriterionBreakdown {
  criterion: string;
  label: string;
  raw: number | null;
  normalized: number | null;
  weight: number;
  weighted: number | null;
  direction: 'positive' | 'negative';
  missing: boolean;
  constantNote?: boolean;
}

export interface ScoredUnitResult {
  adminUnitId: number;
  code: string;
  name: string;
  shortName: string;
  unitType: UnitType;
  rank: number | null;
  totalScore: number | null;
  missingCount: number;
  breakdown: CriterionBreakdown[];
  explanation: string;
}

export interface SavedScenario {
  id: string;
  name: string;
  businessType: BusinessFocusType;
  customLabel?: string;
  createdAt: string;
  weights: ScoringCriterionWeight[];
  top5: ScoredUnitResult[];
  isDemo: boolean;
}

export interface DataQualityRow {
  dataset: string;
  label: string;
  total: number;
  missingGeometry: number;
  invalidGeometry: number;
  outsideHanoi: number;
  missingSource: number;
  duplicates: number;
  sourceName: string;
  updatedAt: string;
  isDemo: boolean;
}
