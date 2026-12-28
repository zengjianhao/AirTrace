import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { geoDistance, geoOrthographic } from 'd3-geo';
import { CircularFlag } from '../components/CircularFlag';
import type { EnrichedFlight, FlightAnalytics } from '../types/flight';
import {
  buildOrbitalArc3D,
  computeGlobeFocus,
  computeOrbitalParams3D,
  createGlobeCamera3D,
  drawObsidianEarth,
  getAllianceArcPalette,
  loadHiResAtlas,
  projectOrbitalPoint3D,
  projectVisibleOrbitalSegments,
  strokeOrbitalSegments,
} from './globeRender';
import type { OrbitalPoint3D } from './globeRender';

export const POSTER_WIDTH = 1200;
export const POSTER_HEIGHT = 1600;
export const POSTER_SCALE = 2;
export const POSTER_PIXEL_WIDTH = POSTER_WIDTH * POSTER_SCALE; // 2400
export const POSTER_PIXEL_HEIGHT = POSTER_HEIGHT * POSTER_SCALE; // 3200

export interface PassportPosterInput {
  flights: EnrichedFlight[];
  analytics: FlightAnalytics;
  yearFilter: string; // 'all' or 'YYYY'
  /** Optional custom [lon, lat] globe rotation inherited from live 3D globe */
  globeRotation?: [number, number];
}

export interface FlagLayoutSpec {
  rows: Array<Array<{ kind: 'flag'; code: string } | { kind: 'overflow'; count: number }>>;
  diameter: number;
  step: number;
  ringWidth: number;
  rowGap: number;
  totalHeight: number;
}

/**
 * Adaptive 4-tier circular flag layout for the 1200x1600 Classic Vertical poster:
 * - 1..12 regions:  single centered overlapping row (58px medallions)
 * - 13..22 regions: single centered overlapping row (48px medallions)
 * - 23..36 regions: balanced 2-row centered layout (44px medallions, no orphans)
 * - 37+ regions:    symmetrical 2-row layout (35 flags + circular "+N" titanium badge)
 */
export function computeAdaptiveFlagLayout(countryCodes: string[]): FlagLayoutSpec {
  const n = countryCodes.length;
  if (n === 0) {
    return { rows: [], diameter: 0, step: 0, ringWidth: 0, rowGap: 0, totalHeight: 0 };
  }

  if (n <= 12) {
    return {
      rows: [countryCodes.map((code) => ({ kind: 'flag', code }))],
      diameter: 58,
      step: 47,
      ringWidth: 4,
      rowGap: 0,
      totalHeight: 58,
    };
  }

  if (n <= 22) {
    return {
      rows: [countryCodes.map((code) => ({ kind: 'flag', code }))],
      diameter: 48,
      step: 39,
      ringWidth: 3.5,
      rowGap: 0,
      totalHeight: 48,
    };
  }

  if (n <= 36) {
    const topCount = Math.ceil(n / 2);
    const items = countryCodes.map((code) => ({ kind: 'flag' as const, code }));
    return {
      rows: [items.slice(0, topCount), items.slice(topCount)],
      diameter: 44,
      step: 36,
      ringWidth: 3,
      rowGap: 10,
      totalHeight: 44 * 2 + 10,
    };
  }

  // 37+ regions: render top 35 crisp vector flags + circular "+N" medallion in 2 balanced rows (18 + 18)
  const visible = countryCodes
    .slice(0, 35)
    .map((code) => ({ kind: 'flag' as const, code }));
  const overflowCount = n - 35;
  const allSlots: Array<
    { kind: 'flag'; code: string } | { kind: 'overflow'; count: number }
  > = [...visible, { kind: 'overflow', count: overflowCount }];

  return {
    rows: [allSlots.slice(0, 18), allSlots.slice(18)],
    diameter: 42,
    step: 34,
    ringWidth: 3,
    rowGap: 10,
    totalHeight: 42 * 2 + 10,
  };
}

function loadSvgImage(svgMarkup: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const normalized = svgMarkup.includes('xmlns=')
      ? svgMarkup
      : svgMarkup.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(normalized)}`;
  });
}

async function rasterizeCircularFlag(
  countryCode: string,
  sizePx: number
): Promise<HTMLImageElement> {
  const markup = renderToStaticMarkup(
    React.createElement(CircularFlag, {
      countryCode,
      size: Math.round(sizePx * POSTER_SCALE * 2),
    })
  );
  return loadSvgImage(markup);
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawFilmGrain(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const tile = document.createElement('canvas');
  tile.width = 128;
  tile.height = 128;
  const tctx = tile.getContext('2d');
  if (!tctx) return;
  const imgData = tctx.createImageData(128, 128);
  const data = imgData.data;
  // Deterministic lightweight pseudo-random fine grain
  let seed = 13379;
  for (let i = 0; i < data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = (seed & 255);
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 10;
  }
  tctx.putImageData(imgData, 0, 0);
  const pat = ctx.createPattern(tile, 'repeat');
  if (pat) {
    ctx.save();
    ctx.scale(1 / POSTER_SCALE, 1 / POSTER_SCALE);
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, w * POSTER_SCALE, h * POSTER_SCALE);
    ctx.restore();
  }
}

function drawBiometricGlyph(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.strokeStyle = 'rgba(186, 184, 177, 0.8)';
  ctx.lineWidth = 1.9;
  const w = 24;
  const h = 16;
  drawRoundedRectPath(ctx, x, y, w, h, 2.2);
  ctx.stroke();

  const midY = y + h / 2;
  ctx.beginPath();
  ctx.moveTo(x, midY);
  ctx.lineTo(x + 7.4, midY);
  ctx.moveTo(x + w - 7.4, midY);
  ctx.lineTo(x + w, midY);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x + w / 2, midY, 3.6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function formatPassportDuration(totalMinutes: number): {
  primaryNum: string;
  primaryUnit: string;
  secondaryNum: string;
  secondaryUnit: string;
} {
  const totalHours = Math.floor(totalMinutes / 60);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  const minutes = totalMinutes % 60;
  if (days > 0) {
    return {
      primaryNum: String(days),
      primaryUnit: 'd',
      secondaryNum: String(hours),
      secondaryUnit: 'h',
    };
  }
  return {
    primaryNum: String(hours),
    primaryUnit: 'h',
    secondaryNum: String(minutes),
    secondaryUnit: 'm',
  };
}

function computeDateSpanLabel(flights: EnrichedFlight[], yearFilter: string): string {
  if (yearFilter !== 'all') return yearFilter;
  if (flights.length === 0) return 'ALL-TIME';
  let minY = flights[0].date.slice(0, 4);
  let maxY = minY;
  for (const f of flights) {
    const y = f.date.slice(0, 4);
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return minY === maxY ? minY : `${minY} — ${maxY}`;
}

/**
 * Render the 1200x1600 (3:4) Classic Vertical Silver Gelatin Passport Poster onto a Canvas.
 */
export async function renderPassportPosterCanvas(
  input: PassportPosterInput
): Promise<HTMLCanvasElement> {
  const { flights, analytics, yearFilter, globeRotation } = input;
  const flownFlights = flights.filter((f) => f.status !== 'upcoming');

  // Ensure crisp 50m coastlines are loaded before exporting
  await loadHiResAtlas();

  const W = POSTER_WIDTH;
  const H = POSTER_HEIGHT;
  const padX = 88;

  const canvas = document.createElement('canvas');
  canvas.width = POSTER_PIXEL_WIDTH;
  canvas.height = POSTER_PIXEL_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.setTransform(POSTER_SCALE, 0, 0, POSTER_SCALE, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const DISPLAY_FONT =
    '-apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", "Helvetica Neue", sans-serif';
  const MONO_FONT = '"SF Mono", ui-monospace, "Cascadia Mono", Menlo, monospace';

  // ==================== 1. SILVER GELATIN (#08) OBSIDIAN BACKDROP ====================
  const baseGrad = ctx.createLinearGradient(0, 0, W * 0.45, H);
  baseGrad.addColorStop(0, '#121317');
  baseGrad.addColorStop(0.45, '#090A0D');
  baseGrad.addColorStop(1, '#050608');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  // Top-right warm silver atmospheric sheen (#08 Silver Gelatin)
  const topRightGlow = ctx.createRadialGradient(W * 0.9, H * 0.05, 10, W * 0.9, H * 0.05, W * 0.9);
  topRightGlow.addColorStop(0, 'rgba(186, 184, 177, 0.14)');
  topRightGlow.addColorStop(0.42, 'rgba(84, 85, 88, 0.08)');
  topRightGlow.addColorStop(1, 'rgba(9, 10, 13, 0)');
  ctx.fillStyle = topRightGlow;
  ctx.fillRect(0, 0, W, H);

  // Subtle bottom-left silver mist
  const bottomLeftGlow = ctx.createRadialGradient(W * 0.08, H * 0.96, 10, W * 0.08, H * 0.96, W * 0.72);
  bottomLeftGlow.addColorStop(0, 'rgba(244, 243, 238, 0.065)');
  bottomLeftGlow.addColorStop(1, 'rgba(9, 10, 13, 0)');
  ctx.fillStyle = bottomLeftGlow;
  ctx.fillRect(0, 0, W, H);

  // Ultra-subtle diagonal brushed-titanium rib lines in upper right
  ctx.save();
  ctx.globalAlpha = 0.045;
  ctx.strokeStyle = '#F4F3EE';
  ctx.lineWidth = 2;
  for (let x = -H; x < W + H; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + H * 0.42, H);
    ctx.stroke();
  }
  ctx.restore();

  drawFilmGrain(ctx, W, H);

  // Subtle top specular hairline + outer crisp frame
  ctx.save();
  ctx.strokeStyle = 'rgba(244, 243, 238, 0.11)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, W - 2, H - 2);
  ctx.restore();

  // ==================== 2. TOP BAR (AIRTRACE + TIMEFRAME BADGE) ====================
  ctx.save();
  ctx.fillStyle = '#F5F5F7';
  ctx.font = `600 32px ${DISPLAY_FONT}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('Airtrace', padX, 98);

  const badgeText = yearFilter === 'all' ? 'ALL-TIME' : yearFilter;
  ctx.font = `600 17px ${MONO_FONT}`;
  const badgeMetrics = ctx.measureText(badgeText);
  const badgeW = Math.ceil(badgeMetrics.width + 40);
  const badgeH = 40;
  const badgeX = W - padX - badgeW;
  const badgeY = 98 - badgeH / 2;

  drawRoundedRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 20);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.075)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#E4E4E7';
  ctx.textAlign = 'center';
  ctx.fillText(badgeText, badgeX + badgeW / 2, 99);
  ctx.restore();

  // ==================== 3. COMPUTE ADAPTIVE FLAG RIBBON & GLOBE GEOMETRY ====================
  const countryCodes = analytics.countryStats.map((c) => c.countryCode);
  const flagLayout = computeAdaptiveFlagLayout(countryCodes);
  const dividerY = 1006;
  const flagBottomY = 962;
  const flagTopY =
    flagLayout.totalHeight > 0 ? flagBottomY - flagLayout.totalHeight : dividerY - 36;

  // Center the 3D globe seamlessly between header (138) and flag ribbon (flagTopY - 26),
  // leaving breathing room for soaring 3D orbital arches over the planet's limb.
  const globeTopBound = 148;
  const globeBottomBound = flagTopY - 28;
  const availGlobeH = globeBottomBound - globeTopBound;
  const globeCy = globeTopBound + availGlobeH / 2;
  const globeCx = W / 2;
  const maxGlobeR = flagLayout.rows.length > 1 ? 286 : 302;
  const globeRadius = Math.min(maxGlobeR, Math.floor(availGlobeH * 0.415));

  // ==================== 4. HIGH-RES 3D GLOBE + LIFTED 3D ORBITAL ALLIANCE ARCHES ====================
  const airportPoints: [number, number][] = analytics.airportStats.map((s) => [
    s.airport.lon,
    s.airport.lat,
  ]);
  const defaultFocus = computeGlobeFocus(airportPoints);
  const activeRotation: [number, number] = globeRotation ?? defaultFocus.rotation;
  const projection = geoOrthographic()
    .scale(globeRadius)
    .translate([globeCx, globeCy])
    .rotate([activeRotation[0], activeRotation[1], 0])
    .clipAngle(90);

  drawObsidianEarth(ctx, projection, {
    mode: 'globe',
    cx: globeCx,
    cy: globeCy,
    radius: globeRadius,
    useHiRes: true,
    lineScale: 1.3,
  });

  // Build directional 3D orbital arch bundles for flown flights
  const dirGroups = new Map<string, EnrichedFlight[]>();
  for (const f of flownFlights) {
    const key = `${f.departure.iata}->${f.arrival.iata}`;
    const list = dirGroups.get(key) ?? [];
    list.push(f);
    dirGroups.set(key, list);
  }

  const arcGeoms: Array<{
    flight: EnrichedFlight;
    points3D: OrbitalPoint3D[];
    corridorCount: number;
  }> = [];

  for (const group of dirGroups.values()) {
    const ordered = [...group].sort(
      (a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id)
    );
    const total = ordered.length;
    ordered.forEach((flight, idx) => {
      const from: [number, number] = [flight.departure.lon, flight.departure.lat];
      const to: [number, number] = [flight.arrival.lon, flight.arrival.lat];
      const dist = geoDistance(from, to);
      const { peakAlt, lateralBend } = computeOrbitalParams3D(dist, idx, total);
      const points3D = buildOrbitalArc3D(from, to, peakAlt, lateralBend, 56);
      arcGeoms.push({ flight, points3D, corridorCount: total });
    });
  }

  const cam3D = createGlobeCamera3D(activeRotation, globeCx, globeCy, globeRadius);
  const densityScale = Math.max(0.76, Math.min(1, 95 / Math.max(24, arcGeoms.length)));
  const baseStrokeW = arcGeoms.length > 90 ? 1.45 : 1.78;

  // Render lifted 3D arches WITHOUT spherical clipping so high-altitude orbits soar over the horizon
  for (const item of arcGeoms) {
    const segments = projectVisibleOrbitalSegments(item.points3D, cam3D);
    if (segments.length === 0) continue;

    const pal = getAllianceArcPalette(item.flight.airline.alliance);
    const isDenseCorridor = item.corridorCount >= 4;
    const pStart = projectOrbitalPoint3D(item.points3D[0], cam3D);
    const pEnd = projectOrbitalPoint3D(item.points3D[item.points3D.length - 1], cam3D);

    const grad = ctx.createLinearGradient(pStart.x, pStart.y, pEnd.x, pEnd.y);
    grad.addColorStop(0, pal.end);
    grad.addColorStop(0.28, pal.mid);
    grad.addColorStop(0.5, isDenseCorridor ? pal.denseApex : pal.apex);
    grad.addColorStop(0.72, pal.mid);
    grad.addColorStop(1, pal.end);

    const strokeW = isDenseCorridor ? baseStrokeW * 0.84 : baseStrokeW;
    const alpha = (isDenseCorridor ? 0.72 : 0.9) * densityScale;
    strokeOrbitalSegments(ctx, segments, grad, strokeW, alpha, false);
  }

  // Neutral pearl-silver airport beacons anchored cleanly on the sphere (zero IATA text)
  const centerGeo: [number, number] = [-activeRotation[0], -activeRotation[1]];
  ctx.save();
  ctx.globalAlpha = 1;
  for (const stat of analytics.airportStats) {
    const lonLat: [number, number] = [stat.airport.lon, stat.airport.lat];
    if (geoDistance(lonLat, centerGeo) > Math.PI / 2 - 0.03) continue;
    const pt = projection(lonLat);
    if (!pt) continue;
    const [x, y] = pt;
    const major = stat.total >= 6;
    const coreR = major ? 3.2 : 2.3;
    const haloR = major ? 10.5 : 7.4;

    const halo = ctx.createRadialGradient(x, y, 0, x, y, haloR);
    halo.addColorStop(0, 'rgba(255, 255, 255, 0.88)');
    halo.addColorStop(0.45, 'rgba(200, 212, 232, 0.28)');
    halo.addColorStop(1, 'rgba(200, 212, 232, 0)');
    ctx.beginPath();
    ctx.arc(x, y, haloR, 0, Math.PI * 2);
    ctx.fillStyle = halo;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y, coreR, 0, Math.PI * 2);
    ctx.fillStyle = '#F4F6FA';
    ctx.fill();
  }
  ctx.restore();

  // ==================== 5. ADAPTIVE CIRCULAR VECTOR FLAG RIBBON ====================
  if (flagLayout.rows.length > 0) {
    const uniqueFlagCodes = new Set<string>();
    for (const row of flagLayout.rows) {
      for (const slot of row) {
        if (slot.kind === 'flag') uniqueFlagCodes.add(slot.code);
      }
    }

    const flagImgEntries = await Promise.all(
      Array.from(uniqueFlagCodes).map(async (code) => {
        const img = await rasterizeCircularFlag(code, flagLayout.diameter);
        return [code, img] as const;
      })
    );
    const flagImageMap = new Map<string, HTMLImageElement>(flagImgEntries);

    const { diameter, step, ringWidth, rowGap } = flagLayout;
    const r = diameter / 2;

    flagLayout.rows.forEach((row, rowIdx) => {
      const rowWidth = diameter + (row.length - 1) * step;
      const startX = (W - rowWidth) / 2;
      const topY = flagTopY + rowIdx * (diameter + rowGap);
      const cy = topY + r;

      row.forEach((slot, colIdx) => {
        const cx = startX + colIdx * step + r;

        // Clean dark halo cutout ring separating overlapping circular medallions
        ctx.beginPath();
        ctx.arc(cx, cy, r + ringWidth, 0, Math.PI * 2);
        ctx.fillStyle = '#08090C';
        ctx.fill();

        if (slot.kind === 'flag') {
          const img = flagImageMap.get(slot.code);
          if (img) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.clip();
            ctx.drawImage(img, cx - r, cy - r, diameter, diameter);
            ctx.restore();
          }
        } else {
          // Symmetrical "+N" titanium overflow medallion for 37+ visited regions
          const discGrad = ctx.createRadialGradient(
            cx - r * 0.25,
            cy - r * 0.25,
            2,
            cx,
            cy,
            r
          );
          discGrad.addColorStop(0, '#2C2E36');
          discGrad.addColorStop(1, '#16171C');
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fillStyle = discGrad;
          ctx.fill();

          ctx.strokeStyle = 'rgba(244, 243, 238, 0.36)';
          ctx.lineWidth = 1.6;
          ctx.stroke();

          ctx.save();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = `600 ${Math.round(diameter * 0.34)}px ${MONO_FONT}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`+${slot.count}`, cx, cy + 1);
          ctx.restore();
        }
      });
    });
  }

  // ==================== 6. PASSPORT TELEMETRY FOOTER SECTION ====================
  // Subtle horizontal divider
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, dividerY);
  ctx.lineTo(W - padX, dividerY);
  ctx.stroke();
  ctx.restore();

  // Passport Biometric Header (left) + Regions & Date Span (right)
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#F5F5F7';
  ctx.font = `600 32px ${DISPLAY_FONT}`;
  ctx.fillText('MY AIRTRACE PASSPORT', padX, 1074);

  drawBiometricGlyph(ctx, padX, 1094);
  ctx.fillStyle = '#71717A';
  ctx.font = `500 16px ${MONO_FONT}`;
  ctx.fillText('PASSPORT · PASS · PASAPORTE', padX + 34, 1108);

  const regionCount = analytics.countryStats.length;
  const regionLabel = `${regionCount} ${regionCount === 1 ? 'REGION' : 'REGIONS'}`;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#D4D4D8';
  ctx.font = `600 18px ${MONO_FONT}`;
  ctx.fillText(regionLabel, W - padX, 1072);

  ctx.fillStyle = '#52525B';
  ctx.font = `500 16px ${MONO_FONT}`;
  ctx.fillText(computeDateSpanLabel(flownFlights, yearFilter), W - padX, 1108);
  ctx.restore();

  // Telemetry Row 1: FLIGHTS | FLIGHT DISTANCE
  const col1X = padX;
  const col2X = 560;
  const row1LabelY = 1192;
  const row1ValueY = 1278;

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = '#71717A';
  ctx.font = `500 18px ${MONO_FONT}`;
  ctx.fillText('FLIGHTS', col1X, row1LabelY);
  ctx.fillText('FLIGHT DISTANCE', col2X, row1LabelY);

  ctx.fillStyle = '#F5F5F7';
  ctx.font = `700 78px ${DISPLAY_FONT}`;
  ctx.fillText(String(analytics.totalFlights), col1X, row1ValueY);

  const distText = analytics.totalDistanceKm.toLocaleString('en-US');
  ctx.fillText(distText, col2X, row1ValueY);
  const distW = ctx.measureText(distText).width;

  ctx.fillStyle = '#A1A1AA';
  ctx.font = `400 34px ${DISPLAY_FONT}`;
  ctx.fillText(' km', col2X + distW + 4, row1ValueY);

  // Telemetry Row 2: FLIGHT TIME | AIRPORTS | AIRLINES
  const row2LabelY = 1368;
  const row2ValueY = 1430;
  const col2bX = 838;

  ctx.fillStyle = '#71717A';
  ctx.font = `500 18px ${MONO_FONT}`;
  ctx.fillText('FLIGHT TIME', col1X, row2LabelY);
  ctx.fillText('AIRPORTS', col2X, row2LabelY);
  ctx.fillText('AIRLINES', col2bX, row2LabelY);

  const dur = formatPassportDuration(analytics.totalMinutes);
  let cursorX = col1X;
  ctx.fillStyle = '#F5F5F7';
  ctx.font = `700 52px ${DISPLAY_FONT}`;
  ctx.fillText(dur.primaryNum, cursorX, row2ValueY);
  cursorX += ctx.measureText(dur.primaryNum).width;

  ctx.fillStyle = '#A1A1AA';
  ctx.font = `400 44px ${DISPLAY_FONT}`;
  ctx.fillText(`${dur.primaryUnit} `, cursorX + 2, row2ValueY);
  cursorX += ctx.measureText(`${dur.primaryUnit} `).width + 6;

  ctx.fillStyle = '#F5F5F7';
  ctx.font = `700 52px ${DISPLAY_FONT}`;
  ctx.fillText(dur.secondaryNum, cursorX, row2ValueY);
  cursorX += ctx.measureText(dur.secondaryNum).width;

  ctx.fillStyle = '#A1A1AA';
  ctx.font = `400 44px ${DISPLAY_FONT}`;
  ctx.fillText(dur.secondaryUnit, cursorX + 2, row2ValueY);

  ctx.fillStyle = '#F5F5F7';
  ctx.font = `700 52px ${DISPLAY_FONT}`;
  ctx.fillText(String(analytics.uniqueAirports), col2X, row2ValueY);
  ctx.fillText(String(analytics.airlineStats.length), col2bX, row2ValueY);
  ctx.restore();

  // Subtle Bottom Signature Bar
  ctx.save();
  const footY = 1528;
  // Whisper 4-tone alliance color bar echo
  const swatches = ['#E2AF6F', '#78C2D4', '#C95A52', '#BCC4D0'];
  swatches.forEach((hex, idx) => {
    drawRoundedRectPath(ctx, padX + idx * 24, footY - 4, 18, 4, 2);
    ctx.fillStyle = hex;
    ctx.globalAlpha = 0.85;
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  ctx.fillStyle = '#52525B';
  ctx.font = `500 15px ${MONO_FONT}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText('AIRTRACE', W - padX, footY - 2);
  ctx.restore();

  return canvas;
}

export async function renderPassportPosterBlob(
  input: PassportPosterInput
): Promise<{ blob: Blob; dataUrl: string }> {
  const canvas = await renderPassportPosterCanvas(input);
  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => {
      if (b) resolve(b);
      else reject(new Error('Failed to encode PNG'));
    }, 'image/png');
  });
  return { blob, dataUrl };
}
