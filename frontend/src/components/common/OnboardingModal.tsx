import { Compass, Layers, MapPin, Scale, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function OnboardingModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-2xl rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden">
        <div className="bg-[#0F2747] px-6 py-5 text-white flex items-start justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-cyan-300">
              Chào mừng đến với MarketScope
            </p>
            <h2 className="mt-1 text-xl font-semibold">
              Hanoi Market Intelligence Platform
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Understand Locations. Discover Opportunities.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hướng dẫn"
            className="rounded-md p-1 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="rounded-lg border border-blue-100 bg-blue-50/70 p-3.5 text-xs text-slate-700 leading-relaxed">
            <strong className="text-blue-900">Địa bàn nghiên cứu:</strong> Thành phố Hà Nội theo cấu trúc hành chính mới
            <strong> 126 đơn vị cấp xã</strong> (51 phường, 75 xã – Nghị quyết 1656/NQ-UBTVQH15, hiệu lực từ 01/07/2025).
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200 p-3.5">
              <Compass className="h-5 w-5 text-blue-600 mb-2" />
              <h3 className="text-sm font-semibold text-slate-900">1. Khám phá tổng quan</h3>
              <p className="mt-1 text-xs text-slate-600">
                Xem KPI dân số, mật độ, POI, doanh nghiệp và các nhận định tự động trên Dashboard.
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 p-3.5">
              <Layers className="h-5 w-5 text-cyan-600 mb-2" />
              <h3 className="text-sm font-semibold text-slate-900">2. Phân tích bản đồ</h3>
              <p className="mt-1 text-xs text-slate-600">
                Bật/tắt 5 lớp dữ liệu, click xem chi tiết xã/phường và quét POI trong bán kính 500m – 3km.
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 p-3.5">
              <Scale className="h-5 w-5 text-emerald-600 mb-2" />
              <h3 className="text-sm font-semibold text-slate-900">3. Hỗ trợ quyết định</h3>
              <p className="mt-1 text-xs text-slate-600">
                Chọn loại hình kinh doanh, chỉnh trọng số (tổng 100%) để xếp hạng khu vực tiềm năng minh bạch.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <span className="flex items-center gap-1.5 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-emerald-600" />
              Dữ liệu thật Hà Nội: <strong>126 ĐVHC</strong> · 8,8 triệu dân (2025) · 10.832 POI.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/map');
                }}
                className="rounded-md border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Mở Bản đồ thị trường
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-md bg-[#0F2747] px-4 py-2 text-xs font-medium text-white hover:bg-[#163661] cursor-pointer"
              >
                Bắt đầu khám phá
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
