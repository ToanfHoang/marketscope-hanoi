import { useMemo, useState } from 'react';
import { AlertTriangle, Download, Plus, X } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import {
  Card,
  EmptyState,
  ErrorState,
  GlossaryTooltip,
  LoadingState,
  PageHeader,
  Pagination,
} from '@/components/common/UiPrimitives';
import { MarketMap } from '@/components/map/MarketMap';
import { useAdminUnits, useAdminUnitsGeoJson } from '@/hooks/useMarketData';
import { api } from '@/services/api';
import { formatNumber, formatPercent } from '@/utils/format';

const PIE_COLORS = ['#0F2747', '#2563EB', '#0891B2', '#059669', '#D97706', '#94A3B8'];
const PAGE_SIZE = 12;

export function PopulationAnalyticsPage() {
  const [unitTypeFilter, setUnitTypeFilter] = useState<'all' | 'phuong' | 'xa'>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedUnitId, setSelectedUnitId] = useState<number | null>(null);
  const [compareIds, setCompareIds] = useState<number[]>([1, 2, 3]);

  const unitsQuery = useAdminUnits();
  const geoQuery = useAdminUnitsGeoJson();

  const allUnits = unitsQuery.data?.data ?? [];

  const filteredUnits = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allUnits.filter((u) => {
      if (unitTypeFilter !== 'all' && u.unitType !== unitTypeFilter) return false;
      if (q && !u.name.toLowerCase().includes(q) && !u.code.includes(q)) return false;
      return true;
    });
  }, [allUnits, unitTypeFilter, search]);

  const totalPop = useMemo(
    () => allUnits.reduce((s, u) => s + (u.population ?? 0), 0),
    [allUnits]
  );

  const top10Pop = useMemo(
    () =>
      [...filteredUnits]
        .filter((u) => u.population !== null)
        .sort((a, b) => (b.population ?? 0) - (a.population ?? 0))
        .slice(0, 10)
        .map((u) => ({
          name: u.shortName,
          population: u.population ?? 0,
        })),
    [filteredUnits]
  );

  const pieData = useMemo(() => {
    const sorted = [...allUnits]
      .filter((u) => u.population !== null)
      .sort((a, b) => (b.population ?? 0) - (a.population ?? 0));
    const top5 = sorted.slice(0, 5).map((u) => ({
      name: u.shortName,
      value: u.population ?? 0,
    }));
    const others = sorted.slice(5).reduce((s, u) => s + (u.population ?? 0), 0);
    return [...top5, { name: '121 xã/phường khác', value: others }];
  }, [allUnits]);

  const scatterData = useMemo(
    () =>
      filteredUnits
        .filter((u) => u.population !== null)
        .map((u) => ({
          name: u.name,
          population: u.population ?? 0,
          businesses: u.businessCount,
        })),
    [filteredUnits]
  );

  const comparedUnits = useMemo(
    () =>
      compareIds
        .map((id) => allUnits.find((u) => u.id === id))
        .filter((u): u is NonNullable<typeof u> => Boolean(u)),
    [compareIds, allUnits]
  );

  if (unitsQuery.isLoading) {
    return <LoadingState message="Đang tải thống kê dân số 126 xã/phường Hà Nội..." />;
  }
  if (unitsQuery.isError) {
    return <ErrorState onRetry={() => unitsQuery.refetch()} />;
  }

  const compareHasMissingYear = comparedUnits.some((u) => u.populationYear === null);
  const distinctYears = new Set(
    comparedUnits.map((u) => u.populationYear).filter((y): y is number => y !== null)
  );

  const totalPages = Math.max(1, Math.ceil(filteredUnits.length / PAGE_SIZE));
  const pagedUnits = filteredUnits.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const toggleCompare = (id: number) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 5) return prev;
      return [...prev, id];
    });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Phân tích dân cư Hà Nội (126 xã/phường)"
        description="Dữ liệu chính thức diện tích tự nhiên và quy mô dân số năm 2025 theo Công văn 2896/BNV-CQĐP."
        guide="Chọn tối đa 5 xã/phường để đối chiếu mật độ dân số, POI và địa điểm kinh doanh."
        isDemo={false}
        actions={
          <a
            href={api.exportCsvUrl('administrative_units')}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-blue-600" />
            Xuất CSV 126 xã/phường
          </a>
        }
      />

      <div className="flex flex-wrap items-center gap-2.5 rounded-lg border border-slate-200 bg-white p-3">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Tìm theo tên hoặc mã xã/phường..."
          className="w-64 rounded-md border border-slate-200 px-3 py-1.5 text-xs focus:border-blue-500 focus:outline-none"
        />
        <div className="flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 p-0.5 text-xs">
          {[
            { id: 'all', label: `Tất cả (${allUnits.length})` },
            { id: 'phuong', label: 'Phường (51)' },
            { id: 'xa', label: 'Xã (75)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setUnitTypeFilter(tab.id as 'all' | 'phuong' | 'xa');
                setPage(1);
              }}
              className={`rounded px-2.5 py-1 font-medium cursor-pointer ${
                unitTypeFilter === tab.id
                  ? 'bg-white text-blue-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <span className="ml-auto text-xs text-slate-500">
          Mật độ = Dân số / Diện tích (km²) <GlossaryTooltip termKey="Density" />
        </span>
      </div>

      {/* So sánh tối đa 5 xã/phường */}
      <Card
        title={`So sánh khu vực (${comparedUnits.length}/5 xã/phường)`}
        subtitle="Hiển thị năm thống kê bắt buộc; cảnh báo tự động khi thiếu hoặc khác năm thống kê"
      >
        {(compareHasMissingYear || distinctYears.size > 1) && (
          <div className="mb-3 flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
            <span>
              {distinctYears.size > 1
                ? 'Cảnh báo: Các khu vực đang chọn có năm thống kê khác nhau.'
                : 'Lưu ý: Có khu vực chưa có dữ liệu dân số.'}
            </span>
          </div>
        )}

        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          {comparedUnits.map((u) => (
            <span
              key={u.id}
              className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-1 text-xs font-medium text-blue-900"
            >
              {u.name}
              <button
                type="button"
                onClick={() => toggleCompare(u.id)}
                className="text-blue-500 hover:text-blue-800 cursor-pointer"
                aria-label={`Bỏ so sánh ${u.name}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          {comparedUnits.length < 5 && (
            <select
              value=""
              onChange={(e) => {
                const id = Number(e.target.value);
                if (id) toggleCompare(id);
              }}
              className="rounded-md border border-dashed border-slate-300 bg-slate-50 px-2.5 py-1 text-xs text-slate-700"
            >
              <option value="">+ Thêm xã/phường so sánh...</option>
              {allUnits
                .filter((u) => !compareIds.includes(u.id))
                .map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
            </select>
          )}
        </div>

        {comparedUnits.length === 0 ? (
          <EmptyState title="Chưa chọn khu vực so sánh" description="Chọn tối đa 5 xã/phường để đối chiếu." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 text-slate-600 border-y border-slate-200">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold">Xã/Phường</th>
                  <th className="px-3 py-2 text-right font-semibold">Diện tích (km²)</th>
                  <th className="px-3 py-2 text-right font-semibold">Dân số</th>
                  <th className="px-3 py-2 text-center font-semibold">Năm TK</th>
                  <th className="px-3 py-2 text-right font-semibold">Mật độ (ng/km²)</th>
                  <th className="px-3 py-2 text-right font-semibold">POI</th>
                  <th className="px-3 py-2 text-right font-semibold">Địa điểm KD</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {comparedUnits.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2 font-medium text-slate-900">{u.name}</td>
                    <td className="px-3 py-2 text-right">{formatNumber(u.areaKm2, 2)}</td>
                    <td className="px-3 py-2 text-right">{formatNumber(u.population)}</td>
                    <td className="px-3 py-2 text-center">{u.populationYear ?? '—'}</td>
                    <td className="px-3 py-2 text-right font-semibold text-blue-700">
                      {formatNumber(u.populationDensity)}
                    </td>
                    <td className="px-3 py-2 text-right">{formatNumber(u.poiCount)}</td>
                    <td className="px-3 py-2 text-right">{formatNumber(u.businessCount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <div className="grid gap-4 lg:grid-cols-12">
        <Card
          className="lg:col-span-6"
          title={
            <span>
              Bản đồ Choropleth mật độ dân số (126 xã/phường thật)
              <GlossaryTooltip termKey="Choropleth" />
            </span>
          }
          subtitle="Click xã/phường để xem popup mật độ dân số"
        >
          <MarketMap
            compact
            units={allUnits}
            adminUnitsGeoJson={geoQuery.data?.data ?? null}
            pois={[]}
            businesses={[]}
            layers={{
              boundaries: true,
              roads: false,
              pois: false,
              population: true,
              businesses: false,
            }}
            selectedUnitId={selectedUnitId}
            onSelectUnit={(u) => setSelectedUnitId(u.id)}
          />
        </Card>

        <Card className="lg:col-span-6" title="Top 10 khu vực đông dân nhất" subtitle="Đơn vị: người · Năm 2025">
          <div className="h-[360px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={top10Pop} layout="vertical" margin={{ top: 4, right: 16, left: 10, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <YAxis dataKey="name" type="category" width={104} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => [formatNumber(v) + ' người', 'Dân số']} />
                <Bar dataKey="population" fill="#2563EB" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Tỷ trọng dân số (%)" subtitle="Top 5 khu vực đông dân nhất trên tổng 8,8 triệu dân Hà Nội">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={88}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(1)}%)`}
                  labelLine={false}
                >
                  {pieData.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => [formatNumber(v) + ' người', 'Dân số']} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          title="Tương quan Dân số và Địa điểm kinh doanh (126 ĐVHC)"
          subtitle="Mỗi chấm đại diện cho một xã/phường Hà Nội"
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 16, bottom: 10, left: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  type="number"
                  dataKey="population"
                  name="Dân số"
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                />
                <YAxis type="number" dataKey="businesses" name="Địa điểm KD" tick={{ fontSize: 11 }} />
                <ZAxis range={[45, 45]} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ payload }) => {
                    const p = payload?.[0]?.payload as { name: string; population: number; businesses: number } | undefined;
                    if (!p) return null;
                    return (
                      <div className="rounded border border-slate-200 bg-white p-2 text-xs shadow-sm">
                        <div className="font-semibold text-slate-900">{p.name}</div>
                        <div>Dân số: {formatNumber(p.population)}</div>
                        <div>Địa điểm KD: {formatNumber(p.businesses)}</div>
                      </div>
                    );
                  }}
                />
                <Scatter data={scatterData} fill="#0891B2" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card title="Bảng thống kê dân số 126 xã/phường" subtitle="Phân trang 12 đơn vị/trang · Chọn nhanh để so sánh">
        {pagedUnits.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-600 border-y border-slate-200">
                  <tr>
                    <th className="px-3 py-2 text-left font-semibold">Mã</th>
                    <th className="px-3 py-2 text-left font-semibold">Xã/Phường</th>
                    <th className="px-3 py-2 text-right font-semibold">Diện tích (km²)</th>
                    <th className="px-3 py-2 text-right font-semibold">Dân số</th>
                    <th className="px-3 py-2 text-center font-semibold">Năm</th>
                    <th className="px-3 py-2 text-right font-semibold">Mật độ</th>
                    <th className="px-3 py-2 text-right font-semibold">Tỷ trọng</th>
                    <th className="px-3 py-2 text-center font-semibold">So sánh</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {pagedUnits.map((u) => {
                    const share =
                      u.population !== null && totalPop > 0 ? (u.population / totalPop) * 100 : null;
                    const inCompare = compareIds.includes(u.id);
                    return (
                      <tr key={u.id} className="hover:bg-slate-50">
                        <td className="px-3 py-2 text-slate-500">{u.code}</td>
                        <td className="px-3 py-2 font-medium text-slate-900">{u.name}</td>
                        <td className="px-3 py-2 text-right">{formatNumber(u.areaKm2, 2)}</td>
                        <td className="px-3 py-2 text-right">{formatNumber(u.population)}</td>
                        <td className="px-3 py-2 text-center">{u.populationYear ?? '—'}</td>
                        <td className="px-3 py-2 text-right font-semibold text-blue-700">
                          {formatNumber(u.populationDensity)}
                        </td>
                        <td className="px-3 py-2 text-right">{formatPercent(share, 2)}</td>
                        <td className="px-3 py-2 text-center">
                          <button
                            type="button"
                            onClick={() => toggleCompare(u.id)}
                            disabled={!inCompare && compareIds.length >= 5}
                            className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium cursor-pointer disabled:opacity-40 ${
                              inCompare
                                ? 'bg-blue-600 text-white'
                                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {inCompare ? 'Đã chọn' : <><Plus className="h-3 w-3" /> So sánh</>}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination
              page={page}
              totalPages={totalPages}
              totalItems={filteredUnits.length}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>
    </div>
  );
}
