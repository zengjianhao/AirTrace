import { geoDistance, geoGraticule10, geoInterpolate, geoPath } from 'd3-geo';
import type { GeoProjection } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import worldAtlas110 from 'world-atlas/countries-110m.json';

const DEG2RAD = Math.PI / 180;

export interface AllianceArcPalette {
  end: string;
  mid: string;
  apex: string;
  /** Slightly restrained warm/rich peak used on dense repeated corridors so overlapping strands don't blow out to white */
  denseApex: string;
  glow: string;
}

export interface OrbitalPoint3D {
  /** Unit sphere Cartesian vector (precomputed for 60fps rotation) */
  ux: number;
  uy: number;
  uz: number;
  /** Radial elevation above unit sphere (0 at airports, >0 along arch) */
  alt: number;
}

export interface ProjectedPoint3D {
  x: number;
  y: number;
  z: number;
  visible: boolean;
}

export interface GlobeCamera3D {
  cosLon: number;
  sinLon: number;
  cosLat: number;
  sinLat: number;
  cx: number;
  cy: number;
  radius: number;
}

export function getAllianceArcPalette(alliance?: string): AllianceArcPalette {
  if (alliance === '星空联盟') {
    // #06 Arrakis Gold
    return {
      end: '#A96D37',
      mid: '#DCAA6A',
      apex: '#FAF0DC',
      denseApex: '#EAC085',
      glow: '#E2AF6F',
    };
  }
  if (alliance === '天合联盟') {
    // #07 Ocean Solitude
    return {
      end: '#3B829E',
      mid: '#78C2D4',
      apex: '#E6F7FA',
      denseApex: '#9FD5E2',
      glow: '#78C2D4',
    };
  }
  if (alliance === '寰宇一家') {
    // #05 Hong Kong 1962
    return {
      end: '#9A3E3A',
      mid: '#C95A52',
      apex: '#F7DFC2',
      denseApex: '#DE8578',
      glow: '#C95A52',
    };
  }
  // Non-alliance carriers: restrained brushed silver
  return {
    end: '#7E8796',
    mid: '#BCC4D0',
    apex: '#E8EDF5',
    denseApex: '#CFD7E3',
    glow: '#CBD5E1',
  };
}

function toCartesian(lonDeg: number, latDeg: number): [number, number, number] {
  const lon = lonDeg * DEG2RAD;
  const lat = latDeg * DEG2RAD;
  const cosLat = Math.cos(lat);
  return [cosLat * Math.cos(lon), cosLat * Math.sin(lon), Math.sin(lat)];
}

function toLonLat([x, y, z]: [number, number, number]): [number, number] {
  const lon = Math.atan2(y, x) / DEG2RAD;
  const lat = Math.asin(Math.max(-1, Math.min(1, z))) / DEG2RAD;
  return [lon, lat];
}

export function buildSurfaceBowedCoords(
  from: [number, number],
  to: [number, number],
  bendRad: number,
  steps = 48
): [number, number][] {
  const a = toCartesian(from[0], from[1]);
  const b = toCartesian(to[0], to[1]);

  let nx = a[1] * b[2] - a[2] * b[1];
  let ny = a[2] * b[0] - a[0] * b[2];
  let nz = a[0] * b[1] - a[1] * b[0];
  const nLen = Math.hypot(nx, ny, nz);
  if (nLen > 1e-8) {
    nx /= nLen;
    ny /= nLen;
    nz /= nLen;
  } else {
    nx = 0;
    ny = 0;
    nz = 1;
  }

  const interp = geoInterpolate(from, to);
  const coords: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const base = interp(t);
    const p = toCartesian(base[0], base[1]);
    const offset = Math.sin(Math.PI * t) * bendRad;
    let cx = p[0] + nx * offset;
    let cy = p[1] + ny * offset;
    let cz = p[2] + nz * offset;
    const cLen = Math.hypot(cx, cy, cz) || 1;
    cx /= cLen;
    cy /= cLen;
    cz /= cLen;
    coords.push(toLonLat([cx, cy, cz]));
  }
  return coords;
}

export function computeBendRadians2D(
  angularDist: number,
  indexInDir: number,
  totalInDir: number
): number {
  const clampedDist = Math.max(0.05, angularDist);
  if (totalInDir <= 1) {
    const ratio = clampedDist < 0.25 ? 0.2 : clampedDist < 0.6 ? 0.16 : 0.13;
    return Math.min(0.14, clampedDist * ratio);
  }
  const minBend = Math.min(0.035, clampedDist * 0.055);
  const spreadFactor = 0.13 + Math.sqrt(Math.min(totalInDir - 1, 14)) * 0.068;
  const maxBend = Math.min(0.16, Math.max(minBend + 0.018, clampedDist * spreadFactor));
  const t = indexInDir / (totalInDir - 1);
  return minBend + t * (maxBend - minBend);
}

/**
 * Compute sculptural 3D orbital peak elevation (in Earth-radius units)
 * + balanced lateral fan so dense repeated short-haul corridors stay distinct
 * strand-by-strand without clumping into a white knot.
 */
export function computeOrbitalParams3D(
  angularDist: number,
  indexInDir: number,
  totalInDir: number
): { peakAlt: number; lateralBend: number } {
  const d = Math.max(0.05, angularDist);
  const baseAlt = Math.min(0.31, 0.018 + Math.pow(d, 0.86) * 0.165);

  if (totalInDir <= 1) {
    return {
      peakAlt: baseAlt,
      lateralBend: Math.min(0.048, d * 0.06),
    };
  }

  const t = indexInDir / (totalInDir - 1);
  // Keep short-haul corridors lower & wider so every strand separates cleanly instead of piling up
  const shortFactor = Math.min(1, d / 0.45);
  const altSpread = Math.min(
    0.068,
    (0.016 + 0.022 * shortFactor) + Math.sqrt(Math.min(totalInDir - 1, 14)) * (0.008 + 0.006 * shortFactor)
  );
  const peakAlt = Math.min(0.34, Math.max(0.024, baseAlt + (t - 0.45) * altSpread));

  const minBend = Math.min(0.022, d * 0.045);
  const maxBend = Math.min(
    0.125,
    Math.max(
      minBend + 0.022,
      d * (0.11 + Math.sqrt(Math.min(totalInDir - 1, 14)) * 0.058)
    )
  );
  const lateralBend = minBend + t * (maxBend - minBend);

  return { peakAlt, lateralBend };
}

/**
 * Build elevated 3D orbital arch sample points anchored on the two airports (alt=0)
 * and rising smoothly to peakAlt at midpoint.
 */
export function buildOrbitalArc3D(
  from: [number, number],
  to: [number, number],
  peakAlt: number,
  lateralBend: number,
  steps = 52
): OrbitalPoint3D[] {
  const a = toCartesian(from[0], from[1]);
  const b = toCartesian(to[0], to[1]);

  let nx = a[1] * b[2] - a[2] * b[1];
  let ny = a[2] * b[0] - a[0] * b[2];
  let nz = a[0] * b[1] - a[1] * b[0];
  const nLen = Math.hypot(nx, ny, nz);
  if (nLen > 1e-8) {
    nx /= nLen;
    ny /= nLen;
    nz /= nLen;
  } else {
    nx = 0;
    ny = 0;
    nz = 1;
  }

  const interp = geoInterpolate(from, to);
  const pts: OrbitalPoint3D[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const base = interp(t);
    const p = toCartesian(base[0], base[1]);
    const sinPiT = Math.sin(Math.PI * t);
    const offset = sinPiT * lateralBend;
    let ux = p[0] + nx * offset;
    let uy = p[1] + ny * offset;
    let uz = p[2] + nz * offset;
    const len = Math.hypot(ux, uy, uz) || 1;
    ux /= len;
    uy /= len;
    uz /= len;

    const alt = Math.pow(sinPiT, 0.92) * peakAlt;
    pts.push({ ux, uy, uz, alt });
  }
  return pts;
}

export function createGlobeCamera3D(
  rotation: [number, number],
  cx: number,
  cy: number,
  radius: number
): GlobeCamera3D {
  const lonRad = rotation[0] * DEG2RAD;
  const latRad = rotation[1] * DEG2RAD;
  return {
    cosLon: Math.cos(lonRad),
    sinLon: Math.sin(lonRad),
    cosLat: Math.cos(latRad),
    sinLat: Math.sin(latRad),
    cx,
    cy,
    radius,
  };
}

export function projectOrbitalPoint3D(
  pt: OrbitalPoint3D,
  cam: GlobeCamera3D
): ProjectedPoint3D {
  const x1 = pt.ux * cam.cosLon - pt.uy * cam.sinLon;
  const y1 = pt.ux * cam.sinLon + pt.uy * cam.cosLon;
  const z1 = pt.uz;

  const zCam = x1 * cam.cosLat - z1 * cam.sinLat;
  const xCam = y1;
  const yCam = x1 * cam.sinLat + z1 * cam.cosLat;

  const r = 1 + pt.alt;
  const X = xCam * r;
  const Y = yCam * r;
  const Z = zCam * r;

  const visible = Z >= -0.002 || X * X + Y * Y >= 0.998;
  return {
    x: cam.cx + X * cam.radius,
    y: cam.cy - Y * cam.radius,
    z: Z,
    visible,
  };
}

/**
 * Project a 3D orbital arch into contiguous visible 2D screen polylines with
 * smooth horizon occlusion clipping against the opaque Earth sphere.
 */
export function projectVisibleOrbitalSegments(
  points: OrbitalPoint3D[],
  cam: GlobeCamera3D
): [number, number][][] {
  const segments: [number, number][][] = [];
  let current: [number, number][] = [];

  const interpolateCrossing = (
    pA: OrbitalPoint3D,
    pB: OrbitalPoint3D,
    aVisible: boolean
  ): [number, number] => {
    let lo = 0;
    let hi = 1;
    let best = projectOrbitalPoint3D(aVisible ? pA : pB, cam);
    for (let k = 0; k < 6; k++) {
      const mid = (lo + hi) * 0.5;
      const ux = pA.ux + (pB.ux - pA.ux) * mid;
      const uy = pA.uy + (pB.uy - pA.uy) * mid;
      const uz = pA.uz + (pB.uz - pA.uz) * mid;
      const len = Math.hypot(ux, uy, uz) || 1;
      const mPt: OrbitalPoint3D = {
        ux: ux / len,
        uy: uy / len,
        uz: uz / len,
        alt: pA.alt + (pB.alt - pA.alt) * mid,
      };
      const proj = projectOrbitalPoint3D(mPt, cam);
      if (proj.visible === aVisible) {
        lo = mid;
        if (aVisible) best = proj;
      } else {
        hi = mid;
        if (!aVisible) best = proj;
      }
    }
    return [best.x, best.y];
  };

  let prevRaw: OrbitalPoint3D | null = null;
  let prevProj: ProjectedPoint3D | null = null;

  for (let i = 0; i < points.length; i++) {
    const raw = points[i];
    const proj = projectOrbitalPoint3D(raw, cam);

    if (proj.visible) {
      if (prevRaw && prevProj && !prevProj.visible) {
        const edge = interpolateCrossing(prevRaw, raw, false);
        current = [edge];
      }
      current.push([proj.x, proj.y]);
    } else if (prevRaw && prevProj && prevProj.visible) {
      const edge = interpolateCrossing(prevRaw, raw, true);
      current.push(edge);
      if (current.length >= 2) segments.push(current);
      current = [];
    }

    prevRaw = raw;
    prevProj = proj;
  }

  if (current.length >= 2) {
    segments.push(current);
  }
  return segments;
}

/**
 * Stroke all visible segments of a 3D orbital arch with an alliance gradient.
 */
export function strokeOrbitalSegments(
  ctx: CanvasRenderingContext2D,
  segments: [number, number][][],
  strokeStyle: string | CanvasGradient,
  lineWidth: number,
  alpha: number,
  dashed = false
) {
  if (segments.length === 0) return;
  ctx.save();
  ctx.strokeStyle = strokeStyle;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (dashed) ctx.setLineDash([4, 4]);

  ctx.beginPath();
  for (const seg of segments) {
    ctx.moveTo(seg[0][0], seg[0][1]);
    for (let i = 1; i < seg.length; i++) {
      ctx.lineTo(seg[i][0], seg[i][1]);
    }
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Compute scenic 3D globe focus with subtle oblique angle so elevated orbital
 * arches immediately show their graceful 3D silhouette (even on regional clusters).
 */
export function computeGlobeFocus(
  points: [number, number][]
): {
  rotation: [number, number];
  zoom: number;
} {
  if (points.length === 0) {
    return { rotation: [-110, -24], zoom: 1.15 };
  }

  let sx = 0;
  let sy = 0;
  let sz = 0;
  for (const [lon, lat] of points) {
    const lr = lon * DEG2RAD;
    const pr = lat * DEG2RAD;
    sx += Math.cos(pr) * Math.cos(lr);
    sy += Math.cos(pr) * Math.sin(lr);
    sz += Math.sin(pr);
  }
  const len = Math.hypot(sx, sy, sz) || 1;
  const centerLon = Math.atan2(sy, sx) / DEG2RAD;
  const centerLat = Math.asin(Math.max(-1, Math.min(1, sz / len))) / DEG2RAD;

  let maxRad = 0;
  for (const pt of points) {
    const d = geoDistance([centerLon, centerLat], pt);
    if (d > maxRad) maxRad = d;
  }

  const desiredZoom =
    maxRad < 0.08
      ? 2.25
      : maxRad < 0.25
        ? 1.92
        : maxRad < 0.55
          ? 1.48
          : maxRad < 0.9
            ? 1.15
            : 1.0;

  const tiltStrength = maxRad < 0.7 ? 1 : 0.45;
  const lonOffset = -11 * tiltStrength;
  const latOffset = 12 * tiltStrength;

  return {
    rotation: [
      -centerLon + lonOffset,
      Math.max(-52, Math.min(52, -centerLat + latOffset)),
    ],
    zoom: desiredZoom,
  };
}

// Parse lightweight 110m world atlas immediately for instant first paint;
// lazy-load high-resolution 50m coastlines asynchronously on demand.
type TopoCountriesAtlas = Parameters<typeof feature>[0] & {
  objects: {
    countries: Parameters<typeof feature>[1] & Parameters<typeof mesh>[1];
  };
};

const topo110 = worldAtlas110 as unknown as TopoCountriesAtlas;
export const LAND_LO = feature(topo110, topo110.objects.countries);
export const BORDERS_LO = mesh(topo110, topo110.objects.countries, (a, b) => a !== b);
export const GRATICULE = geoGraticule10();

let landHi: typeof LAND_LO | null = null;
let bordersHi: typeof BORDERS_LO | null = null;
let hiResLoadPromise: Promise<boolean> | null = null;

export function getHiResAtlas(): {
  land: typeof LAND_LO | null;
  borders: typeof BORDERS_LO | null;
} {
  return { land: landHi, borders: bordersHi };
}

export function loadHiResAtlas(): Promise<boolean> {
  if (landHi && bordersHi) return Promise.resolve(true);
  if (!hiResLoadPromise) {
    hiResLoadPromise = import('world-atlas/countries-50m.json')
      .then((mod) => {
        const topo50 = (mod.default ?? mod) as unknown as TopoCountriesAtlas;
        landHi = feature(topo50, topo50.objects.countries);
        bordersHi = mesh(topo50, topo50.objects.countries, (a, b) => a !== b);
        return true;
      })
      .catch(() => false);
  }
  return hiResLoadPromise;
}

/**
 * Draw the obsidian 3D sphere (atmospheric halo, ocean gradient, graticule, land, borders, specular rim).
 */
export function drawObsidianEarth(
  ctx: CanvasRenderingContext2D,
  projection: GeoProjection,
  opts: {
    mode: 'globe' | 'flat';
    cx: number;
    cy: number;
    radius: number;
    useHiRes: boolean;
    lineScale?: number;
  }
) {
  const { mode, cx, cy, radius, useHiRes, lineScale = 1 } = opts;
  const path = geoPath(projection, ctx);
  const landGeom = useHiRes && landHi ? landHi : LAND_LO;
  const borderGeom = useHiRes && bordersHi ? bordersHi : BORDERS_LO;

  if (mode === 'globe') {
    const outerHaloR = radius * 1.24;
    const corona = ctx.createRadialGradient(
      cx,
      cy,
      radius * 0.92,
      cx,
      cy,
      outerHaloR
    );
    corona.addColorStop(0, 'rgba(147, 197, 253, 0.21)');
    corona.addColorStop(0.28, 'rgba(96, 165, 250, 0.105)');
    corona.addColorStop(0.58, 'rgba(56, 189, 248, 0.035)');
    corona.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.beginPath();
    ctx.arc(cx, cy, outerHaloR, 0, Math.PI * 2);
    ctx.fillStyle = corona;
    ctx.fill();

    const ocean = ctx.createRadialGradient(
      cx - radius * 0.22,
      cy - radius * 0.24,
      radius * 0.06,
      cx,
      cy,
      radius
    );
    ocean.addColorStop(0, '#151924');
    ocean.addColorStop(0.62, '#0B0E15');
    ocean.addColorStop(0.92, '#080B12');
    ocean.addColorStop(1, '#0B1322');

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = ocean;
    ctx.fill();
  }

  ctx.save();
  if (mode === 'globe') {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();
  }

  ctx.beginPath();
  path(GRATICULE);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.032)';
  ctx.lineWidth = 0.6 * lineScale;
  ctx.stroke();

  ctx.beginPath();
  path(landGeom);
  ctx.fillStyle = '#1B1F29';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.095)';
  ctx.lineWidth = 0.52 * lineScale;
  ctx.stroke();

  ctx.beginPath();
  path(borderGeom);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 0.42 * lineScale;
  ctx.stroke();

  if (mode === 'globe') {
    const innerRim = ctx.createRadialGradient(
      cx,
      cy,
      radius * 0.78,
      cx,
      cy,
      radius
    );
    innerRim.addColorStop(0, 'rgba(147, 197, 253, 0)');
    innerRim.addColorStop(0.68, 'rgba(147, 197, 253, 0.04)');
    innerRim.addColorStop(0.9, 'rgba(186, 222, 255, 0.13)');
    innerRim.addColorStop(1, 'rgba(224, 242, 254, 0.3)');
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = innerRim;
    ctx.fill();
  }

  ctx.restore();

  if (mode === 'globe') {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(191, 219, 254, 0.22)';
    ctx.lineWidth = 0.95 * lineScale;
    ctx.stroke();
  }
}
