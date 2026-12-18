import { useCallback, useEffect, useRef, useState } from 'react';
import type { FeatureCollection, LineString, Polygon } from 'geojson';
import wemapgl, { type GeoJSONSource, type Map as WeMapInstance } from 'wemap-gl-js';
import 'wemap-gl-js/dist/wemap-gl.css';
import { RotateCcw } from 'lucide-react';
import type { AdministrativeUnit, BusinessItem, PoiItem, RoadSegment } from '@/types';
import { createBufferCircleGeoJson } from '@/utils/geojson';
import { BoundaryLayer } from './BoundaryLayer';
import { BusinessMarkerLayer } from './BusinessMarkerLayer';
import type { MapLayersState } from './MapLayerControl';
import { MapErrorState } from './MapErrorState';
import { MapLegend } from './MapLegend';
import { MapLoadingState } from './MapLoadingState';
import { MapPopup, type PopupTarget } from './MapPopup';
import { POIMarkerLayer } from './POIMarkerLayer';
import { PopulationChoropleth } from './PopulationChoropleth';
import { RoadLayer } from './RoadLayer';

const HANOI_CENTER: [number, number] = [105.8342, 21.0278];
const BUFFER_SOURCE_ID = 'ms-buffer-circle-source';
const BUFFER_FILL_ID = 'ms-buffer-circle-fill';
const BUFFER_LINE_ID = 'ms-buffer-circle-line';

/**
 * Component bản đồ trung tâm sử dụng WeMap GL JS (https://wemap.vn · docs.wemap.asia).
 * - Đọc token từ biến môi trường `VITE_WEMAP_TOKEN` (tuyệt đối không hardcode).
 * - Tự động zoom về phạm vi Thành phố Hà Nội.
 * - Phủ 5 lớp dữ liệu GeoJSON của MarketScope lên bản đồ nền WeMap:
 *   Ranh giới xã/phường, Đường phố, POI (có clustering), Choropleth dân số, Doanh nghiệp.
 * - Fallback minh bạch: nếu thiếu token hoặc WeMap lỗi (401/mất mạng), hiển thị MapErrorState
 *   mà không làm sập trang và không âm thầm thay bằng dịch vụ bản đồ khác.
 */
export function MarketMap({
  units,
  adminUnitsGeoJson,
  pois,
  businesses,
  roads = [],
  roadsGeoJson,
  layers,
  selectedUnitId,
  focusCoords = null,
  clusteringEnabled = true,
  bufferMode = false,
  bufferCenter = null,
  bufferRadiusM = 1000,
  customFillByUnitId,
  compact = false,
  onSelectUnit,
  onSelectPoi,
  onSelectBusiness,
  onBufferClick,
}: {
  units: AdministrativeUnit[];
  adminUnitsGeoJson?: FeatureCollection<Polygon> | null;
  pois: PoiItem[];
  businesses: BusinessItem[];
  roads?: RoadSegment[];
  roadsGeoJson?: FeatureCollection<LineString> | null;
  layers: MapLayersState;
  selectedUnitId: number | null;
  focusCoords?: { center: [number, number]; zoom?: number } | null;
  clusteringEnabled?: boolean;
  bufferMode?: boolean;
  bufferCenter?: [number, number] | null;
  bufferRadiusM?: number;
  customFillByUnitId?: Record<number, string>;
  compact?: boolean;
  onSelectUnit: (unit: AdministrativeUnit) => void;
  onSelectPoi?: (poi: PoiItem) => void;
  onSelectBusiness?: (biz: BusinessItem) => void;
  onBufferClick?: (lngLat: [number, number]) => void;
}) {
  const token = (import.meta.env.VITE_WEMAP_TOKEN ?? '').trim();
  const styleUrl = (import.meta.env.VITE_WEMAP_STYLE ?? '').trim() || 'wemap://osm-bright/style.json';

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<WeMapInstance | null>(null);
  const bufferModeRef = useRef(bufferMode);
  const onBufferClickRef = useRef(onBufferClick);

  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [popup, setPopup] = useState<PopupTarget>(null);
  const [cursorLngLat, setCursorLngLat] = useState<[number, number]>(HANOI_CENTER);

  useEffect(() => {
    bufferModeRef.current = bufferMode;
    onBufferClickRef.current = onBufferClick;
  }, [bufferMode, onBufferClick]);

  // Khởi tạo WeMap GL JS
  useEffect(() => {
    if (!token || !containerRef.current) return;

    setMapReady(false);
    setMapError(null);

    let map: WeMapInstance;
    try {
      map = new wemapgl.Map({
        accessToken: token,
        container: containerRef.current,
        style: styleUrl,
        center: HANOI_CENTER,
        zoom: compact ? 10.2 : 11,
      });
    } catch (err) {
      setMapError(
        err instanceof Error
          ? `Không thể khởi tạo WebGL / WeMap: ${err.message}`
          : 'Không thể khởi tạo WeMap GL JS trên trình duyệt này.'
      );
      return;
    }

    mapRef.current = map;
    map.addControl(new wemapgl.NavigationControl(), 'top-right');
    map.addControl(new wemapgl.ScaleControl({ unit: 'metric' }), 'bottom-right');

    map.on('load', () => {
      setMapReady(true);
    });

    map.on('error', (e) => {
      const errObj = e?.error as { status?: number; message?: string } | undefined;
      if (errObj?.status === 401 || errObj?.status === 403) {
        setMapError(
          'WeMap từ chối xác thực (HTTP 401/403). Vui lòng kiểm tra lại giá trị VITE_WEMAP_TOKEN trong file .env.'
        );
      } else if (!mapReady && errObj?.message) {
        setMapError(`Lỗi tải bản đồ WeMap: ${errObj.message}`);
      }
    });

    map.on('mousemove', (e) => {
      setCursorLngLat([Number(e.lngLat.lng.toFixed(4)), Number(e.lngLat.lat.toFixed(4))]);
    });

    map.on('click', (e) => {
      if (bufferModeRef.current && onBufferClickRef.current) {
        onBufferClickRef.current([
          Number(e.lngLat.lng.toFixed(5)),
          Number(e.lngLat.lat.toFixed(5)),
        ]);
      }
    });

    return () => {
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
  }, [token, styleUrl, compact, retryKey]);

  // Di chuyển camera (flyTo) khi người dùng tìm kiếm hoặc chọn đối tượng từ bên ngoài
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !focusCoords) return;
    map.flyTo({
      center: focusCoords.center,
      zoom: focusCoords.zoom ?? 13,
      duration: 700,
    });
  }, [mapReady, focusCoords]);

  // Vẽ vòng tròn bán kính 500m / 1km / 3km khi bật chế độ Phân tích vùng xung quanh
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const existing = map.getSource(BUFFER_SOURCE_ID) as GeoJSONSource | undefined;
    if (!bufferMode || !bufferCenter) {
      if (map.getLayer(BUFFER_FILL_ID)) map.setLayoutProperty(BUFFER_FILL_ID, 'visibility', 'none');
      if (map.getLayer(BUFFER_LINE_ID)) map.setLayoutProperty(BUFFER_LINE_ID, 'visibility', 'none');
      return;
    }

    const circleGeoJson = createBufferCircleGeoJson(bufferCenter, bufferRadiusM);
    if (!existing) {
      map.addSource(BUFFER_SOURCE_ID, { type: 'geojson', data: circleGeoJson });
      map.addLayer({
        id: BUFFER_FILL_ID,
        type: 'fill',
        source: BUFFER_SOURCE_ID,
        paint: { 'fill-color': '#0891B2', 'fill-opacity': 0.16 },
      });
      map.addLayer({
        id: BUFFER_LINE_ID,
        type: 'line',
        source: BUFFER_SOURCE_ID,
        paint: { 'line-color': '#0891B2', 'line-width': 2, 'line-dasharray': [3, 2] },
      });
    } else {
      existing.setData(circleGeoJson);
      map.setLayoutProperty(BUFFER_FILL_ID, 'visibility', 'visible');
      map.setLayoutProperty(BUFFER_LINE_ID, 'visibility', 'visible');
    }
  }, [mapReady, bufferMode, bufferCenter, bufferRadiusM]);

  const handleSelectUnit = useCallback(
    (u: AdministrativeUnit) => {
      if (bufferModeRef.current && onBufferClickRef.current) {
        onBufferClickRef.current(u.center);
        return;
      }
      setPopup({ type: 'unit', data: u });
      onSelectUnit(u);
    },
    [onSelectUnit]
  );

  const handleSelectPoi = useCallback(
    (p: PoiItem) => {
      setPopup({ type: 'poi', data: p });
      onSelectPoi?.(p);
    },
    [onSelectPoi]
  );

  const handleSelectBusiness = useCallback(
    (b: BusinessItem) => {
      setPopup({ type: 'business', data: b });
      onSelectBusiness?.(b);
    },
    [onSelectBusiness]
  );

  const handleResetView = () => {
    mapRef.current?.flyTo({
      center: HANOI_CENTER,
      zoom: compact ? 10.2 : 11,
      duration: 600,
    });
  };

  // Fallback 1: Chưa cấu hình VITE_WEMAP_TOKEN trong .env
  if (!token) {
    return (
      <div
        className={`w-full overflow-hidden ${
          compact ? 'h-[360px] rounded-lg border border-slate-200' : 'h-full min-h-[540px]'
        }`}
      >
        <MapErrorState
          reason="Chưa cấu hình khóa truy cập WeMap (VITE_WEMAP_TOKEN). Hãy sao chép file marketscope/.env.example thành marketscope/.env, điền API key từ wemap.vn rồi khởi động lại máy chủ Vite."
        />
      </div>
    );
  }

  // Fallback 2: WeMap báo lỗi (401, mất mạng, lỗi WebGL)
  if (mapError) {
    return (
      <div
        className={`w-full overflow-hidden ${
          compact ? 'h-[360px] rounded-lg border border-slate-200' : 'h-full min-h-[540px]'
        }`}
      >
        <MapErrorState reason={mapError} onRetry={() => setRetryKey((k) => k + 1)} />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden bg-slate-100 ${
        compact ? 'h-[360px] rounded-lg border border-slate-200' : 'h-full min-h-[540px]'
      }`}
    >
      {/* Container gắn WeMap GL JS */}
      <div ref={containerRef} className="h-full w-full" />

      {/* Loading overlay trong khi style WeMap đang tải */}
      {!mapReady && (
        <div className="absolute inset-0 z-20">
          <MapLoadingState message="Đang tải bản đồ nền WeMap Hà Nội..." />
        </div>
      )}

      {/* Nút reset phạm vi Hà Nội */}
      {mapReady && (
        <button
          type="button"
          onClick={handleResetView}
          title="Về phạm vi Hà Nội"
          className="absolute right-2.5 top-28 z-10 rounded-md border border-slate-200 bg-white p-1.5 text-slate-700 shadow-xs hover:bg-slate-50 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      )}

      {/* 5 lớp dữ liệu không gian tách biệt */}
      <BoundaryLayer
        map={mapRef.current}
        mapReady={mapReady}
        units={units}
        adminUnitsGeoJson={adminUnitsGeoJson}
        visible={layers.boundaries}
        choroplethEnabled={layers.population}
        selectedUnitId={selectedUnitId}
        customFillByUnitId={customFillByUnitId}
        onSelectUnit={handleSelectUnit}
      />
      <PopulationChoropleth
        map={mapRef.current}
        mapReady={mapReady}
        enabled={layers.population}
        hasCustomFill={Boolean(customFillByUnitId)}
      />
      <RoadLayer
        map={mapRef.current}
        mapReady={mapReady}
        roads={roads}
        roadsGeoJson={roadsGeoJson}
        units={units}
        visible={layers.roads}
      />
      <POIMarkerLayer
        map={mapRef.current}
        mapReady={mapReady}
        pois={pois}
        visible={layers.pois}
        clusteringEnabled={clusteringEnabled}
        onSelectPoi={handleSelectPoi}
      />
      <BusinessMarkerLayer
        map={mapRef.current}
        mapReady={mapReady}
        businesses={businesses}
        visible={layers.businesses}
        onSelectBusiness={handleSelectBusiness}
      />

      {/* Popup thông tin nhanh */}
      {popup && (
        <div className="absolute right-12 top-3 z-20">
          <MapPopup target={popup} onClose={() => setPopup(null)} />
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-8 left-3 z-10">
        <MapLegend layers={layers} />
      </div>

      {/* Tọa độ con trỏ thời gian thực */}
      <div className="absolute bottom-2 left-3 z-10 rounded bg-white/90 px-2 py-0.5 text-[10px] text-slate-600 border border-slate-200 tabular-nums">
        WGS84: {cursorLngLat[1]}°N, {cursorLngLat[0]}°E · WeMap GL JS
      </div>
    </div>
  );
}
