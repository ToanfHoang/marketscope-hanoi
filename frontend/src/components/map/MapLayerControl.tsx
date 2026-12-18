import { Layers, Radar } from 'lucide-react';
import { GlossaryTooltip } from '@/components/common/UiPrimitives';
import { DEMO_POI_CATEGORIES } from '@/data/demoData';

export interface MapLayersState {
  boundaries: boolean;
  roads: boolean;
  pois: boolean;
  population: boolean;
  businesses: boolean;
}

export function MapLayerControl({
  layers,
  onToggleLayer,
  poiCategoryFilter,
  onPoiCategoryChange,
  clusteringEnabled,
  onToggleClustering,
  bufferMode,
  onToggleBufferMode,
  bufferRadiusM,
  onChangeBufferRadius,
}: {
  layers: MapLayersState;
  onToggleLayer: (key: keyof MapLayersState) => void;
  poiCategoryFilter: string;
  onPoiCategoryChange: (code: string) => void;
  clusteringEnabled: boolean;
  onToggleClustering: () => void;
  bufferMode: boolean;
  onToggleBufferMode: () => void;
  bufferRadiusM: number;
  onChangeBufferRadius: (r: number) => void;
}) {
  const layerItems: Array<{
    key: keyof MapLayersState;
    label: string;
    desc: string;
    color: string;
    glossary?: 'POI' | 'Choropleth';
  }> = [
    { key: 'boundaries', label: '1. Ranh giới hành chính', desc: '126 xã/phường (NQ 1656)', color: 'bg-navy-800' },
    { key: 'roads', label: '2. Đường phố, ngõ, ngách', desc: 'Đường chính, phụ, ngõ', color: 'bg-slate-400' },
    { key: 'pois', label: '3. Địa điểm POI', desc: '10 nhóm tiện ích', color: 'bg-blue-600', glossary: 'POI' },
    { key: 'population', label: '4. Dân số (Choropleth)', desc: 'Tô màu theo mật độ dân số', color: 'bg-cyan-600', glossary: 'Choropleth' },
    { key: 'businesses', label: '5. Doanh nghiệp / Điểm KD', desc: 'Phân loại theo ngành nghề', color: 'bg-orange-500' },
  ];

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
          <Layers className="h-3.5 w-3.5 text-blue-600" />
          Lớp dữ liệu bản đồ
        </div>
        <div className="space-y-2">
          {layerItems.map((item) => (
            <label
              key={item.key}
              className="flex items-start gap-2.5 rounded-md border border-slate-200 bg-white p-2.5 hover:border-blue-300 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={layers[item.key]}
                onChange={() => onToggleLayer(item.key)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-900">
                  <span className={`h-2 w-2 rounded-full ${item.color}`} />
                  <span>{item.label}</span>
                  {item.glossary && <GlossaryTooltip termKey={item.glossary} />}
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">{item.desc}</p>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Bộ lọc phụ cho lớp POI */}
      {layers.pois && (
        <div className="rounded-md border border-slate-200 bg-slate-50 p-2.5 space-y-2">
          <label className="block text-[11px] font-semibold text-slate-700">
            Lọc nhóm POI hiển thị
          </label>
          <select
            value={poiCategoryFilter}
            onChange={(e) => onPoiCategoryChange(e.target.value)}
            className="w-full rounded border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">Tất cả 10 nhóm POI</option>
            {DEMO_POI_CATEGORIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.nameVi}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={clusteringEnabled}
              onChange={onToggleClustering}
              className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
            />
            <span>
              Gom cụm điểm (Clustering)
              <GlossaryTooltip termKey="Clustering" />
            </span>
          </label>
        </div>
      )}

      {/* Chế độ phân tích vùng xung quanh */}
      <div className="rounded-md border border-cyan-200 bg-cyan-50/60 p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-950">
            <Radar className="h-4 w-4 text-cyan-700" />
            Phân tích vùng xung quanh
          </div>
          <input
            type="checkbox"
            checked={bufferMode}
            onChange={onToggleBufferMode}
            aria-label="Bật phân tích bán kính"
            className="h-4 w-4 rounded border-cyan-400 text-cyan-600 cursor-pointer"
          />
        </div>
        <p className="text-[11px] text-cyan-900/80 leading-relaxed">
          {bufferMode
            ? 'Click bất kỳ vị trí nào trên bản đồ để đếm POI & doanh nghiệp trong bán kính đã chọn.'
            : 'Bật chế độ này để kiểm tra mật độ tiện ích quanh một vị trí dự kiến mở cửa hàng.'}
        </p>
        {bufferMode && (
          <div className="flex items-center gap-1.5">
            {[500, 1000, 3000].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onChangeBufferRadius(r)}
                className={`flex-1 rounded py-1 text-xs font-medium cursor-pointer ${
                  bufferRadiusM === r
                    ? 'bg-cyan-700 text-white'
                    : 'bg-white text-cyan-900 border border-cyan-200 hover:bg-cyan-100'
                }`}
              >
                {r >= 1000 ? `${r / 1000} km` : `${r} m`}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
