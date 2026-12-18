import { AlertTriangle, RefreshCw } from 'lucide-react';

export function MapErrorState({
  reason = 'Không thể kết nối máy chủ bản đồ WeMap (kiểm tra VITE_WEMAP_TOKEN hoặc kết nối mạng).',
  onRetry,
}: {
  reason?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex h-full min-h-[360px] w-full flex-col items-center justify-center bg-slate-100 p-6 text-center">
      <div className="max-w-md rounded-lg border border-amber-200 bg-white p-5 shadow-xs space-y-2.5">
        <AlertTriangle className="mx-auto h-8 w-8 text-amber-600" />
        <h3 className="text-sm font-semibold text-slate-900">Bản đồ tạm thời chưa tải được</h3>
        <p className="text-xs text-slate-600 leading-relaxed">{reason}</p>
        <p className="text-[11px] text-slate-500">
          Các bảng dữ liệu, biểu đồ và công cụ phân tích vẫn hoạt động bình thường.
        </p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0F2747] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#163661] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Tải lại bản đồ
          </button>
        )}
      </div>
    </div>
  );
}
