import { X } from 'lucide-react';
import type { AdministrativeUnit, BusinessItem, PoiItem } from '@/types';
import { entityTypeLabel, formatNumber } from '@/utils/format';

export type PopupTarget =
  | { type: 'unit'; data: AdministrativeUnit }
  | { type: 'poi'; data: PoiItem }
  | { type: 'business'; data: BusinessItem }
  | null;

export function MapPopup({
  target,
  onClose,
}: {
  target: PopupTarget;
  onClose: () => void;
}) {
  if (!target) return null;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-lg text-xs max-w-xs">
      <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2 mb-2">
        <div>
          <span className="inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 mb-1">
            {target.type === 'unit'
              ? target.data.unitType === 'phuong'
                ? 'Phường'
                : 'Xã'
              : target.type === 'poi'
              ? `POI · ${target.data.categoryName}`
              : entityTypeLabel(target.data.entityType)}
          </span>
          <h4 className="font-semibold text-slate-900 leading-snug">{target.data.name}</h4>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 cursor-pointer"
          aria-label="Đóng popup"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {target.type === 'unit' && (
        <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
          <div>
            <dt className="text-slate-500">Diện tích</dt>
            <dd className="font-semibold tabular-nums">{formatNumber(target.data.areaKm2, 2)} km²</dd>
          </div>
          <div>
            <dt className="text-slate-500">Dân số</dt>
            <dd className="font-semibold tabular-nums">{formatNumber(target.data.population)}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Mật độ</dt>
            <dd className="font-semibold tabular-nums">
              {target.data.populationDensity
                ? `${formatNumber(target.data.populationDensity)} ng/km²`
                : 'Chưa có dữ liệu'}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">POI / DN</dt>
            <dd className="font-semibold tabular-nums">
              {target.data.poiCount} / {target.data.businessCount}
            </dd>
          </div>
        </dl>
      )}

      {target.type === 'poi' && (
        <div className="space-y-1 text-[11px] text-slate-600">
          <p>{target.data.address}</p>
          <p className="tabular-nums text-slate-500">
            Tọa độ: {target.data.lat}, {target.data.lng}
          </p>
          <p className="text-slate-400">Nguồn: {target.data.sourceName}</p>
        </div>
      )}

      {target.type === 'business' && (
        <div className="space-y-1 text-[11px] text-slate-600">
          <p>Ngành: <strong className="text-slate-800">{target.data.categoryName}</strong></p>
          {target.data.taxCode && <p className="tabular-nums">MST: {target.data.taxCode}</p>}
          <p>{target.data.address}</p>
          <p className="text-slate-400">Nguồn: {target.data.sourceName}</p>
        </div>
      )}
    </div>
  );
}
