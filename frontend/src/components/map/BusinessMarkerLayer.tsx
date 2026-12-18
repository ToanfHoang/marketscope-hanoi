import { useEffect } from 'react';
import type { GeoJSONSource, Map as WeMapInstance, MapMouseEvent } from 'wemap-gl-js';
import type { BusinessItem } from '@/types';
import { businessesToGeoJson } from '@/utils/geojson';

const BIZ_SOURCE_ID = 'ms-businesses-source';
const BIZ_CLUSTER_ID = 'ms-businesses-clusters';
const BIZ_CLUSTER_COUNT_ID = 'ms-businesses-cluster-count';
const BIZ_POINT_ID = 'ms-businesses-points';

/**
 * Lớp Doanh nghiệp / Địa điểm kinh doanh trên WeMap GL JS (có gom cụm điểm).
 */
export function BusinessMarkerLayer({
  map,
  mapReady,
  businesses,
  visible,
  onSelectBusiness,
}: {
  map: WeMapInstance | null;
  mapReady: boolean;
  businesses: BusinessItem[];
  visible: boolean;
  onSelectBusiness: (biz: BusinessItem) => void;
}) {
  useEffect(() => {
    if (!map || !mapReady) return;
    const geojson = businessesToGeoJson(businesses);
    const existing = map.getSource(BIZ_SOURCE_ID) as GeoJSONSource | undefined;

    if (!existing) {
      map.addSource(BIZ_SOURCE_ID, {
        type: 'geojson',
        data: geojson,
        cluster: true,
        clusterMaxZoom: 14,
        clusterRadius: 44,
      });

      map.addLayer({
        id: BIZ_CLUSTER_ID,
        type: 'circle',
        source: BIZ_SOURCE_ID,
        filter: ['has', 'point_count'],
        paint: {
          'circle-color': '#EA580C',
          'circle-radius': ['step', ['get', 'point_count'], 14, 15, 19, 40, 24],
          'circle-stroke-width': 2,
          'circle-stroke-color': '#FFFFFF',
        },
      });

      map.addLayer({
        id: BIZ_CLUSTER_COUNT_ID,
        type: 'symbol',
        source: BIZ_SOURCE_ID,
        filter: ['has', 'point_count'],
        layout: {
          'text-field': ['get', 'point_count_abbreviated'],
          'text-size': 11,
        },
        paint: { 'text-color': '#FFFFFF' },
      });

      map.addLayer({
        id: BIZ_POINT_ID,
        type: 'circle',
        source: BIZ_SOURCE_ID,
        filter: ['!', ['has', 'point_count']],
        paint: {
          'circle-color': '#EA580C',
          'circle-radius': 5.5,
          'circle-stroke-width': 1.5,
          'circle-stroke-color': '#FFFFFF',
        },
      });
    } else {
      existing.setData(geojson);
    }

    const vis = visible ? 'visible' : 'none';
    [BIZ_CLUSTER_ID, BIZ_CLUSTER_COUNT_ID, BIZ_POINT_ID].forEach((id) => {
      if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', vis);
    });
  }, [map, mapReady, businesses, visible]);

  useEffect(() => {
    if (!map || !mapReady) return;
    const handleClick = (e: MapMouseEvent) => {
      const id = e.features?.[0]?.properties?.id;
      if (!id) return;
      const found = businesses.find((b) => b.id === Number(id));
      if (found) onSelectBusiness(found);
    };
    const handleClusterClick = (e: MapMouseEvent) => {
      const feature = e.features?.[0];
      const clusterId = feature?.properties?.cluster_id;
      const geom = feature?.geometry;
      if (clusterId === undefined || !geom || geom.type !== 'Point') return;
      const coords = geom.coordinates as [number, number];
      const source = map.getSource(BIZ_SOURCE_ID) as GeoJSONSource | undefined;
      source?.getClusterExpansionZoom(Number(clusterId), (err, zoom) => {
        if (err || zoom === undefined || zoom === null) return;
        map.easeTo({ center: coords, zoom });
      });
    };

    map.on('click', BIZ_POINT_ID, handleClick);
    map.on('click', BIZ_CLUSTER_ID, handleClusterClick);
    return () => {
      map.off('click', BIZ_POINT_ID, handleClick);
      map.off('click', BIZ_CLUSTER_ID, handleClusterClick);
    };
  }, [map, mapReady, businesses, onSelectBusiness]);

  return null;
}
