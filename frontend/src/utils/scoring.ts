import type {
  AdministrativeUnit,
  BusinessFocusType,
  CriterionBreakdown,
  ScoredUnitResult,
  ScoringCriterionWeight,
} from '@/types';

/**
 * Danh mục bộ trọng số mặc định theo tài liệu ANALYSIS_METHODOLOGY.md.
 * Người dùng có thể tự thay đổi trên giao diện, tổng luôn bằng 100%.
 */
export const BUSINESS_FOCUS_PRESETS: Record<
  BusinessFocusType,
  { label: string; description: string; weights: ScoringCriterionWeight[] }
> = {
  cafe: {
    label: 'Quán cà phê',
    description: 'Ưu tiên khu vực đông dân, gần trường học, văn phòng và giao thông thuận tiện.',
    weights: [
      { criterion: 'population_density', label: 'Mật độ dân số', weight: 30, direction: 'positive' },
      { criterion: 'education_pois', label: 'Trường học (Giáo dục)', weight: 15, direction: 'positive' },
      { criterion: 'office_businesses', label: 'Doanh nghiệp / Văn phòng', weight: 15, direction: 'positive' },
      { criterion: 'transport_pois', label: 'Giao thông công cộng', weight: 15, direction: 'positive' },
      { criterion: 'related_pois', label: 'POI ăn uống & giải trí', weight: 15, direction: 'positive' },
      { criterion: 'competitors', label: 'Đối thủ cùng ngành', weight: 10, direction: 'negative' },
    ],
  },
  convenience_store: {
    label: 'Cửa hàng tiện lợi',
    description: 'Tập trung mạnh vào mật độ dân cư cao, điểm giao thông và khu văn phòng/trường học.',
    weights: [
      { criterion: 'population_density', label: 'Mật độ dân số', weight: 35, direction: 'positive' },
      { criterion: 'transport_pois', label: 'Giao thông công cộng', weight: 20, direction: 'positive' },
      { criterion: 'education_pois', label: 'Trường học (Giáo dục)', weight: 15, direction: 'positive' },
      { criterion: 'office_businesses', label: 'Doanh nghiệp / Văn phòng', weight: 15, direction: 'positive' },
      { criterion: 'competitors', label: 'Đối thủ bán lẻ / tiện lợi', weight: 15, direction: 'negative' },
    ],
  },
  restaurant: {
    label: 'Nhà hàng',
    description: 'Cân bằng giữa dân cư, văn phòng, cụm mua sắm/giải trí và lưu trú.',
    weights: [
      { criterion: 'population_density', label: 'Mật độ dân số', weight: 25, direction: 'positive' },
      { criterion: 'office_businesses', label: 'Doanh nghiệp / Văn phòng', weight: 20, direction: 'positive' },
      { criterion: 'related_pois', label: 'POI mua sắm & giải trí', weight: 20, direction: 'positive' },
      { criterion: 'transport_pois', label: 'Giao thông công cộng', weight: 15, direction: 'positive' },
      { criterion: 'lodging_pois', label: 'Lưu trú / Khách sạn', weight: 10, direction: 'positive' },
      { criterion: 'competitors', label: 'Đối thủ ăn uống', weight: 10, direction: 'negative' },
    ],
  },
  pharmacy: {
    label: 'Hiệu thuốc',
    description: 'Ưu tiên mật độ dân số và khoảng cách gần cơ sở y tế, phòng khám, bệnh viện.',
    weights: [
      { criterion: 'population_density', label: 'Mật độ dân số', weight: 35, direction: 'positive' },
      { criterion: 'health_pois', label: 'Cơ sở y tế / Bệnh viện', weight: 30, direction: 'positive' },
      { criterion: 'transport_pois', label: 'Giao thông công cộng', weight: 15, direction: 'positive' },
      { criterion: 'total_pois', label: 'Tổng mức độ sầm uất (POI)', weight: 5, direction: 'positive' },
      { criterion: 'competitors', label: 'Đối thủ y tế / hiệu thuốc', weight: 15, direction: 'negative' },
    ],
  },
  education_center: {
    label: 'Trung tâm giáo dục',
    description: 'Gần cụm trường học, khu đông dân và dễ di chuyển.',
    weights: [
      { criterion: 'population_density', label: 'Mật độ dân số', weight: 30, direction: 'positive' },
      { criterion: 'education_pois', label: 'Trường học (Giáo dục)', weight: 30, direction: 'positive' },
      { criterion: 'transport_pois', label: 'Giao thông công cộng', weight: 20, direction: 'positive' },
      { criterion: 'total_pois', label: 'Tổng mức độ sầm uất (POI)', weight: 10, direction: 'positive' },
      { criterion: 'competitors', label: 'Đối thủ đào tạo', weight: 10, direction: 'negative' },
    ],
  },
  fashion: {
    label: 'Cửa hàng thời trang',
    description: 'Tập trung tại khu vực mua sắm, ăn uống giải trí sôi động và đông dân.',
    weights: [
      { criterion: 'population_density', label: 'Mật độ dân số', weight: 25, direction: 'positive' },
      { criterion: 'shopping_pois', label: 'POI mua sắm', weight: 25, direction: 'positive' },
      { criterion: 'related_pois', label: 'POI ăn uống & giải trí', weight: 20, direction: 'positive' },
      { criterion: 'transport_pois', label: 'Giao thông công cộng', weight: 15, direction: 'positive' },
      { criterion: 'competitors', label: 'Đối thủ bán lẻ / thời trang', weight: 15, direction: 'negative' },
    ],
  },
  custom: {
    label: 'Ngành nghề tùy chỉnh',
    description: 'Tự điều chỉnh trọng số các tiêu chí theo nhu cầu nghiên cứu riêng.',
    weights: [
      { criterion: 'population_density', label: 'Mật độ dân số', weight: 30, direction: 'positive' },
      { criterion: 'education_pois', label: 'Trường học (Giáo dục)', weight: 15, direction: 'positive' },
      { criterion: 'office_businesses', label: 'Doanh nghiệp / Văn phòng', weight: 20, direction: 'positive' },
      { criterion: 'transport_pois', label: 'Giao thông công cộng', weight: 15, direction: 'positive' },
      { criterion: 'total_pois', label: 'Tổng số POI', weight: 10, direction: 'positive' },
      { criterion: 'competitors', label: 'Mức độ cạnh tranh', weight: 10, direction: 'negative' },
    ],
  },
};

function extractRawMetric(
  unit: AdministrativeUnit,
  criterion: string,
  businessType: BusinessFocusType
): number | null {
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
      if (businessType === 'pharmacy') {
        return biz.health_services ?? 0;
      }
      if (businessType === 'education_center') {
        return biz.education ?? 0;
      }
      if (businessType === 'convenience_store' || businessType === 'fashion') {
        return biz.retail ?? 0;
      }
      return unit.businessCount;
    }
    default:
      return null;
  }
}

/**
 * Thuật toán Weighted Scoring Model (Min-Max Normalization 0-100).
 * - Tiêu chí tích cực: giá trị cao -> điểm cao.
 * - Tiêu chí tiêu cực: giá trị cao -> điểm thấp.
 * - Nếu tất cả khu vực có giá trị bằng nhau (max == min) -> gán 50 (trung tính).
 * - Nếu 1 khu vực thiếu dữ liệu ở 1 tiêu chí (null) -> KHÔNG gán 0, mà chuẩn hóa lại
 *   trọng số trên các tiêu chí còn lại và ghi nhận missingCount để cảnh báo người dùng.
 */
export function runWeightedScoring(
  units: AdministrativeUnit[],
  weights: ScoringCriterionWeight[],
  businessType: BusinessFocusType
): ScoredUnitResult[] {
  if (units.length === 0) return [];

  // Bước 1: Tính min/max cho từng tiêu chí trên các giá trị hợp lệ (không null)
  const bounds: Record<string, { min: number; max: number; hasValues: boolean }> = {};
  for (const w of weights) {
    const vals = units
      .map((u) => extractRawMetric(u, w.criterion, businessType))
      .filter((v): v is number => v !== null && !Number.isNaN(v));
    if (vals.length === 0) {
      bounds[w.criterion] = { min: 0, max: 0, hasValues: false };
    } else {
      bounds[w.criterion] = {
        min: Math.min(...vals),
        max: Math.max(...vals),
        hasValues: true,
      };
    }
  }

  // Bước 2: Chuẩn hóa và tính điểm tổng hợp cho từng xã/phường
  const results: ScoredUnitResult[] = units.map((unit) => {
    let weightedSum = 0;
    let validWeightSum = 0;
    let missingCount = 0;

    const breakdown: CriterionBreakdown[] = weights.map((w) => {
      const raw = extractRawMetric(unit, w.criterion, businessType);
      const b = bounds[w.criterion];

      if (raw === null || !b.hasValues) {
        missingCount += 1;
        return {
          criterion: w.criterion,
          label: w.label,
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
      const weighted = Math.round(((w.weight / 100) * roundedNorm) * 100) / 100;
      weightedSum += w.weight * roundedNorm;
      validWeightSum += w.weight;

      return {
        criterion: w.criterion,
        label: w.label,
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

    // Bước 3: Sinh câu giải thích tự động dựa trên 2 tiêu chí đóng góp lớn nhất
    const validItems = breakdown.filter((b) => !b.missing && b.weighted !== null);
    const sortedByContrib = [...validItems].sort((a, b) => (b.weighted ?? 0) - (a.weighted ?? 0));
    const top1 = sortedByContrib[0];
    const top2 = sortedByContrib[1];
    const lowest = [...validItems].sort((a, b) => (a.normalized ?? 0) - (b.normalized ?? 0))[0];

    let explanation = 'Chưa đủ dữ liệu để tính điểm.';
    if (totalScore !== null && top1) {
      const parts = [
        `${unit.name} đạt ${totalScore.toFixed(1)}/100 điểm nổi bật nhờ ${top1.label.toLowerCase()} (${top1.normalized}/100)`,
      ];
      if (top2) {
        parts[0] += ` và ${top2.label.toLowerCase()} (${top2.normalized}/100)`;
      }
      if (lowest && lowest.criterion !== top1.criterion) {
        parts.push(`điểm thấp nhất ở ${lowest.label.toLowerCase()} (${lowest.normalized}/100)`);
      }
      if (missingCount > 0) {
        parts.push(`lưu ý thiếu dữ liệu ở ${missingCount} tiêu chí`);
      }
      explanation = parts.join('; ') + '.';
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

  // Bước 4: Xếp hạng giảm dần theo totalScore
  results.sort((a, b) => {
    if (a.totalScore === null && b.totalScore === null) return 0;
    if (a.totalScore === null) return 1;
    if (b.totalScore === null) return -1;
    return b.totalScore - a.totalScore;
  });

  let currentRank = 1;
  for (const r of results) {
    if (r.totalScore !== null) {
      r.rank = currentRank++;
    }
  }

  return results;
}
