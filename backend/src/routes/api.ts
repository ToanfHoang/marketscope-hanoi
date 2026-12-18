import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { isPostgisAvailable } from '../config/db.js';
import {
  BUSINESS_CATEGORIES,
  POI_CATEGORIES,
  fileDataStore,
} from '../repositories/fileDataStore.js';
import { calculateWeightedScores } from '../services/scoring/weightedScoring.js';
import {
  haversineMeters,
  parseBbox,
  parsePagination,
  sendError,
  sendSuccess,
  toCsvString,
} from '../utils/response.js';

export const apiRouter = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 15 * 1024 * 1024 } });

const baseMeta = () => ({
  isDemo: false,
  storageMode: (isPostgisAvailable() ? 'postgis' : 'local_real_files') as 'postgis' | 'local_real_files',
  updatedAt: fileDataStore.loadedAt,
});

// 0. Health check
apiRouter.get('/health', (_req, res) => {
  return sendSuccess(
    res,
    {
      status: 'ok',
      province: 'Thành phố Hà Nội',
      adminUnitsCount: fileDataStore.units.length,
      poisCount: fileDataStore.pois.length,
      businessesCount: fileDataStore.businesses.length,
      roadsCount: fileDataStore.roads.length,
    },
    baseMeta()
  );
});

// 1. GET /api/dashboard/summary
apiRouter.get('/dashboard/summary', (_req, res) => {
  const units = fileDataStore.units;
  const unitsWithPop = units.filter((u) => u.population !== null);
  const totalArea = Number(units.reduce((s, u) => s + (u.areaKm2 ?? 0), 0).toFixed(2));
  const totalPopulation = unitsWithPop.reduce((s, u) => s + (u.population ?? 0), 0);
  const areaWithPop = unitsWithPop.reduce((s, u) => s + (u.areaKm2 ?? 0), 0);
  const avgDensity = areaWithPop > 0 ? Math.round((totalPopulation / areaWithPop) * 10) / 10 : null;
  const phuongCount = units.filter((u) => u.unitType === 'phuong').length;
  const xaCount = units.filter((u) => u.unitType === 'xa').length;
  const totalPois = fileDataStore.pois.filter((p) => !p.outsideHanoi).length;
  const totalBusinesses = fileDataStore.businesses.filter((b) => !b.outsideHanoi).length;

  const poiByCategory = POI_CATEGORIES.map((c) => ({
    code: c.code,
    name: c.nameVi,
    color: c.color,
    count: units.reduce((s, u) => s + (u.poiByCategory[c.code] ?? 0), 0),
  })).sort((a, b) => b.count - a.count);

  const businessByCategory = BUSINESS_CATEGORIES.map((c) => ({
    code: c.code,
    name: c.nameVi,
    color: c.color,
    count: units.reduce((s, u) => s + (u.businessByCategory[c.code] ?? 0), 0),
  })).sort((a, b) => b.count - a.count);

  const top5Population = [...unitsWithPop]
    .sort((a, b) => (b.population ?? 0) - (a.population ?? 0))
    .slice(0, 5)
    .map((u) => ({ id: u.id, name: u.name, shortName: u.shortName, value: u.population ?? 0 }));

  const top5Businesses = [...units]
    .sort((a, b) => b.businessCount - a.businessCount)
    .slice(0, 5)
    .map((u) => ({ id: u.id, name: u.name, shortName: u.shortName, value: u.businessCount }));

  const highestDensity = [...unitsWithPop].sort(
    (a, b) => (b.populationDensity ?? 0) - (a.populationDensity ?? 0)
  )[0];
  const highestEdu = [...units].sort(
    (a, b) => (b.poiByCategory.education ?? 0) - (a.poiByCategory.education ?? 0)
  )[0];
  const highestBiz = [...units].sort((a, b) => b.businessCount - a.businessCount)[0];
  const topPoiCat = poiByCategory[0];

  const insights = [
    highestDensity && {
      title: 'Mật độ dân số cao nhất Hà Nội',
      detail: `${highestDensity.name} đạt ${highestDensity.populationDensity?.toLocaleString('vi-VN')} người/km² (${highestDensity.population?.toLocaleString('vi-VN')} dân trên ${highestDensity.areaKm2} km², số liệu 2025).`,
    },
    highestEdu && {
      title: 'Tập trung POI Giáo dục nhiều nhất',
      detail: `${highestEdu.name} dẫn đầu với ${highestEdu.poiByCategory.education ?? 0} điểm giáo dục ghi nhận từ OpenStreetMap.`,
    },
    highestBiz && {
      title: 'Tập trung địa điểm kinh doanh cao nhất',
      detail: `${highestBiz.name} ghi nhận ${highestBiz.businessCount.toLocaleString('vi-VN')} địa điểm kinh doanh (${highestBiz.businessDensity ?? '—'} đơn vị/km²).`,
    },
    topPoiCat && {
      title: 'Nhóm POI phổ biến nhất',
      detail: `Nhóm "${topPoiCat.name}" dẫn đầu với ${topPoiCat.count.toLocaleString('vi-VN')} địa điểm trên địa bàn Hà Nội.`,
    },
  ].filter(Boolean);

  return sendSuccess(
    res,
    {
      kpis: {
        totalAreaKm2: totalArea,
        totalPopulation,
        populationYear: 2025,
        totalUnits: units.length,
        phuongCount,
        xaCount,
        totalPois,
        totalBusinesses,
        avgPopulationDensity: avgDensity,
      },
      charts: {
        populationTop10: [...unitsWithPop]
          .sort((a, b) => (b.population ?? 0) - (a.population ?? 0))
          .slice(0, 10)
          .map((u) => ({ name: u.shortName, population: u.population ?? 0 })),
        poiByCategory,
        businessByCategory: businessByCategory.slice(0, 8),
        top5Population,
        top5Businesses,
      },
      insights,
    },
    baseMeta()
  );
});

// 2. GET /api/search
apiRouter.get('/search', (req, res) => {
  const q = String(req.query.q ?? '').trim().toLowerCase();
  if (q.length < 2) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Từ khóa tìm kiếm (q) phải có ít nhất 2 ký tự.');
  }
  const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 10));

  const units = fileDataStore.units
    .filter((u) => u.name.toLowerCase().includes(q) || u.code.includes(q))
    .slice(0, limit)
    .map((u) => ({ type: 'unit', id: u.id, code: u.code, label: u.name, sub: u.unitType === 'phuong' ? 'Phường' : 'Xã', center: u.center }));

  const pois = fileDataStore.pois
    .filter((p) => !p.outsideHanoi && (p.name.toLowerCase().includes(q) || p.address.toLowerCase().includes(q)))
    .slice(0, limit)
    .map((p) => ({ type: 'poi', id: p.id, label: p.name, sub: `${p.categoryName} · ${p.adminUnitName ?? ''}`, center: [p.lng, p.lat] }));

  const businesses = fileDataStore.businesses
    .filter((b) => !b.outsideHanoi && (b.name.toLowerCase().includes(q) || b.address.toLowerCase().includes(q)))
    .slice(0, limit)
    .map((b) => ({ type: 'business', id: b.id, label: b.name, sub: `${b.categoryName} · ${b.adminUnitName ?? ''}`, center: [b.lng, b.lat] }));

  const roads = fileDataStore.roads
    .filter((r) => r.name.toLowerCase().includes(q))
    .slice(0, 5)
    .map((r) => ({ type: 'road', id: r.id, label: r.name, sub: `${r.roadClass} · ${r.adminUnitName ?? ''}`, center: [(r.bbox[0] + r.bbox[2]) / 2, (r.bbox[1] + r.bbox[3]) / 2] }));

  return sendSuccess(res, { units, pois, businesses, roads }, baseMeta());
});

// 3. GET /api/provinces
apiRouter.get('/provinces', (req, res) => {
  const format = String(req.query.format ?? 'json');
  if (format === 'geojson' && fileDataStore.provinceGeoJson) {
    return sendSuccess(res, fileDataStore.provinceGeoJson, baseMeta());
  }
  return sendSuccess(
    res,
    [
      {
        id: 1,
        code: '01',
        name: 'Thành phố Hà Nội',
        areaKm2Official: 3359.77,
        totalUnits: fileDataStore.units.length,
        legalBasis: 'Nghị quyết 1656/NQ-UBTVQH15',
      },
    ],
    baseMeta()
  );
});

// 4. GET /api/administrative-units
apiRouter.get('/administrative-units', (req, res) => {
  const unitType = String(req.query.unitType ?? 'all');
  const search = String(req.query.search ?? '').trim().toLowerCase();
  const format = String(req.query.format ?? 'json');
  const { page, limit, offset } = parsePagination(req.query as Record<string, unknown>, 126, 200);

  let list = fileDataStore.units;
  if (unitType === 'phuong' || unitType === 'xa') {
    list = list.filter((u) => u.unitType === unitType);
  }
  if (search) {
    list = list.filter((u) => u.name.toLowerCase().includes(search) || u.code.includes(search));
  }

  if (format === 'geojson') {
    const fc = {
      type: 'FeatureCollection',
      features: list.map((u) => ({
        type: 'Feature',
        id: u.id,
        properties: {
          id: u.id,
          code: u.code,
          name: u.name,
          shortName: u.shortName,
          unitType: u.unitType,
          areaKm2: u.areaKm2,
          population: u.population ?? -1,
          populationDensity: u.populationDensity ?? -1,
          poiCount: u.poiCount,
          businessCount: u.businessCount,
        },
        geometry: u.geometry,
      })),
    };
    return sendSuccess(res, fc, { ...baseMeta(), total: list.length });
  }

  const paged = list.slice(offset, offset + limit).map(({ geometry: _g, ...rest }) => rest);
  return sendSuccess(res, paged, {
    ...baseMeta(),
    page,
    limit,
    total: list.length,
    totalPages: Math.max(1, Math.ceil(list.length / limit)),
  });
});

// 5. GET /api/administrative-units/:id
apiRouter.get('/administrative-units/:id', (req, res) => {
  const id = Number(req.params.id);
  const unit = fileDataStore.unitById.get(id) ?? fileDataStore.unitByCode.get(String(req.params.id).padStart(5, '0'));
  if (!unit) {
    return sendError(res, 404, 'NOT_FOUND', `Không tìm thấy xã/phường với mã/ID "${req.params.id}".`);
  }
  const { geometry: _g, ...rest } = unit;
  return sendSuccess(res, rest, baseMeta());
});

// 6. GET /api/roads (hỗ trợ bbox + lọc mức zoom để tối ưu hiệu năng bản đồ)
apiRouter.get('/roads', (req, res) => {
  const bbox = parseBbox(req.query.bbox);
  const roadClass = String(req.query.roadClass ?? 'all');
  const zoom = Number(req.query.zoom) || 12;
  const limit = Math.min(2500, Math.max(1, Number(req.query.limit) || 1000));

  let list = fileDataStore.roads;
  if (roadClass !== 'all') {
    list = list.filter((r) => r.roadClass === roadClass);
  } else if (zoom < 14) {
    // Ở zoom thấp chỉ trả đường chính & phụ; ngõ/ngách chỉ trả từ zoom >= 14
    list = list.filter((r) => r.roadClass === 'main' || r.roadClass === 'secondary');
  }

  if (bbox) {
    list = list.filter(
      (r) =>
        r.bbox[2] >= bbox.minLng &&
        r.bbox[0] <= bbox.maxLng &&
        r.bbox[3] >= bbox.minLat &&
        r.bbox[1] <= bbox.maxLat
    );
  }

  const sliced = list.slice(0, limit);
  const fc = {
    type: 'FeatureCollection',
    features: sliced.map((r) => ({
      type: 'Feature',
      id: r.id,
      properties: {
        id: r.id,
        name: r.name,
        roadClass: r.roadClass,
        lengthM: r.lengthM,
        adminUnitName: r.adminUnitName,
      },
      geometry: r.geometry,
    })),
  };
  return sendSuccess(res, fc, { ...baseMeta(), total: list.length, limit });
});

// 7. GET /api/pois/categories
apiRouter.get('/pois/categories', (_req, res) => {
  const data = POI_CATEGORIES.map((c) => ({
    ...c,
    count: fileDataStore.pois.filter((p) => !p.outsideHanoi && p.categoryCode === c.code).length,
  }));
  return sendSuccess(res, data, baseMeta());
});

// 8. GET /api/pois
apiRouter.get('/pois', (req, res) => {
  const bbox = parseBbox(req.query.bbox);
  const category = String(req.query.category ?? 'all');
  const adminUnitId = req.query.adminUnitId ? Number(req.query.adminUnitId) : null;
  const search = String(req.query.search ?? '').trim().toLowerCase();
  const format = String(req.query.format ?? 'json');
  const { page, limit, offset } = parsePagination(
    req.query as Record<string, unknown>,
    format === 'geojson' ? 2000 : 50,
    12000
  );

  let list = fileDataStore.pois.filter((p) => !p.outsideHanoi);
  if (category !== 'all') list = list.filter((p) => p.categoryCode === category);
  if (adminUnitId) list = list.filter((p) => p.adminUnitId === adminUnitId);
  if (search) {
    list = list.filter(
      (p) => p.name.toLowerCase().includes(search) || p.address.toLowerCase().includes(search)
    );
  }
  if (bbox) {
    list = list.filter(
      (p) => p.lng >= bbox.minLng && p.lng <= bbox.maxLng && p.lat >= bbox.minLat && p.lat <= bbox.maxLat
    );
  }

  if (format === 'geojson') {
    const colorMap = Object.fromEntries(POI_CATEGORIES.map((c) => [c.code, c.color]));
    const sliced = list.slice(0, limit);
    return sendSuccess(
      res,
      {
        type: 'FeatureCollection',
        features: sliced.map((p) => ({
          type: 'Feature',
          id: p.id,
          properties: {
            id: p.id,
            name: p.name,
            categoryCode: p.categoryCode,
            categoryName: p.categoryName,
            color: colorMap[p.categoryCode] ?? '#2563EB',
            address: p.address,
            adminUnitName: p.adminUnitName,
          },
          geometry: { type: 'Point', coordinates: [p.lng, p.lat] },
        })),
      },
      { ...baseMeta(), total: list.length, limit }
    );
  }

  const paged = list.slice(offset, offset + limit);
  return sendSuccess(res, paged, {
    ...baseMeta(),
    page,
    limit,
    total: list.length,
    totalPages: Math.max(1, Math.ceil(list.length / limit)),
  });
});

// 9. GET /api/businesses/categories
apiRouter.get('/businesses/categories', (_req, res) => {
  const data = BUSINESS_CATEGORIES.map((c) => ({
    ...c,
    count: fileDataStore.businesses.filter((b) => !b.outsideHanoi && b.categoryCode === c.code).length,
  }));
  return sendSuccess(res, data, baseMeta());
});

// 10. GET /api/businesses
apiRouter.get('/businesses', (req, res) => {
  const bbox = parseBbox(req.query.bbox);
  const category = String(req.query.category ?? 'all');
  const entityType = String(req.query.entityType ?? 'all');
  const adminUnitId = req.query.adminUnitId ? Number(req.query.adminUnitId) : null;
  const search = String(req.query.search ?? '').trim().toLowerCase();
  const format = String(req.query.format ?? 'json');
  const { page, limit, offset } = parsePagination(
    req.query as Record<string, unknown>,
    format === 'geojson' ? 2000 : 50,
    12000
  );

  let list = fileDataStore.businesses.filter((b) => !b.outsideHanoi);
  if (category !== 'all') list = list.filter((b) => b.categoryCode === category);
  if (entityType !== 'all') list = list.filter((b) => b.entityType === entityType);
  if (adminUnitId) list = list.filter((b) => b.adminUnitId === adminUnitId);
  if (search) {
    list = list.filter(
      (b) =>
        b.name.toLowerCase().includes(search) ||
        (b.taxCode ?? '').includes(search) ||
        b.address.toLowerCase().includes(search)
    );
  }
  if (bbox) {
    list = list.filter(
      (b) => b.lng >= bbox.minLng && b.lng <= bbox.maxLng && b.lat >= bbox.minLat && b.lat <= bbox.maxLat
    );
  }

  if (format === 'geojson') {
    const sliced = list.slice(0, limit);
    return sendSuccess(
      res,
      {
        type: 'FeatureCollection',
        features: sliced.map((b) => ({
          type: 'Feature',
          id: b.id,
          properties: {
            id: b.id,
            name: b.name,
            categoryCode: b.categoryCode,
            categoryName: b.categoryName,
            entityType: b.entityType,
            adminUnitName: b.adminUnitName,
          },
          geometry: { type: 'Point', coordinates: [b.lng, b.lat] },
        })),
      },
      { ...baseMeta(), total: list.length, limit }
    );
  }

  const paged = list.slice(offset, offset + limit);
  return sendSuccess(res, paged, {
    ...baseMeta(),
    page,
    limit,
    total: list.length,
    totalPages: Math.max(1, Math.ceil(list.length / limit)),
  });
});

// 11. GET /api/analytics/population
apiRouter.get('/analytics/population', (_req, res) => {
  const units = fileDataStore.units.map(({ geometry: _g, ...rest }) => rest);
  const totalPopulation = units.reduce((s, u) => s + (u.population ?? 0), 0);
  const top10 = [...units]
    .filter((u) => u.population !== null)
    .sort((a, b) => (b.population ?? 0) - (a.population ?? 0))
    .slice(0, 10);
  return sendSuccess(res, { totalPopulation, statYear: 2025, units, top10 }, baseMeta());
});

// 12. GET /api/analytics/pois
apiRouter.get('/analytics/pois', (_req, res) => {
  const units = fileDataStore.units.map(({ geometry: _g, ...rest }) => rest);
  const byCategory = POI_CATEGORIES.map((c) => ({
    code: c.code,
    name: c.nameVi,
    color: c.color,
    count: units.reduce((s, u) => s + (u.poiByCategory[c.code] ?? 0), 0),
  })).sort((a, b) => b.count - a.count);
  const top10Units = [...units].sort((a, b) => b.poiCount - a.poiCount).slice(0, 10);
  return sendSuccess(
    res,
    {
      totalPois: byCategory.reduce((s, c) => s + c.count, 0),
      byCategory,
      top10Units,
    },
    baseMeta()
  );
});

// 13. GET /api/analytics/businesses
apiRouter.get('/analytics/businesses', (req, res) => {
  const industry = String(req.query.industry ?? 'food_service');
  const units = fileDataStore.units.map(({ geometry: _g, ...rest }) => rest);
  const byCategory = BUSINESS_CATEGORIES.map((c) => ({
    code: c.code,
    name: c.nameVi,
    color: c.color,
    count: units.reduce((s, u) => s + (u.businessByCategory[c.code] ?? 0), 0),
  })).sort((a, b) => b.count - a.count);

  const compRows = units.map((u) => {
    const count = u.businessByCategory[industry] ?? 0;
    return {
      id: u.id,
      name: u.name,
      shortName: u.shortName,
      count,
      density: u.areaKm2 ? Math.round((count / u.areaKm2) * 10) / 10 : null,
    };
  });

  return sendSuccess(
    res,
    {
      totalBusinesses: byCategory.reduce((s, c) => s + c.count, 0),
      byCategory,
      competition: {
        industry,
        highAreas: [...compRows].sort((a, b) => b.count - a.count).slice(0, 5),
        lowAreas: [...compRows].sort((a, b) => a.count - b.count).slice(0, 5),
      },
    },
    baseMeta()
  );
});

// 14. GET /api/analysis/nearby (500m / 1km / 3km bằng tọa độ thực)
const nearbyQuerySchema = z.object({
  lng: z.coerce.number().min(105.0).max(106.5),
  lat: z.coerce.number().min(20.3).max(21.6),
  radius: z.coerce.number().min(100).max(10000).default(1000),
});

apiRouter.get('/analysis/nearby', (req, res, next) => {
  try {
    const { lng, lat, radius } = nearbyQuerySchema.parse(req.query);
    const radii = [500, 1000, 3000];
    const countsByRadius = radii.map((r) => ({
      radiusM: r,
      pois: fileDataStore.pois.filter((p) => !p.outsideHanoi && haversineMeters(lat, lng, p.lat, p.lng) <= r).length,
      businesses: fileDataStore.businesses.filter((b) => !b.outsideHanoi && haversineMeters(lat, lng, b.lat, b.lng) <= r).length,
    }));

    const poisInRadius = fileDataStore.pois.filter(
      (p) => !p.outsideHanoi && haversineMeters(lat, lng, p.lat, p.lng) <= radius
    );
    const catCount: Record<string, number> = {};
    for (const p of poisInRadius) {
      catCount[p.categoryName] = (catCount[p.categoryName] ?? 0) + 1;
    }
    const topPoiCategories = Object.entries(catCount)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return sendSuccess(
      res,
      {
        center: [lng, lat],
        radiusM: radius,
        poiTotal: poisInRadius.length,
        businessTotal: countsByRadius.find((x) => x.radiusM === radius)?.businesses ?? 0,
        topPoiCategories,
        countsByRadius,
      },
      baseMeta()
    );
  } catch (err) {
    return next(err);
  }
});

// 15. POST /api/analysis/score (Weighted Scoring Model)
const scoreBodySchema = z.object({
  businessType: z.string().min(1),
  weights: z
    .array(
      z.object({
        criterion: z.string().min(1),
        label: z.string().optional(),
        weight: z.number().min(0).max(100),
        direction: z.enum(['positive', 'negative']),
      })
    )
    .min(1)
    .refine(
      (arr) => Math.abs(arr.reduce((s, w) => s + w.weight, 0) - 100) < 0.05,
      { message: 'Tổng trọng số phải bằng 100%.' }
    ),
});

apiRouter.post('/analysis/score', (req, res, next) => {
  try {
    const { businessType, weights } = scoreBodySchema.parse(req.body);
    const results = calculateWeightedScores(fileDataStore.units, weights, businessType);
    return sendSuccess(
      res,
      {
        businessType,
        analyzedAt: new Date().toISOString(),
        totalUnits: results.length,
        top5: results.slice(0, 5),
        results,
      },
      baseMeta()
    );
  } catch (err) {
    return next(err);
  }
});

// 16–19. Scenarios CRUD (/api/scenarios)
const scenarioBodySchema = scoreBodySchema.extend({
  name: z.string().min(1).max(200),
  customLabel: z.string().optional(),
  description: z.string().optional(),
});

apiRouter.post('/scenarios', (req, res, next) => {
  try {
    const body = scenarioBodySchema.parse(req.body);
    const results = calculateWeightedScores(fileDataStore.units, body.weights, body.businessType);
    const scenario = {
      id: `sc-${Date.now()}`,
      name: body.name,
      businessType: body.businessType,
      customLabel: body.customLabel,
      description: body.description,
      createdAt: new Date().toISOString(),
      weights: body.weights.map((w) => ({ ...w, label: w.label ?? w.criterion })),
      top5: results.slice(0, 5),
    };
    fileDataStore.scenarios.unshift(scenario);
    fileDataStore.saveScenarios();
    return sendSuccess(res, scenario, baseMeta(), 201);
  } catch (err) {
    return next(err);
  }
});

apiRouter.get('/scenarios', (_req, res) => {
  return sendSuccess(res, fileDataStore.scenarios, { ...baseMeta(), total: fileDataStore.scenarios.length });
});

apiRouter.get('/scenarios/:id', (req, res) => {
  const sc = fileDataStore.scenarios.find((s) => s.id === req.params.id);
  if (!sc) return sendError(res, 404, 'NOT_FOUND', 'Không tìm thấy kịch bản.');
  return sendSuccess(res, sc, baseMeta());
});

apiRouter.delete('/scenarios/:id', (req, res) => {
  const idx = fileDataStore.scenarios.findIndex((s) => s.id === req.params.id);
  if (idx === -1) return sendError(res, 404, 'NOT_FOUND', 'Không tìm thấy kịch bản.');
  fileDataStore.scenarios.splice(idx, 1);
  fileDataStore.saveScenarios();
  return sendSuccess(res, { deleted: true, id: req.params.id }, baseMeta());
});

// 20. GET /api/data-sources & GET /api/data-quality
apiRouter.get('/data-sources', (_req, res) => {
  return sendSuccess(res, fileDataStore.getDataSources(), baseMeta());
});

apiRouter.get('/data-quality', (_req, res) => {
  const rows = [
    {
      dataset: 'administrative_units',
      label: 'Địa giới 126 xã/phường (NQ 1656)',
      total: fileDataStore.units.length,
      missingGeometry: 0,
      invalidGeometry: 0,
      outsideHanoi: 0,
      missingSource: 0,
      duplicates: 0,
      sourceName: 'NQ 1656 + vn-provinces-database (2025)',
      updatedAt: '2026-12-18',
      isDemo: false,
    },
    {
      dataset: 'population_statistics',
      label: 'Dân số & Diện tích chính thức 2025',
      total: fileDataStore.units.filter((u) => u.population !== null).length,
      missingGeometry: 0,
      invalidGeometry: 0,
      outsideHanoi: 0,
      missingSource: 0,
      duplicates: 0,
      sourceName: 'Công văn 2896/BNV-CQĐP (27/05/2025)',
      updatedAt: '2026-12-18',
      isDemo: false,
    },
    {
      dataset: 'roads',
      label: 'Đường phố, ngõ, ngách Hà Nội',
      total: fileDataStore.roads.length,
      missingGeometry: 0,
      invalidGeometry: 0,
      outsideHanoi: fileDataStore.roads.filter((r) => !r.adminUnitCode).length,
      missingSource: 0,
      duplicates: 0,
      sourceName: 'OpenStreetMap (Overpass API)',
      updatedAt: '2026-12-18',
      isDemo: false,
    },
    {
      dataset: 'pois',
      label: 'Điểm quan tâm (POI – 10 danh mục)',
      total: fileDataStore.pois.length,
      missingGeometry: 0,
      invalidGeometry: 0,
      outsideHanoi: fileDataStore.pois.filter((p) => p.outsideHanoi).length,
      missingSource: 0,
      duplicates: 0,
      sourceName: 'OpenStreetMap (Overpass API)',
      updatedAt: '2026-12-18',
      isDemo: false,
    },
    {
      dataset: 'businesses',
      label: 'Địa điểm kinh doanh (OSM)',
      total: fileDataStore.businesses.length,
      missingGeometry: 0,
      invalidGeometry: 0,
      outsideHanoi: fileDataStore.businesses.filter((b) => b.outsideHanoi).length,
      missingSource: 0,
      duplicates: 0,
      sourceName: 'OpenStreetMap (Overpass API)',
      updatedAt: '2026-12-18',
      isDemo: false,
    },
  ];
  return sendSuccess(res, { rows, validationReport: fileDataStore.validationReport }, baseMeta());
});

// 21. POST /api/import (Upload & kiểm định CSV / GeoJSON)
apiRouter.post('/import', upload.single('file'), (req, res) => {
  if (!req.file) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Vui lòng đính kèm file .csv hoặc .geojson.');
  }
  const text = req.file.buffer.toString('utf-8');
  const fileName = req.file.originalname;
  const errors: Array<{ row: number; message: string }> = [];
  let totalRows = 0;

  if (fileName.toLowerCase().endsWith('.geojson') || fileName.toLowerCase().endsWith('.json')) {
    try {
      const parsed = JSON.parse(text) as { features?: Array<{ geometry?: { coordinates?: unknown } }> };
      const features = parsed.features ?? [];
      totalRows = features.length;
      features.forEach((f, idx) => {
        if (!f.geometry || !f.geometry.coordinates) {
          errors.push({ row: idx + 1, message: 'Thiếu geometry hợp lệ.' });
        }
      });
    } catch {
      errors.push({ row: 1, message: 'File JSON/GeoJSON sai cú pháp.' });
    }
  } else {
    const lines = text.split(/\r?\n/).filter((l) => l.trim());
    totalRows = Math.max(0, lines.length - 1);
    const header = (lines[0] ?? '').toLowerCase().split(',');
    const latIdx = header.findIndex((h) => h.includes('lat'));
    const lngIdx = header.findIndex((h) => h.includes('lng') || h.includes('lon'));
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',');
      if (latIdx >= 0 && lngIdx >= 0) {
        const lat = Number(cols[latIdx]);
        const lng = Number(cols[lngIdx]);
        if (Number.isNaN(lat) || Number.isNaN(lng)) {
          errors.push({ row: i, message: 'Tọa độ không phải số hợp lệ.' });
        } else if (lat < 20.56 || lat > 21.39 || lng < 105.28 || lng > 106.03) {
          errors.push({ row: i, message: `Tọa độ (${lat}, ${lng}) ngoài phạm vi Hà Nội.` });
        }
      }
    }
  }

  return sendSuccess(
    res,
    {
      fileName,
      totalRows,
      validRows: Math.max(0, totalRows - errors.length),
      errorCount: errors.length,
      errors: errors.slice(0, 30),
    },
    baseMeta()
  );
});

// 22. GET /api/export/csv
apiRouter.get('/export/csv', (req, res) => {
  const dataset = String(req.query.dataset ?? 'administrative_units');
  let csv = '';
  let filename = `marketscope_${dataset}.csv`;

  if (dataset === 'pois') {
    const rows = fileDataStore.pois.filter((p) => !p.outsideHanoi);
    csv = toCsvString(
      [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Tên POI' },
        { key: 'categoryName', label: 'Danh mục' },
        { key: 'address', label: 'Địa chỉ' },
        { key: 'adminUnitName', label: 'Xã/Phường' },
        { key: 'lat', label: 'Vĩ độ' },
        { key: 'lng', label: 'Kinh độ' },
        { key: 'sourceName', label: 'Nguồn' },
      ],
      rows as unknown as Record<string, unknown>[]
    );
  } else if (dataset === 'businesses') {
    const rows = fileDataStore.businesses.filter((b) => !b.outsideHanoi);
    csv = toCsvString(
      [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Tên địa điểm kinh doanh' },
        { key: 'entityType', label: 'Loại thực thể' },
        { key: 'categoryName', label: 'Ngành nghề' },
        { key: 'address', label: 'Địa chỉ' },
        { key: 'adminUnitName', label: 'Xã/Phường' },
        { key: 'lat', label: 'Vĩ độ' },
        { key: 'lng', label: 'Kinh độ' },
        { key: 'sourceName', label: 'Nguồn' },
      ],
      rows as unknown as Record<string, unknown>[]
    );
  } else {
    const rows = fileDataStore.units;
    csv = toCsvString(
      [
        { key: 'code', label: 'Mã ĐVHC' },
        { key: 'name', label: 'Xã/Phường' },
        { key: 'unitType', label: 'Loại' },
        { key: 'areaKm2', label: 'Diện tích (km2)' },
        { key: 'population', label: 'Dân số (2025)' },
        { key: 'populationDensity', label: 'Mật độ (người/km2)' },
        { key: 'poiCount', label: 'Số POI' },
        { key: 'businessCount', label: 'Số địa điểm KD' },
      ],
      rows as unknown as Record<string, unknown>[]
    );
  }

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  return res.send(csv);
});
