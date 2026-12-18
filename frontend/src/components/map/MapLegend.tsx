import type { MapLayersState } from './MapLayerControl';

export function MapLegend({ layers }: { layers: MapLayersState }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white/95 p-3 shadow-sm backdrop-blur-xs text-[11px] space-y-2 max-w-[230px]">
      <div className="font-semibold text-slate-800">Chú giải bản đồ</div>
      {layers.population && (
        <div className="space-y-1">
          <div className="text-slate-500">Mật độ dân số (người/km²)</div>
          <div className="flex items-center gap-0.5 h-2.5 w-full rounded overflow-hidden">
            <span className="flex-1 h-full bg-[#EFF6FF]" />
            <span className="flex-1 h-full bg-[#BFDBFE]" />
            <span className="flex-1 h-full bg-[#60A5FA]" />
            <span className="flex-1 h-full bg-[#2563EB]" />
            <span className="flex-1 h-full bg-[#1E3A8A]" />
          </div>
          <div className="flex justify-between text-[10px] text-slate-500 tabular-nums">
            <span>Thấp (&lt;5k)</span>
            <span>Cao (&gt;35k)</span>
          </div>
        </div>
      )}
      <div className="space-y-1 text-slate-700">
        {layers.boundaries && (
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-3.5 rounded-[2px] border border-[#0F2747] bg-blue-50" />
            <span>Ranh giới Phường / Xã</span>
          </div>
        )}
        {layers.roads && (
          <div className="flex items-center gap-2">
            <span className="h-0.5 w-3.5 bg-slate-500" />
            <span>Trục đường chính / ngõ</span>
          </div>
        )}
        {layers.pois && (
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-600 ring-2 ring-blue-100" />
            <span>POI / Cụm POI</span>
          </div>
        )}
        {layers.businesses && (
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-orange-500" />
            <span>Doanh nghiệp / Điểm KD</span>
          </div>
        )}
      </div>
    </div>
  );
}
