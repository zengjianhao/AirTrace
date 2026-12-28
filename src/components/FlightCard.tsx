import React from 'react';
import { Plane } from 'lucide-react';
import type { EnrichedFlight } from '../types/flight';
import { formatDateEn, formatDuration, formatMonthDayEn } from '../utils/flightMath';

interface FlightCardProps {
  flight: EnrichedFlight;
  isSelected: boolean;
  onSelect: () => void;
}

function shortAirportName(name: string): string {
  return name.replace(/(国际)?机场$/, '');
}

function getAllianceKey(alliance?: string): 'star' | 'skyteam' | 'oneworld' | undefined {
  if (alliance === '星空联盟') return 'star';
  if (alliance === '天合联盟') return 'skyteam';
  if (alliance === '寰宇一家') return 'oneworld';
  return undefined;
}

function getAllianceAccent(alliance?: string): string {
  if (alliance === '星空联盟') return '#E2AF6F';
  if (alliance === '天合联盟') return '#78C2D4';
  if (alliance === '寰宇一家') return '#C95A52';
  return '#BCC4D0';
}

export const FlightCard: React.FC<FlightCardProps> = ({
  flight,
  isSelected,
  onSelect,
}) => {
  const isUpcoming = flight.status === 'upcoming';
  const isToday = flight.status === 'today';
  const allianceKey = getAllianceKey(flight.airline.alliance);
  const accentColor = isUpcoming ? '#E4E4E7' : getAllianceAccent(flight.airline.alliance);

  const handleMouseMove = allianceKey
    ? (e: React.MouseEvent<HTMLButtonElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width;
        const ny = (e.clientY - rect.top) / rect.height;
        // Gently dampened ambient drift instead of a sharp cursor spotlight
        const x = 44 + nx * 28;
        const y = 14 + ny * 28;
        e.currentTarget.style.setProperty('--mx', `${x.toFixed(1)}%`);
        e.currentTarget.style.setProperty('--my', `${y.toFixed(1)}%`);
      }
    : undefined;

  return (
    <button
      type="button"
      data-flight-id={flight.id}
      data-selected={isSelected}
      data-status={flight.status}
      data-alliance={allianceKey}
      onClick={onSelect}
      onMouseMove={handleMouseMove}
      className="flighty-card group relative w-full overflow-hidden rounded-2xl px-4 py-3.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-white/35"
    >
      {/* 35mm Cinema Film Gradient, Fluted Glass Caustics & Film Grain (Alliance cards only) */}
      {allianceKey && (
        <span aria-hidden="true" className="cinema-alliance-fx pointer-events-none absolute inset-0 rounded-2xl">
          <span className="cinema-film-wash absolute inset-0" />
          <span className="cinema-fluted-glass absolute inset-0" />
          <span className="cinema-film-grain absolute inset-0" />
          <span className="cinema-specular-rim absolute inset-0 rounded-2xl" />
        </span>
      )}

      {/* Card Content */}
      <div className="relative z-10">
        {/* Meta Header: Flight Number + Airline | Date or Countdown */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="h-1.5 w-1.5 rounded-full shrink-0"
              style={{
                backgroundColor: accentColor,
              }}
            />
            <span className="font-mono-num text-xs font-semibold text-[#F5F5F7]">
              {flight.flightNumber}
            </span>
            <span className="truncate text-xs text-[#71717A] transition-colors group-hover:text-[#D4D4D8]">
              {flight.airline.name}
            </span>
          </div>

          <span
            className={`font-mono-num text-[11px] shrink-0 transition-colors ${
              isUpcoming
                ? 'font-medium text-[#E4E4E7]'
                : isToday
                  ? 'font-medium text-[#30D158]'
                  : 'text-[#71717A] group-hover:text-[#D4D4D8]'
            }`}
          >
            {isUpcoming
              ? `in ${flight.daysFromToday}d · ${formatMonthDayEn(flight.date)}`
              : isToday
                ? 'Today'
                : formatDateEn(flight.date)}
          </span>
        </div>

        {/* Primary Route Row */}
        <div className="mt-2.5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div className="min-w-0">
            <div className="font-display text-[22px] font-bold leading-none tracking-tight text-[#F5F5F7]">
              {flight.departure.iata}
            </div>
            <div className="mt-1 truncate text-[11px] text-[#A1A1AA] transition-colors group-hover:text-[#E4E4E7]">
              {shortAirportName(flight.departure.name)}
            </div>
          </div>

          <div className="flex flex-col items-center">
            <span className="font-mono-num text-[10px] text-[#A1A1AA] transition-colors group-hover:text-[#E4E4E7]">
              {formatDuration(flight.estimatedMinutes)}
            </span>
            <div className="my-1 flex items-center gap-1.5">
              <span className="h-px w-6 bg-white/[0.14] transition-colors group-hover:bg-white/[0.28]" />
              <Plane
                className="h-3 w-3 rotate-45"
                style={{ color: accentColor }}
              />
              <span className="h-px w-6 bg-white/[0.14] transition-colors group-hover:bg-white/[0.28]" />
            </div>
            <span className="font-mono-num text-[10px] text-[#71717A] transition-colors group-hover:text-[#D4D4D8]">
              {flight.distanceKm.toLocaleString()} km
            </span>
          </div>

          <div className="min-w-0 text-right">
            <div className="font-display text-[22px] font-bold leading-none tracking-tight text-[#F5F5F7]">
              {flight.arrival.iata}
            </div>
            <div className="mt-1 truncate text-[11px] text-[#A1A1AA] transition-colors group-hover:text-[#E4E4E7]">
              {shortAirportName(flight.arrival.name)}
            </div>
          </div>
        </div>
      </div>
    </button>
  );
};
