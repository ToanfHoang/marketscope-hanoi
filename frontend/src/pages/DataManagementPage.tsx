import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  FileUp,
} from 'lucide-react';
import {
  Card,
  ErrorState,
  LoadingState,
  PageHeader,
} from '@/components/common/UiPrimitives';
import { useDataQuality, useDataSources } from '@/hooks/useMarketData';
import { api } from '@/services/api';
import { formatNumber } from '@/utils/format';

interface ValidationReport {
  fileName: string;
  totalRows: number;
  validRows: number;
  errorCount: number;
  errors: Array<{ row: number; message: string }>;
}

export function DataManagementPage() {
  const [importDataset, setImportDataset] = useState<'pois' | 'businesses' | 'population'>('businesses');
  const [report, setReport] = useState<ValidationReport | null>(null);
  const [uploading, setUploading] = useState(false);

  const qualityQuery = useDataQuality();
  const sourcesQuery = useDataSources();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.uploadImportFile(file, importDataset);
      setReport(res.data);
    } catch (err) {
      setReport({
        fileName: file.name,
        totalRows: 0,
        validRows: 0,
        errorCount: 1,
        errors: [{ row: 0, message: err instanceof Error ? err.message : 'Lỗi tải file lên Backend.' }],
      });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  if (qualityQuery.isLoading || sourcesQuery.isLoading) {
    return <LoadingState message="Đang tải báo cáo chất lượng dữ liệu Hà Nội..." />;
  }
  if (qualityQuery.isError) {
    return <ErrorState onRetry={() => qualityQuery.refetch()} />;
  }

  const rows = qualityQuery.data?.data.rows ?? [];
  const sources = sourcesQuery.data?.data ?? [];
  const storageMode = qualityQuery.data?.meta?.storageMode;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Quản lý dữ liệu & Kiểm định chất lượng"
        description="Theo dõi 6 tập dữ liệu thật của Hà Nội, kiểm định tọa độ/hình học, import CSV/GeoJSON và xuất CSV."
        guide="Bấm nút CSV để tải bảng dữ liệu thật, hoặc chọn file .csv / .geojson để gửi lên Backend kiểm định phạm vi Hà Nội."
        isDemo={false}
        actions={
          <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-600">
            <Database className="h-3.5 w-3.5 text-blue-600" />
            Nguồn lưu trữ: <strong>{storageMode === 'postgis' ? 'PostgreSQL + PostGIS' : 'Dữ liệu thật (data/processed)'}</strong>
          </span>
        }
      />

      <Card
        title="Thống kê chất lượng dữ liệu (Data Quality)"
        subtitle="Số liệu kiểm định trực tiếp từ pipeline Phase 4"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-slate-600 border-y border-slate-200">
              <tr>
                <th className="px-3 py-2 text-left font-semibold">Dataset</th>
                <th className="px-3 py-2 text-right font-semibold">Tổng bản ghi</th>
                <th className="px-3 py-2 text-right font-semibold">Thiếu Geom</th>
                <th className="px-3 py-2 text-right font-semibold">Ngoài Hà Nội</th>
                <th className="px-3 py-2 text-right font-semibold">Trùng lặp</th>
                <th className="px-3 py-2 text-left font-semibold">Nguồn</th>
                <th className="px-3 py-2 text-center font-semibold">Xuất</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {rows.map((row) => (
                <tr key={row.dataset} className="hover:bg-slate-50">
                  <td className="px-3 py-2.5 font-medium text-slate-900 flex items-center gap-2">
                    <Database className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                    {row.label}
                  </td>
                  <td className="px-3 py-2.5 text-right font-semibold">{formatNumber(row.total)}</td>
                  <td className="px-3 py-2.5 text-right">{row.missingGeometry}</td>
                  <td className="px-3 py-2.5 text-right">{row.outsideHanoi}</td>
                  <td className="px-3 py-2.5 text-right">{row.duplicates}</td>
                  <td className="px-3 py-2.5 text-slate-600">{row.sourceName}</td>
                  <td className="px-3 py-2.5 text-center">
                    {['administrative_units', 'pois', 'businesses'].includes(row.dataset) ? (
                      <a
                        href={api.exportCsvUrl(row.dataset as 'administrative_units' | 'pois' | 'businesses')}
                        className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Download className="h-3 w-3" /> CSV
                      </a>
                    ) : (
                      <span className="text-[11px] text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card
        title="Import & Kiểm định file CSV / GeoJSON (qua POST /api/import)"
        subtitle="Kiểm tra tự động phạm vi tọa độ Hà Nội (20.56–21.39°N, 105.28–106.03°E) và cấu trúc hình học"
      >
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <select
            value={importDataset}
            onChange={(e) => setImportDataset(e.target.value as 'pois' | 'businesses' | 'population')}
            className="rounded-md border border-slate-200 bg-white px-3 py-2"
          >
            <option value="businesses">Dataset: Doanh nghiệp / Địa điểm kinh doanh</option>
            <option value="pois">Dataset: Điểm quan tâm (POI)</option>
            <option value="population">Dataset: Thống kê dân số</option>
          </select>

          <label className="inline-flex items-center gap-2 rounded-md bg-[#0F2747] px-3.5 py-2 font-medium text-white hover:bg-[#163661] cursor-pointer">
            <FileUp className="h-4 w-4" />
            <span>{uploading ? 'Đang kiểm định...' : 'Chọn file .CSV hoặc .GeoJSON'}</span>
            <input
              type="file"
              accept=".csv,.geojson,.json"
              onChange={handleFileChange}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>

        {report && (
          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-semibold text-slate-900">Kết quả kiểm định: {report.fileName}</div>
              <div className="flex items-center gap-3 tabular-nums">
                <span>Tổng dòng: <strong>{report.totalRows}</strong></span>
                <span className="text-emerald-700">Hợp lệ: <strong>{report.validRows}</strong></span>
                <span className="text-red-700">Lỗi: <strong>{report.errorCount}</strong></span>
              </div>
            </div>
            {report.errorCount === 0 ? (
              <p className="flex items-center gap-1.5 text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                Không phát hiện lỗi cú pháp hay tọa độ ngoài Hà Nội.
              </p>
            ) : (
              <ul className="space-y-1 text-red-700">
                {report.errors.map((err, i) => (
                  <li key={i} className="flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    Dòng {err.row}: {err.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </Card>

      <Card title="Danh mục nguồn dữ liệu (Data Sources)" subtitle="Minh bạch xuất xứ, giấy phép và giới hạn sử dụng">
        <div className="space-y-3">
          {sources.map((src) => (
            <div key={src.id} className="rounded-lg border border-slate-200 p-3.5 text-xs space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <a
                  href={src.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline"
                >
                  {src.name}
                  <ExternalLink className="h-3 w-3" />
                </a>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  {src.license} · Cập nhật: {src.collectedAt ?? '—'}
                </span>
              </div>
              <p className="text-slate-600">{src.description}</p>
              <p className="text-amber-800">
                <strong>Giới hạn:</strong> {src.limitations}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
