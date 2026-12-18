import { BookOpen, Compass, Database, Map as MapIcon, Scale } from 'lucide-react';
import { GLOSSARY } from '@/data/demoData';
import { Card, PageHeader } from '@/components/common/UiPrimitives';

export function AboutPage() {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Giới thiệu hệ thống MarketScope"
        description="Hanoi Market Intelligence Platform – Understand Locations. Discover Opportunities."
        isDemo={false}
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Card
          title={
            <span className="inline-flex items-center gap-1.5">
              <Compass className="h-4 w-4 text-blue-600" />
              Mục tiêu & Địa bàn nghiên cứu
            </span>
          }
        >
          <div className="space-y-2.5 text-xs text-slate-700 leading-relaxed">
            <p>
              <strong>MarketScope</strong> là hệ thống WebGIS kết hợp Business Intelligence phục vụ nghiên cứu thị trường theo không gian địa lý cho{' '}
              <strong>Thành phố Hà Nội</strong>.
            </p>
            <p>
              Hệ thống áp dụng chuẩn địa giới hành chính mới theo{' '}
              <strong>Nghị quyết 1656/NQ-UBTVQH15</strong> (hiệu lực 01/07/2025) gồm{' '}
              <strong>126 đơn vị hành chính cấp xã</strong> (51 phường và 75 xã). Dữ liệu cũ trước năm 2025 chỉ được lưu làm dữ liệu lịch sử có bảng đối chiếu.
            </p>
          </div>
        </Card>

        <Card
          title={
            <span className="inline-flex items-center gap-1.5">
              <Scale className="h-4 w-4 text-emerald-600" />
              Hai vai trò cốt lõi
            </span>
          }
        >
          <ul className="space-y-2 text-xs text-slate-700 leading-relaxed list-disc pl-4">
            <li>
              <strong>Information System (Cung cấp thông tin):</strong> Trực quan hóa ranh giới 126 xã/phường, đường phố/ngõ/ngách, 10 nhóm POI, dân số và danh sách doanh nghiệp.
            </li>
            <li>
              <strong>Decision Support (Hỗ trợ quyết định):</strong> Phân tích mật độ, cạnh tranh, so sánh khu vực và xếp hạng mức độ phù hợp kinh doanh bằng mô hình <em>Weighted Scoring</em> minh bạch.
            </li>
          </ul>
        </Card>
      </div>

      <Card
        title={
          <span className="inline-flex items-center gap-1.5">
            <MapIcon className="h-4 w-4 text-cyan-600" />
            Kiến trúc kỹ thuật & Công nghệ sử dụng
          </span>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <div className="rounded-md border border-slate-200 p-3">
            <div className="font-semibold text-slate-900">Frontend</div>
            <p className="mt-1 text-slate-600">React, TypeScript, Vite, Tailwind CSS, Recharts, TanStack Query.</p>
          </div>
          <div className="rounded-md border border-slate-200 p-3">
            <div className="font-semibold text-slate-900">Bản đồ</div>
            <p className="mt-1 text-slate-600">WeMap GL JS (wemap.vn) làm bản đồ nền + phủ lớp GeoJSON từ hệ thống.</p>
          </div>
          <div className="rounded-md border border-slate-200 p-3">
            <div className="font-semibold text-slate-900">Backend & Database</div>
            <p className="mt-1 text-slate-600">Node.js, Express, TypeScript, PostgreSQL + PostGIS (Spatial Join, ST_DWithin).</p>
          </div>
          <div className="rounded-md border border-slate-200 p-3">
            <div className="font-semibold text-slate-900">Data Pipeline</div>
            <p className="mt-1 text-slate-600">Python, GeoPandas, Shapely, Overpass API – tách rõ 6 bước xử lý.</p>
          </div>
        </div>
      </Card>

      <Card
        title={
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="h-4 w-4 text-blue-600" />
            Từ điển thuật ngữ (Glossary)
          </span>
        }
        subtitle="Giải thích nhanh các khái niệm GIS & phân tích dùng trong MarketScope"
      >
        <div className="grid gap-3 md:grid-cols-2 text-xs">
          {Object.values(GLOSSARY).map((g) => (
            <div key={g.term} className="rounded-md border border-slate-200 bg-slate-50/70 p-3 space-y-1">
              <div className="font-semibold text-[#0F2747]">{g.term}</div>
              <div className="font-medium text-slate-800">{g.short}</div>
              <p className="text-slate-600 leading-relaxed">{g.detail}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card
        title={
          <span className="inline-flex items-center gap-1.5">
            <Database className="h-4 w-4 text-amber-600" />
            Nguyên tắc minh bạch dữ liệu
          </span>
        }
      >
        <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
          <li>Không tự suy đoán số liệu dân số, diện tích, mã hành chính hay tọa độ; dữ liệu thiếu được đánh dấu rõ ràng.</li>
          <li>Phân biệt dữ liệu <strong>DEMO</strong> (dùng ở giai đoạn xây giao diện) với dữ liệu thực tế từ nguồn hợp pháp.</li>
          <li>Không tuyên bố kết quả chấm điểm là dự báo lợi nhuận hay cam kết thành công kinh doanh.</li>
        </ul>
      </Card>
    </div>
  );
}
