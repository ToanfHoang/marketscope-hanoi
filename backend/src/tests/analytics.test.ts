import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  fileDataStore,
  type AdminUnitRecord,
} from '../repositories/fileDataStore.js';
import { calculateWeightedScores } from '../services/scoring/weightedScoring.js';
import { haversineMeters } from '../utils/response.js';

function mockUnit(partial: Partial<AdminUnitRecord> & { id: number; name: string }): AdminUnitRecord {
  return {
    code: String(partial.id).padStart(5, '0'),
    shortName: partial.name,
    unitType: 'phuong',
    areaKm2: 2,
    areaKm2Computed: 2,
    population: 50000,
    populationYear: 2025,
    populationIsEstimated: false,
    populationDensity: 25000,
    poiCount: 100,
    businessCount: 50,
    poiDensity: 50,
    businessDensity: 25,
    center: [105.85, 21.02],
    legalBasis: 'NQ 1656',
    effectiveDate: '2025-07-01',
    legacyDescription: null,
    isDemo: false,
    poiByCategory: { education: 10, transport: 10, food: 20, health: 5, shopping: 10, lodging: 5 },
    businessByCategory: { office: 15, finance: 5, food_service: 10, retail: 10, health_services: 5, education: 5 },
    geometry: null,
    ...partial,
  };
}

describe('Weighted Scoring Model – Công thức & Trường hợp biên', () => {
  it('Chuẩn hóa đúng tiêu chí tích cực và đảo chiều tiêu chí tiêu cực (đối thủ)', () => {
    const units = [
      mockUnit({
        id: 1,
        name: 'Phường A (Đông dân, ít đối thủ)',
        populationDensity: 40000,
        businessByCategory: { food_service: 5, office: 10 },
        poiByCategory: { food: 0 },
      }),
      mockUnit({
        id: 2,
        name: 'Phường B (Thưa dân, nhiều đối thủ)',
        populationDensity: 10000,
        businessByCategory: { food_service: 50, office: 10 },
        poiByCategory: { food: 0 },
      }),
    ];

    const res = calculateWeightedScores(
      units,
      [
        { criterion: 'population_density', weight: 60, direction: 'positive' },
        { criterion: 'competitors', weight: 40, direction: 'negative' },
      ],
      'cafe'
    );

    assert.equal(res[0].adminUnitId, 1);
    assert.equal(res[0].totalScore, 100);
    assert.equal(res[1].adminUnitId, 2);
    assert.equal(res[1].totalScore, 0);
  });

  it('Edge case: tất cả giá trị bằng nhau (max === min) -> gán điểm trung tính 50, không chia cho 0', () => {
    const units = [
      mockUnit({ id: 1, name: 'Khu vực 1', populationDensity: 20000 }),
      mockUnit({ id: 2, name: 'Khu vực 2', populationDensity: 20000 }),
    ];

    const res = calculateWeightedScores(
      units,
      [{ criterion: 'population_density', weight: 100, direction: 'positive' }],
      'cafe'
    );

    assert.equal(res[0].totalScore, 50);
    assert.equal(res[1].totalScore, 50);
    assert.equal(res[0].breakdown[0].constantNote, true);
  });

  it('Edge case: thiếu dữ liệu dân số (null) -> KHÔNG gán điểm 0 mà chuẩn hóa lại trọng số tiêu chí còn lại', () => {
    const units = [
      mockUnit({
        id: 1,
        name: 'Khu vực đủ dữ liệu',
        populationDensity: 10000,
        poiByCategory: { education: 5 },
      }),
      mockUnit({
        id: 2,
        name: 'Khu vực thiếu dân số nhưng nhiều trường học',
        populationDensity: null,
        poiByCategory: { education: 50 },
      }),
    ];

    const res = calculateWeightedScores(
      units,
      [
        { criterion: 'population_density', weight: 50, direction: 'positive' },
        { criterion: 'education_pois', weight: 50, direction: 'positive' },
      ],
      'education_center'
    );

    const missingUnit = res.find((r) => r.adminUnitId === 2)!;
    assert.equal(missingUnit.missingCount, 1);
    assert.equal(missingUnit.breakdown[0].missing, true);
    assert.equal(missingUnit.breakdown[0].normalized, null);
    // Chỉ tính trên tiêu chí còn lại (education_pois = 100/100) -> totalScore = 100
    assert.equal(missingUnit.totalScore, 100);
    assert.match(missingUnit.explanation, /thiếu dữ liệu ở 1 tiêu chí/);
  });

  it('Edge case: thiếu toàn bộ tiêu chí -> totalScore = null, không xếp hạng', () => {
    const units = [
      mockUnit({ id: 1, name: 'Khu vực trống', populationDensity: null }),
    ];

    const res = calculateWeightedScores(
      units,
      [{ criterion: 'population_density', weight: 100, direction: 'positive' }],
      'cafe'
    );

    assert.equal(res[0].totalScore, null);
    assert.equal(res[0].rank, null);
  });
});

describe('Kiểm chứng trên dữ liệu thật 126 xã/phường Hà Nội (Phase 4)', () => {
  fileDataStore.load();

  it('Đủ chính xác 126 ĐVHC (51 phường, 75 xã) và tổng tỷ trọng dân số = 100%', () => {
    assert.equal(fileDataStore.units.length, 126);
    const phuong = fileDataStore.units.filter((u) => u.unitType === 'phuong').length;
    const xa = fileDataStore.units.filter((u) => u.unitType === 'xa').length;
    assert.equal(phuong, 51);
    assert.equal(xa, 75);

    const totalPop = fileDataStore.units.reduce((s, u) => s + (u.population ?? 0), 0);
    assert.ok(totalPop > 8_000_000, 'Tổng dân số Hà Nội phải > 8 triệu');

    const totalShare = fileDataStore.units.reduce(
      (s, u) => s + ((u.population ?? 0) / totalPop) * 100,
      0
    );
    assert.ok(Math.abs(totalShare - 100) < 0.01, `Tổng tỷ trọng phải bằng 100%, thực tế ${totalShare}`);
  });

  it('Khoảng cách trắc địa Haversine: Hồ Hoàn Kiếm -> Lăng Chủ tịch Hồ Chí Minh (~1.9 km)', () => {
    const dist = haversineMeters(21.0285, 105.8525, 21.0368, 105.8347);
    assert.ok(dist > 1800 && dist < 2300, `Khoảng cách thực tế phải ~2km, tính ra ${Math.round(dist)}m`);
  });

  it('Chấm điểm ổn định 126 xã/phường cho cả 6 loại hình kinh doanh', () => {
    const types = [
      'cafe',
      'convenience_store',
      'restaurant',
      'pharmacy',
      'education_center',
      'fashion',
    ];
    for (const bt of types) {
      const res = calculateWeightedScores(
        fileDataStore.units,
        [
          { criterion: 'population_density', weight: 30, direction: 'positive' },
          { criterion: 'education_pois', weight: 15, direction: 'positive' },
          { criterion: 'office_businesses', weight: 15, direction: 'positive' },
          { criterion: 'transport_pois', weight: 15, direction: 'positive' },
          { criterion: 'related_pois', weight: 15, direction: 'positive' },
          { criterion: 'competitors', weight: 10, direction: 'negative' },
        ],
        bt
      );
      assert.equal(res.length, 126);
      assert.equal(res[0].rank, 1);
      assert.equal(res[125].rank, 126);
      assert.ok((res[0].totalScore ?? -1) >= 0 && (res[0].totalScore ?? 101) <= 100);
      assert.ok(res[0].explanation.length > 20);
    }
  });
});
