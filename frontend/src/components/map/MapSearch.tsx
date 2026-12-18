import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { AdministrativeUnit, BusinessItem, PoiItem, RoadSegment } from '@/types';

export type SearchSelection =
  | { type: 'unit'; item: AdministrativeUnit }
  | { type: 'poi'; item: PoiItem }
  | { type: 'business'; item: BusinessItem }
  | { type: 'road'; item: RoadSegment };

export function MapSearch({
  units,
  pois,
  businesses,
  roads,
  onSelect,
}: {
  units: AdministrativeUnit[];
  pois: PoiItem[];
  businesses: BusinessItem[];
  roads: RoadSegment[];
  onSelect: (sel: SearchSelection) => void;
}) {
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);

  const suggestions = useMemo(() => {
    const q = text.trim().toLowerCase();
    if (q.length < 2) return [];
    const res: Array<{ label: string; sub: string; badge: string; payload: SearchSelection }> = [];

    units
      .filter((u) => u.name.toLowerCase().includes(q) || u.code.includes(q))
      .slice(0, 4)
      .forEach((u) =>
        res.push({
          label: u.name,
          sub: u.unitType === 'phuong' ? 'Phường' : 'Xã',
          badge: 'ĐVHC',
          payload: { type: 'unit', item: u },
        })
      );

    roads
      .filter((r) => r.name.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((r) =>
        res.push({
          label: r.name,
          sub: `Đường (${r.roadClass})`,
          badge: 'Đường',
          payload: { type: 'road', item: r },
        })
      );

    pois
      .filter((p) => p.name.toLowerCase().includes(q) || p.address.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((p) =>
        res.push({
          label: p.name,
          sub: p.categoryName,
          badge: 'POI',
          payload: { type: 'poi', item: p },
        })
      );

    businesses
      .filter((b) => b.name.toLowerCase().includes(q) || b.address.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((b) =>
        res.push({
          label: b.name,
          sub: b.categoryName,
          badge: 'DN',
          payload: { type: 'business', item: b },
        })
      );

    return res;
  }, [text, units, pois, businesses, roads]);

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
      <input
        type="text"
        value={text}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 180)}
        onChange={(e) => setText(e.target.value)}
        placeholder="Tìm xã/phường, đường, POI, DN..."
        className="w-full rounded-md border border-slate-200 bg-white pl-8 pr-7 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
      />
      {text && (
        <button
          type="button"
          onClick={() => setText('')}
          aria-label="Xóa tìm kiếm"
          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
      {open && text.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-full mt-1 z-40 max-h-64 overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
          {suggestions.length === 0 ? (
            <div className="px-3 py-2 text-xs text-slate-500">Không tìm thấy địa điểm phù hợp.</div>
          ) : (
            suggestions.map((s, idx) => (
              <button
                key={idx}
                type="button"
                onMouseDown={() => {
                  onSelect(s.payload);
                  setText(s.label);
                  setOpen(false);
                }}
                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs hover:bg-slate-50 cursor-pointer"
              >
                <div className="truncate">
                  <div className="font-medium text-slate-800 truncate">{s.label}</div>
                  <div className="text-[11px] text-slate-500 truncate">{s.sub}</div>
                </div>
                <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                  {s.badge}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
