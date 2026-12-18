import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Compass,
  Info,
  Map as MapIcon,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react';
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
  ErrorState,
  GlossaryTooltip,
  LoadingState,
  PageHeader,
} from '@/components/common/UiPrimitives';
import { MarketMap } from '@/components/map/MarketMap';
import {
  useAdminUnits,
  useAdminUnitsGeoJson,
  useDashboardSummary,
} from '@/hooks/useMarketData';
import { formatNumber } from '@/utils/format';

export function DashboardPage() {
  const navigate = useNavigate();
  const [selectedUnitId, setSelectedUnitId] = useState<number | null>(null);

  const summaryQuery = useDashboardSummary();
  const unitsQuery = useAdminUnits();
  const geoQuery = useAdminUnitsGeoJson();

  if (summaryQuery.isLoading || unitsQuery.isLoading) {
    return <LoadingState message="Đang tải dữ liệu tổng quan 126 xã/phường Hà Nội..." />;
  }

  if (summaryQuery.isError || !summaryQuery.data) {
    return (
      <ErrorState
        title="Không thể kết nối Backend API"
        message={
          summaryQuery.error instanceof Error
            ? summaryQuery.error.message
            : 'Hãy đảm bảo máy chủ Backend đang chạy tại http://localhost:4000.'
        }
        onRetry={() => summaryQuery.refetch()}
      />
    );
  }

  const { kpis: apiKpis, charts, insights } = summaryQuery.data.data;
  const units = unitsQuery.data?.data ?? [];
  const adminUnitsGeoJson = geoQuery.data?.data ?? null;

  const kpis = [
    {
      label: 'Tổng diện tích Hà Nội',
      value: formatNumber(apiKpis.totalAreaKm2, 2),
      unit: 'km²',
      icon: Compass,
      desc: 'Tổng diện tích tự nhiên chính thức 126 ĐVHC',
      source: 'CV 2896/BNV-CQĐP · 2025',
    },
    {
      label: 'Tổng dân số Hà Nội',
      value: formatNumber(apiKpis.totalPopulation),
      unit: 'người',
      icon: Users,
      desc: `Quy mô dân số năm ${apiKpis.populationYear} của 126 xã/phường`,
      source: 'CV 2896/BNV-CQĐP · 2025',
    },
    {
      label: 'Đơn vị hành chính mới',
      value: String(apiKpis.totalUnits),
      unit: `${apiKpis.phuongCount} P / ${apiKpis.xaCount} X`,
      icon: MapIcon,
      desc: 'Nghị quyết 1656/NQ-UBTVQH15 (hiệu lực 01/07/2025)',
      source: 'UBTVQH · 07/2025',
    },
    {
      label: 'Tổng số POI (Hà Nội)',
      value: formatNumber(apiKpis.totalPois),
      unit: 'địa điểm',
      icon: MapPin,
      desc: 'Phân loại theo 10 nhóm tiện ích (Spatial Join)',
      source: 'OpenStreetMap · 18/12/2026',
    },
    {
      label: 'Địa điểm kinh doanh',
      value: formatNumber(apiKpis.totalBusinesses),
      unit: 'đơn vị',
      icon: Building2,
      desc: 'Địa điểm KD từ OSM (tách biệt DN đăng ký)',
      source: 'OpenStreetMap · 18/12/2026',
    },
    {
      label: 'Mật độ dân số TB',
      value: formatNumber(apiKpis.avgPopulationDensity, 0),
      unit: 'người/km²',
      icon: Info,
      desc: 'Tính = Tổng dân số / Tổng diện tích toàn TP',
      source: 'Tính toán từ DB',
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Tổng quan thị trường Hà Nội"
        description="Dữ liệu thật toàn Thành phố Hà Nội theo cấu trúc hành chính mới 126 xã/phường (Nghị quyết 1656/NQ-UBTVQH15)."
        guide="Click từng xã/phường trên bản đồ tổng quan để xem nhanh chỉ số, hoặc mở Bản đồ thị trường để khám phá đủ 5 lớp dữ liệu."
        isDemo={false}
        actions={
          <>
            <button
              type="button"
              onClick={() => navigate('/map')}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <MapIcon className="h-3.5 w-3.5 text-blue-600" />
              Mở Bản đồ thị trường
            </button>
            <button
              type="button"
              onClick={() => navigate('/decision')}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0F2747] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#163661] cursor-pointer"
            >
              Chấm điểm khu vực tiềm năng
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </>
        }
      />

      {/* 6 KPI Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-2xs flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-medium text-slate-600 leading-snug">{k.label}</span>
                <Icon className="h-4 w-4 shrink-0 text-blue-600" />
              </div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {k.value}
                </span>
                <span className="text-[11px] font-medium text-slate-500">{k.unit}</span>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500 leading-snug">{k.desc}</p>
              <div className="mt-2 border-t border-slate-100 pt-1.5 text-[10px] text-slate-400">
                Nguồn: {k.source}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bản đồ tổng quan 126 xã/phường thật + Market Insights */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card
          className="lg:col-span-7"
          title={
            <span>
              Bản đồ 126 xã/phường Hà Nội (Choropleth mật độ dân số)
              <GlossaryTooltip termKey="Choropleth" />
            </span>
          }
          subtitle="Polygon ranh giới thật trên nền WeMap GL JS · Click từng khu vực để xem popup"
          right={
            <button
              type="button"
              onClick={() => navigate('/map')}
              className="text-xs font-medium text-blue-600 hover:underline cursor-pointer"
            >
              Toàn màn hình →
            </button>
          }
        >
          <MarketMap
            compact
            units={units}
            adminUnitsGeoJson={adminUnitsGeoJson}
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

        <Card
          className="lg:col-span-5"
          title={
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-cyan-600" />
              Market Insights (tính động từ dữ liệu thật)
            </span>
          }
          subtitle="Tự động rút trích từ 126 xã/phường, 10.832 POI và 6.700 địa điểm KD"
        >
          <div className="space-y-3">
            {insights.map((ins, i) => (
              <div
                key={i}
                className="rounded-md border border-slate-100 bg-slate-50/80 p-3 space-y-1"
              >
                <div className="text-xs font-semibold text-[#0F2747]">{ins.title}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{ins.detail}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* 5 Biểu đồ thật */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="1. Dân số theo xã/phường (Top 10 Hà Nội)" subtitle="Đơn vị: người · Năm 2025">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.populationTop10} margin={{ top: 8, right: 12, left: 4, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-20} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip formatter={(v: number) => [formatNumber(v) + ' người', 'Dân số']} />
                <Bar dataKey="population" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="2. Số lượng POI theo 10 danh mục" subtitle="10.832 POI trong ranh giới Hà Nội">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.poiByCategory} margin={{ top: 8, right: 12, left: 4, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-20} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => [formatNumber(v) + ' POI', 'Số lượng']} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {charts.poiByCategory.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="3. Địa điểm kinh doanh theo ngành nghề" subtitle="6.700 địa điểm KD (OSM) phân nhóm">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.businessByCategory} layout="vertical" margin={{ top: 4, right: 16, left: 20, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={132} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => [formatNumber(v) + ' đơn vị', 'Số lượng']} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {charts.businessByCategory.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card title="4. Top 5 xã/phường đông dân" subtitle="Quy mô dân số 2025">
            <ol className="space-y-2.5 text-xs">
              {charts.top5Population.map((item, idx) => (
                <li key={item.id} className="space-y-1">
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-800">
                      {idx + 1}. {item.shortName}
                    </span>
                    <span className="font-semibold tabular-nums text-blue-700">
                      {formatNumber(item.value)}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{ width: `${(item.value / charts.top5Population[0].value) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          <Card title="5. Top 5 tập trung kinh doanh" subtitle="Địa điểm KD ghi nhận từ OSM">
            <ol className="space-y-2.5 text-xs">
              {charts.top5Businesses.map((item, idx) => (
                <li key={item.id} className="space-y-1">
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-800">
                      {idx + 1}. {item.shortName}
                    </span>
                    <span className="font-semibold tabular-nums text-cyan-700">
                      {formatNumber(item.value)}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-cyan-600"
                      style={{ width: `${(item.value / charts.top5Businesses[0].value) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </div>
  );
}
