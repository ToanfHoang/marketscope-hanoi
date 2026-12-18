import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen } from 'lucide-react';
import type { AdministrativeUnit, BusinessItem, PoiItem } from '@/types';
import { AreaDetailPanel, type BufferAnalysisResult } from '@/components/map/AreaDetailPanel';
import { MapLayerControl, type MapLayersState } from '@/components/map/MapLayerControl';
import { MapSearch, type SearchSelection } from '@/components/map/MapSearch';
import { MarketMap } from '@/components/map/MarketMap';
import { ErrorState, LoadingState } from '@/components/common/UiPrimitives';
import {
  useAdminUnits,
  useAdminUnitsGeoJson,
  useRoadsGeoJson,
} from '@/hooks/useMarketData';
import { api } from '@/services/api';

export function MarketMapPage() {
  const [searchParams] = useSearchParams();
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);

  const [layers, setLayers] = useState<MapLayersState>({
    boundaries: true,
    roads: false,
    pois: true,
    population: false,
    businesses: false,
  });

  const [poiCategoryFilter, setPoiCategoryFilter] = useState('all');
  const [clusteringEnabled, setClusteringEnabled] = useState(true);
  const [bufferMode, setBufferMode] = useState(false);
  const [bufferRadiusM, setBufferRadiusM] = useState(1000);
  const [bufferCenter, setBufferCenter] = useState<[number, number] | null>(null);
  const [bufferResult, setBufferResult] = useState<BufferAnalysisResult | null>(null);

  const [selectedUnit, setSelectedUnit] = useState<AdministrativeUnit | null>(null);
  const [selectedPoi, setSelectedPoi] = useState<PoiItem | null>(null);
  const [selectedBusiness, setSelectedBusiness] = useState<BusinessItem | null>(null);
  const [focusCoords, setFocusCoords] = useState<{ center: [number, number]; zoom?: number } | null>(null);

  const unitsQuery = useAdminUnits();
  const geoQuery = useAdminUnitsGeoJson();
  const roadsQuery = useRoadsGeoJson(layers.roads);

  const poisQuery = useQuery({
    queryKey: ['map-pois', poiCategoryFilter],
    queryFn: () => api.getAllPoisForMap(poiCategoryFilter),
    enabled: layers.pois,
    staleTime: 5 * 60_000,
  });

  const bizQuery = useQuery({
    queryKey: ['map-businesses'],
    queryFn: () => api.getAllBusinessesForMap(),
    enabled: layers.businesses,
    staleTime: 5 * 60_000,
  });

  const units = unitsQuery.data?.data ?? [];
  const pois = poisQuery.data?.data ?? [];
  const businesses = bizQuery.data?.data ?? [];

  // Chọn mặc định Phường Hoàn Kiếm khi dữ liệu 126 ĐVHC tải xong
  useEffect(() => {
    if (!selectedUnit && units.length > 0 && !searchParams.get('unit')) {
      const hk = units.find((u) => u.shortName === 'Hoàn Kiếm') ?? units[0];
      setSelectedUnit(hk);
    }
  }, [units, selectedUnit, searchParams]);

  // Đọc tham số từ thanh tìm kiếm Header hoặc nút "Xem trên bản đồ"
  useEffect(() => {
    const unitId = Number(searchParams.get('unit'));
    const poiId = Number(searchParams.get('poi'));
    const bizId = Number(searchParams.get('business'));

    if (unitId && units.length > 0) {
      const u = units.find((x) => x.id === unitId);
      if (u) {
        setSelectedUnit(u);
        setSelectedPoi(null);
        setSelectedBusiness(null);
        setFocusCoords({ center: u.center, zoom: 13 });
        setRightOpen(true);
      }
    } else if (poiId && pois.length > 0) {
      const p = pois.find((x) => x.id === poiId);
      if (p) {
        setSelectedPoi(p);
        setSelectedBusiness(null);
        setLayers((prev) => ({ ...prev, pois: true }));
        setFocusCoords({ center: [p.lng, p.lat], zoom: 15 });
        setRightOpen(true);
      }
    } else if (bizId && businesses.length > 0) {
      const b = businesses.find((x) => x.id === bizId);
      if (b) {
        setSelectedBusiness(b);
        setSelectedPoi(null);
        setLayers((prev) => ({ ...prev, businesses: true }));
        setFocusCoords({ center: [b.lng, b.lat], zoom: 15 });
        setRightOpen(true);
      }
    }
  }, [searchParams, units, pois, businesses]);

  // Gọi Backend GET /api/analysis/nearby khi bật chế độ phân tích vùng xung quanh
  useEffect(() => {
    if (!bufferMode || !bufferCenter) {
      setBufferResult(null);
      return;
    }
    api
      .getNearbyAnalysis(bufferCenter[0], bufferCenter[1], bufferRadiusM)
      .then((res) => setBufferResult(res.data))
      .catch(() => setBufferResult(null));
  }, [bufferMode, bufferCenter, bufferRadiusM]);

  if (unitsQuery.isLoading) {
    return <LoadingState message="Đang tải bản đồ 126 xã/phường Hà Nội..." />;
  }

  if (unitsQuery.isError) {
    return (
      <div className="p-6">
        <ErrorState
          title="Không thể tải dữ liệu bản đồ từ Backend"
          message="Hãy kiểm tra Backend API tại http://localhost:4000."
          onRetry={() => unitsQuery.refetch()}
        />
      </div>
    );
  }

  const handleToggleLayer = (key: keyof MapLayersState) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSearchSelect = (sel: SearchSelection) => {
    setBufferMode(false);
    setBufferCenter(null);
    setRightOpen(true);
    if (sel.type === 'unit') {
      setSelectedUnit(sel.item);
      setSelectedPoi(null);
      setSelectedBusiness(null);
      setFocusCoords({ center: sel.item.center, zoom: 13 });
    } else if (sel.type === 'poi') {
      setSelectedPoi(sel.item);
      setSelectedBusiness(null);
      setLayers((prev) => ({ ...prev, pois: true }));
      setFocusCoords({ center: [sel.item.lng, sel.item.lat], zoom: 15 });
    } else if (sel.type === 'business') {
      setSelectedBusiness(sel.item);
      setSelectedPoi(null);
      setLayers((prev) => ({ ...prev, businesses: true }));
      setFocusCoords({ center: [sel.item.lng, sel.item.lat], zoom: 15 });
    }
  };

  return (
    <div className="flex h-[calc(100vh-56px)] w-full overflow-hidden bg-slate-100 relative">
      {/* Sidebar trái: Tìm kiếm + Quản lý 5 lớp dữ liệu */}
      {leftOpen && (
        <aside className="w-72 shrink-0 border-r border-slate-200 bg-white flex flex-col overflow-hidden z-10">
          <div className="flex items-center justify-between border-b border-slate-200 px-3.5 py-2.5">
            <div>
              <h1 className="text-sm font-semibold text-slate-900">Bản đồ thị trường</h1>
              <p className="text-[11px] text-slate-500">126 xã/phường thật · WeMap GL JS</p>
            </div>
            <button
              type="button"
              onClick={() => setLeftOpen(false)}
              title="Thu gọn bảng lớp"
              className="rounded p-1 text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          </div>
          <div className="p-3 border-b border-slate-100 bg-slate-50/70">
            <MapSearch
              units={units}
              pois={pois}
              businesses={businesses}
              roads={[]}
              onSelect={handleSearchSelect}
            />
          </div>
          <div className="flex-1 overflow-y-auto p-3.5">
            <MapLayerControl
              layers={layers}
              onToggleLayer={handleToggleLayer}
              poiCategoryFilter={poiCategoryFilter}
              onPoiCategoryChange={setPoiCategoryFilter}
              clusteringEnabled={clusteringEnabled}
              onToggleClustering={() => setClusteringEnabled((v) => !v)}
              bufferMode={bufferMode}
              onToggleBufferMode={() => {
                setBufferMode((v) => {
                  const next = !v;
                  if (next && !bufferCenter) {
                    setBufferCenter(selectedUnit?.center ?? [105.8525, 21.0285]);
                  }
                  if (!next) setBufferCenter(null);
                  setRightOpen(true);
                  return next;
                });
              }}
              bufferRadiusM={bufferRadiusM}
              onChangeBufferRadius={setBufferRadiusM}
            />
          </div>
        </aside>
      )}

      {/* Bản đồ trung tâm WeMap */}
      <div className="relative flex-1 min-w-0 h-full">
        {!leftOpen && (
          <button
            type="button"
            onClick={() => setLeftOpen(true)}
            title="Mở bảng lớp dữ liệu"
            className="absolute left-3 top-3 z-20 inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 cursor-pointer"
          >
            <PanelLeftOpen className="h-4 w-4 text-blue-600" />
            Lớp dữ liệu
          </button>
        )}
        {!rightOpen && (
          <button
            type="button"
            onClick={() => setRightOpen(true)}
            title="Mở bảng chi tiết"
            className="absolute right-12 top-3 z-20 inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 cursor-pointer"
          >
            <PanelRightOpen className="h-4 w-4 text-blue-600" />
            Chi tiết
          </button>
        )}

        <MarketMap
          units={units}
          adminUnitsGeoJson={geoQuery.data?.data ?? null}
          pois={pois}
          businesses={businesses}
          roadsGeoJson={roadsQuery.data?.data ?? null}
          layers={layers}
          selectedUnitId={selectedUnit?.id ?? null}
          focusCoords={focusCoords}
          clusteringEnabled={clusteringEnabled}
          bufferMode={bufferMode}
          bufferCenter={bufferCenter}
          bufferRadiusM={bufferRadiusM}
          onSelectUnit={(u) => {
            setSelectedUnit(u);
            setSelectedPoi(null);
            setSelectedBusiness(null);
            setRightOpen(true);
          }}
          onSelectPoi={(p) => {
            setSelectedPoi(p);
            setSelectedBusiness(null);
            setRightOpen(true);
          }}
          onSelectBusiness={(b) => {
            setSelectedBusiness(b);
            setSelectedPoi(null);
            setRightOpen(true);
          }}
          onBufferClick={(lngLat) => {
            setBufferCenter(lngLat);
            setRightOpen(true);
          }}
        />
      </div>

      {/* Sidebar phải: Chi tiết đối tượng */}
      {rightOpen && (
        <aside className="w-80 shrink-0 border-l border-slate-200 bg-white flex flex-col overflow-hidden z-10">
          <div className="flex items-center justify-between border-b border-slate-200 px-3.5 py-2.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Thông tin chi tiết
            </span>
            <button
              type="button"
              onClick={() => setRightOpen(false)}
              title="Thu gọn bảng chi tiết"
              className="rounded p-1 text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <PanelRightClose className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            <AreaDetailPanel
              selectedUnit={selectedUnit}
              selectedPoi={selectedPoi}
              selectedBusiness={selectedBusiness}
              bufferResult={bufferResult}
              onClose={() => {
                setSelectedPoi(null);
                setSelectedBusiness(null);
                setBufferCenter(null);
              }}
            />
          </div>
        </aside>
      )}
    </div>
  );
}
