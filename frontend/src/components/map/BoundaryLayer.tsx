import { useEffect } from 'react';
import type { FeatureCollection, Polygon } from 'geojson';
import type { GeoJSONSource, Map as WeMapInstance, MapMouseEvent } from 'wemap-gl-js';
import type { AdministrativeUnit } from '@/types';
import { unitsToGeoJson } from '@/utils/geojson';

export const ADMIN_SOURCE_ID = 'ms-admin-units-source';
export const ADMIN_FILL_LAYER_ID = 'ms-admin-units-fill';
export const ADMIN_LINE_LAYER_ID = 'ms-admin-units-outline';
export const ADMIN_HIGHLIGHT_LAYER_ID = 'ms-admin-units-highlight';
export const ADMIN_LABEL_LAYER_ID = 'ms-admin-units-label';

/**
 * Lớp ranh giới hành chính xã/phường trên WeMap GL JS.
 * - Thêm GeoJSON source chứa polygon các xã/phường.
 * - Vẽ 4 layer: nền (fill), viền (line), viền nổi bật khi chọn (highlight), nhãn tên (symbol).
 */
export function BoundaryLayer({
  map,
  mapReady,
  units,
  adminUnitsGeoJson,
  visible,
  choroplethEnabled,
  selectedUnitId,
  customFillByUnitId,
  onSelectUnit,
}: {
  map: WeMapInstance | null;
  mapReady: boolean;
  units: AdministrativeUnit[];
  adminUnitsGeoJson?: FeatureCollection<Polygon> | null;
  visible: boolean;
  choroplethEnabled: boolean;
  selectedUnitId: number | null;
  customFillByUnitId?: Record<number, string>;
  onSelectUnit: (unit: AdministrativeUnit) => void;
}) {
  useEffect(() => {
    if (!map || !mapReady) return;

    // Ưu tiên ranh giới GeoJSON thật 126 xã/phường từ Backend; bổ sung customFill nếu có
    const geojson: FeatureCollection<Polygon> = adminUnitsGeoJson
      ? {
          type: 'FeatureCollection',
          features: adminUnitsGeoJson.features.map((f) => {
            const id = Number(f.properties?.id ?? f.id);
            return {
              ...f,
              properties: {
                ...f.properties,
                customFill: customFillByUnitId?.[id] ?? '',
              },
            };
          }),
        }
      : unitsToGeoJson(units, customFillByUnitId);
    const existing = map.getSource(ADMIN_SOURCE_ID) as GeoJSONSource | undefined;

    if (!existing) {
      map.addSource(ADMIN_SOURCE_ID, {
        type: 'geojson',
        data: geojson,
      });

      map.addLayer({
        id: ADMIN_FILL_LAYER_ID,
        type: 'fill',
        source: ADMIN_SOURCE_ID,
        paint: {
          'fill-color': [
            'case',
            ['==', ['get', 'unitType'], 'phuong'],
            '#DBEAFE',
            '#ECFDF5',
          ],
          'fill-opacity': 0.52,
        },
      });

      map.addLayer({
        id: ADMIN_LINE_LAYER_ID,
        type: 'line',
        source: ADMIN_SOURCE_ID,
        paint: {
          'line-color': '#0F2747',
          'line-width': 1.4,
        },
      });

      map.addLayer({
        id: ADMIN_HIGHLIGHT_LAYER_ID,
        type: 'line',
        source: ADMIN_SOURCE_ID,
        filter: ['==', ['get', 'id'], -1],
        paint: {
          'line-color': '#0891B2',
          'line-width': 3.5,
        },
      });

      map.addLayer({
        id: ADMIN_LABEL_LAYER_ID,
        type: 'symbol',
        source: ADMIN_SOURCE_ID,
        layout: {
          'text-field': ['get', 'shortName'],
          'text-size': 11,
          'text-anchor': 'center',
        },
        paint: {
          'text-color': '#0F172A',
          'text-halo-color': '#FFFFFF',
          'text-halo-width': 1.5,
        },
      });
    } else {
      existing.setData(geojson);
    }

    const showBoundary = visible || choroplethEnabled || Boolean(customFillByUnitId);
    const vis = showBoundary ? 'visible' : 'none';
    [ADMIN_FILL_LAYER_ID, ADMIN_LINE_LAYER_ID, ADMIN_HIGHLIGHT_LAYER_ID, ADMIN_LABEL_LAYER_ID].forEach(
      (id) => {
        if (map.getLayer(id)) {
          map.setLayoutProperty(id, 'visibility', vis);
        }
      }
    );

    if (map.getLayer(ADMIN_FILL_LAYER_ID) && customFillByUnitId) {
      map.setPaintProperty(ADMIN_FILL_LAYER_ID, 'fill-color', [
        'case',
        ['!=', ['get', 'customFill'], ''],
        ['get', 'customFill'],
        '#E2E8F0',
      ]);
      map.setPaintProperty(ADMIN_FILL_LAYER_ID, 'fill-opacity', 0.72);
    } else if (map.getLayer(ADMIN_FILL_LAYER_ID) && !choroplethEnabled) {
      map.setPaintProperty(ADMIN_FILL_LAYER_ID, 'fill-color', [
        'case',
        ['==', ['get', 'unitType'], 'phuong'],
        '#DBEAFE',
        '#ECFDF5',
      ]);
      map.setPaintProperty(ADMIN_FILL_LAYER_ID, 'fill-opacity', 0.45);
    }
  }, [map, mapReady, units, adminUnitsGeoJson, visible, choroplethEnabled, customFillByUnitId]);

  // Highlight xã/phường đang được chọn
  useEffect(() => {
    if (!map || !mapReady || !map.getLayer(ADMIN_HIGHLIGHT_LAYER_ID)) return;
    map.setFilter(ADMIN_HIGHLIGHT_LAYER_ID, ['==', ['get', 'id'], selectedUnitId ?? -1]);
  }, [map, mapReady, selectedUnitId]);

  // Bắt sự kiện click vào polygon xã/phường
  useEffect(() => {
    if (!map || !mapReady) return;
    const handleClick = (e: MapMouseEvent) => {
      const id = e.features?.[0]?.properties?.id;
      if (!id) return;
      const found = units.find((u) => u.id === Number(id));
      if (found) onSelectUnit(found);
    };
    const handleEnter = () => {
      map.getCanvas().style.cursor = 'pointer';
    };
    const handleLeave = () => {
      map.getCanvas().style.cursor = '';
    };

    map.on('click', ADMIN_FILL_LAYER_ID, handleClick);
    map.on('mouseenter', ADMIN_FILL_LAYER_ID, handleEnter);
    map.on('mouseleave', ADMIN_FILL_LAYER_ID, handleLeave);

    return () => {
      map.off('click', ADMIN_FILL_LAYER_ID, handleClick);
      map.off('mouseenter', ADMIN_FILL_LAYER_ID, handleEnter);
      map.off('mouseleave', ADMIN_FILL_LAYER_ID, handleLeave);
    };
  }, [map, mapReady, units, onSelectUnit]);

  return null;
}
