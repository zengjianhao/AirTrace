import type { Airport, FlightRecord } from '../types/flight';

const FLIGHTS_STORAGE_KEY = 'airtrace_flights_v3';
const CUSTOM_AIRPORTS_STORAGE_KEY = 'airtrace_custom_airports_v1';

export function loadFlights(): FlightRecord[] {
  try {
    const raw = localStorage.getItem(FLIGHTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (f: FlightRecord) =>
        Boolean(f) &&
        typeof f.id === 'string' &&
        typeof f.flightNumber === 'string' &&
        typeof f.departureIata === 'string' &&
        typeof f.arrivalIata === 'string' &&
        typeof f.date === 'string'
    );
  } catch {
    return [];
  }
}

export function saveFlights(flights: FlightRecord[]): void {
  try {
    localStorage.setItem(FLIGHTS_STORAGE_KEY, JSON.stringify(flights));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadCustomAirports(): Airport[] {
  try {
    const raw = localStorage.getItem(CUSTOM_AIRPORTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomAirports(airports: Airport[]): void {
  try {
    localStorage.setItem(CUSTOM_AIRPORTS_STORAGE_KEY, JSON.stringify(airports));
  } catch {
    // Ignore storage quota errors
  }
}

export function createFlightId(): string {
  return `fl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
