import type { Feature, FeatureCollection, LineString, Point, Polygon } from 'geojson';
import type { AdministrativeUnit, BusinessItem, PoiItem, RoadSegment } from '@/types';
import { DEMO_POI_CATEGORIES } from '@/data/demoData';

const POI_COLOR_MAP: Record<string, string> = Object.fromEntries(
  DEMO_POI_CATEGORIES.map((c) => [c.code, c.color])
);

/**
 * Tạo polygon hình tròn trắc địa (GeoJSON Polygon) quanh một điểm [lng, lat]
 * theo bán kính tính bằng mét (500m, 1km, 3km) để vẽ vòng quét trên WeMap.
 */
export function createBufferCircleGeoJson(
  center: [number, number],
  radiusMeters: number,
  steps = 64
): FeatureCollection<Polygon> {
  const [lng, lat] = center;
  const latRad = (lat * Math.PI) / 180;
  const degLat = radiusMeters / 111320;
  const degLng = radiusMeters / (111320 * Math.cos(latRad));

  const ring: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const theta = (i / steps) * 2 * Math.PI;
    ring.push([lng + degLng * Math.cos(theta), lat + degLat * Math.sin(theta)]);
  }

  return {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: { radiusMeters },
        geometry: { type: 'Polygon', coordinates: [ring] },
      },
    ],
  };
}

/**
 * Chuyển danh sách xã/phường thành GeoJSON FeatureCollection chuẩn WGS84.
 * - Khi Phase 4/5 cung cấp ranh giới polygon thật, sẽ dùng trực tiếp geometry từ PostGIS.
 * - Trong giai đoạn DEMO (chưa có polygon số hóa), tạm dựng lục giác theo đúng diện tích
 *   tương ứng quanh tọa độ tâm thực của từng xã/phường tại Hà Nội để WeMap render được lớp Choropleth.
 */
export function unitsToGeoJson(
  units: AdministrativeUnit[],
  customFillByUnitId?: Record<number, string>
): FeatureCollection<Polygon> {
  const features: Feature<Polygon>[] = units.map((u) => {
    const [lng, lat] = u.center;
    const areaKm2 = u.areaKm2 ?? 3;
    // Bán kính tương đương của lục giác theo diện tích thực (km -> độ)
    const radiusKm = Math.min(4.2, Math.max(0.65, Math.sqrt(areaKm2 / Math.PI) * 0.72));
    const latRad = (lat * Math.PI) / 180;
    const dLat = radiusKm / 111.32;
    const dLng = radiusKm / (111.32 * Math.cos(latRad));

    const ring: [number, number][] = [];
    for (let i = 0; i <= 6; i++) {
      const angle = (i / 6) * 2 * Math.PI + Math.PI / 6;
      ring.push([
        Number((lng + dLng * Math.cos(angle)).toFixed(6)),
        Number((lat + dLat * Math.sin(angle)).toFixed(6)),
      ]);
    }

    return {
      type: 'Feature',
      id: u.id,
      properties: {
        id: u.id,
        code: u.code,
        name: u.name,
        shortName: u.shortName,
        unitType: u.unitType,
        population: u.population ?? -1,
        populationDensity: u.populationDensity ?? -1,
        poiCount: u.poiCount,
        businessCount: u.businessCount,
        customFill: customFillByUnitId?.[u.id] ?? '',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [ring],
      },
    };
  });

  return { type: 'FeatureCollection', features };
}

/**
 * Chuyển danh sách POI thành GeoJSON Point FeatureCollection cho WeMap (hỗ trợ clustering).
 */
export function poisToGeoJson(pois: PoiItem[]): FeatureCollection<Point> {
  return {
    type: 'FeatureCollection',
    features: pois.map((p) => ({
      type: 'Feature',
      id: p.id,
      properties: {
        id: p.id,
        name: p.name,
        categoryCode: p.categoryCode,
        categoryName: p.categoryName,
        color: POI_COLOR_MAP[p.categoryCode] ?? '#2563EB',
        address: p.address,
      },
      geometry: {
        type: 'Point',
        coordinates: [p.lng, p.lat],
      },
    })),
  };
}

/**
 * Chuyển danh sách doanh nghiệp thành GeoJSON Point FeatureCollection cho WeMap.
 */
export function businessesToGeoJson(businesses: BusinessItem[]): FeatureCollection<Point> {
  return {
    type: 'FeatureCollection',
    features: businesses.map((b) => ({
      type: 'Feature',
      id: b.id,
      properties: {
        id: b.id,
        name: b.name,
        categoryCode: b.categoryCode,
        categoryName: b.categoryName,
        entityType: b.entityType,
      },
      geometry: {
        type: 'Point',
        coordinates: [b.lng, b.lat],
      },
    })),
  };
}

/**
 * Chuyển tuyến đường mẫu thành GeoJSON LineString quanh tọa độ thực Hà Nội.
 * Phase 5 sẽ thay bằng dữ liệu thật từ bảng `roads` trong PostGIS (theo bbox + zoom).
 */
export function roadsToGeoJson(
  roads: RoadSegment[],
  units: AdministrativeUnit[]
): FeatureCollection<LineString> {
  const unitById = new Map(units.map((u) => [u.id, u]));
  const features: Feature<LineString>[] = roads.map((r, idx) => {
    const center = unitById.get(r.adminUnitId)?.center ?? [105.8342, 21.0278];
    const angle = (idx * 0.7) % Math.PI;
    const lenDeg = Math.min(0.025, Math.max(0.004, r.lengthM / 111000));
    const dx = (Math.cos(angle) * lenDeg) / 2;
    const dy = (Math.sin(angle) * lenDeg) / 2;
    return {
      type: 'Feature',
      id: r.id,
      properties: {
        id: r.id,
        name: r.name,
        roadClass: r.roadClass,
      },
      geometry: {
        type: 'LineString',
        coordinates: [
          [center[0] - dx, center[1] - dy],
          [center[0] + dx, center[1] + dy],
        ],
      },
    };
  });
  return { type: 'FeatureCollection', features };
}
