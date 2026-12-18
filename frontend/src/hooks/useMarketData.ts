import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';

export function useDashboardSummary() {
  return useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: () => api.getDashboardSummary(),
  });
}

export function useAdminUnits() {
  return useQuery({
    queryKey: ['admin-units'],
    queryFn: () => api.getAdminUnits(),
    staleTime: 5 * 60_000,
  });
}

export function useAdminUnitsGeoJson() {
  return useQuery({
    queryKey: ['admin-units-geojson'],
    queryFn: () => api.getAdminUnitsGeoJson(),
    staleTime: 10 * 60_000,
  });
}

export function useRoadsGeoJson(enabled: boolean) {
  return useQuery({
    queryKey: ['roads-geojson'],
    queryFn: () => api.getRoadsGeoJson(12, 1800),
    enabled,
    staleTime: 10 * 60_000,
  });
}

export function usePoiCategories() {
  return useQuery({
    queryKey: ['poi-categories'],
    queryFn: () => api.getPoiCategories(),
    staleTime: 5 * 60_000,
  });
}

export function useBusinessCategories() {
  return useQuery({
    queryKey: ['business-categories'],
    queryFn: () => api.getBusinessCategories(),
    staleTime: 5 * 60_000,
  });
}

export function useDataSources() {
  return useQuery({
    queryKey: ['data-sources'],
    queryFn: () => api.getDataSources(),
    staleTime: 5 * 60_000,
  });
}

export function useDataQuality() {
  return useQuery({
    queryKey: ['data-quality'],
    queryFn: () => api.getDataQuality(),
    staleTime: 60_000,
  });
}

export function useScenarios() {
  return useQuery({
    queryKey: ['scenarios'],
    queryFn: () => api.getScenarios(),
  });
}
