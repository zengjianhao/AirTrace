export interface Airport {
  iata: string;
  name: string;
  nameEn: string;
  city: string;
  cityEn: string;
  country: string;
  countryCode: string;
  lat: number;
  lon: number;
  aliases?: string[];
}

export interface Airline {
  code: string;
  name: string;
  nameEn: string;
  color: string;
  country: string;
  alliance?: '星空联盟' | '天合联盟' | '寰宇一家' | '低成本航司';
  aliases?: string[];
}

export type CabinClass = 'economy' | 'premium' | 'business' | 'first';

export interface FlightRecord {
  id: string;
  flightNumber: string;
  date: string; // YYYY-MM-DD
  departureIata: string;
  arrivalIata: string;
  airlineCode: string;
  airlineName?: string;
  departureTime?: string; // HH:mm
  arrivalTime?: string; // HH:mm
  aircraft?: string;
  seat?: string;
  cabin?: CabinClass;
  notes?: string;
}

export type FlightStatus = 'completed' | 'upcoming' | 'today';

export interface EnrichedFlight extends FlightRecord {
  departure: Airport;
  arrival: Airport;
  airline: Airline;
  distanceKm: number;
  estimatedMinutes: number;
  isInternational: boolean;
  status: FlightStatus;
  daysFromToday: number; // negative = past, 0 = today, positive = future
}

export interface AirportVisitStat {
  airport: Airport;
  departures: number;
  arrivals: number;
  total: number;
}

export interface AirlineStat {
  airline: Airline;
  count: number;
  distanceKm: number;
  minutes: number;
}

export interface CountryStat {
  country: string;
  countryCode: string;
  airports: string[];
  cities: string[];
  visits: number;
}

export interface FlightAnalytics {
  totalFlights: number;
  completedFlights: number;
  upcomingFlights: number;
  totalDistanceKm: number;
  completedDistanceKm: number;
  totalMinutes: number;
  uniqueAirports: number;
  uniqueCities: number;
  uniqueCountries: number;
  domesticCount: number;
  internationalCount: number;
  longestFlight: EnrichedFlight | null;
  shortestFlight: EnrichedFlight | null;
  nextUpcoming: EnrichedFlight | null;
  airlineStats: AirlineStat[];
  airportStats: AirportVisitStat[];
  countryStats: CountryStat[];
}

export type ActiveView = 'map' | 'report';
