import { resolveAirportFromText } from '../data/airports';
import {
  extractAirlineCodeFromFlightNumber,
  resolveAirline,
} from '../data/airlines';
import type { Airport, FlightRecord } from '../types/flight';
import { parseDateToIso } from './parser';
import { createFlightId } from './storage';

const NOTION_SYNC_STORAGE_KEY = 'airtrace_notion_sync_v1';

export interface NotionSyncConfig {
  workerUrl: string;
  syncKey: string;
  lastSyncedAt?: string;
}

export interface NotionWorkerRow {
  id?: string;
  flightNumber: string;
  departureRaw: string;
  arrivalRaw: string;
  airlineRaw?: string;
  date: string;
}

export interface NotionSyncResult {
  flights: FlightRecord[];
  skipped: Array<{ label: string; reason: string }>;
  syncedAt: string;
}

export function loadNotionSyncConfig(): NotionSyncConfig | null {
  try {
    const raw = localStorage.getItem(NOTION_SYNC_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.workerUrl === 'string' &&
      parsed.workerUrl.trim() &&
      typeof parsed.syncKey === 'string' &&
      parsed.syncKey.trim()
    ) {
      return {
        workerUrl: parsed.workerUrl.trim(),
        syncKey: parsed.syncKey.trim(),
        lastSyncedAt:
          typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : undefined,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveNotionSyncConfig(config: NotionSyncConfig): void {
  try {
    localStorage.setItem(NOTION_SYNC_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearNotionSyncConfig(): void {
  try {
    localStorage.removeItem(NOTION_SYNC_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function normalizeWorkerUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export async function fetchNotionFlights(
  config: Pick<NotionSyncConfig, 'workerUrl' | 'syncKey'>,
  customAirports: Airport[] = []
): Promise<NotionSyncResult> {
  const url = normalizeWorkerUrl(config.workerUrl);
  if (!url) throw new Error('Please enter your Worker URL');
  const key = config.syncKey.trim();
  if (!key) throw new Error('Please enter your Access Key');

  const resp = await fetch(url, {
    method: 'GET',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${key}`,
    },
  });

  if (resp.status === 401) {
    throw new Error('Access Key rejected (401 Unauthorized)');
  }

  let payload: { rows?: NotionWorkerRow[]; syncedAt?: string; error?: string };
  try {
    payload = await resp.json();
  } catch {
    throw new Error(`Unexpected response from Worker (HTTP ${resp.status})`);
  }

  if (!resp.ok) {
    throw new Error(payload.error || `Sync failed (HTTP ${resp.status})`);
  }

  const rows = Array.isArray(payload.rows) ? payload.rows : [];
  const flights: FlightRecord[] = [];
  const skipped: Array<{ label: string; reason: string }> = [];

  for (const row of rows) {
    const fn = String(row.flightNumber || '')
      .trim()
      .toUpperCase()
      .replace(/\s+/g, '');
    const label = fn || `${row.departureRaw || '?'} → ${row.arrivalRaw || '?'}`;

    if (!fn) {
      skipped.push({ label, reason: 'Missing flight number' });
      continue;
    }

    const isoDate = parseDateToIso(String(row.date || ''));
    if (!isoDate) {
      skipped.push({ label, reason: `Invalid date "${row.date || ''}"` });
      continue;
    }

    const dep = resolveAirportFromText(String(row.departureRaw || ''), customAirports);
    if (!dep) {
      skipped.push({
        label,
        reason: `Unrecognized departure "${row.departureRaw || ''}"`,
      });
      continue;
    }

    const arr = resolveAirportFromText(String(row.arrivalRaw || ''), customAirports);
    if (!arr) {
      skipped.push({
        label,
        reason: `Unrecognized arrival "${row.arrivalRaw || ''}"`,
      });
      continue;
    }

    if (dep.iata === arr.iata) {
      skipped.push({ label, reason: 'Departure and arrival are the same airport' });
      continue;
    }

    const inferredCode = extractAirlineCodeFromFlightNumber(fn);
    const resolved = resolveAirline(inferredCode, row.airlineRaw);

    flights.push({
      id: typeof row.id === 'string' && row.id.trim() ? row.id.trim() : createFlightId(),
      flightNumber: fn,
      date: isoDate,
      departureIata: dep.iata,
      arrivalIata: arr.iata,
      airlineCode: inferredCode || resolved.code,
      airlineName: row.airlineRaw?.trim() || resolved.name,
      cabin: 'economy',
    });
  }

  return {
    flights,
    skipped,
    syncedAt:
      typeof payload.syncedAt === 'string' ? payload.syncedAt : new Date().toISOString(),
  };
}
