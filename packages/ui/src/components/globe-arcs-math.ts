/**
 * Spherical geometry and solar position helpers for `GlobeArcs`.
 *
 * Pure, dependency-free math so the great-circle paths, subsolar point and
 * day/night terminator can be unit-tested without WebGL or three.js.
 */

/** A latitude/longitude pair in degrees. */
export interface GeoPoint {
  /** Latitude in degrees, -90 to 90. */
  lat: number;
  /** Longitude in degrees, -180 to 180. */
  lng: number;
}

/** A three-component Cartesian vector on the unit sphere. */
export type Vec3Tuple = readonly [number, number, number];

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

function finiteOrZero(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

function clamp(value: number, min: number, max: number): number {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;
}

/** Normalize a longitude into the -180..180 range. */
export function normalizeLongitude(lng: number): number {
  const value = finiteOrZero(lng);
  return ((((value + 180) % 360) + 360) % 360) - 180;
}

/**
 * Convert a geographic point to the same unit-sphere coordinate frame used
 * by the globe's textures, markers and arcs.
 */
export function latLngToUnitVector(
  lat: number,
  lng: number
): Vec3Tuple {
  const safeLat = clamp(finiteOrZero(lat), -90, 90);
  const safeLng = finiteOrZero(lng);
  const phi = (90 - safeLat) * DEG2RAD;
  const theta = (safeLng + 180) * DEG2RAD;
  const sinPhi = Math.sin(phi);

  return [
    -sinPhi * Math.cos(theta),
    Math.cos(phi),
    sinPhi * Math.sin(theta),
  ];
}

function dot(a: Vec3Tuple, b: Vec3Tuple): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function cross(a: Vec3Tuple, b: Vec3Tuple): Vec3Tuple {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function normalize(vector: Vec3Tuple): Vec3Tuple {
  const length = Math.hypot(vector[0], vector[1], vector[2]);
  if (!Number.isFinite(length) || length < 1e-12) {
    return [0, 1, 0];
  }
  return [vector[0] / length, vector[1] / length, vector[2] / length];
}

/**
 * Central angle between two geographic points in radians (the great-circle
 * distance on a unit sphere). Returns 0 for coincident or invalid points.
 */
export function greatCircleAngle(from: GeoPoint, to: GeoPoint): number {
  const a = latLngToUnitVector(from.lat, from.lng);
  const b = latLngToUnitVector(to.lat, to.lng);
  return Math.acos(clamp(dot(a, b), -1, 1));
}

/** Great-circle distance in kilometres on a mean Earth radius. */
export function greatCircleDistanceKm(from: GeoPoint, to: GeoPoint): number {
  const EARTH_RADIUS_KM = 6371.0088;
  return greatCircleAngle(from, to) * EARTH_RADIUS_KM;
}

/**
 * Point at fraction `t` (0–1) along the shortest great-circle path between
 * two geographic points, returned as a unit vector.
 *
 * Antipodal points have no unique great circle, so the path is routed
 * through a stable orthogonal direction to remain continuous and finite.
 */
export function greatCirclePoint(
  from: GeoPoint,
  to: GeoPoint,
  t: number
): Vec3Tuple {
  const progress = clamp(t, 0, 1);
  const a = latLngToUnitVector(from.lat, from.lng);
  const b = latLngToUnitVector(to.lat, to.lng);
  const angle = Math.acos(clamp(dot(a, b), -1, 1));

  if (!Number.isFinite(angle) || angle < 1e-6) {
    return a;
  }

  if (Math.PI - angle < 1e-4) {
    // Nearly antipodal: pick any direction perpendicular to `a`.
    const reference: Vec3Tuple =
      Math.abs(a[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const axis = normalize(cross(a, reference));
    const turn = Math.PI * progress;
    const cosTurn = Math.cos(turn);
    const sinTurn = Math.sin(turn);
    return normalize([
      a[0] * cosTurn + axis[0] * sinTurn,
      a[1] * cosTurn + axis[1] * sinTurn,
      a[2] * cosTurn + axis[2] * sinTurn,
    ]);
  }

  const sinAngle = Math.sin(angle);
  const weightA = Math.sin((1 - progress) * angle) / sinAngle;
  const weightB = Math.sin(progress * angle) / sinAngle;

  return normalize([
    a[0] * weightA + b[0] * weightB,
    a[1] * weightA + b[1] * weightB,
    a[2] * weightA + b[2] * weightB,
  ]);
}

/**
 * Point along a raised great-circle arc. The path follows the great circle
 * while the altitude eases up to `lift` at the midpoint and returns to the
 * surface at both endpoints.
 */
export function greatCircleArcPoint(
  from: GeoPoint,
  to: GeoPoint,
  t: number,
  lift = 0.085
): Vec3Tuple {
  const unit = greatCirclePoint(from, to, t);
  const progress = clamp(t, 0, 1);
  const safeLift = Number.isFinite(lift) ? Math.max(0, lift) : 0;
  const radius = 1.006 + safeLift * Math.sin(Math.PI * progress);
  return [unit[0] * radius, unit[1] * radius, unit[2] * radius];
}

/** Sample `segments` + 1 points along a raised great-circle arc. */
export function greatCircleArcPoints(
  from: GeoPoint,
  to: GeoPoint,
  segments = 48,
  lift = 0.085
): Vec3Tuple[] {
  const count = Math.max(1, Math.floor(segments));
  const points: Vec3Tuple[] = [];
  for (let index = 0; index <= count; index += 1) {
    points.push(greatCircleArcPoint(from, to, index / count, lift));
  }
  return points;
}

/**
 * Approximate subsolar point for a UTC instant: the latitude and longitude
 * where the sun is directly overhead. Uses the day-of-year declination
 * approximation and mean solar time, accurate to a few degrees — enough to
 * place a believable day/night terminator. Invalid dates fall back to 0,0.
 */
export function subsolarPoint(date: Date): GeoPoint {
  const time = date instanceof Date ? date.getTime() : NaN;
  if (!Number.isFinite(time)) return { lat: 0, lng: 0 };

  const current = new Date(time);
  const yearStart = Date.UTC(current.getUTCFullYear(), 0, 1);
  const dayOfYear =
    Math.floor((time - yearStart) / 86_400_000) + 1;

  // Declination: -23.44° at the December solstice, +23.44° in June.
  const declination =
    -23.44 * Math.cos(((2 * Math.PI) / 365) * (dayOfYear + 10));

  const utcHours =
    current.getUTCHours() +
    current.getUTCMinutes() / 60 +
    current.getUTCSeconds() / 3600 +
    current.getUTCMilliseconds() / 3_600_000;

  // Solar noon sits over the prime meridian near 12:00 UTC; the subsolar
  // longitude moves west as the day advances (15° per hour).
  const longitude = normalizeLongitude(15 * (12 - utcHours));

  return {
    lat: clamp(Number.isFinite(declination) ? declination : 0, -90, 90),
    lng: longitude,
  };
}

/** Unit vector pointing from Earth's center toward the sun at `date`. */
export function solarDirection(date: Date): Vec3Tuple {
  const point = subsolarPoint(date);
  return latLngToUnitVector(point.lat, point.lng);
}

/** Convert a unit vector back to geographic coordinates (for tests/debug). */
export function unitVectorToLatLng(vector: Vec3Tuple): GeoPoint {
  const unit = normalize(vector);
  const lat = Math.asin(clamp(unit[1], -1, 1)) * RAD2DEG;
  const lng = normalizeLongitude(
    Math.atan2(unit[2], -unit[0]) * RAD2DEG - 180
  );
  return { lat, lng };
}
