import type { ReactNode } from 'react';
import { AlertCircle, Database, Info, RefreshCw } from 'lucide-react';
import { GLOSSARY } from '@/data/demoData';
import { cn } from '@/utils/format';

export function DemoBadge({ label = 'DEMO', className }: { label?: string; className?: string }) {
  return (
    <span
      title="Dữ liệu mẫu phục vụ kiểm thử giao diện Phase 2 – không phải số liệu thống kê thực tế"
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-amber-800',
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
      {label}
    </span>
  );
}

export function GlossaryTooltip({ termKey }: { termKey: keyof typeof GLOSSARY }) {
  const item = GLOSSARY[termKey];
  if (!item) return null;
  return (
    <span className="group relative inline-flex items-center align-middle ml-1">
      <Info className="h-3.5 w-3.5 text-slate-400 hover:text-blue-600 cursor-help" />
      <span className="pointer-events-none invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-opacity absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-64 rounded-lg border border-slate-200 bg-slate-900 p-2.5 text-xs font-normal text-slate-100 shadow-lg">
        <span className="block font-semibold text-cyan-300 mb-0.5">{item.term}</span>
        <span className="block text-slate-200 leading-relaxed">{item.short}</span>
        <span className="block text-slate-400 mt-1 leading-relaxed">{item.detail}</span>
      </span>
    </span>
  );
}

export function PageHeader({
  title,
  description,
  guide,
  actions,
  isDemo = true,
}: {
  title: string;
  description: string;
  guide?: string;
  actions?: ReactNode;
  isDemo?: boolean;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 border-b border-slate-200 pb-4 lg:flex-row lg:items-start lg:justify-between">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">{title}</h1>
          {isDemo && <DemoBadge label="Dữ liệu DEMO (Phase 2)" />}
        </div>
        <p className="text-sm text-slate-600">{description}</p>
        {guide && (
          <p className="flex items-start gap-1.5 text-xs text-slate-500 pt-0.5">
            <Info className="h-3.5 w-3.5 mt-0.5 shrink-0 text-cyan-600" />
            <span>
              <strong className="font-medium text-slate-700">Hướng dẫn nhanh:</strong> {guide}
            </span>
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">{actions}</div>}
    </div>
  );
}

export function Card({
  title,
  subtitle,
  right,
  children,
  className,
}: {
  title?: ReactNode;
  subtitle?: string;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        'rounded-lg border border-slate-200 bg-white shadow-2xs',
        className
      )}
    >
      {(title || right) && (
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <div>
            {title && <h2 className="text-sm font-semibold text-slate-900">{title}</h2>}
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          {right && <div className="shrink-0">{right}</div>}
        </div>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

export function LoadingState({ message = 'Đang tải dữ liệu thị trường...' }: { message?: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-8 flex flex-col items-center justify-center text-center gap-3">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
      <p className="text-sm text-slate-600">{message}</p>
    </div>
  );
}

export function EmptyState({
  title = 'Chưa có dữ liệu phù hợp',
  description = 'Hãy thay đổi bộ lọc hoặc nạp thêm dữ liệu tại mục Quản lý dữ liệu.',
  action,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-8 flex flex-col items-center justify-center text-center gap-2">
      <Database className="h-8 w-8 text-slate-400" />
      <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
      <p className="text-xs text-slate-500 max-w-md">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = 'Không thể tải dữ liệu',
  message = 'Đã xảy ra sự cố kết nối hoặc xử lý dữ liệu.',
  onRetry,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50/70 p-6 flex flex-col items-center justify-center text-center gap-2">
      <AlertCircle className="h-7 w-7 text-red-600" />
      <h3 className="text-sm font-semibold text-red-900">{title}</h3>
      <p className="text-xs text-red-700 max-w-md">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Thử lại
        </button>
      )}
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (p: number) => void;
}) {
  const start = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 mt-3 text-xs text-slate-600">
      <span className="tabular-nums">
        Hiển thị <strong>{start}–{end}</strong> trên <strong>{totalItems}</strong> bản ghi
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded border border-slate-200 bg-white px-2.5 py-1 font-medium hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          Trước
        </button>
        <span className="px-2 tabular-nums">
          Trang {page} / {Math.max(1, totalPages)}
        </span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="rounded border border-slate-200 bg-white px-2.5 py-1 font-medium hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          Sau
        </button>
      </div>
    </div>
  );
}
