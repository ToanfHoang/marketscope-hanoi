import { Loader2 } from 'lucide-react';

export function MapLoadingState({ message = 'Đang khởi tạo bản đồ Hà Nội...' }: { message?: string }) {
  return (
    <div className="flex h-full min-h-[360px] w-full flex-col items-center justify-center bg-slate-100/90 text-slate-600 gap-2.5 p-6">
      <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}
