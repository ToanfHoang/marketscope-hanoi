import type { FeatureCollection, LineString, Polygon } from 'geojson';
import type {
  AdministrativeUnit,
  BusinessCategory,
  BusinessItem,
  DataQualityRow,
  DataSource,
  PoiCategory,
  PoiItem,
  SavedScenario,
  ScoredUnitResult,
  ScoringCriterionWeight,
} from '@/types';
import type { BufferAnalysisResult } from '@/components/map/AreaDetailPanel';

const API_BASE =
  (import.meta.env.VITE_API_BASE_URL ?? '').trim() ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:4000/api');

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
    isDemo?: boolean;
    storageMode?: 'postgis' | 'local_real_files';
    updatedAt?: string;
  };
  error?: { code: string; message: string };
}

async function request<T>(path: string, init?: RequestInit): Promise<ApiEnvelope<T>> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      ...(init?.body && !(init.body instanceof FormData)
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...init?.headers,
    },
    ...init,
  });
  const json = (await res.json()) as ApiEnvelope<T>;
  if (!res.ok || !json.success) {
    throw new Error(json.error?.message || `Lỗi API (HTTP ${res.status})`);
  }
  return json;
}

export interface DashboardSummaryData {
  kpis: {
    totalAreaKm2: number;
    totalPopulation: number;
    populationYear: number;
    totalUnits: number;
    phuongCount: number;
    xaCount: number;
    totalPois: number;
    totalBusinesses: number;
    avgPopulationDensity: number | null;
  };
  charts: {
    populationTop10: Array<{ name: string; population: number }>;
    poiByCategory: Array<{ code: string; name: string; color: string; count: number }>;
    businessByCategory: Array<{ code: string; name: string; color: string; count: number }>;
    top5Population: Array<{ id: number; name: string; shortName: string; value: number }>;
    top5Businesses: Array<{ id: number; name: string; shortName: string; value: number }>;
  };
  insights: Array<{ title: string; detail: string }>;
}

export const api = {
  getDashboardSummary: () => request<DashboardSummaryData>('/dashboard/summary'),

  searchAll: (q: string) =>
    request<{
      units: Array<{ type: 'unit'; id: number; code: string; label: string; sub: string; center: [number, number] }>;
      pois: Array<{ type: 'poi'; id: number; label: string; sub: string; center: [number, number] }>;
      businesses: Array<{ type: 'business'; id: number; label: string; sub: string; center: [number, number] }>;
      roads: Array<{ type: 'road'; id: number; label: string; sub: string; center: [number, number] }>;
    }>(`/search?q=${encodeURIComponent(q)}&limit=5`),

  getAdminUnits: () => request<AdministrativeUnit[]>('/administrative-units?limit=200'),

  getAdminUnitsGeoJson: () =>
    request<FeatureCollection<Polygon>>('/administrative-units?format=geojson'),

  getRoadsGeoJson: (zoom = 12, limit = 1500) =>
    request<FeatureCollection<LineString>>(`/roads?zoom=${zoom}&limit=${limit}`),

  getPoiCategories: () => request<PoiCategory[]>('/pois/categories'),

  getPois: (params: {
    page?: number;
    limit?: number;
    category?: string;
    adminUnitId?: number | 'all';
    search?: string;
  }) => {
    const qs = new URLSearchParams();
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    if (params.category && params.category !== 'all') qs.set('category', params.category);
    if (params.adminUnitId && params.adminUnitId !== 'all')
      qs.set('adminUnitId', String(params.adminUnitId));
    if (params.search?.trim()) qs.set('search', params.search.trim());
    return request<PoiItem[]>(`/pois?${qs.toString()}`);
  },

  getAllPoisForMap: (category = 'all') => {
    const qs = new URLSearchParams({ limit: '12000', page: '1' });
    if (category !== 'all') qs.set('category', category);
    return request<PoiItem[]>(`/pois?${qs.toString()}`);
  },

  getBusinessCategories: () => request<BusinessCategory[]>('/businesses/categories'),

  getBusinesses: (params: {
    page?: number;
    limit?: number;
    category?: string;
    entityType?: string;
    adminUnitId?: number | 'all';
    search?: string;
  }) => {
    const qs = new URLSearchParams();
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    if (params.category && params.category !== 'all') qs.set('category', params.category);
    if (params.entityType && params.entityType !== 'all') qs.set('entityType', params.entityType);
    if (params.adminUnitId && params.adminUnitId !== 'all')
      qs.set('adminUnitId', String(params.adminUnitId));
    if (params.search?.trim()) qs.set('search', params.search.trim());
    return request<BusinessItem[]>(`/businesses?${qs.toString()}`);
  },

  getAllBusinessesForMap: () => request<BusinessItem[]>('/businesses?limit=8000&page=1'),

  getNearbyAnalysis: (lng: number, lat: number, radius: number) =>
    request<BufferAnalysisResult>(`/analysis/nearby?lng=${lng}&lat=${lat}&radius=${radius}`),

  runScoreAnalysis: (businessType: string, weights: ScoringCriterionWeight[]) =>
    request<{
      businessType: string;
      analyzedAt: string;
      totalUnits: number;
      top5: ScoredUnitResult[];
      results: ScoredUnitResult[];
    }>('/analysis/score', {
      method: 'POST',
      body: JSON.stringify({ businessType, weights }),
    }),

  getScenarios: () => request<SavedScenario[]>('/scenarios'),

  createScenario: (payload: {
    name: string;
    businessType: string;
    customLabel?: string;
    weights: ScoringCriterionWeight[];
  }) =>
    request<SavedScenario>('/scenarios', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteScenario: (id: string) =>
    request<{ deleted: boolean; id: string }>(`/scenarios/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getDataSources: () => request<DataSource[]>('/data-sources'),

  getDataQuality: () =>
    request<{ rows: DataQualityRow[]; validationReport: Record<string, unknown> | null }>(
      '/data-quality'
    ),

  uploadImportFile: (file: File, dataset: string) => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('dataset', dataset);
    return request<{
      fileName: string;
      totalRows: number;
      validRows: number;
      errorCount: number;
      errors: Array<{ row: number; message: string }>;
    }>('/import', { method: 'POST', body: fd });
  },

  exportCsvUrl: (dataset: 'administrative_units' | 'pois' | 'businesses') =>
    `${API_BASE}/export/csv?dataset=${dataset}`,
};
