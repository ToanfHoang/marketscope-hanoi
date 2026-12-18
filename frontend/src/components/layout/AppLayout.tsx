import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Database,
  HelpCircle,
  Info,
  LayoutDashboard,
  Map as MapIcon,
  MapPin,
  Menu,
  Scale,
  Search,
  Users,
  X,
} from 'lucide-react';
import { api } from '@/services/api';
import { OnboardingModal } from '@/components/common/OnboardingModal';
import { cn } from '@/utils/format';

const NAV_ITEMS = [
  { to: '/', label: 'Tổng quan', icon: LayoutDashboard, exact: true },
  { to: '/map', label: 'Bản đồ thị trường', icon: MapIcon },
  { to: '/population', label: 'Phân tích dân cư', icon: Users },
  { to: '/poi', label: 'Phân tích POI', icon: MapPin },
  { to: '/business', label: 'Phân tích doanh nghiệp', icon: Building2 },
  { to: '/decision', label: 'Hỗ trợ quyết định', icon: Scale },
  { to: '/data', label: 'Quản lý dữ liệu', icon: Database },
  { to: '/about', label: 'Giới thiệu hệ thống', icon: Info },
];

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Tổng quan thị trường',
  '/map': 'Bản đồ thị trường',
  '/population': 'Phân tích dân cư',
  '/poi': 'Phân tích POI',
  '/business': 'Phân tích doanh nghiệp',
  '/decision': 'Hỗ trợ quyết định',
  '/data': 'Quản lý dữ liệu',
  '/about': 'Giới thiệu hệ thống',
};

const ONBOARDING_KEY = 'marketscope_onboarding_seen_v1';

export function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ONBOARDING_KEY) !== '1';
    } catch {
      return false;
    }
  });

  const handleCloseOnboarding = () => {
    setShowOnboarding(false);
    try {
      localStorage.setItem(ONBOARDING_KEY, '1');
    } catch {
      // ignore
    }
  };

  const pageTitle = ROUTE_TITLES[location.pathname] ?? 'MarketScope';
  const isMapPage = location.pathname === '/map';

  const [searchResults, setSearchResults] = useState<
    Array<{ type: string; label: string; sub: string; to: string }>
  >([]);

  // Tìm kiếm nhanh trên Header gọi trực tiếp GET /api/search
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(() => {
      api
        .searchAll(q)
        .then((res) => {
          const d = res.data;
          setSearchResults([
            ...d.units.map((u) => ({ type: 'Xã/Phường', label: u.label, sub: `Mã ${u.code}`, to: `/map?unit=${u.id}` })),
            ...d.pois.map((p) => ({ type: 'POI', label: p.label, sub: p.sub, to: `/map?poi=${p.id}` })),
            ...d.businesses.map((b) => ({ type: 'Doanh nghiệp', label: b.label, sub: b.sub, to: `/map?business=${b.id}` })),
          ]);
        })
        .catch(() => setSearchResults([]));
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar trái */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex flex-col bg-[#0F2747] text-slate-100 transition-all duration-200 lg:static',
          collapsed ? 'w-[68px]' : 'w-60',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo */}
        <div className="flex h-14 items-center justify-between border-b border-white/10 px-3.5">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 text-left overflow-hidden cursor-pointer"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-500/20 border border-cyan-400/30 text-cyan-300">
              <Compass className="h-5 w-5" />
            </div>
            {!collapsed && (
              <div className="truncate">
                <div className="text-sm font-bold tracking-tight text-white">MarketScope</div>
                <div className="text-[10px] text-cyan-300/90 truncate">Hanoi Intelligence</div>
              </div>
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden rounded p-1 text-slate-300 hover:bg-white/10"
            aria-label="Đóng menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Menu điều hướng */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Nút thu gọn Sidebar */}
        <div className="hidden lg:flex border-t border-white/10 p-2.5">
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="flex w-full items-center justify-center gap-2 rounded-md py-1.5 text-xs text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            {!collapsed && <span>Thu gọn menu</span>}
          </button>
        </div>
      </aside>

      {/* Khu vực nội dung chính */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-md p-1.5 text-slate-600 hover:bg-slate-100"
              aria-label="Mở menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <span>MarketScope</span>
                <span>/</span>
                <span className="font-medium text-slate-800 truncate">{pageTitle}</span>
              </div>
            </div>
            <span className="hidden md:inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 shrink-0">
              <MapPin className="h-3.5 w-3.5 text-blue-600" />
              TP. Hà Nội · 126 ĐVHC (NQ 1656)
            </span>
          </div>

          {/* Tìm kiếm nhanh */}
          <div className="relative hidden sm:block w-64 lg:w-80">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setTimeout(() => setSearchOpen(false), 180)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm xã/phường, POI, doanh nghiệp..."
              className="w-full rounded-md border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
            {searchOpen && query.trim().length >= 2 && (
              <div className="absolute left-0 right-0 top-full mt-1 z-50 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                {searchResults.length === 0 ? (
                  <div className="px-3 py-2 text-xs text-slate-500">
                    Không tìm thấy kết quả phù hợp.
                  </div>
                ) : (
                  searchResults.map((r, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onMouseDown={() => {
                        setQuery('');
                        setSearchOpen(false);
                        navigate(r.to);
                      }}
                      className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs hover:bg-slate-50 cursor-pointer"
                    >
                      <div className="truncate">
                        <div className="font-medium text-slate-800 truncate">{r.label}</div>
                        <div className="text-[11px] text-slate-500">{r.sub}</div>
                      </div>
                      <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                        {r.type}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Hành động phải */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Dữ liệu thật Hà Nội
            </span>
            <button
              type="button"
              onClick={() => setShowOnboarding(true)}
              title="Hướng dẫn bắt đầu nhanh"
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <HelpCircle className="h-3.5 w-3.5 text-blue-600" />
              <span className="hidden md:inline">Hướng dẫn</span>
            </button>
            <div className="flex items-center gap-2 border-l border-slate-200 pl-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0F2747] text-xs font-semibold text-white">
                SV
              </div>
              <div className="hidden xl:block leading-tight">
                <div className="text-xs font-medium text-slate-800">Sinh viên TMĐT</div>
                <div className="text-[10px] text-slate-500">Đồ án cuối kỳ</div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className={cn('flex-1 min-w-0', isMapPage ? 'p-0' : 'p-4 md:p-6')}>
          <Outlet />
        </main>
      </div>

      <OnboardingModal open={showOnboarding} onClose={handleCloseOnboarding} />
    </div>
  );
}
