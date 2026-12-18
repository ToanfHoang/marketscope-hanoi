import type { AdminUnitRecord } from '../../repositories/fileDataStore.js';

export interface ScoringWeightInput {
  criterion: string;
  label?: string;
  weight: number;
  direction: 'positive' | 'negative';
}

export interface CriterionBreakdown {
  criterion: string;
  label: string;
  raw: number | null;
  normalized: number | null;
  weight: number;
  weighted: number | null;
  direction: 'positive' | 'negative';
  missing: boolean;
  constantNote?: boolean;
}

export interface ScoredUnitResult {
  adminUnitId: number;
  code: string;
  name: string;
  shortName: string;
  unitType: 'phuong' | 'xa';
  rank: number | null;
  totalScore: number | null;
  missingCount: number;
  breakdown: CriterionBreakdown[];
  explanation: string;
}

const DEFAULT_LABELS: Record<string, string> = {
  population_density: 'Mật độ dân số',
  education_pois: 'Trường học (Giáo dục)',
  health_pois: 'Cơ sở y tế / Bệnh viện',
  transport_pois: 'Giao thông công cộng',
  shopping_pois: 'POI mua sắm',
  lodging_pois: 'Lưu trú / Khách sạn',
  related_pois: 'POI ăn uống & giải trí',
  total_pois: 'Tổng mức độ sầm uất (POI)',
  office_businesses: 'Doanh nghiệp / Văn phòng',
  competitors: 'Đối thủ cùng ngành',
};

function extractRawMetric(unit: AdminUnitRecord, criterion: string, businessType: string): number | null {
  const poi = unit.poiByCategory ?? {};
  const biz = unit.businessByCategory ?? {};

  switch (criterion) {
    case 'population_density':
      return unit.populationDensity;
    case 'education_pois':
      return poi.education ?? 0;
    case 'health_pois':
      return poi.health ?? 0;
    case 'transport_pois':
      return poi.transport ?? 0;
    case 'shopping_pois':
      return poi.shopping ?? 0;
    case 'lodging_pois':
      return poi.lodging ?? 0;
    case 'related_pois':
      return (poi.food ?? 0) + (poi.entertainment ?? 0) + (poi.shopping ?? 0);
    case 'total_pois':
      return unit.poiCount;
    case 'office_businesses':
      return (biz.office ?? 0) + (biz.finance ?? 0);
    case 'competitors': {
      if (businessType === 'cafe' || businessType === 'restaurant') {
        return (biz.food_service ?? 0) + Math.round((poi.food ?? 0) * 0.4);
      }
      if (businessType === 'pharmacy') return biz.health_services ?? 0;
      if (businessType === 'education_center') return biz.education ?? 0;
      if (businessType === 'convenience_store' || businessType === 'fashion') return biz.retail ?? 0;
      return unit.businessCount;
    }
    default:
      return null;
  }
}

/**
 * Mô hình Weighted Scoring chuẩn hóa Min-Max về thang 0–100 (theo ANALYSIS_METHODOLOGY.md).
 * - Tiêu chí tích cực: giá trị càng cao -> điểm càng cao.
 * - Tiêu chí tiêu cực: giá trị càng cao -> điểm càng thấp.
 * - Mọi giá trị bằng nhau (max == min) -> gán 50 (trung tính).
 * - Thiếu dữ liệu (null) -> KHÔNG gán 0, chuẩn hóa lại trọng số trên các tiêu chí có dữ liệu.
 */
export function calculateWeightedScores(
  units: AdminUnitRecord[],
  weights: ScoringWeightInput[],
  businessType: string
): ScoredUnitResult[] {
  if (units.length === 0) return [];

  const bounds: Record<string, { min: number; max: number; hasValues: boolean }> = {};
  for (const w of weights) {
    const vals = units
      .map((u) => extractRawMetric(u, w.criterion, businessType))
      .filter((v): v is number => v !== null && !Number.isNaN(v));
    bounds[w.criterion] =
      vals.length === 0
        ? { min: 0, max: 0, hasValues: false }
        : { min: Math.min(...vals), max: Math.max(...vals), hasValues: true };
  }

  const results: ScoredUnitResult[] = units.map((unit) => {
    let weightedSum = 0;
    let validWeightSum = 0;
    let missingCount = 0;

    const breakdown: CriterionBreakdown[] = weights.map((w) => {
      const label = w.label || DEFAULT_LABELS[w.criterion] || w.criterion;
      const raw = extractRawMetric(unit, w.criterion, businessType);
      const b = bounds[w.criterion];

      if (raw === null || !b.hasValues) {
        missingCount += 1;
        return {
          criterion: w.criterion,
          label,
          raw: null,
          normalized: null,
          weight: w.weight,
          weighted: null,
          direction: w.direction,
          missing: true,
        };
      }

      let normalized: number;
      let constantNote = false;
      if (b.max === b.min) {
        normalized = 50;
        constantNote = true;
      } else {
        const ratio = (raw - b.min) / (b.max - b.min);
        normalized = w.direction === 'positive' ? ratio * 100 : (1 - ratio) * 100;
      }

      const roundedNorm = Math.round(normalized * 10) / 10;
      const weighted = Math.round((w.weight / 100) * roundedNorm * 100) / 100;
      weightedSum += w.weight * roundedNorm;
      validWeightSum += w.weight;

      return {
        criterion: w.criterion,
        label,
        raw,
        normalized: roundedNorm,
        weight: w.weight,
        weighted,
        direction: w.direction,
        missing: false,
        constantNote,
      };
    });

    const totalScore =
      validWeightSum > 0 ? Math.round((weightedSum / validWeightSum) * 10) / 10 : null;

    const validItems = breakdown.filter((b) => !b.missing && b.weighted !== null);
    const byContrib = [...validItems].sort((a, b) => (b.weighted ?? 0) - (a.weighted ?? 0));
    const lowest = [...validItems].sort((a, b) => (a.normalized ?? 0) - (b.normalized ?? 0))[0];

    let explanation = 'Chưa đủ dữ liệu để tính điểm.';
    if (totalScore !== null && byContrib[0]) {
      const top1 = byContrib[0];
      const top2 = byContrib[1];
      let text = `${unit.name} đạt ${totalScore.toFixed(1)}/100 điểm nổi bật nhờ ${top1.label.toLowerCase()} (${top1.normalized}/100)`;
      if (top2) text += ` và ${top2.label.toLowerCase()} (${top2.normalized}/100)`;
      if (lowest && lowest.criterion !== top1.criterion) {
        text += `; điểm thấp nhất ở ${lowest.label.toLowerCase()} (${lowest.normalized}/100)`;
      }
      if (missingCount > 0) {
        text += `; lưu ý thiếu dữ liệu ở ${missingCount} tiêu chí`;
      }
      explanation = text + '.';
    }

    return {
      adminUnitId: unit.id,
      code: unit.code,
      name: unit.name,
      shortName: unit.shortName,
      unitType: unit.unitType,
      rank: null,
      totalScore,
      missingCount,
      breakdown,
      explanation,
    };
  });

  results.sort((a, b) => {
    if (a.totalScore === null && b.totalScore === null) return 0;
    if (a.totalScore === null) return 1;
    if (b.totalScore === null) return -1;
    return b.totalScore - a.totalScore;
  });

  let rank = 1;
  for (const r of results) {
    if (r.totalScore !== null) r.rank = rank++;
  }

  return results;
}
