import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  geoDistance,
  geoMercator,
  geoOrthographic,
  geoPath,
} from 'd3-geo';
import {
  Compass,
  Globe2,
  Map as MapIcon,
  Minus,
  Pencil,
  Plane,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AirportVisitStat,
  EnrichedFlight,
  FlightAnalytics,
} from '../types/flight';
import { formatDateEn, formatDuration } from '../utils/flightMath';
import {
  buildOrbitalArc3D,
  buildSurfaceBowedCoords,
  computeBendRadians2D,
  computeGlobeFocus,
  computeOrbitalParams3D,
  createGlobeCamera3D,
  drawObsidianEarth,
  getAllianceArcPalette,
  getHiResAtlas,
  loadHiResAtlas,
  projectOrbitalPoint3D,
  projectVisibleOrbitalSegments,
  strokeOrbitalSegments,
} from '../utils/globeRender';
import type { OrbitalPoint3D } from '../utils/globeRender';

interface FlightMapProps {
  flights: EnrichedFlight[];
  analytics: FlightAnalytics;
  selectedFlightId: string | null;
  globeRotationRef?: React.MutableRefObject<[number, number] | null>;
  onSelectFlight: (id: string | null) => void;
  onEditFlight: (flight: EnrichedFlight) => void;
  onDeleteFlight: (flight: EnrichedFlight) => void;
}

type ProjectionMode = 'globe' | 'flat';

interface FlightArcGeometry {
  flight: EnrichedFlight;
  corridorCount: number;
  /** Surface-curved coordinates for 2D Flat Map mode */
  coords2D: [number, number][];
  geo2D: { type: 'LineString'; coordinates: [number, number][] };
  midPrev2D: [number, number];
  mid2D: [number, number];
  midNext2D: [number, number];
  /** Elevated 3D orbital arch sample points for 3D Globe mode */
  points3D: OrbitalPoint3D[];
  midPrev3D: OrbitalPoint3D;
  mid3D: OrbitalPoint3D;
  midNext3D: OrbitalPoint3D;
}

interface ScreenAirportHit {
  stat: AirportVisitStat;
  x: number;
  y: number;
}

interface ScreenArcHit {
  flight: EnrichedFlight;
  points: [number, number][];
}

interface DistantStar {
  x: number;
  y: number;
  r: number;
  alpha: number;
  tint: string;
}

// Deterministic Apple-Maps-style ultra-subtle distant starfield (3D Globe only, pure static)
const DISTANT_STARS: DistantStar[] = (() => {
  const stars: DistantStar[] = [];
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const tints = ['#F8FAFC', '#E2E8F0', '#CBD5E1', '#BAE6FD', '#F1F5F9'];
  for (let i = 0; i < 110; i++) {
    const x = rand();
    const y = rand();
    const power = Math.pow(rand(), 2.2);
    stars.push({
      x,
      y,
      r: 0.55 + power * 0.57,
      alpha: 0.08 + power * 0.22,
      tint: tints[Math.floor(rand() * tints.length)],
    });
  }
  return stars;
})();

function drawDistantStarfield(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cx: number,
  cy: number,
  globeRadius: number,
  rotation: [number, number],
  globeZoom: number
) {
  // Smoothly dissolve stars as the user zooms deep into regional view
  const zoomFade = Math.max(0, Math.min(1, (2.35 - globeZoom) / 0.85));
  if (zoomFade <= 0.02) return;

  const pxShift = ((rotation[0] + 127) * 0.72) % width;
  const pyShift = (-(rotation[1] + 18) * 0.62) % height;
  const innerCutoff = globeRadius * 1.06;
  const haloSpan = globeRadius * 0.28;

  ctx.save();
  for (const st of DISTANT_STARS) {
    let sx = (st.x * width + pxShift) % width;
    let sy = (st.y * height + pyShift) % height;
    if (sx < 0) sx += width;
    if (sy < 0) sy += height;

    const dist = Math.hypot(sx - cx, sy - cy);
    if (dist < innerCutoff) continue;

    const haloAtten = Math.min(1, (dist - innerCutoff) / haloSpan);
    const a = st.alpha * haloAtten * zoomFade;
    if (a <= 0.015) continue;

    ctx.beginPath();
    ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
    ctx.fillStyle = st.tint;
    ctx.globalAlpha = a;
    ctx.fill();
  }
  ctx.restore();
}

function shortAirportName(name: string): string {
  return name.replace(/(国际)?机场$/, '');
}

function distToSegmentSq(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return (px - x1) ** 2 + (py - y1) ** 2;
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const projX = x1 + t * dx;
  const projY = y1 + t * dy;
  return (px - projX) ** 2 + (py - projY) ** 2;
}

function drawPlaneGlyph(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angleRad: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);

  ctx.beginPath();
  ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(7.2, 0);
  ctx.lineTo(1.1, -1.5);
  ctx.lineTo(-1.8, -6.5);
  ctx.lineTo(-3.3, -6.5);
  ctx.lineTo(-1.3, -1.3);
  ctx.lineTo(-5.0, -1.0);
  ctx.lineTo(-6.6, -3.3);
  ctx.lineTo(-7.4, -3.3);
  ctx.lineTo(-6.2, 0);
  ctx.lineTo(-7.4, 3.3);
  ctx.lineTo(-6.6, 3.3);
  ctx.lineTo(-5.0, 1.0);
  ctx.lineTo(-1.3, 1.3);
  ctx.lineTo(-3.3, 6.5);
  ctx.lineTo(-1.8, 6.5);
  ctx.lineTo(1.1, 1.5);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

export const FlightMap: React.FC<FlightMapProps> = ({
  flights,
  analytics,
  selectedFlightId,
  globeRotationRef,
  onSelectFlight,
  onEditFlight,
  onDeleteFlight,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [size, setSize] = useState({ width: 960, height: 720 });
  const [mode, setMode] = useState<ProjectionMode>('globe');
  const [hiResReady, setHiResReady] = useState(() => {
    const hi = getHiResAtlas();
    return Boolean(hi.land && hi.borders);
  });
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [hoveredAirport, setHoveredAirport] = useState<{
    stat: AirportVisitStat;
    x: number;
    y: number;
  } | null>(null);
  const [hoveredFlight, setHoveredFlight] = useState<{
    flight: EnrichedFlight;
    x: number;
    y: number;
  } | null>(null);
  const [isPointerInteractive, setIsPointerInteractive] = useState(false);

  const initialFocus = useMemo(() => {
    const pts = analytics.airportStats.map((s): [number, number] => [
      s.airport.lon,
      s.airport.lat,
    ]);
    return computeGlobeFocus(pts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cameraRef = useRef({
    mode: 'globe' as ProjectionMode,
    rotation: [...initialFocus.rotation] as [number, number],
    globeZoom: initialFocus.zoom,
    flatOffset: [0, 0] as [number, number],
    flatZoom: 1.35,
    velocity: [0, 0] as [number, number],
    isInteracting: false,
  });

  const preFocusCameraRef = useRef<{
    rotation: [number, number];
    zoom: number;
  } | null>(null);
  const prevSelectedFlightIdRef = useRef<string | null>(selectedFlightId);

  const drawRafRef = useRef<number | null>(null);
  const animRafRef = useRef<number | null>(null);
  const inertiaRafRef = useRef<number | null>(null);
  const hiResTimerRef = useRef<number | null>(null);

  // Offscreen static Earth/Land layer cache so hover & flight selection redraws are instant
  const earthCacheRef = useRef<{
    canvas: HTMLCanvasElement | null;
    key: string;
  }>({ canvas: null, key: '' });

  const hitCacheRef = useRef<{
    airports: ScreenAirportHit[];
    arcs: ScreenArcHit[];
  }>({ airports: [], arcs: [] });

  const hoverRef = useRef<{
    airportIata: string | null;
    flightId: string | null;
  }>({ airportIata: null, flightId: null });

  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    startRot: [0, 0] as [number, number],
    startOffset: [0, 0] as [number, number],
  });

  // Precompute both 3D elevated orbital arches (Globe) and 2D surface-curved arcs (Flat Map)
  const flightArcGeoms = useMemo<FlightArcGeometry[]>(() => {
    const dirGroups = new Map<string, EnrichedFlight[]>();
    for (const f of flights) {
      const key = `${f.departure.iata}->${f.arrival.iata}`;
      const list = dirGroups.get(key) ?? [];
      list.push(f);
      dirGroups.set(key, list);
    }

    const result: FlightArcGeometry[] = [];
    const steps = 48;
    const midIdx = Math.floor(steps / 2);

    for (const group of dirGroups.values()) {
      const ordered = [...group].sort(
        (a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id)
      );
      const total = ordered.length;
      ordered.forEach((flight, idx) => {
        const from: [number, number] = [flight.departure.lon, flight.departure.lat];
        const to: [number, number] = [flight.arrival.lon, flight.arrival.lat];
        const dist = geoDistance(from, to);

        const bend2D = computeBendRadians2D(dist, idx, total);
        const coords2D = buildSurfaceBowedCoords(from, to, bend2D, steps);

        const { peakAlt, lateralBend } = computeOrbitalParams3D(dist, idx, total);
        const points3D = buildOrbitalArc3D(from, to, peakAlt, lateralBend, steps);

        result.push({
          flight,
          corridorCount: total,
          coords2D,
          geo2D: { type: 'LineString', coordinates: coords2D },
          midPrev2D: coords2D[Math.max(0, midIdx - 1)],
          mid2D: coords2D[midIdx],
          midNext2D: coords2D[Math.min(steps, midIdx + 1)],
          points3D,
          midPrev3D: points3D[Math.max(0, midIdx - 1)],
          mid3D: points3D[midIdx],
          midNext3D: points3D[Math.min(steps, midIdx + 1)],
        });
      });
    }
    return result;
  }, [flights]);

  const completedAirportSet = useMemo(() => {
    const s = new Set<string>();
    for (const f of flights) {
      if (f.status !== 'upcoming') {
        s.add(f.departure.iata);
        s.add(f.arrival.iata);
      }
    }
    return s;
  }, [flights]);

  const selectedFlight = useMemo(
    () => flights.find((f) => f.id === selectedFlightId) ?? null,
    [flights, selectedFlightId]
  );

  const hasUpcomingFlights = useMemo(
    () => flights.some((f) => f.status === 'upcoming'),
    [flights]
  );

  useEffect(() => {
    setConfirmDeleteId(null);
  }, [selectedFlightId]);

  useEffect(() => {
    if (hiResReady) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      loadHiResAtlas().then((ok) => {
        if (ok && !cancelled) {
          earthCacheRef.current.key = '';
          setHiResReady(true);
        }
      });
    }, 80);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [hiResReady]);

  const propsRef = useRef({
    size,
    flightArcGeoms,
    airportStats: analytics.airportStats,
    completedAirportSet,
    selectedFlightId,
    selectedFlight,
  });
  propsRef.current = {
    size,
    flightArcGeoms,
    airportStats: analytics.airportStats,
    completedAirportSet,
    selectedFlightId,
    selectedFlight,
  };

  // ==================== HIGH-DPI CANVAS RENDERER (3D GLOBE + SURFACE 2D ARCS) ====================
  const drawCanvas = useCallback(() => {
    drawRafRef.current = null;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const {
      size: sz,
      flightArcGeoms: arcs,
      airportStats,
      completedAirportSet: completedSet,
      selectedFlightId: selFlightId,
      selectedFlight: selFlight,
    } = propsRef.current;

    const cam = cameraRef.current;
    if (globeRotationRef) {
      globeRotationRef.current = [cam.rotation[0], cam.rotation[1]];
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(sz.width * dpr);
    const targetH = Math.round(sz.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, sz.width, sz.height);

    const cx = sz.width / 2;
    const cy = sz.height / 2;
    const baseGlobeRadius = Math.min(sz.width, sz.height) * 0.41;
    const activeGlobeScale = baseGlobeRadius * cam.globeZoom;

    const projection =
      cam.mode === 'globe'
        ? geoOrthographic()
            .scale(activeGlobeScale)
            .translate([cx, cy])
            .rotate([cam.rotation[0], cam.rotation[1], 0])
            .clipAngle(90)
        : geoMercator()
            .rotate([-118, 0])
            .scale(
              Math.min(sz.width / (2 * Math.PI), sz.height / 3.5) * 1.08 * cam.flatZoom
            )
            .translate([cx + cam.flatOffset[0], sz.height * 0.52 + cam.flatOffset[1]]);

    const hi = getHiResAtlas();
    const useHiRes = !cam.isInteracting && Boolean(hi.land && hi.borders);
    const camKey =
      cam.mode === 'globe'
        ? `g|${targetW}x${targetH}|${dpr}|${useHiRes ? 1 : 0}|${cam.rotation[0].toFixed(3)}|${cam.rotation[1].toFixed(3)}|${cam.globeZoom.toFixed(4)}`
        : `f|${targetW}x${targetH}|${dpr}|${useHiRes ? 1 : 0}|${cam.flatOffset[0].toFixed(2)}|${cam.flatOffset[1].toFixed(2)}|${cam.flatZoom.toFixed(4)}`;

    // Rebuild cached static Earth / Land layer ONLY when camera or viewport changes
    if (earthCacheRef.current.key !== camKey) {
      let off = earthCacheRef.current.canvas;
      if (!off) {
        off = document.createElement('canvas');
        earthCacheRef.current.canvas = off;
      }
      if (off.width !== targetW || off.height !== targetH) {
        off.width = targetW;
        off.height = targetH;
      }
      const octx = off.getContext('2d');
      if (octx) {
        octx.setTransform(dpr, 0, 0, dpr, 0, 0);
        octx.clearRect(0, 0, sz.width, sz.height);

        if (cam.mode === 'globe') {
          drawDistantStarfield(
            octx,
            sz.width,
            sz.height,
            cx,
            cy,
            activeGlobeScale,
            cam.rotation,
            cam.globeZoom
          );
        }

        drawObsidianEarth(octx, projection, {
          mode: cam.mode,
          cx,
          cy,
          radius: activeGlobeScale,
          useHiRes,
        });
      }
      earthCacheRef.current.key = camKey;
    }

    // ==================== PASS A: BLIT CACHED EARTH / LAND LAYER ====================
    if (earthCacheRef.current.canvas) {
      ctx.drawImage(earthCacheRef.current.canvas, 0, 0, sz.width, sz.height);
    }

    // ==================== PASS B: 3D ORBITAL ARCHES (GLOBE) / 2D CURVED ARCS (FLAT) ====================
    const path = geoPath(projection, ctx);
    const centerGeo: [number, number] = [-cam.rotation[0], -cam.rotation[1]];
    const cam3D =
      cam.mode === 'globe'
        ? createGlobeCamera3D(cam.rotation, cx, cy, activeGlobeScale)
        : null;
    const hovFlightId = hoverRef.current.flightId;
    const hasFocus = Boolean(selFlightId || hovFlightId);

    const ordered = [...arcs].sort((a, b) => {
      const score = (f: EnrichedFlight) =>
        f.id === selFlightId
          ? 3
          : f.id === hovFlightId
            ? 2
            : f.status === 'upcoming'
              ? 1
              : 0;
      return score(a.flight) - score(b.flight);
    });

    const densityScale = Math.max(0.74, Math.min(1, 92 / Math.max(24, ordered.length)));
    const arcHits: ScreenArcHit[] = [];
    let selectedPlanePose: {
      x: number;
      y: number;
      angle: number;
      color: string;
    } | null = null;

    if (cam3D) {
      // 3D Globe mode: draw lifted orbital arches with true horizon occlusion (no sphere-clip!)
      for (const item of ordered) {
        const segments = projectVisibleOrbitalSegments(item.points3D, cam3D);
        if (segments.length === 0) continue;

        const f = item.flight;
        const isUpcoming = f.status === 'upcoming';
        const isExactFocus = f.id === selFlightId || f.id === hovFlightId;
        const highlighted = selFlightId
          ? f.id === selFlightId
          : hovFlightId
            ? f.id === hovFlightId
            : false;
        const dimmed = hasFocus && !highlighted;

        const pal = getAllianceArcPalette(f.airline.alliance);
        const isDenseCorridor = item.corridorCount >= 4 && !isExactFocus;
        const pStart = projectOrbitalPoint3D(item.points3D[0], cam3D);
        const pEnd = projectOrbitalPoint3D(
          item.points3D[item.points3D.length - 1],
          cam3D
        );

        const grad = ctx.createLinearGradient(pStart.x, pStart.y, pEnd.x, pEnd.y);
        if (isUpcoming) {
          grad.addColorStop(0, '#B8BEC8');
          grad.addColorStop(0.5, '#F4F6FA');
          grad.addColorStop(1, '#B8BEC8');
        } else if (isExactFocus) {
          grad.addColorStop(0, pal.mid);
          grad.addColorStop(0.5, '#FFFFFF');
          grad.addColorStop(1, pal.mid);
        } else {
          grad.addColorStop(0, pal.end);
          grad.addColorStop(0.28, pal.mid);
          grad.addColorStop(0.5, isDenseCorridor ? pal.denseApex : pal.apex);
          grad.addColorStop(0.72, pal.mid);
          grad.addColorStop(1, pal.end);
        }

        const baseW = isExactFocus
          ? 2.25
          : highlighted
            ? 1.45
            : ordered.length > 75
              ? 1.05
              : 1.18;
        const strokeW = isDenseCorridor ? baseW * 0.85 : baseW;

        const baseAlpha = dimmed
          ? 0.1
          : isExactFocus
            ? 1
            : highlighted
              ? 0.94
              : isUpcoming
                ? 0.68
                : 0.86 * densityScale;
        const alpha = isDenseCorridor && !dimmed ? baseAlpha * 0.8 : baseAlpha;

        if (isExactFocus) {
          strokeOrbitalSegments(
            ctx,
            segments,
            isUpcoming ? '#E4E4E7' : pal.glow,
            5.6,
            0.3,
            false
          );
        }

        strokeOrbitalSegments(ctx, segments, grad, strokeW, alpha, isUpcoming);

        if (f.id === selFlightId) {
          const pMid = projectOrbitalPoint3D(item.mid3D, cam3D);
          if (pMid.visible) {
            const pPrev = projectOrbitalPoint3D(item.midPrev3D, cam3D);
            const pNext = projectOrbitalPoint3D(item.midNext3D, cam3D);
            selectedPlanePose = {
              x: pMid.x,
              y: pMid.y,
              angle: Math.atan2(pNext.y - pPrev.y, pNext.x - pPrev.x),
              color: isUpcoming ? '#FFFFFF' : pal.apex,
            };
          }
        }

        if (!cam.isInteracting) {
          for (const seg of segments) {
            const sampled: [number, number][] = [];
            for (let i = 0; i < seg.length; i += 3) {
              sampled.push(seg[i]);
            }
            const lastPt = seg[seg.length - 1];
            if (sampled[sampled.length - 1] !== lastPt) sampled.push(lastPt);
            if (sampled.length >= 2) {
              arcHits.push({ flight: f, points: sampled });
            }
          }
        }
      }
    } else {
      // 2D Flat Map mode: surface-curved great-circle strands
      for (const item of ordered) {
        const f = item.flight;
        const isUpcoming = f.status === 'upcoming';
        const isExactFocus = f.id === selFlightId || f.id === hovFlightId;
        const highlighted = selFlightId
          ? f.id === selFlightId
          : hovFlightId
            ? f.id === hovFlightId
            : false;
        const dimmed = hasFocus && !highlighted;

        const pal = getAllianceArcPalette(f.airline.alliance);
        const pStart = projection(item.coords2D[0]);
        const pEnd = projection(item.coords2D[item.coords2D.length - 1]);
        let strokeStyle: string | CanvasGradient = isUpcoming
          ? '#DCE0E8'
          : isExactFocus
            ? pal.apex
            : pal.mid;

        if (pStart && pEnd) {
          const grad = ctx.createLinearGradient(pStart[0], pStart[1], pEnd[0], pEnd[1]);
          if (isUpcoming) {
            grad.addColorStop(0, '#B8BEC8');
            grad.addColorStop(0.5, '#F4F6FA');
            grad.addColorStop(1, '#B8BEC8');
          } else if (isExactFocus) {
            grad.addColorStop(0, pal.mid);
            grad.addColorStop(0.5, '#FFFFFF');
            grad.addColorStop(1, pal.mid);
          } else {
            grad.addColorStop(0, pal.end);
            grad.addColorStop(0.28, pal.mid);
            grad.addColorStop(0.5, pal.apex);
            grad.addColorStop(0.72, pal.mid);
            grad.addColorStop(1, pal.end);
          }
          strokeStyle = grad;
        }

        const strokeW = isExactFocus
          ? 2.15
          : highlighted
            ? 1.4
            : ordered.length > 70
              ? 0.95
              : 1.12;

        const alpha = dimmed
          ? 0.1
          : isExactFocus
            ? 1
            : highlighted
              ? 0.94
              : isUpcoming
                ? 0.68
                : 0.84 * densityScale;

        if (isExactFocus) {
          ctx.save();
          ctx.beginPath();
          path(item.geo2D);
          ctx.strokeStyle = isUpcoming ? '#E4E4E7' : pal.glow;
          ctx.globalAlpha = 0.3;
          ctx.lineWidth = 5.4;
          ctx.lineCap = 'round';
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.beginPath();
        path(item.geo2D);
        ctx.strokeStyle = strokeStyle;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = strokeW;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (isUpcoming) ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.restore();

        if (f.id === selFlightId) {
          const pMid = projection(item.mid2D);
          const pPrev = projection(item.midPrev2D);
          const pNext = projection(item.midNext2D);
          if (pMid && pPrev && pNext) {
            selectedPlanePose = {
              x: pMid[0],
              y: pMid[1],
              angle: Math.atan2(pNext[1] - pPrev[1], pNext[0] - pPrev[0]),
              color: isUpcoming ? '#FFFFFF' : pal.apex,
            };
          }
        }

        if (!cam.isInteracting) {
          const pts: [number, number][] = [];
          for (let i = 0; i < item.coords2D.length; i += 4) {
            const pt = projection(item.coords2D[i]);
            if (pt) pts.push(pt);
          }
          if (pts.length >= 2) {
            arcHits.push({ flight: f, points: pts });
          }
        }
      }
    }

    if (selectedPlanePose) {
      drawPlaneGlyph(
        ctx,
        selectedPlanePose.x,
        selectedPlanePose.y,
        selectedPlanePose.angle,
        selectedPlanePose.color
      );
    }

    // ==================== PASS C: NEUTRAL PEARL-SILVER AIRPORT BEACONS (ZERO IATA TEXT) ====================
    const airportHits: ScreenAirportHit[] = [];

    for (const stat of airportStats) {
      const lonLat: [number, number] = [stat.airport.lon, stat.airport.lat];
      if (cam.mode === 'globe' && geoDistance(lonLat, centerGeo) > Math.PI / 2 - 0.03) {
        continue;
      }
      const pt = projection(lonLat);
      if (!pt) continue;
      const [x, y] = pt;
      airportHits.push({ stat, x, y });

      const iata = stat.airport.iata;
      const isInSelectedFlight =
        selFlight?.departure.iata === iata || selFlight?.arrival.iata === iata;
      const isHoveredAp = hoverRef.current.airportIata === iata;
      const hasCompleted = completedSet.has(iata);

      const isActiveAp = isInSelectedFlight || isHoveredAp;
      const coreR = isActiveAp ? 3.0 : stat.total >= 6 ? 2.2 : 1.65;
      const haloR = isActiveAp ? 10.5 : stat.total >= 6 ? 7.2 : 5.2;

      const halo = ctx.createRadialGradient(x, y, 0, x, y, haloR);
      if (hasCompleted) {
        halo.addColorStop(
          0,
          isActiveAp ? 'rgba(255, 255, 255, 0.94)' : 'rgba(244, 246, 250, 0.78)'
        );
        halo.addColorStop(
          0.42,
          isActiveAp ? 'rgba(200, 212, 232, 0.42)' : 'rgba(200, 212, 232, 0.24)'
        );
        halo.addColorStop(1, 'rgba(200, 212, 232, 0)');
      } else {
        halo.addColorStop(0, 'rgba(255, 255, 255, 0.74)');
        halo.addColorStop(0.45, 'rgba(184, 190, 200, 0.22)');
        halo.addColorStop(1, 'rgba(184, 190, 200, 0)');
      }

      ctx.beginPath();
      ctx.arc(x, y, haloR, 0, Math.PI * 2);
      ctx.fillStyle = halo;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x, y, coreR, 0, Math.PI * 2);
      ctx.fillStyle = isActiveAp ? '#FFFFFF' : hasCompleted ? '#F4F6FA' : '#D4D4D8';
      ctx.fill();
    }

    if (!cam.isInteracting) {
      hitCacheRef.current = { airports: airportHits, arcs: arcHits };
    }
  }, []);

  const scheduleDraw = useCallback(() => {
    if (drawRafRef.current === null) {
      drawRafRef.current = requestAnimationFrame(drawCanvas);
    }
  }, [drawCanvas]);

  const scheduleHiResSettle = useCallback(() => {
    if (hiResTimerRef.current !== null) {
      window.clearTimeout(hiResTimerRef.current);
    }
    hiResTimerRef.current = window.setTimeout(() => {
      hiResTimerRef.current = null;
      cameraRef.current.isInteracting = false;
      scheduleDraw();
    }, 110);
  }, [scheduleDraw]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 100 && height > 100) {
          setSize({ width: Math.round(width), height: Math.round(height) });
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    cameraRef.current.mode = mode;
    drawCanvas();
  }, [
    mode,
    size,
    hiResReady,
    flightArcGeoms,
    analytics.airportStats,
    selectedFlightId,
    drawCanvas,
  ]);

  const cancelAnimations = useCallback(() => {
    if (animRafRef.current !== null) {
      cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }
    if (inertiaRafRef.current !== null) {
      cancelAnimationFrame(inertiaRafRef.current);
      inertiaRafRef.current = null;
    }
  }, []);

  const animateGlobeTo = useCallback(
    (targetRot: [number, number], targetZoom: number) => {
      cancelAnimations();
      const cam = cameraRef.current;
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        cam.rotation = [...targetRot];
        cam.globeZoom = targetZoom;
        cam.isInteracting = false;
        scheduleDraw();
        return;
      }

      const startRot = [...cam.rotation] as [number, number];
      const startZoom = cam.globeZoom;
      let dLon = ((targetRot[0] - startRot[0] + 540) % 360) - 180;
      if (dLon < -180) dLon += 360;
      const dLat = targetRot[1] - startRot[1];
      const dZoom = targetZoom - startZoom;

      cam.isInteracting = true;
      const duration = 480;
      const startTime = performance.now();

      const step = (now: number) => {
        const rawT = Math.min(1, (now - startTime) / duration);
        const t = 1 - (1 - rawT) ** 3;
        cam.rotation = [startRot[0] + dLon * t, startRot[1] + dLat * t];
        cam.globeZoom = startZoom + dZoom * t;
        drawCanvas();

        if (rawT < 1) {
          animRafRef.current = requestAnimationFrame(step);
        } else {
          animRafRef.current = null;
          cam.isInteracting = false;
          scheduleDraw();
        }
      };

      animRafRef.current = requestAnimationFrame(step);
    },
    [cancelAnimations, drawCanvas, scheduleDraw]
  );

  useEffect(() => {
    return () => {
      cancelAnimations();
      if (drawRafRef.current !== null) {
        cancelAnimationFrame(drawRafRef.current);
        drawRafRef.current = null;
      }
      if (hiResTimerRef.current !== null) {
        window.clearTimeout(hiResTimerRef.current);
        hiResTimerRef.current = null;
      }
    };
  }, [cancelAnimations]);

  // Smoothly focus selected flight at a scenic oblique 3D angle and restore when deselected
  useEffect(() => {
    const prevId = prevSelectedFlightIdRef.current;
    prevSelectedFlightIdRef.current = selectedFlightId;

    if (cameraRef.current.mode !== 'globe') {
      if (!selectedFlightId) preFocusCameraRef.current = null;
      return;
    }

    if (selectedFlight) {
      if (!prevId) {
        preFocusCameraRef.current = {
          rotation: [...cameraRef.current.rotation] as [number, number],
          zoom: cameraRef.current.globeZoom,
        };
      }
      const focus = computeGlobeFocus([
        [selectedFlight.departure.lon, selectedFlight.departure.lat],
        [selectedFlight.arrival.lon, selectedFlight.arrival.lat],
      ]);
      animateGlobeTo(focus.rotation, Math.min(2.4, focus.zoom));
    } else if (prevId) {
      const target =
        preFocusCameraRef.current ??
        computeGlobeFocus(
          analytics.airportStats.map((s): [number, number] => [
            s.airport.lon,
            s.airport.lat,
          ])
        );
      preFocusCameraRef.current = null;
      animateGlobeTo(target.rotation, target.zoom);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedFlightId]);

  const airportSetKey = useMemo(
    () =>
      analytics.airportStats
        .map((s) => s.airport.iata)
        .sort()
        .join(','),
    [analytics.airportStats]
  );
  const prevAirportSetKeyRef = useRef(airportSetKey);

  useEffect(() => {
    if (prevAirportSetKeyRef.current === airportSetKey) return;
    prevAirportSetKeyRef.current = airportSetKey;
    preFocusCameraRef.current = null;
    if (cameraRef.current.mode !== 'globe' || selectedFlightId) return;
    const pts = analytics.airportStats.map((s): [number, number] => [
      s.airport.lon,
      s.airport.lat,
    ]);
    const focus = computeGlobeFocus(pts);
    animateGlobeTo(focus.rotation, focus.zoom);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [airportSetKey]);

  const handleResetView = () => {
    const cam = cameraRef.current;
    if (cam.mode === 'globe') {
      const pts = analytics.airportStats.map((s): [number, number] => [
        s.airport.lon,
        s.airport.lat,
      ]);
      const focus = computeGlobeFocus(pts);
      animateGlobeTo(focus.rotation, focus.zoom);
    } else {
      cam.flatOffset = [0, 0];
      cam.flatZoom = 1.35;
      cam.isInteracting = false;
      scheduleDraw();
    }
  };

  const handleZoomStep = (factor: number) => {
    const cam = cameraRef.current;
    if (cam.mode === 'globe') {
      const nextZoom = Math.max(0.65, Math.min(6, cam.globeZoom * factor));
      animateGlobeTo(cam.rotation, nextZoom);
    } else {
      cam.flatZoom = Math.max(0.8, Math.min(9, cam.flatZoom * factor));
      scheduleDraw();
    }
  };

  const hitTest = (mx: number, my: number) => {
    const { airports, arcs } = hitCacheRef.current;
    let closestAp: ScreenAirportHit | null = null;
    let bestApDistSq = 12 * 12;
    for (const ap of airports) {
      const dSq = (mx - ap.x) ** 2 + (my - ap.y) ** 2;
      if (dSq < bestApDistSq) {
        bestApDistSq = dSq;
        closestAp = ap;
      }
    }
    if (closestAp) return { airport: closestAp.stat, flight: null };

    let closestFlight: EnrichedFlight | null = null;
    let bestArcDistSq = 7.5 * 7.5;
    for (let i = arcs.length - 1; i >= 0; i--) {
      const arc = arcs[i];
      for (let j = 0; j < arc.points.length - 1; j++) {
        const [x1, y1] = arc.points[j];
        const [x2, y2] = arc.points[j + 1];
        const dSq = distToSegmentSq(mx, my, x1, y1, x2, y2);
        if (dSq < bestArcDistSq) {
          bestArcDistSq = dSq;
          closestFlight = arc.flight;
        }
      }
    }
    return { airport: null, flight: closestFlight };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    cancelAnimations();
    e.currentTarget.setPointerCapture(e.pointerId);

    const cam = cameraRef.current;
    cam.velocity = [0, 0];

    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      lastTime: performance.now(),
      startRot: [...cam.rotation] as [number, number],
      startOffset: [...cam.flatOffset] as [number, number],
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const d = dragRef.current;
    const cam = cameraRef.current;

    if (d.active) {
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      if (Math.hypot(dx, dy) > 3) {
        if (!d.moved) {
          d.moved = true;
          cam.isInteracting = true;
          if (hoverRef.current.airportIata || hoverRef.current.flightId) {
            hoverRef.current = { airportIata: null, flightId: null };
            setHoveredAirport(null);
            setHoveredFlight(null);
          }
        }
      }

      if (d.moved) {
        const now = performance.now();
        const dt = Math.max(8, now - d.lastTime);
        const stepX = e.clientX - d.lastX;
        const stepY = e.clientY - d.lastY;
        d.lastX = e.clientX;
        d.lastY = e.clientY;
        d.lastTime = now;

        if (cam.mode === 'globe') {
          const baseR = Math.min(size.width, size.height) * 0.41;
          const sens = 68 / Math.max(120, baseR * cam.globeZoom);
          const nextLon = d.startRot[0] + dx * sens;
          const nextLat = Math.max(-72, Math.min(72, d.startRot[1] - dy * sens));
          cam.rotation = [nextLon, nextLat];
          cam.velocity = [
            (stepX * sens * 16) / dt,
            (-stepY * sens * 16) / dt,
          ];
        } else {
          cam.flatOffset = [d.startOffset[0] + dx, d.startOffset[1] + dy];
        }
        scheduleDraw();
      }
      return;
    }

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const hit = hitTest(mx, my);

    const nextApIata = hit.airport?.airport.iata ?? null;
    const nextFlightId = hit.flight?.id ?? null;
    const changed =
      hoverRef.current.airportIata !== nextApIata ||
      hoverRef.current.flightId !== nextFlightId;

    if (changed) {
      hoverRef.current = { airportIata: nextApIata, flightId: nextFlightId };
      setIsPointerInteractive(Boolean(nextFlightId));
      scheduleDraw();
    }

    if (hit.airport) {
      setHoveredAirport({ stat: hit.airport, x: mx, y: my });
      setHoveredFlight(null);
    } else if (hit.flight) {
      setHoveredFlight({ flight: hit.flight, x: mx, y: my });
      setHoveredAirport(null);
    } else if (hoveredAirport || hoveredFlight) {
      setHoveredAirport(null);
      setHoveredFlight(null);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const d = dragRef.current;
    if (!d.active) return;

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    d.active = false;

    const cam = cameraRef.current;

    if (!d.moved) {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) {
        const hit = hitTest(e.clientX - rect.left, e.clientY - rect.top);
        if (hit.flight) {
          onSelectFlight(hit.flight.id === selectedFlightId ? null : hit.flight.id);
        } else {
          onSelectFlight(null);
        }
      }
      return;
    }

    const [vx0, vy0] = cam.velocity;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (
      cam.mode === 'globe' &&
      !prefersReduced &&
      Math.hypot(vx0, vy0) > 0.12
    ) {
      let vx = Math.max(-5, Math.min(5, vx0));
      let vy = Math.max(-4, Math.min(4, vy0));

      const glide = () => {
        vx *= 0.9;
        vy *= 0.9;
        cam.rotation = [
          cam.rotation[0] + vx,
          Math.max(-72, Math.min(72, cam.rotation[1] + vy)),
        ];
        drawCanvas();
        if (Math.hypot(vx, vy) > 0.04) {
          inertiaRafRef.current = requestAnimationFrame(glide);
        } else {
          inertiaRafRef.current = null;
          cam.isInteracting = false;
          scheduleDraw();
        }
      };
      inertiaRafRef.current = requestAnimationFrame(glide);
    } else {
      scheduleHiResSettle();
    }
  };

  const handlePointerLeave = () => {
    if (hoverRef.current.airportIata || hoverRef.current.flightId) {
      hoverRef.current = { airportIata: null, flightId: null };
      setHoveredAirport(null);
      setHoveredFlight(null);
      setIsPointerInteractive(false);
      scheduleDraw();
    }
  };

  // Native non-passive wheel & Safari gesture listeners on the entire map container:
  // prevents macOS trackpad pinch-to-zoom (ctrl+wheel / gesturechange) from zooming the whole webpage
  // and delivers silky continuous Apple-Maps-style exponential zoom.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const applyZoomFactor = (factor: number) => {
      cancelAnimations();
      const cam = cameraRef.current;
      cam.isInteracting = true;
      if (cam.mode === 'globe') {
        cam.globeZoom = Math.max(0.65, Math.min(6, cam.globeZoom * factor));
      } else {
        cam.flatZoom = Math.max(0.8, Math.min(9, cam.flatZoom * factor));
      }
      scheduleDraw();
      scheduleHiResSettle();
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const rawDelta =
        e.deltaMode === 1
          ? e.deltaY * 16
          : e.deltaMode === 2
            ? e.deltaY * 400
            : e.deltaY;
      const clamped = Math.max(-180, Math.min(180, rawDelta));
      const sensitivity = e.ctrlKey ? 0.01 : 0.0022;
      const factor = Math.exp(-clamped * sensitivity);
      applyZoomFactor(factor);
    };

    // Safari trackpad pinch emits proprietary gesture* events alongside/instead of ctrl+wheel
    let lastGestureScale = 1;
    const onGestureStart = (e: Event) => {
      e.preventDefault();
      lastGestureScale = (e as Event & { scale?: number }).scale ?? 1;
    };
    const onGestureChange = (e: Event) => {
      e.preventDefault();
      const scale = (e as Event & { scale?: number }).scale ?? 1;
      if (lastGestureScale > 0) {
        const deltaFactor = scale / lastGestureScale;
        lastGestureScale = scale;
        applyZoomFactor(deltaFactor);
      }
    };
    const onGestureEnd = (e: Event) => {
      e.preventDefault();
      lastGestureScale = 1;
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('gesturestart', onGestureStart, { passive: false });
    el.addEventListener('gesturechange', onGestureChange, { passive: false });
    el.addEventListener('gestureend', onGestureEnd, { passive: false });

    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('gesturestart', onGestureStart);
      el.removeEventListener('gesturechange', onGestureChange);
      el.removeEventListener('gestureend', onGestureEnd);
    };
  }, [cancelAnimations, scheduleDraw, scheduleHiResSettle]);

  return (
    <div
      ref={containerRef}
      className="relative flex-1 w-full h-full min-h-[380px] overflow-hidden overscroll-none bg-black select-none"
    >
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 block w-full h-full touch-none ${
          isPointerInteractive
            ? 'cursor-pointer'
            : 'cursor-grab active:cursor-grabbing'
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
      />

      {/* Minimal Floating Map Controls (Top-Right on narrow screens to avoid overlapping flight card, Bottom-Right on desktop) */}
      <div className="pointer-events-none absolute top-3.5 right-3.5 sm:top-auto sm:bottom-5 sm:right-5 z-20 flex flex-col items-end gap-2 sm:gap-2.5">
        <div className="pointer-events-auto flex items-center gap-1.5">
          <div className="inline-flex items-center rounded-full bg-[#151519]/90 p-0.5 ring-1 ring-white/[0.1] backdrop-blur-md">
            <button
              type="button"
              onClick={() => setMode('globe')}
              title="3D Globe"
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                mode === 'globe'
                  ? 'bg-white/[0.14] text-[#F5F5F7]'
                  : 'text-[#71717A] hover:text-[#D4D4D8]'
              }`}
            >
              <Globe2 className="h-3 w-3" />
              <span>3D</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('flat')}
              title="2D Map"
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                mode === 'flat'
                  ? 'bg-white/[0.14] text-[#F5F5F7]'
                  : 'text-[#71717A] hover:text-[#D4D4D8]'
              }`}
            >
              <MapIcon className="h-3 w-3" />
              <span>2D</span>
            </button>
          </div>

          <div className="inline-flex items-center rounded-full bg-[#151519]/90 p-0.5 ring-1 ring-white/[0.1] backdrop-blur-md">
            <button
              type="button"
              onClick={handleResetView}
              title="Reset view"
              aria-label="Reset view"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#A1A1AA] transition hover:bg-white/[0.08] hover:text-[#F5F5F7]"
            >
              <Compass className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleZoomStep(1.3)}
              title="Zoom in"
              aria-label="Zoom in"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#A1A1AA] transition hover:bg-white/[0.08] hover:text-[#F5F5F7]"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleZoomStep(1 / 1.3)}
              title="Zoom out"
              aria-label="Zoom out"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#A1A1AA] transition hover:bg-white/[0.08] hover:text-[#F5F5F7]"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="pointer-events-auto hidden sm:flex items-center gap-3.5 px-1 text-[11px] text-[#71717A]">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex items-center gap-[2px]">
              <span className="inline-block h-[2px] w-2 rounded-full bg-[#E2AF6F]" />
              <span className="inline-block h-[2px] w-2 rounded-full bg-[#78C2D4]" />
              <span className="inline-block h-[2px] w-2 rounded-full bg-[#C95A52]" />
              <span className="inline-block h-[2px] w-2 rounded-full bg-[#BCC4D0]" />
            </span>
            Flown
          </span>
          {hasUpcomingFlights && (
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-[2px] w-3.5 border-t border-dashed border-[#E4E4E7]" />
              Upcoming
            </span>
          )}
        </div>
      </div>

      {/* Selected Flight Compact Floating Sheet */}
      {selectedFlight && (
        <div className="pointer-events-none absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-5 sm:left-5 sm:right-auto z-20 max-w-sm sm:w-auto">
          <div
            className="pointer-events-auto rounded-2xl bg-[#151519]/92 p-4 backdrop-blur-xl"
            style={{
              boxShadow:
                '0 0 0 1px rgba(255,255,255,0.12), 0 20px 44px -12px rgba(0,0,0,0.85)',
            }}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="font-mono-num text-sm font-semibold text-[#F5F5F7]">
                  {selectedFlight.flightNumber}
                </span>
                <span className="text-xs text-[#A1A1AA]">{selectedFlight.airline.name}</span>
              </div>
              {confirmDeleteId === selectedFlight.id ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDeleteId(null);
                      onDeleteFlight(selectedFlight);
                    }}
                    className="rounded-lg bg-[#FF453A]/20 px-2.5 py-1 text-[11px] font-semibold text-[#FF6961] ring-1 ring-[#FF453A]/35 transition hover:bg-[#FF453A]/30"
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="rounded-lg px-2 py-1 text-[11px] font-medium text-[#A1A1AA] transition hover:bg-white/[0.08] hover:text-[#F5F5F7]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    title="Edit"
                    aria-label="Edit flight"
                    onClick={() => onEditFlight(selectedFlight)}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[#A1A1AA] transition hover:bg-white/[0.08] hover:text-[#F5F5F7]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Delete"
                    aria-label="Delete flight"
                    onClick={() => setConfirmDeleteId(selectedFlight.id)}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[#A1A1AA] transition hover:bg-[#FF453A]/15 hover:text-[#FF453A]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Close"
                    aria-label="Close details"
                    onClick={() => onSelectFlight(null)}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[#A1A1AA] transition hover:bg-white/[0.08] hover:text-[#F5F5F7]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            <div className="mt-3 flex items-center justify-between gap-5">
              <div>
                <div className="font-display text-2xl font-bold leading-none text-[#F5F5F7]">
                  {selectedFlight.departure.iata}
                </div>
                <div className="mt-1 text-xs text-[#A1A1AA]">
                  {shortAirportName(selectedFlight.departure.name)}
                </div>
              </div>

              <div className="flex flex-col items-center">
                <Plane
                  className="h-3.5 w-3.5 rotate-45"
                  style={{
                    color:
                      selectedFlight.status === 'upcoming'
                        ? '#E4E4E7'
                        : getAllianceArcPalette(selectedFlight.airline.alliance).mid,
                  }}
                />
                <span className="mt-1 font-mono-num text-[11px] text-[#A1A1AA]">
                  {formatDuration(selectedFlight.estimatedMinutes)}
                </span>
              </div>

              <div className="text-right">
                <div className="font-display text-2xl font-bold leading-none text-[#F5F5F7]">
                  {selectedFlight.arrival.iata}
                </div>
                <div className="mt-1 text-xs text-[#A1A1AA]">
                  {shortAirportName(selectedFlight.arrival.name)}
                </div>
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-white/[0.07] flex items-center justify-between gap-4 text-xs text-[#A1A1AA] font-mono-num">
              <span>{formatDateEn(selectedFlight.date)}</span>
              <span>
                {selectedFlight.distanceKm.toLocaleString()} km
                {selectedFlight.aircraft ? ` · ${selectedFlight.aircraft}` : ''}
                {selectedFlight.seat ? ` · ${selectedFlight.seat}` : ''}
              </span>
            </div>

            {selectedFlight.notes && (
              <div className="mt-2 text-xs text-[#71717A]">{selectedFlight.notes}</div>
            )}
          </div>
        </div>
      )}

      {/* Minimal Hover Tooltip */}
      {hoveredAirport ? (
        <div
          className="pointer-events-none absolute z-30 rounded-xl bg-[#151519]/95 px-3 py-2 text-xs backdrop-blur-md"
          style={{
            left: Math.min(size.width - 190, Math.max(12, hoveredAirport.x + 14)),
            top: Math.max(12, hoveredAirport.y - 48),
            boxShadow:
              '0 0 0 1px rgba(255,255,255,0.12), 0 12px 24px -8px rgba(0,0,0,0.8)',
          }}
        >
          <div className="flex items-center gap-2.5">
            <span className="font-medium text-[#F5F5F7]">
              {shortAirportName(hoveredAirport.stat.airport.name)}
            </span>
            <span className="font-mono-num text-[11px] text-[#A1A1AA]">
              {hoveredAirport.stat.total}×
            </span>
          </div>
        </div>
      ) : hoveredFlight && !selectedFlightId ? (
        <div
          className="pointer-events-none absolute z-30 rounded-xl bg-[#151519]/95 px-3 py-2 text-xs backdrop-blur-md"
          style={{
            left: Math.min(size.width - 230, Math.max(12, hoveredFlight.x + 14)),
            top: Math.max(12, hoveredFlight.y - 54),
            boxShadow:
              '0 0 0 1px rgba(255,255,255,0.12), 0 12px 24px -8px rgba(0,0,0,0.8)',
          }}
        >
          <div className="flex items-center gap-2">
            <span className="font-mono-num font-semibold text-[#F5F5F7]">
              {hoveredFlight.flight.flightNumber}
            </span>
            <span className="text-[#A1A1AA]">
              {shortAirportName(hoveredFlight.flight.departure.name)} →{' '}
              {shortAirportName(hoveredFlight.flight.arrival.name)}
            </span>
          </div>
          <div className="mt-0.5 font-mono-num text-[11px] text-[#71717A]">
            {formatDateEn(hoveredFlight.flight.date)} · {hoveredFlight.flight.airline.name}
          </div>
        </div>
      ) : null}
    </div>
  );
};
