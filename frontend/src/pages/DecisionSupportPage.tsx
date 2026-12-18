import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  Download,
  Printer,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type {
  BusinessFocusType,
  SavedScenario,
  ScoredUnitResult,
  ScoringCriterionWeight,
} from '@/types';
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
  useScenarios,
} from '@/hooks/useMarketData';
import { api } from '@/services/api';
import { exportToCsv } from '@/utils/format';
import { BUSINESS_FOCUS_PRESETS } from '@/utils/scoring';

export function DecisionSupportPage() {
  const [businessType, setBusinessType] = useState<BusinessFocusType>('cafe');
  const [customLabel, setCustomLabel] = useState('');
  const [weights, setWeights] = useState<ScoringCriterionWeight[]>(
    () => BUSINESS_FOCUS_PRESETS.cafe.weights
  );
  const [selectedUnitId, setSelectedUnitId] = useState<number | null>(null);
  const [scenarioName, setScenarioName] = useState('');
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [results, setResults] = useState<ScoredUnitResult[]>([]);
  const [scoringLoading, setScoringLoading] = useState(false);
  const [scoringError, setScoringError] = useState<string | null>(null);

  const unitsQuery = useAdminUnits();
  const geoQuery = useAdminUnitsGeoJson();
  const scenariosQuery = useScenarios();

  const totalWeight = useMemo(() => weights.reduce((sum, w) => sum + w.weight, 0), [weights]);
  const isWeightValid = Math.abs(totalWeight - 100) < 0.01;

  // Gọi Backend POST /api/analysis/score mỗi khi đổi loại hình hoặc trọng số hợp lệ
  useEffect(() => {
    if (!isWeightValid) {
      setResults([]);
      return;
    }
    let cancelled = false;
    setScoringLoading(true);
    setScoringError(null);
    api
      .runScoreAnalysis(businessType, weights)
      .then((res) => {
        if (!cancelled) {
          setResults(res.data.results);
          setScoringLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setScoringError(err instanceof Error ? err.message : 'Lỗi tính điểm.');
          setScoringLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [businessType, weights, isWeightValid]);

  const top5 = results.slice(0, 5);
  const activeUnit = results.find((r) => r.adminUnitId === selectedUnitId) ?? top5[0] ?? null;

  const scoreFillByUnitId = useMemo(() => {
    const map: Record<number, string> = {};
    for (const r of results) {
      if (r.totalScore === null) map[r.adminUnitId] = '#E2E8F0';
      else if (r.totalScore >= 60) map[r.adminUnitId] = '#115E59';
      else if (r.totalScore >= 45) map[r.adminUnitId] = '#0D9488';
      else if (r.totalScore >= 30) map[r.adminUnitId] = '#2DD4BF';
      else if (r.totalScore >= 18) map[r.adminUnitId] = '#99F6E4';
      else map[r.adminUnitId] = '#F0FDFA';
    }
    return map;
  }, [results]);

  const radarData = useMemo(() => {
    if (!activeUnit) return [];
    return activeUnit.breakdown.map((b) => ({
      criterion: b.label,
      score: b.normalized ?? 0,
    }));
  }, [activeUnit]);

  const handleSelectBusinessType = (next: BusinessFocusType) => {
    setBusinessType(next);
    setWeights(BUSINESS_FOCUS_PRESETS[next].weights.map((w) => ({ ...w })));
  };

  const handleWeightChange = (criterion: string, nextVal: number) => {
    setWeights((prev) =>
      prev.map((w) => (w.criterion === criterion ? { ...w, weight: nextVal } : w))
    );
  };

  const handleNormalizeWeights = () => {
    if (totalWeight <= 0) {
      handleSelectBusinessType(businessType);
      return;
    }
    let allocated = 0;
    const next = weights.map((w, idx) => {
      if (idx === weights.length - 1) return { ...w, weight: Math.max(0, 100 - allocated) };
      const val = Math.round((w.weight / totalWeight) * 100);
      allocated += val;
      return { ...w, weight: val };
    });
    setWeights(next);
  };

  const handleSaveScenario = async () => {
    if (!isWeightValid) return;
    const name =
      scenarioName.trim() ||
      `${BUSINESS_FOCUS_PRESETS[businessType].label} – ${new Date().toLocaleDateString('vi-VN')}`;
    try {
      await api.createScenario({
        name,
        businessType,
        customLabel: businessType === 'custom' ? customLabel : undefined,
        weights,
      });
      setScenarioName('');
      setSaveFeedback(`Đã lưu kịch bản "${name}" vào Backend.`);
      scenariosQuery.refetch();
      setTimeout(() => setSaveFeedback(null), 3000);
    } catch (err) {
      setSaveFeedback(err instanceof Error ? err.message : 'Lỗi lưu kịch bản.');
    }
  };

  const handleLoadScenario = (sc: SavedScenario) => {
    setBusinessType(sc.businessType as BusinessFocusType);
    setCustomLabel(sc.customLabel ?? '');
    setWeights(sc.weights.map((w) => ({ ...w })));
  };

  const handleDeleteScenario = async (id: string) => {
    await api.deleteScenario(id);
    scenariosQuery.refetch();
  };

  const handleExport = () => {
    exportToCsv(
      `marketscope_xep_hang_${businessType}_126_dvhc.csv`,
      [
        { key: 'rank', label: 'Hạng' },
        { key: 'code', label: 'Mã ĐVHC' },
        { key: 'name', label: 'Xã/Phường' },
        { key: 'totalScore', label: 'Điểm tổng hợp (0-100)' },
        { key: 'missingCount', label: 'Số tiêu chí thiếu dữ liệu' },
        { key: 'explanation', label: 'Giải thích xếp hạng' },
      ],
      results as unknown as Record<string, unknown>[]
    );
  };

  const units = unitsQuery.data?.data ?? [];
  const savedScenarios = scenariosQuery.data?.data ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Hỗ trợ quyết định chọn khu vực kinh doanh (126 ĐVHC)"
        description="Xếp hạng mức độ phù hợp của toàn bộ 126 xã/phường Hà Nội bằng Weighted Scoring Model chạy trên Backend."
        guide="Chọn loại hình kinh doanh, chỉnh trọng số (tổng = 100%), xem Top 5 khu vực và bản đồ tiềm năng, lưu kịch bản hoặc in báo cáo."
        isDemo={false}
        actions={
          <>
            <button
              type="button"
              onClick={handleExport}
              disabled={!isWeightValid || results.length === 0}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-blue-600" />
              Xuất CSV 126 xã/phường
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0F2747] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#163661] cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              In báo cáo phân tích
            </button>
          </>
        }
      />

      <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-950">
        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
        <span>
          <strong>Giới hạn phân tích:</strong> Kết quả <GlossaryTooltip termKey="WeightedScoring" /> là điểm tham khảo theo dữ liệu địa lý – thị trường, <strong>không phải dự báo lợi nhuận hay cam kết thành công kinh doanh</strong>.
        </span>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-4 no-print">
          <Card title="1. Chọn loại hình kinh doanh" subtitle="7 cấu hình mẫu (có thể chỉnh trọng số tự do)">
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              {(Object.keys(BUSINESS_FOCUS_PRESETS) as BusinessFocusType[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSelectBusinessType(key)}
                  className={`rounded-md border px-2.5 py-2 text-left font-medium transition-colors cursor-pointer ${
                    businessType === key
                      ? 'border-blue-600 bg-blue-50 text-blue-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {BUSINESS_FOCUS_PRESETS[key].label}
                </button>
              ))}
            </div>
            {businessType === 'custom' && (
              <input
                type="text"
                value={customLabel}
                onChange={(e) => setCustomLabel(e.target.value)}
                placeholder="Nhập tên ngành nghề tùy chỉnh..."
                className="mt-2.5 w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs"
              />
            )}
            <p className="mt-2.5 text-[11px] text-slate-500 leading-relaxed">
              {BUSINESS_FOCUS_PRESETS[businessType].description}
            </p>
          </Card>

          <Card
            title="2. Điều chỉnh trọng số tiêu chí"
            subtitle="Tổng trọng số bắt buộc bằng 100%"
            right={
              <button
                type="button"
                onClick={() => handleSelectBusinessType(businessType)}
                className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-blue-600 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" /> Mặc định
              </button>
            }
          >
            <div className="space-y-3">
              {weights.map((w) => (
                <div key={w.criterion} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-800">
                      {w.label}{' '}
                      <span
                        className={`text-[10px] font-normal ${
                          w.direction === 'positive' ? 'text-emerald-700' : 'text-red-600'
                        }`}
                      >
                        ({w.direction === 'positive' ? '+ Tích cực' : '− Tiêu cực'})
                      </span>
                    </span>
                    <span className="font-semibold tabular-nums text-blue-700">{w.weight}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={60}
                    step={5}
                    value={w.weight}
                    onChange={(e) => handleWeightChange(w.criterion, Number(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </div>
              ))}
            </div>

            <div
              className={`mt-4 flex items-center justify-between rounded-md border px-3 py-2 text-xs font-semibold ${
                isWeightValid
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-red-200 bg-red-50 text-red-800'
              }`}
            >
              <span>Tổng trọng số hiện tại:</span>
              <span className="tabular-nums">{totalWeight}% / 100%</span>
            </div>

            {!isWeightValid && (
              <button
                type="button"
                onClick={handleNormalizeWeights}
                className="mt-2 w-full rounded-md bg-blue-600 py-1.5 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer"
              >
                Tự cân bằng tổng về đúng 100%
              </button>
            )}
          </Card>

          <Card title="3. Lưu & xem lại kịch bản" subtitle="Lưu trữ lâu dài trên Backend API">
            <div className="flex gap-2">
              <input
                type="text"
                value={scenarioName}
                onChange={(e) => setScenarioName(e.target.value)}
                placeholder="Đặt tên kịch bản..."
                className="flex-1 rounded border border-slate-200 px-2.5 py-1.5 text-xs focus:border-blue-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSaveScenario}
                disabled={!isWeightValid}
                className="inline-flex items-center gap-1 rounded-md bg-[#0F2747] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#163661] disabled:opacity-40 cursor-pointer"
              >
                <Bookmark className="h-3.5 w-3.5" /> Lưu
              </button>
            </div>
            {saveFeedback && (
              <p className="mt-2 flex items-center gap-1 text-xs text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" /> {saveFeedback}
              </p>
            )}

            {savedScenarios.length > 0 && (
              <ul className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-xs">
                {savedScenarios.map((sc) => (
                  <li
                    key={sc.id}
                    className="flex items-center justify-between gap-2 rounded border border-slate-200 bg-slate-50 px-2.5 py-2"
                  >
                    <button
                      type="button"
                      onClick={() => handleLoadScenario(sc)}
                      className="text-left min-w-0 flex-1 cursor-pointer"
                    >
                      <div className="font-medium text-slate-800 truncate">{sc.name}</div>
                      <div className="text-[10px] text-slate-500">
                        Top 1: {sc.top5[0]?.shortName} ({sc.top5[0]?.totalScore}đ)
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteScenario(sc.id)}
                      className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                      aria-label="Xóa kịch bản"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="lg:col-span-8 space-y-4">
          {!isWeightValid ? (
            <Card title="Chưa thể tính điểm">
              <p className="text-xs text-red-700">
                Tổng trọng số đang là <strong>{totalWeight}%</strong>. Hãy chỉnh về đúng 100% để chạy phân tích.
              </p>
            </Card>
          ) : scoringError ? (
            <ErrorState message={scoringError} />
          ) : scoringLoading && results.length === 0 ? (
            <LoadingState message="Đang chạy mô hình Weighted Scoring trên 126 xã/phường..." />
          ) : (
            <>
              <Card
                title={`Top 5 xã/phường tiềm năng – ${
                  businessType === 'custom' && customLabel
                    ? customLabel
                    : BUSINESS_FOCUS_PRESETS[businessType].label
                }`}
                subtitle="Tính trên toàn bộ 126 xã/phường Hà Nội · Click từng khu vực để xem biểu đồ Radar"
              >
                <div className="space-y-2.5">
                  {top5.map((r) => {
                    const isSelected = activeUnit?.adminUnitId === r.adminUnitId;
                    return (
                      <div
                        key={r.adminUnitId}
                        onClick={() => setSelectedUnitId(r.adminUnitId)}
                        className={`rounded-lg border p-3 transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-blue-500 bg-blue-50/50'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0F2747] text-xs font-bold text-white tabular-nums">
                              {r.rank}
                            </span>
                            <span className="text-sm font-semibold text-slate-900">{r.name}</span>
                          </div>
                          <span className="text-base font-bold tabular-nums text-emerald-700">
                            {r.totalScore?.toFixed(1)}{' '}
                            <span className="text-xs font-normal text-slate-500">/ 100</span>
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{r.explanation}</p>
                      </div>
                    );
                  })}
                </div>
              </Card>

              <div className="grid gap-4 md:grid-cols-2">
                <Card
                  title={`Phân rã điểm tiêu chí: ${activeUnit?.name ?? ''}`}
                  subtitle="Thang chuẩn hóa 0–100 cho từng tiêu chí"
                >
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={radarData}>
                        <PolarGrid stroke="#CBD5E1" />
                        <PolarAngleAxis dataKey="criterion" tick={{ fontSize: 10 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                        <Tooltip formatter={(v: number) => [`${v} / 100`, 'Điểm chuẩn hóa']} />
                        <Radar dataKey="score" stroke="#0D9488" fill="#14B8A6" fillOpacity={0.35} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                <Card title="Bản đồ điểm tiềm năng (126 xã/phường thật)" subtitle="Xanh càng đậm = điểm tổng hợp càng cao">
                  <MarketMap
                    compact
                    units={units}
                    adminUnitsGeoJson={geoQuery.data?.data ?? null}
                    pois={[]}
                    businesses={[]}
                    layers={{
                      boundaries: true,
                      roads: false,
                      pois: false,
                      population: false,
                      businesses: false,
                    }}
                    customFillByUnitId={scoreFillByUnitId}
                    selectedUnitId={activeUnit?.adminUnitId ?? null}
                    onSelectUnit={(u) => setSelectedUnitId(u.id)}
                  />
                </Card>
              </div>

              <Card title="Top 15 bảng điểm chi tiết & Thông tin báo cáo">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 text-slate-600 border-y border-slate-200">
                      <tr>
                        <th className="px-2.5 py-2 text-center font-semibold">Hạng</th>
                        <th className="px-2.5 py-2 text-left font-semibold">Xã/Phường</th>
                        <th className="px-2.5 py-2 text-right font-semibold">Điểm tổng</th>
                        {weights.map((w) => (
                          <th key={w.criterion} className="px-2.5 py-2 text-right font-semibold">
                            {w.label.split(' ')[0]} ({w.weight}%)
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 tabular-nums">
                      {results.slice(0, 15).map((r) => (
                        <tr
                          key={r.adminUnitId}
                          onClick={() => setSelectedUnitId(r.adminUnitId)}
                          className="hover:bg-slate-50 cursor-pointer"
                        >
                          <td className="px-2.5 py-2 text-center font-semibold">{r.rank ?? '—'}</td>
                          <td className="px-2.5 py-2 font-medium text-slate-900">{r.name}</td>
                          <td className="px-2.5 py-2 text-right font-bold text-emerald-700">
                            {r.totalScore?.toFixed(1) ?? '—'}
                          </td>
                          {r.breakdown.map((b) => (
                            <td key={b.criterion} className="px-2.5 py-2 text-right text-slate-600">
                              {b.missing ? <span className="text-amber-600">Thiếu</span> : b.normalized?.toFixed(0)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-3 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                  <strong>Địa bàn:</strong> TP. Hà Nội (126 ĐVHC – NQ 1656) ·{' '}
                  <strong>Thời điểm:</strong> {new Date().toLocaleString('vi-VN')} ·{' '}
                  <strong>Nguồn:</strong> CV 2896/BNV-CQĐP (2025) & OpenStreetMap (18/12/2026).
                </div>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
