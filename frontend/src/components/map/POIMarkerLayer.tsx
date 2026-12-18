import { useEffect } from 'react';
import type { GeoJSONSource, Map as WeMapInstance, MapMouseEvent } from 'wemap-gl-js';
import type { PoiItem } from '@/types';
import { poisToGeoJson } from '@/utils/geojson';

const POI_SOURCE_ID = 'ms-pois-source';
const POI_CLUSTER_LAYER_ID = 'ms-pois-clusters';
const POI_CLUSTER_COUNT_ID = 'ms-pois-cluster-count';
const POI_UNCLUSTERED_ID = 'ms-pois-unclustered';

/**
 * Lớp POI trên WeMap GL JS tích hợp Clustering gốc (Supercluster).
 * - Khi zoom out: gom các POI gần nhau thành vòng tròn hiển thị số lượng điểm.
 * - Khi click vào cluster: tự động zoom vào để tách cluster (`getClusterExpansionZoom`).
 * - Khi click vào điểm đơn lẻ: mở popup & bảng chi tiết POI.
 */
export function POIMarkerLayer({
  map,
  mapReady,
  pois,
  visible,
  clusteringEnabled,
  onSelectPoi,
}: {
  map: WeMapInstance | null;
  mapReady: boolean;
  pois: PoiItem[];
  visible: boolean;
  clusteringEnabled: boolean;
  onSelectPoi: (poi: PoiItem) => void;
}) {
  useEffect(() => {
    if (!map || !mapReady) return;
    const geojson = poisToGeoJson(pois);

    // Xóa source/layer cũ nếu người dùng bật/tắt chế độ clustering
    [POI_CLUSTER_COUNT_ID, POI_CLUSTER_LAYER_ID, POI_UNCLUSTERED_ID].forEach((id) => {
      if (map.getLayer(id)) map.removeLayer(id);
    });
    if (map.getSource(POI_SOURCE_ID)) map.removeSource(POI_SOURCE_ID);

    map.addSource(POI_SOURCE_ID, {
      type: 'geojson',
      data: geojson,
      cluster: clusteringEnabled,
      clusterMaxZoom: 14,
      clusterRadius: 48,
    });

    if (clusteringEnabled) {
      map.addLayer({
        id: POI_CLUSTER_LAYER_ID,
        type: 'circle',
        source: POI_SOURCE_ID,
        filter: ['has', 'point_count'],
        paint: {
          'circle-color': [
            'step',
            ['get', 'point_count'],
            '#3B82F6',
            15,
            '#2563EB',
            40,
            '#0F2747',
          ],
          'circle-radius': ['step', ['get', 'point_count'], 15, 15, 20, 40, 25],
          'circle-stroke-width': 2,
          'circle-stroke-color': '#FFFFFF',
        },
      });

      map.addLayer({
        id: POI_CLUSTER_COUNT_ID,
        type: 'symbol',
        source: POI_SOURCE_ID,
        filter: ['has', 'point_count'],
        layout: {
          'text-field': ['get', 'point_count_abbreviated'],
          'text-size': 11,
        },
        paint: {
          'text-color': '#FFFFFF',
        },
      });
    }

    map.addLayer({
      id: POI_UNCLUSTERED_ID,
      type: 'circle',
      source: POI_SOURCE_ID,
      filter: clusteringEnabled ? ['!', ['has', 'point_count']] : ['all'],
      paint: {
        'circle-color': ['get', 'color'],
        'circle-radius': 6,
        'circle-stroke-width': 1.5,
        'circle-stroke-color': '#FFFFFF',
      },
    });

    const vis = visible ? 'visible' : 'none';
    [POI_CLUSTER_LAYER_ID, POI_CLUSTER_COUNT_ID, POI_UNCLUSTERED_ID].forEach((id) => {
      if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', vis);
    });
  }, [map, mapReady, pois, visible, clusteringEnabled]);

  // Sự kiện click vào cluster (zoom vào) & click vào điểm POI
  useEffect(() => {
    if (!map || !mapReady) return;

    const handleClusterClick = (e: MapMouseEvent) => {
      const feature = e.features?.[0];
      const clusterId = feature?.properties?.cluster_id;
      const geom = feature?.geometry;
      if (clusterId === undefined || !geom || geom.type !== 'Point') return;
      const coords = geom.coordinates as [number, number];
      const source = map.getSource(POI_SOURCE_ID) as GeoJSONSource | undefined;
      source?.getClusterExpansionZoom(Number(clusterId), (err, zoom) => {
        if (err || zoom === undefined || zoom === null) return;
        map.easeTo({ center: coords, zoom });
      });
    };

    const handlePoiClick = (e: MapMouseEvent) => {
      const id = e.features?.[0]?.properties?.id;
      if (!id) return;
      const found = pois.find((p) => p.id === Number(id));
      if (found) onSelectPoi(found);
    };

    const cursorPointer = () => {
      map.getCanvas().style.cursor = 'pointer';
    };
    const cursorDefault = () => {
      map.getCanvas().style.cursor = '';
    };

    if (map.getLayer(POI_CLUSTER_LAYER_ID)) {
      map.on('click', POI_CLUSTER_LAYER_ID, handleClusterClick);
      map.on('mouseenter', POI_CLUSTER_LAYER_ID, cursorPointer);
      map.on('mouseleave', POI_CLUSTER_LAYER_ID, cursorDefault);
    }
    if (map.getLayer(POI_UNCLUSTERED_ID)) {
      map.on('click', POI_UNCLUSTERED_ID, handlePoiClick);
      map.on('mouseenter', POI_UNCLUSTERED_ID, cursorPointer);
      map.on('mouseleave', POI_UNCLUSTERED_ID, cursorDefault);
    }

    return () => {
      map.off('click', POI_CLUSTER_LAYER_ID, handleClusterClick);
      map.off('mouseenter', POI_CLUSTER_LAYER_ID, cursorPointer);
      map.off('mouseleave', POI_CLUSTER_LAYER_ID, cursorDefault);
      map.off('click', POI_UNCLUSTERED_ID, handlePoiClick);
      map.off('mouseenter', POI_UNCLUSTERED_ID, cursorPointer);
      map.off('mouseleave', POI_UNCLUSTERED_ID, cursorDefault);
    };
  }, [map, mapReady, pois, clusteringEnabled, onSelectPoi]);

  return null;
}
