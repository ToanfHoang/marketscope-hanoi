import { useEffect } from 'react';
import type { Map as WeMapInstance } from 'wemap-gl-js';
import { ADMIN_FILL_LAYER_ID } from './BoundaryLayer';

/**
 * Lớp Choropleth mật độ dân số trên WeMap GL JS.
 * Dùng biểu thức `step` (WeMap/Mapbox Style Expression) để tô 5 bậc xanh lam
 * theo thuộc tính `populationDensity` của từng xã/phường; thiếu dữ liệu (< 0) tô màu xám nhạt.
 */
export function PopulationChoropleth({
  map,
  mapReady,
  enabled,
  hasCustomFill,
}: {
  map: WeMapInstance | null;
  mapReady: boolean;
  enabled: boolean;
  hasCustomFill?: boolean;
}) {
  useEffect(() => {
    if (!map || !mapReady || !enabled || hasCustomFill) return;
    if (!map.getLayer(ADMIN_FILL_LAYER_ID)) return;

    map.setPaintProperty(ADMIN_FILL_LAYER_ID, 'fill-color', [
      'step',
      ['get', 'populationDensity'],
      '#E2E8F0', // < 0 (thiếu dữ liệu dân số)
      0,
      '#EFF6FF',
      5000,
      '#BFDBFE',
      15000,
      '#60A5FA',
      25000,
      '#2563EB',
      35000,
      '#1E3A8A',
    ]);
    map.setPaintProperty(ADMIN_FILL_LAYER_ID, 'fill-opacity', 0.72);
  }, [map, mapReady, enabled, hasCustomFill]);

  return null;
}
