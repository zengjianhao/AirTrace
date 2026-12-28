import { resolveAirportFromText } from '../data/airports';
import { extractAirlineCodeFromFlightNumber, resolveAirline } from '../data/airlines';
import type { Airport, FlightRecord } from '../types/flight';

export interface ParsedRowResult {
  lineNumber: number;
  raw: string;
  record?: Omit<FlightRecord, 'id'>;
  error?: string;
}

const FLIGHT_NO_REGEX = /^[A-Z0-9]{2}\s?\d{1,4}[A-Z]?$/i;

export function parseDateToIso(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;

  // 2026年8月17日
  const cnMatch = s.match(/(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日?/);
  if (cnMatch) {
    const [, y, m, d] = cnMatch;
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  // 2026-08-17 or 2026/8/17 or 2026.8.17
  const isoMatch = s.match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  // Aug 17, 2026 or August 17, 2026
  const parsed = new Date(s);
  if (!Number.isNaN(parsed.getTime()) && /\d{4}/.test(s)) {
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, '0');
    const d = String(parsed.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  return null;
}

function splitRow(line: string): string[] {
  if (line.includes('\t')) {
    return line.split('\t').map((c) => c.trim().replace(/^"|"$/g, ''));
  }
  // Simple CSV split respecting double quotes
  const cols: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      cols.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  cols.push(cur.trim());
  return cols;
}

/**
 * Parses pasted Notion table rows (TSV) or CSV rows into FlightRecords.
 * Supports the exact 5-column Notion layout:
 * FlightNumber | Departure | Arrival | Airline | Date
 * as well as flexible column orders.
 */
export function parseTabularFlights(
  input: string,
  customAirports: Airport[] = []
): ParsedRowResult[] {
  const lines = input
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const results: ParsedRowResult[] = [];

  lines.forEach((raw, idx) => {
    const cols = splitRow(raw).filter((c) => c.length > 0);
    if (cols.length < 3) {
      results.push({
        lineNumber: idx + 1,
        raw,
        error: 'Not enough columns (need flight number, departure, arrival, date)',
      });
      return;
    }

    // Skip obvious header line
    const joinedLower = cols.join(' ').toLowerCase();
    if (
      (joinedLower.includes('航班') || joinedLower.includes('flight')) &&
      (joinedLower.includes('出发') || joinedLower.includes('date') || joinedLower.includes('日期'))
    ) {
      return;
    }

    // Identify date column
    let dateIdx = -1;
    let dateIso: string | null = null;
    for (let i = 0; i < cols.length; i++) {
      const iso = parseDateToIso(cols[i]);
      if (iso) {
        dateIdx = i;
        dateIso = iso;
        break;
      }
    }

    // Identify flight number column
    let fnIdx = -1;
    let flightNumber = '';
    for (let i = 0; i < cols.length; i++) {
      if (i === dateIdx) continue;
      if (FLIGHT_NO_REGEX.test(cols[i])) {
        fnIdx = i;
        flightNumber = cols[i].replace(/\s+/g, '').toUpperCase();
        break;
      }
    }

    if (!flightNumber) {
      results.push({
        lineNumber: idx + 1,
        raw,
        error: 'Invalid flight number (e.g. CA1590 / 9C7284)',
      });
      return;
    }

    if (!dateIso) {
      results.push({
        lineNumber: idx + 1,
        raw,
        error: 'Invalid date (supports YYYY-MM-DD or YYYY年M月D日)',
      });
      return;
    }

    // Remaining columns should contain departure, arrival, and optionally airline
    const remaining = cols.filter((_, i) => i !== dateIdx && i !== fnIdx);
    const depRaw = remaining[0] ?? '';
    const arrRaw = remaining[1] ?? '';
    const airlineRaw = remaining[2] ?? '';

    const depAirport = resolveAirportFromText(depRaw, customAirports);
    const arrAirport = resolveAirportFromText(arrRaw, customAirports);

    if (!depAirport) {
      results.push({
        lineNumber: idx + 1,
        raw,
        error: `Unknown departure airport: "${depRaw}"`,
      });
      return;
    }

    if (!arrAirport) {
      results.push({
        lineNumber: idx + 1,
        raw,
        error: `Unknown arrival airport: "${arrRaw}"`,
      });
      return;
    }

    const codeFromFn = extractAirlineCodeFromFlightNumber(flightNumber);
    const airline = resolveAirline(codeFromFn, airlineRaw);

    results.push({
      lineNumber: idx + 1,
      raw,
      record: {
        flightNumber,
        date: dateIso,
        departureIata: depAirport.iata,
        arrivalIata: arrAirport.iata,
        airlineCode: airline.code,
        airlineName: airline.name,
        cabin: 'economy',
      },
    });
  });

  return results;
}

export function exportFlightsToCsv(records: FlightRecord[]): string {
  const header = [
    'flightNumber',
    'date',
    'departureIata',
    'arrivalIata',
    'airlineCode',
    'airlineName',
    'departureTime',
    'arrivalTime',
    'aircraft',
    'seat',
    'cabin',
    'notes',
  ];
  const rows = records.map((r) =>
    [
      r.flightNumber,
      r.date,
      r.departureIata,
      r.arrivalIata,
      r.airlineCode,
      r.airlineName ?? '',
      r.departureTime ?? '',
      r.arrivalTime ?? '',
      r.aircraft ?? '',
      r.seat ?? '',
      r.cabin ?? 'economy',
      (r.notes ?? '').replace(/"/g, '""'),
    ]
      .map((v) => `"${v}"`)
      .join(',')
  );
  return [header.join(','), ...rows].join('\n');
}
