import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Coffee, Download, Info, MapPin } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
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
import { useAdminUnits, usePoiCategories } from '@/hooks/useMarketData';
import { api } from '@/services/api';
import { formatNumber } from '@/utils/format';

const PAGE_SIZE = 12;

export function PoiAnalyticsPage() {
  const navigate = useNavigate();
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [unitFilter, setUnitFilter] = useState<number | 'all'>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [compareA, setCompareA] = useState<number>(1);
  const [compareB, setCompareB] = useState<number>(2);

  const unitsQuery = useAdminUnits();
  const catQuery = usePoiCategories();
  const poisQuery = useQuery({
    queryKey: ['pois-table', page, categoryFilter, unitFilter, search],
    queryFn: () =>
      api.getPois({
        page,
        limit: PAGE_SIZE,
        category: categoryFilter,
        adminUnitId: unitFilter,
        search,
      }),
  });

  const units = unitsQuery.data?.data ?? [];
  const categories = catQuery.data?.data ?? [];

  const byCategory = useMemo(
    () =>
      categories
        .map((c) => ({ code: c.code, name: c.nameVi, color: c.color, count: c.count ?? 0 }))
        .sort((a, b) => b.count - a.count),
    [categories]
  );

  const totalPois = useMemo(() => byCategory.reduce((s, c) => s + c.count, 0), [byCategory]);
  const totalArea = useMemo(() => units.reduce((s, u) => s + (u.areaKm2 ?? 0), 0), [units]);

  const top10Units = useMemo(
    () =>
      [...units]
        .sort((a, b) => b.poiCount - a.poiCount)
        .slice(0, 10)
        .map((u) => ({ name: u.shortName, poiCount: u.poiCount })),
    [units]
  );

  if (unitsQuery.isLoading || catQuery.isLoading) {
    return <LoadingState message="Đang tải thống kê 10.832 POI Hà Nội..." />;
  }
  if (unitsQuery.isError) {
    return <ErrorState onRetry={() => unitsQuery.refetch()} />;
  }

  const unitA = units.find((u) => u.id === compareA) ?? units[0];
  const unitB = units.find((u) => u.id === compareB) ?? units[1] ?? units[0];
  const pagedPois = poisQuery.data?.data ?? [];
  const totalItems = poisQuery.data?.meta?.total ?? 0;
  const totalPages = poisQuery.data?.meta?.totalPages ?? 1;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Phân tích POI (Point of Interest)"
        description="Phân bố 10.832 POI theo 10 danh mục trên 126 xã/phường Hà Nội (OpenStreetMap)."
        guide="Lọc theo danh mục POI, so sánh 2 khu vực cho bài toán mở Quán cà phê, hoặc bấm 'Xem' để định vị trên WeMap."
        isDemo={false}
        actions={
          <a
            href={api.exportCsvUrl('pois')}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-blue-600" />
            Xuất CSV toàn bộ POI
          </a>
        }
      />

      <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50/70 px-3.5 py-2.5 text-xs text-blue-950">
        <Info className="h-4 w-4 shrink-0 text-blue-600 mt-0.5" />
        <span>
          <strong>Lưu ý về độ bao phủ:</strong> Dữ liệu POI <GlossaryTooltip termKey="POI" /> từ OpenStreetMap phản ánh mức độ tập trung tiện ích tương đối, <strong>không khẳng định bao phủ 100%</strong> mọi cơ sở kinh doanh thực tế.
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-3.5">
          <div className="text-xs text-slate-500">Tổng số POI (Hà Nội)</div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-slate-900">{formatNumber(totalPois)}</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-3.5">
          <div className="text-xs text-slate-500">Mật độ POI trung bình</div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-blue-700">
            {totalArea > 0 ? formatNumber(totalPois / totalArea, 2) : '—'}{' '}
            <span className="text-xs font-normal text-slate-500">POI/km²</span>
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-3.5">
          <div className="text-xs text-slate-500">Nhóm POI phổ biến nhất</div>
          <div className="mt-1 text-lg font-bold text-slate-900">{byCategory[0]?.name}</div>
          <div className="text-[11px] text-slate-500 tabular-nums">{formatNumber(byCategory[0]?.count)} điểm</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-3.5">
          <div className="text-xs text-slate-500">Khu vực nhiều POI nhất</div>
          <div className="mt-1 text-lg font-bold text-slate-900">{top10Units[0]?.name}</div>
          <div className="text-[11px] text-slate-500 tabular-nums">{formatNumber(top10Units[0]?.poiCount)} điểm</div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Số lượng POI theo 10 danh mục" subtitle="Sắp xếp giảm dần">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCategory} margin={{ top: 8, right: 12, left: 4, bottom: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-20} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => [formatNumber(v) + ' POI', 'Số lượng']} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {byCategory.map((c, idx) => (
                    <Cell key={idx} fill={c.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Top 10 xã/phường tập trung nhiều POI" subtitle="Tổng hợp 10 danh mục trên 126 ĐVHC">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={top10Units} layout="vertical" margin={{ top: 4, right: 16, left: 10, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={104} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => [formatNumber(v) + ' POI', 'Tổng POI']} />
                <Bar dataKey="poiCount" fill="#0891B2" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {unitA && unitB && (
        <Card
          title={
            <span className="inline-flex items-center gap-1.5">
              <Coffee className="h-4 w-4 text-orange-600" />
              So sánh 2 khu vực cho bài toán mở Quán cà phê
            </span>
          }
          subtitle="Đối chiếu dân cư, trường học, văn phòng và mức độ tập trung ăn uống"
        >
          <div className="mb-4 flex flex-wrap items-center gap-3 text-xs">
            <select
              value={unitA.id}
              onChange={(e) => setCompareA(Number(e.target.value))}
              className="rounded border border-slate-200 px-2.5 py-1.5"
            >
              {units.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
            <span className="text-slate-400">vs</span>
            <select
              value={unitB.id}
              onChange={(e) => setCompareB(Number(e.target.value))}
              className="rounded border border-slate-200 px-2.5 py-1.5"
            >
              {units.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 text-slate-600 border-y border-slate-200">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold">Yếu tố phân tích</th>
                  <th className="px-3 py-2 text-right font-semibold">{unitA.name}</th>
                  <th className="px-3 py-2 text-right font-semibold">{unitB.name}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                <tr>
                  <td className="px-3 py-2">Mật độ dân số (người/km²)</td>
                  <td className="px-3 py-2 text-right font-medium">{formatNumber(unitA.populationDensity)}</td>
                  <td className="px-3 py-2 text-right font-medium">{formatNumber(unitB.populationDensity)}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2">POI Giáo dục (trường học)</td>
                  <td className="px-3 py-2 text-right font-medium">{unitA.poiByCategory?.education ?? 0}</td>
                  <td className="px-3 py-2 text-right font-medium">{unitB.poiByCategory?.education ?? 0}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2">Văn phòng & Tài chính</td>
                  <td className="px-3 py-2 text-right font-medium">
                    {(unitA.businessByCategory?.office ?? 0) + (unitA.businessByCategory?.finance ?? 0)}
                  </td>
                  <td className="px-3 py-2 text-right font-medium">
                    {(unitB.businessByCategory?.office ?? 0) + (unitB.businessByCategory?.finance ?? 0)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2">POI Ăn uống / Cà phê ghi nhận</td>
                  <td className="px-3 py-2 text-right font-medium text-orange-700">{unitA.poiByCategory?.food ?? 0}</td>
                  <td className="px-3 py-2 text-right font-medium text-orange-700">{unitB.poiByCategory?.food ?? 0}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2">Mật độ POI (điểm/km²)</td>
                  <td className="px-3 py-2 text-right font-medium">{formatNumber(unitA.poiDensity, 1)}</td>
                  <td className="px-3 py-2 text-right font-medium">{formatNumber(unitB.poiDensity, 1)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Card title="Danh sách POI chi tiết (phân trang từ Backend)" subtitle="Truy vấn trực tiếp GET /api/pois">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Tìm tên hoặc địa chỉ POI..."
            className="w-60 rounded border border-slate-200 px-2.5 py-1.5 focus:border-blue-500 focus:outline-none"
          />
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="rounded border border-slate-200 px-2.5 py-1.5"
          >
            <option value="all">Tất cả 10 danh mục</option>
            {categories.map((c) => (
              <option key={c.code} value={c.code}>{c.nameVi} ({c.count ?? 0})</option>
            ))}
          </select>
          <select
            value={unitFilter}
            onChange={(e) => {
              setUnitFilter(e.target.value === 'all' ? 'all' : Number(e.target.value));
              setPage(1);
            }}
            className="rounded border border-slate-200 px-2.5 py-1.5"
          >
            <option value="all">Tất cả 126 xã/phường</option>
            {units.map((u) => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
        </div>

        {poisQuery.isLoading ? (
          <LoadingState message="Đang tải danh sách POI..." />
        ) : pagedPois.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-600 border-y border-slate-200">
                  <tr>
                    <th className="px-3 py-2 text-left font-semibold">Tên địa điểm</th>
                    <th className="px-3 py-2 text-left font-semibold">Danh mục</th>
                    <th className="px-3 py-2 text-left font-semibold">Xã/Phường</th>
                    <th className="px-3 py-2 text-left font-semibold">Địa chỉ</th>
                    <th className="px-3 py-2 text-center font-semibold">Bản đồ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pagedPois.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2 font-medium text-slate-900">{p.name}</td>
                      <td className="px-3 py-2 text-slate-600">{p.categoryName}</td>
                      <td className="px-3 py-2 text-slate-700">{p.adminUnitName}</td>
                      <td className="px-3 py-2 text-slate-500">{p.address}</td>
                      <td className="px-3 py-2 text-center">
                        <button
                          type="button"
                          onClick={() => navigate(`/map?poi=${p.id}`)}
                          className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-blue-700 hover:bg-blue-50 cursor-pointer"
                        >
                          <MapPin className="h-3 w-3" />
                          Xem
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={page}
              totalPages={totalPages}
              totalItems={totalItems}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>
    </div>
  );
}
