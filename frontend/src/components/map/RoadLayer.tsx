import { useEffect } from 'react';
import type { FeatureCollection, LineString } from 'geojson';
import type { GeoJSONSource, Map as WeMapInstance } from 'wemap-gl-js';
import type { AdministrativeUnit, RoadSegment } from '@/types';
import { roadsToGeoJson } from '@/utils/geojson';

const ROAD_SOURCE_ID = 'ms-roads-source';
const ROAD_LAYER_ID = 'ms-roads-line';

/**
 * Lớp đường phố, ngõ, ngách trên WeMap GL JS.
 * Phân biệt nét vẽ giữa đường chính (main), đường phụ và ngõ/ngách (alley/sub_alley).
 */
export function RoadLayer({
  map,
  mapReady,
  roads,
  roadsGeoJson,
  units,
  visible,
}: {
  map: WeMapInstance | null;
  mapReady: boolean;
  roads: RoadSegment[];
  roadsGeoJson?: FeatureCollection<LineString> | null;
  units: AdministrativeUnit[];
  visible: boolean;
}) {
  useEffect(() => {
    if (!map || !mapReady) return;
    const geojson = roadsGeoJson ?? roadsToGeoJson(roads, units);
    const existing = map.getSource(ROAD_SOURCE_ID) as GeoJSONSource | undefined;

    if (!existing) {
      map.addSource(ROAD_SOURCE_ID, { type: 'geojson', data: geojson });
      map.addLayer({
        id: ROAD_LAYER_ID,
        type: 'line',
        source: ROAD_SOURCE_ID,
        paint: {
          'line-color': [
            'match',
            ['get', 'roadClass'],
            'main',
            '#334155',
            'alley',
            '#94A3B8',
            'sub_alley',
            '#CBD5E1',
            '#64748B',
          ],
          'line-width': [
            'match',
            ['get', 'roadClass'],
            'main',
            3,
            'secondary',
            2.2,
            1.4,
          ],
        },
      });
    } else {
      existing.setData(geojson);
    }

    if (map.getLayer(ROAD_LAYER_ID)) {
      map.setLayoutProperty(ROAD_LAYER_ID, 'visibility', visible ? 'visible' : 'none');
    }
  }, [map, mapReady, roads, roadsGeoJson, units, visible]);

  return null;
}
