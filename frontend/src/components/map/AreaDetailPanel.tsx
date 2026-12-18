import { Building2, MapPin, Radar, Users, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { AdministrativeUnit, BusinessItem, PoiItem } from '@/types';
import { DemoBadge } from '@/components/common/UiPrimitives';
import { entityTypeLabel, formatNumber } from '@/utils/format';

export interface BufferAnalysisResult {
  center: [number, number]; // [lng, lat]
  radiusM: number;
  poiTotal: number;
  businessTotal: number;
  topPoiCategories: Array<{ name: string; count: number }>;
  countsByRadius: Array<{ radiusM: number; pois: number; businesses: number }>;
}

export function AreaDetailPanel({
  selectedUnit,
  selectedPoi,
  selectedBusiness,
  bufferResult,
  onClose,
}: {
  selectedUnit: AdministrativeUnit | null;
  selectedPoi: PoiItem | null;
  selectedBusiness: BusinessItem | null;
  bufferResult: BufferAnalysisResult | null;
  onClose: () => void;
}) {
  const navigate = useNavigate();

  if (!selectedUnit && !selectedPoi && !selectedBusiness && !bufferResult) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-6 text-center text-xs text-slate-500">
        <MapPin className="h-8 w-8 text-slate-300 mb-2" />
        <p className="font-medium text-slate-700">Chưa chọn đối tượng</p>
        <p className="mt-1">
          Click một xã/phường, POI, doanh nghiệp trên bản đồ hoặc bật chế độ phân tích bán kính để xem thông tin chi tiết.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto p-4 space-y-4 text-xs">
      <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          {selectedUnit?.isDemo && <DemoBadge label="DEMO" className="mb-1.5" />}
          <h3 className="text-sm font-semibold text-slate-900">
            {bufferResult
              ? 'Phân tích vùng xung quanh'
              : selectedPoi
              ? selectedPoi.name
              : selectedBusiness
              ? selectedBusiness.name
              : selectedUnit?.name}
          </h3>
          {selectedUnit && !bufferResult && !selectedPoi && !selectedBusiness && (
            <p className="text-[11px] text-slate-500 mt-0.5">
              {selectedUnit.unitType === 'phuong' ? 'Phường' : 'Xã'} · Mã {selectedUnit.code} · {selectedUnit.legalBasis}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          aria-label="Đóng bảng chi tiết"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Kết quả phân tích bán kính */}
      {bufferResult && (
        <div className="space-y-3">
          <div className="rounded-md bg-cyan-50 border border-cyan-200 p-2.5 text-[11px] text-cyan-950">
            <div className="flex items-center gap-1.5 font-semibold mb-1">
              <Radar className="h-3.5 w-3.5 text-cyan-700" />
              Tâm phân tích (WGS84)
            </div>
            <div className="tabular-nums">
              Vĩ độ {bufferResult.center[1].toFixed(5)} · Kinh độ {bufferResult.center[0].toFixed(5)}
            </div>
            <div className="text-[10px] text-cyan-800 mt-1">
              Khoảng cách tính bằng công thức trắc địa Haversine (sẽ chuyển sang PostGIS ST_DWithin ở Phase 5).
            </div>
          </div>

          <div>
            <div className="font-semibold text-slate-800 mb-1.5">Thống kê theo 3 vòng bán kính</div>
            <div className="overflow-hidden rounded-md border border-slate-200">
              <table className="w-full text-[11px]">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-2.5 py-1.5 text-left font-medium">Bán kính</th>
                    <th className="px-2.5 py-1.5 text-right font-medium">POI</th>
                    <th className="px-2.5 py-1.5 text-right font-medium">Doanh nghiệp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {bufferResult.countsByRadius.map((row) => (
                    <tr
                      key={row.radiusM}
                      className={row.radiusM === bufferResult.radiusM ? 'bg-blue-50/70 font-semibold' : ''}
                    >
                      <td className="px-2.5 py-1.5">
                        {row.radiusM >= 1000 ? `${row.radiusM / 1000} km` : `${row.radiusM} m`}
                      </td>
                      <td className="px-2.5 py-1.5 text-right">{row.pois}</td>
                      <td className="px-2.5 py-1.5 text-right">{row.businesses}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <div className="font-semibold text-slate-800 mb-1.5">
              Nhóm POI nổi bật (trong {bufferResult.radiusM >= 1000 ? `${bufferResult.radiusM / 1000} km` : `${bufferResult.radiusM} m`})
            </div>
            {bufferResult.topPoiCategories.length === 0 ? (
              <p className="text-slate-500">Không ghi nhận POI nào trong bán kính này.</p>
            ) : (
              <ul className="space-y-1.5">
                {bufferResult.topPoiCategories.map((c) => (
                  <li key={c.name} className="flex items-center justify-between rounded bg-slate-50 px-2.5 py-1.5">
                    <span className="text-slate-700">{c.name}</span>
                    <span className="font-semibold tabular-nums text-blue-700">{c.count}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Chi tiết POI */}
      {selectedPoi && !bufferResult && (
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-md border border-slate-200 p-2.5">
              <div className="text-[11px] text-slate-500">Loại hình</div>
              <div className="font-semibold text-slate-900 mt-0.5">{selectedPoi.categoryName}</div>
            </div>
            <div className="rounded-md border border-slate-200 p-2.5">
              <div className="text-[11px] text-slate-500">Xã/Phường</div>
              <div className="font-semibold text-slate-900 mt-0.5">{selectedPoi.adminUnitName}</div>
            </div>
          </div>
          <div className="rounded-md border border-slate-200 p-2.5 space-y-1">
            <div><span className="text-slate-500">Địa chỉ:</span> {selectedPoi.address}</div>
            <div className="tabular-nums"><span className="text-slate-500">Tọa độ:</span> {selectedPoi.lat}, {selectedPoi.lng}</div>
            <div><span className="text-slate-500">Nguồn:</span> {selectedPoi.sourceName} ({selectedPoi.collectedAt})</div>
          </div>
        </div>
      )}

      {/* Chi tiết Doanh nghiệp */}
      {selectedBusiness && !bufferResult && (
        <div className="space-y-2.5">
          <div className="rounded-md border border-slate-200 p-2.5 space-y-1.5">
            <div><span className="text-slate-500">Phân loại thực thể:</span> <strong>{entityTypeLabel(selectedBusiness.entityType)}</strong></div>
            <div><span className="text-slate-500">Ngành nghề:</span> {selectedBusiness.categoryName}</div>
            {selectedBusiness.taxCode && (
              <div className="tabular-nums"><span className="text-slate-500">Mã số DN:</span> {selectedBusiness.taxCode}</div>
            )}
            <div><span className="text-slate-500">Xã/Phường:</span> {selectedBusiness.adminUnitName}</div>
            <div><span className="text-slate-500">Địa chỉ:</span> {selectedBusiness.address}</div>
            <div className="tabular-nums"><span className="text-slate-500">Tọa độ:</span> {selectedBusiness.lat}, {selectedBusiness.lng}</div>
            <div><span className="text-slate-500">Nguồn:</span> {selectedBusiness.sourceName}</div>
          </div>
        </div>
      )}

      {/* Chi tiết Xã/Phường */}
      {selectedUnit && !bufferResult && !selectedPoi && !selectedBusiness && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-md border border-slate-200 p-2.5">
              <div className="text-[11px] text-slate-500">Diện tích</div>
              <div className="text-sm font-bold tabular-nums text-slate-900 mt-0.5">
                {formatNumber(selectedUnit.areaKm2, 2)} km²
              </div>
            </div>
            <div className="rounded-md border border-slate-200 p-2.5">
              <div className="text-[11px] text-slate-500">Dân số ({selectedUnit.populationYear ?? '—'})</div>
              <div className="text-sm font-bold tabular-nums text-slate-900 mt-0.5">
                {formatNumber(selectedUnit.population)}
              </div>
            </div>
            <div className="rounded-md border border-slate-200 p-2.5">
              <div className="text-[11px] text-slate-500">Mật độ dân số</div>
              <div className="text-sm font-bold tabular-nums text-blue-700 mt-0.5">
                {selectedUnit.populationDensity !== null
                  ? `${formatNumber(selectedUnit.populationDensity)} ng/km²`
                  : 'Chưa có dữ liệu'}
              </div>
            </div>
            <div className="rounded-md border border-slate-200 p-2.5">
              <div className="text-[11px] text-slate-500">POI / Doanh nghiệp</div>
              <div className="text-sm font-bold tabular-nums text-slate-900 mt-0.5">
                {selectedUnit.poiCount} / {selectedUnit.businessCount}
              </div>
            </div>
          </div>

          {selectedUnit.legacyDescription && (
            <div className="rounded-md border border-slate-200 bg-slate-50 p-2.5 text-[11px] text-slate-600 leading-relaxed">
              <div className="font-semibold text-slate-800 mb-0.5">Đối chiếu địa giới trước 01/07/2025</div>
              <p>{selectedUnit.legacyDescription}</p>
            </div>
          )}

          <div className="flex flex-col gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => navigate('/population')}
              className="flex items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Users className="h-3.5 w-3.5 text-blue-600" />
              So sánh dân cư khu vực này
            </button>
            <button
              type="button"
              onClick={() => navigate('/decision')}
              className="flex items-center justify-center gap-1.5 rounded-md bg-[#0F2747] px-3 py-1.5 font-medium text-white hover:bg-[#163661] cursor-pointer"
            >
              <Building2 className="h-3.5 w-3.5 text-cyan-300" />
              Đánh giá tiềm năng kinh doanh
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
