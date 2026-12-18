import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, Download, MapPin, ShieldCheck } from 'lucide-react';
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
import type { EntityType } from '@/types';
import {
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  Pagination,
} from '@/components/common/UiPrimitives';
import { useAdminUnits, useBusinessCategories } from '@/hooks/useMarketData';
import { api } from '@/services/api';
import { entityTypeLabel, formatNumber } from '@/utils/format';

const PAGE_SIZE = 12;

export function BusinessAnalyticsPage() {
  const navigate = useNavigate();
  const [selectedIndustry, setSelectedIndustry] = useState('food_service');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [entityFilter, setEntityFilter] = useState<'all' | EntityType>('all');
  const [unitFilter, setUnitFilter] = useState<number | 'all'>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const unitsQuery = useAdminUnits();
  const catQuery = useBusinessCategories();
  const bizQuery = useQuery({
    queryKey: ['businesses-table', page, categoryFilter, entityFilter, unitFilter, search],
    queryFn: () =>
      api.getBusinesses({
        page,
        limit: PAGE_SIZE,
        category: categoryFilter,
        entityType: entityFilter,
        adminUnitId: unitFilter,
        search,
      }),
  });

  const units = unitsQuery.data?.data ?? [];
  const categories = catQuery.data?.data ?? [];

  const byIndustry = useMemo(
    () =>
      categories
        .map((c) => ({ code: c.code, name: c.nameVi, color: c.color, count: c.count ?? 0 }))
        .sort((a, b) => b.count - a.count),
    [categories]
  );

  const competition = useMemo(() => {
    const rows = units.map((u) => {
      const count = u.businessByCategory?.[selectedIndustry] ?? 0;
      const density = u.areaKm2 ? Math.round((count / u.areaKm2) * 10) / 10 : null;
      return { id: u.id, name: u.name, shortName: u.shortName, count, density };
    });
    const sortedDesc = [...rows].sort((a, b) => b.count - a.count);
    const sortedAsc = [...rows].sort((a, b) => a.count - b.count);
    return {
      total: rows.reduce((s, r) => s + r.count, 0),
      highAreas: sortedDesc.slice(0, 5),
      lowAreas: sortedAsc.slice(0, 5),
      industryName: categories.find((c) => c.code === selectedIndustry)?.nameVi ?? selectedIndustry,
    };
  }, [units, categories, selectedIndustry]);

  if (unitsQuery.isLoading || catQuery.isLoading) {
    return <LoadingState message="Đang tải thống kê 6.700 địa điểm kinh doanh Hà Nội..." />;
  }
  if (unitsQuery.isError) {
    return <ErrorState onRetry={() => unitsQuery.refetch()} />;
  }

  const pagedBusinesses = bizQuery.data?.data ?? [];
  const totalItems = bizQuery.data?.meta?.total ?? 0;
  const totalPages = bizQuery.data?.meta?.totalPages ?? 1;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Phân tích doanh nghiệp & Mức độ cạnh tranh"
        description="Thống kê 6.700 địa điểm kinh doanh theo ngành nghề trên 126 xã/phường Hà Nội."
        guide="Chọn ngành nghề trong khung Competitive Analysis để so sánh khu vực tập trung cao và thấp."
        isDemo={false}
        actions={
          <a
            href={api.exportCsvUrl('businesses')}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-blue-600" />
            Xuất CSV địa điểm KD
          </a>
        }
      />

      <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-950">
        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
        <span>
          <strong>Phân biệt loại thực thể:</strong> Dữ liệu hiện tại từ OpenStreetMap được gắn rõ <em>Địa điểm kinh doanh (OSM)</em> và trạng thái <em>Chưa xác minh</em> — không đánh đồng với danh sách doanh nghiệp đăng ký (có MST). Bạn có thể bổ sung danh sách doanh nghiệp hợp pháp qua mục <strong>Quản lý dữ liệu</strong>.
        </span>
      </div>

      <Card
        title="Phân tích cạnh tranh theo ngành (Competitive Analysis)"
        subtitle="Chọn ngành nghề để đối chiếu 5 khu vực tập trung cao nhất và 5 khu vực ít ghi nhận nhất"
        right={
          <select
            value={selectedIndustry}
            onChange={(e) => setSelectedIndustry(e.target.value)}
            className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800"
          >
            {categories.map((c) => (
              <option key={c.code} value={c.code}>
                {c.nameVi} ({c.count ?? 0})
              </option>
            ))}
          </select>
        }
      >
        <div className="mb-3 text-xs text-slate-600">
          Tổng ghi nhận trong ngành <strong className="text-slate-900">{competition.industryName}</strong>:{' '}
          <strong className="tabular-nums text-blue-700">{formatNumber(competition.total)}</strong> đơn vị trên 126 xã/phường.
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-red-100 bg-red-50/40 p-3.5">
            <h3 className="text-xs font-semibold text-red-900 mb-2">
              Top 5 khu vực tập trung cao (Cạnh tranh lớn)
            </h3>
            <ul className="space-y-1.5 text-xs tabular-nums">
              {competition.highAreas.map((a, idx) => (
                <li key={a.id} className="flex items-center justify-between">
                  <span className="text-slate-800">{idx + 1}. {a.name}</span>
                  <span className="font-semibold text-red-700">
                    {a.count} đơn vị ({a.density ?? '—'}/km²)
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-emerald-100 bg-emerald-50/40 p-3.5">
            <h3 className="text-xs font-semibold text-emerald-900 mb-2">
              Top 5 khu vực ít ghi nhận (Ít đối thủ hơn)
            </h3>
            <ul className="space-y-1.5 text-xs tabular-nums">
              {competition.lowAreas.map((a, idx) => (
                <li key={a.id} className="flex items-center justify-between">
                  <span className="text-slate-800">{idx + 1}. {a.name}</span>
                  <span className="font-semibold text-emerald-700">
                    {a.count} đơn vị ({a.density ?? '—'}/km²)
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Phân bố theo nhóm ngành nghề" subtitle="Nhóm ngành ánh xạ chuẩn VSIC">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byIndustry.slice(0, 8)} layout="vertical" margin={{ top: 4, right: 16, left: 16, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={132} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => [formatNumber(v) + ' đơn vị', 'Số lượng']} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {byIndustry.slice(0, 8).map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Top 10 khu vực tập trung nhiều địa điểm KD" subtitle="Tổng hợp trên 126 xã/phường">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[...units]
                  .sort((a, b) => b.businessCount - a.businessCount)
                  .slice(0, 10)
                  .map((u) => ({ name: u.shortName, count: u.businessCount }))}
                margin={{ top: 8, right: 12, left: 4, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-20} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => [formatNumber(v) + ' đơn vị', 'Địa điểm KD']} />
                <Bar dataKey="count" fill="#0F2747" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card title="Danh sách doanh nghiệp & địa điểm kinh doanh" subtitle="Truy vấn phân trang GET /api/businesses">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Tìm tên, MST hoặc địa chỉ..."
            className="w-56 rounded border border-slate-200 px-2.5 py-1.5 focus:border-blue-500 focus:outline-none"
          />
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="rounded border border-slate-200 px-2.5 py-1.5"
          >
            <option value="all">Tất cả ngành nghề</option>
            {categories.map((c) => (
              <option key={c.code} value={c.code}>{c.nameVi}</option>
            ))}
          </select>
          <select
            value={entityFilter}
            onChange={(e) => {
              setEntityFilter(e.target.value as 'all' | EntityType);
              setPage(1);
            }}
            className="rounded border border-slate-200 px-2.5 py-1.5"
          >
            <option value="all">Tất cả loại thực thể</option>
            <option value="business_location">Địa điểm kinh doanh (OSM)</option>
            <option value="registered_enterprise">Doanh nghiệp đăng ký</option>
            <option value="branch">Chi nhánh / VPĐD</option>
            <option value="store">Cửa hàng</option>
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

        {bizQuery.isLoading ? (
          <LoadingState message="Đang tải danh sách..." />
        ) : pagedBusinesses.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-600 border-y border-slate-200">
                  <tr>
                    <th className="px-3 py-2 text-left font-semibold">Tên đơn vị</th>
                    <th className="px-3 py-2 text-left font-semibold">Loại thực thể</th>
                    <th className="px-3 py-2 text-left font-semibold">Ngành nghề</th>
                    <th className="px-3 py-2 text-left font-semibold">Xã/Phường</th>
                    <th className="px-3 py-2 text-center font-semibold">Xác minh</th>
                    <th className="px-3 py-2 text-center font-semibold">Bản đồ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pagedBusinesses.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2">
                        <div className="font-medium text-slate-900">{b.name}</div>
                        <div className="text-[11px] text-slate-500">
                          {b.taxCode ? `MST: ${b.taxCode} · ` : ''}
                          {b.address}
                        </div>
                      </td>
                      <td className="px-3 py-2 text-slate-700">{entityTypeLabel(b.entityType)}</td>
                      <td className="px-3 py-2 text-slate-600">{b.categoryName}</td>
                      <td className="px-3 py-2 text-slate-700">{b.adminUnitName}</td>
                      <td className="px-3 py-2 text-center">
                        {b.verificationStatus === 'verified' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                            <ShieldCheck className="h-3 w-3" /> Đã xác minh
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                            Chưa xác minh
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-center">
                        <button
                          type="button"
                          onClick={() => navigate(`/map?business=${b.id}`)}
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
