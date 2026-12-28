import React, { useMemo, useState } from 'react';
import { Share } from 'lucide-react';
import type { FlightAnalytics } from '../types/flight';
import { CircularFlag } from './CircularFlag';
import { AllianceLogo } from './AllianceLogo';

interface PassportPanelProps {
  analytics: FlightAnalytics;
  upcomingCount?: number;
  onExportPoster?: () => void;
}

function formatFlightyDuration(totalMinutes: number): {
  days: number;
  hours: number;
  minutes: number;
} {
  const totalHours = Math.floor(totalMinutes / 60);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  const minutes = totalMinutes % 60;
  return { days, hours, minutes };
}

function getAllianceBarBackground(alliance?: string): string {
  if (alliance === '星空联盟') {
    // #06 Arrakis Gold
    return 'linear-gradient(90deg, #9E5B34 0%, #E2AF6F 65%, #FAF0DC 100%)';
  }
  if (alliance === '天合联盟') {
    // #07 Ocean Solitude
    return 'linear-gradient(90deg, #244A73 0%, #78B0BE 68%, #EAF3F5 100%)';
  }
  if (alliance === '寰宇一家') {
    // #05 Hong Kong 1962
    return 'linear-gradient(90deg, #265952 0%, #9A3E3A 62%, #F7DFC2 100%)';
  }
  return 'rgba(228, 228, 231, 0.34)';
}

export const PassportPanel: React.FC<PassportPanelProps> = ({
  analytics,
  upcomingCount = 0,
  onExportPoster,
}) => {
  const [listTab, setListTab] = useState<'airlines' | 'airports'>('airlines');

  const duration = useMemo(
    () => formatFlightyDuration(analytics.totalMinutes),
    [analytics.totalMinutes]
  );

  const flagList = analytics.countryStats;
  const maxAirlineCount = Math.max(1, ...analytics.airlineStats.map((a) => a.count));
  const maxAirportTotal = Math.max(1, ...analytics.airportStats.map((a) => a.total));

  return (
    <div className="flex-1 overflow-y-scroll pl-4 pr-[11px] py-4 space-y-5">
      {/* ==================== RESTRAINED ENGLISH OBSIDIAN PASSPORT CARD ==================== */}
      <section className="passport-cinema-card rounded-[24px] p-5">
        <span aria-hidden="true" className="passport-cinema-sheen" />
        <span aria-hidden="true" className="passport-cinema-grain" />

        <div className="relative z-10">
        {/* Biometric Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-[15.5px] font-semibold tracking-[0.04em] text-[#F5F5F7]">
              MY AIRTRACE PASSPORT
            </h1>
            <div className="mt-1 flex items-center gap-1.5 font-mono-num text-[9px] tracking-[0.14em] text-[#71717A]">
              <svg
                width="13"
                height="9"
                viewBox="0 0 16 11"
                fill="none"
                className="text-[#BAB8B1]/80 shrink-0"
                aria-hidden="true"
              >
                <rect
                  x="0.75"
                  y="0.75"
                  width="14.5"
                  height="9.5"
                  rx="1.2"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <line x1="0.75" y1="5.5" x2="5.2" y2="5.5" stroke="currentColor" strokeWidth="1.2" />
                <line x1="10.8" y1="5.5" x2="15.25" y2="5.5" stroke="currentColor" strokeWidth="1.2" />
                <circle cx="8" cy="5.5" r="2.2" stroke="currentColor" strokeWidth="1.2" />
              </svg>
              <span>PASSPORT · PASS · PASAPORTE</span>
            </div>
          </div>

          {onExportPoster && analytics.totalFlights > 0 && (
            <button
              type="button"
              onClick={onExportPoster}
              title="Export Passport PNG"
              aria-label="Export Passport PNG"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-[#A1A1AA] ring-1 ring-white/[0.09] transition hover:bg-white/[0.12] hover:text-[#F5F5F7] active:scale-95"
            >
              <Share className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Row 1: Primary Telemetry (FLIGHTS | FLIGHT DISTANCE) */}
        <div className="mt-6 grid grid-cols-2 gap-4">
          <div>
            <div className="font-mono-num text-[9.5px] font-medium tracking-[0.12em] uppercase text-[#71717A]">
              FLIGHTS
            </div>
            <div className="mt-1 font-display text-[32px] font-bold leading-none tracking-tight text-[#F5F5F7] tabular-nums">
              {analytics.totalFlights}
            </div>
          </div>

          <div>
            <div className="font-mono-num text-[9.5px] font-medium tracking-[0.12em] uppercase text-[#71717A]">
              FLIGHT DISTANCE
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="font-display text-[32px] font-bold leading-none tracking-tight text-[#F5F5F7] tabular-nums">
                {analytics.totalDistanceKm.toLocaleString()}
              </span>
              <span className="font-display text-sm font-normal text-[#A1A1AA]">km</span>
            </div>
          </div>
        </div>

        {/* Row 2: Secondary Telemetry (FLIGHT TIME | AIRPORTS | AIRLINES) */}
        <div className="mt-5 grid grid-cols-2 gap-4">
          <div>
            <div className="font-mono-num text-[9.5px] font-medium tracking-[0.12em] uppercase text-[#71717A]">
              FLIGHT TIME
            </div>
            <div className="mt-1 font-display text-[21px] font-bold leading-none tracking-tight text-[#F5F5F7] tabular-nums">
              {duration.days > 0 ? (
                <>
                  {duration.days}
                  <span className="font-normal text-[#A1A1AA] mr-1">d</span>
                  {duration.hours}
                  <span className="font-normal text-[#A1A1AA]">h</span>
                </>
              ) : (
                <>
                  {duration.hours}
                  <span className="font-normal text-[#A1A1AA] mr-1">h</span>
                  {duration.minutes}
                  <span className="font-normal text-[#A1A1AA]">m</span>
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="font-mono-num text-[9.5px] font-medium tracking-[0.12em] uppercase text-[#71717A]">
                AIRPORTS
              </div>
              <div className="mt-1 font-display text-[21px] font-bold leading-none tracking-tight text-[#F5F5F7] tabular-nums">
                {analytics.uniqueAirports}
              </div>
            </div>

            <div>
              <div className="font-mono-num text-[9.5px] font-medium tracking-[0.12em] uppercase text-[#71717A]">
                AIRLINES
              </div>
              <div className="mt-1 font-display text-[21px] font-bold leading-none tracking-tight text-[#F5F5F7] tabular-nums">
                {analytics.airlineStats.length}
              </div>
            </div>
          </div>
        </div>

        {/* Pure Static Display of Circular Country Flags + Region Count */}
        {flagList.length > 0 ? (
          <div className="mt-5 pt-4 border-t border-white/[0.07] flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center -space-x-1.5 gap-y-1.5 min-w-0">
              {flagList.map((c) => (
                <span
                  key={c.countryCode}
                  className="inline-block rounded-full ring-2 ring-[#111116]"
                >
                  <CircularFlag countryCode={c.countryCode} size={26} />
                </span>
              ))}
            </div>

            <span className="font-mono-num text-[10px] tracking-[0.1em] uppercase text-[#71717A] shrink-0">
              {flagList.length} {flagList.length === 1 ? 'REGION' : 'REGIONS'}
            </span>
          </div>
        ) : (
          <div className="mt-5 pt-4 border-t border-white/[0.07] flex items-center justify-between text-[11px] text-[#71717A]">
            <span>No flown flights yet</span>
            {upcomingCount > 0 && (
              <span className="font-mono-num text-[10px] tracking-[0.08em] uppercase text-[#52525B]">
                {upcomingCount} UPCOMING
              </span>
            )}
          </div>
        )}
        </div>
      </section>

      {/* ==================== COMPACT SWITCHABLE BREAKDOWN (AIRLINES / AIRPORTS) ==================== */}
      {analytics.totalFlights > 0 && (
        <section className="space-y-2.5 pb-4">
          <div className="flex items-center justify-between px-0.5">
            <div className="inline-flex items-center rounded-lg bg-[#141418] p-0.5 ring-1 ring-white/[0.07]">
              <button
                type="button"
                onClick={() => setListTab('airlines')}
                className={`rounded-md px-2.5 py-1 font-mono-num text-[11px] font-medium tracking-wide transition ${
                  listTab === 'airlines'
                    ? 'bg-white/[0.13] text-[#F5F5F7]'
                    : 'text-[#71717A] hover:text-[#D4D4D8]'
                }`}
              >
                AIRLINES · {analytics.airlineStats.length}
              </button>
              <button
                type="button"
                onClick={() => setListTab('airports')}
                className={`rounded-md px-2.5 py-1 font-mono-num text-[11px] font-medium tracking-wide transition ${
                  listTab === 'airports'
                    ? 'bg-white/[0.13] text-[#F5F5F7]'
                    : 'text-[#71717A] hover:text-[#D4D4D8]'
                }`}
              >
                AIRPORTS · {analytics.airportStats.length}
              </button>
            </div>
          </div>

          {listTab === 'airlines' ? (
            <div className="overflow-hidden rounded-2xl bg-[#131317] ring-1 ring-white/[0.07] divide-y divide-white/[0.055]">
              {analytics.airlineStats.map((item) => {
                const pct = Math.max(8, Math.round((item.count / maxAirlineCount) * 100));
                return (
                  <div key={item.airline.code} className="px-4 py-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-medium text-[#F5F5F7] truncate">
                          {item.airline.name}
                        </span>
                        <AllianceLogo alliance={item.airline.alliance} size={15} />
                      </div>
                      <span className="font-mono-num text-[#A1A1AA] shrink-0 whitespace-nowrap">
                        {item.count}×
                      </span>
                    </div>
                    <div className="mt-1.5 h-[2px] w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${pct}%`,
                          background: getAllianceBarBackground(item.airline.alliance),
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl bg-[#131317] ring-1 ring-white/[0.07] divide-y divide-white/[0.055]">
              {analytics.airportStats.map((stat) => {
                const pct = Math.max(8, Math.round((stat.total / maxAirportTotal) * 100));
                return (
                  <div key={stat.airport.iata} className="px-4 py-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono-num text-[11.5px] font-semibold tracking-[0.04em] text-[#A1A1AA] w-[32px] shrink-0">
                          {stat.airport.iata}
                        </span>
                        <span className="font-medium text-[#F5F5F7] truncate">
                          {stat.airport.name.replace(/(国际)?机场$/, '')}
                        </span>
                      </div>
                      <span className="font-mono-num text-[#A1A1AA] shrink-0 whitespace-nowrap">
                        {stat.total}×
                      </span>
                    </div>
                    <div className="mt-1.5 h-[2px] w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-[#E4E4E7]"
                        style={{ width: `${pct}%`, opacity: 0.6 }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
