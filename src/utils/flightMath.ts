import { getAirportByIata } from '../data/airports';
import { extractAirlineCodeFromFlightNumber, resolveAirline } from '../data/airlines';
import type {
  AirlineStat,
  Airport,
  AirportVisitStat,
  CountryStat,
  EnrichedFlight,
  FlightAnalytics,
  FlightRecord,
  FlightStatus,
} from '../types/flight';

export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371.0088;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Realistic commercial aviation block-time estimation from great-circle distance.
 */
export function estimateFlightMinutes(distanceKm: number): number {
  if (distanceKm <= 0) return 0;
  if (distanceKm < 600) {
    return Math.round(30 + (distanceKm / 650) * 60);
  }
  if (distanceKm < 2500) {
    const speed = 690 + ((distanceKm - 600) / 1900) * 135;
    return Math.round(33 + (distanceKm / speed) * 60);
  }
  if (distanceKm < 6000) {
    const speed = 825 + ((distanceKm - 2500) / 3500) * 35;
    return Math.round(36 + (distanceKm / speed) * 60);
  }
  return Math.round(38 + (distanceKm / 865) * 60);
}

export function formatDuration(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function daysBetweenIso(fromIso: string, toIso: string): number {
  const [fy, fm, fd] = fromIso.split('-').map(Number);
  const [ty, tm, td] = toIso.split('-').map(Number);
  const utcFrom = Date.UTC(fy, fm - 1, fd);
  const utcTo = Date.UTC(ty, tm - 1, td);
  return Math.round((utcTo - utcFrom) / 86400000);
}

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function formatDateEn(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${SHORT_MONTHS[m - 1] ?? m} ${d}, ${y}`;
}

export function formatMonthDayEn(iso: string): string {
  const [, m, d] = iso.split('-').map(Number);
  if (!m || !d) return iso;
  return `${SHORT_MONTHS[m - 1] ?? m} ${d}`;
}

export function enrichFlights(
  records: FlightRecord[],
  customAirports: Airport[] = []
): EnrichedFlight[] {
  const today = getTodayIso();

  return records
    .map((record): EnrichedFlight | null => {
      const departure = getAirportByIata(record.departureIata, customAirports);
      const arrival = getAirportByIata(record.arrivalIata, customAirports);
      if (!departure || !arrival) return null;

      const inferredCode =
        record.airlineCode || extractAirlineCodeFromFlightNumber(record.flightNumber);
      const airline = resolveAirline(inferredCode, record.airlineName);

      const distanceKm = haversineDistanceKm(
        departure.lat,
        departure.lon,
        arrival.lat,
        arrival.lon
      );
      const estimatedMinutes = estimateFlightMinutes(distanceKm);
      const isInternational = departure.countryCode !== arrival.countryCode;
      const daysFromToday = daysBetweenIso(today, record.date);
      const status: FlightStatus =
        daysFromToday > 0 ? 'upcoming' : daysFromToday === 0 ? 'today' : 'completed';

      return {
        ...record,
        airlineCode: airline.code,
        departure,
        arrival,
        airline,
        distanceKm,
        estimatedMinutes,
        isInternational,
        status,
        daysFromToday,
      };
    })
    .filter((f): f is EnrichedFlight => f !== null);
}

export function computeFlightAnalytics(flights: EnrichedFlight[]): FlightAnalytics {
  let completedFlights = 0;
  let upcomingFlights = 0;
  let totalDistanceKm = 0;
  let completedDistanceKm = 0;
  let totalMinutes = 0;
  let domesticCount = 0;
  let internationalCount = 0;
  let longestFlight: EnrichedFlight | null = null;
  let shortestFlight: EnrichedFlight | null = null;
  let nextUpcoming: EnrichedFlight | null = null;

  const airportMap = new Map<string, AirportVisitStat>();
  const airlineMap = new Map<string, AirlineStat>();
  const countryMap = new Map<
    string,
    { country: string; countryCode: string; airports: Set<string>; cities: Set<string>; visits: number }
  >();
  const citySet = new Set<string>();

  const touchAirport = (airport: Airport, type: 'dep' | 'arr') => {
    citySet.add(`${airport.countryCode}:${airport.city}`);
    let stat = airportMap.get(airport.iata);
    if (!stat) {
      stat = { airport, departures: 0, arrivals: 0, total: 0 };
      airportMap.set(airport.iata, stat);
    }
    if (type === 'dep') stat.departures += 1;
    else stat.arrivals += 1;
    stat.total += 1;

    let cStat = countryMap.get(airport.countryCode);
    if (!cStat) {
      cStat = {
        country: airport.country,
        countryCode: airport.countryCode,
        airports: new Set(),
        cities: new Set(),
        visits: 0,
      };
      countryMap.set(airport.countryCode, cStat);
    }
    cStat.airports.add(airport.iata);
    cStat.cities.add(airport.city);
    cStat.visits += 1;
  };

  for (const f of flights) {
    totalDistanceKm += f.distanceKm;
    totalMinutes += f.estimatedMinutes;

    if (f.status === 'upcoming') {
      upcomingFlights += 1;
      if (!nextUpcoming || f.date < nextUpcoming.date) {
        nextUpcoming = f;
      }
    } else {
      completedFlights += 1;
      completedDistanceKm += f.distanceKm;
    }

    if (f.isInternational) internationalCount += 1;
    else domesticCount += 1;

    if (!longestFlight || f.distanceKm > longestFlight.distanceKm) {
      longestFlight = f;
    }
    if (!shortestFlight || f.distanceKm < shortestFlight.distanceKm) {
      shortestFlight = f;
    }

    touchAirport(f.departure, 'dep');
    touchAirport(f.arrival, 'arr');

    let alStat = airlineMap.get(f.airline.code);
    if (!alStat) {
      alStat = { airline: f.airline, count: 0, distanceKm: 0, minutes: 0 };
      airlineMap.set(f.airline.code, alStat);
    }
    alStat.count += 1;
    alStat.distanceKm += f.distanceKm;
    alStat.minutes += f.estimatedMinutes;
  }

  const airlineStats = Array.from(airlineMap.values()).sort(
    (a, b) => b.count - a.count || b.distanceKm - a.distanceKm
  );
  const airportStats = Array.from(airportMap.values()).sort(
    (a, b) => b.total - a.total || a.airport.iata.localeCompare(b.airport.iata)
  );
  const countryStats: CountryStat[] = Array.from(countryMap.values())
    .map((c) => ({
      country: c.country,
      countryCode: c.countryCode,
      airports: Array.from(c.airports),
      cities: Array.from(c.cities),
      visits: c.visits,
    }))
    .sort((a, b) => b.visits - a.visits);

  return {
    totalFlights: flights.length,
    completedFlights,
    upcomingFlights,
    totalDistanceKm,
    completedDistanceKm,
    totalMinutes,
    uniqueAirports: airportMap.size,
    uniqueCities: citySet.size,
    uniqueCountries: countryMap.size,
    domesticCount,
    internationalCount,
    longestFlight,
    shortestFlight,
    nextUpcoming,
    airlineStats,
    airportStats,
    countryStats,
  };
}
