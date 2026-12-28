import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, Plane, Search, X } from 'lucide-react';
import { getAirportByIata, searchAirports } from '../data/airports';
import {
  extractAirlineCodeFromFlightNumber,
  resolveAirline,
} from '../data/airlines';
import type { Airport, EnrichedFlight, FlightRecord } from '../types/flight';
import {
  estimateFlightMinutes,
  formatDuration,
  getTodayIso,
  haversineDistanceKm,
} from '../utils/flightMath';

interface FlightFormModalProps {
  isOpen: boolean;
  editingFlight: EnrichedFlight | null;
  customAirports: Airport[];
  onClose: () => void;
  onSave: (record: Omit<FlightRecord, 'id'>, existingId?: string) => void;
}

function formatSelectedAirport(ap: Airport): string {
  return `${ap.iata} · ${ap.name.replace(/(国际)?机场$/, '')}`;
}

const AirportSelector: React.FC<{
  label: string;
  valueIata: string;
  placeholder: string;
  customAirports: Airport[];
  onChange: (iata: string) => void;
}> = ({ label, valueIata, placeholder, customAirports, onChange }) => {
  const selected = getAirportByIata(valueIata, customAirports);
  const [query, setQuery] = useState(selected ? formatSelectedAirport(selected) : '');
  const [open, setOpen] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(0);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ap = getAirportByIata(valueIata, customAirports);
    if (ap) {
      setQuery(formatSelectedAirport(ap));
    } else if (!valueIata) {
      setQuery('');
    }
  }, [valueIata, customAirports]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const trimmedQuery = query.trim();
  const isDisplayingSelected = Boolean(
    selected && query === formatSelectedAirport(selected)
  );
  const shouldSuggest = open && trimmedQuery.length > 0 && !isDisplayingSelected;

  const results = useMemo(
    () => (shouldSuggest ? searchAirports(trimmedQuery, customAirports, 8) : []),
    [shouldSuggest, trimmedQuery, customAirports]
  );

  const pick = (airport: Airport) => {
    onChange(airport.iata);
    setQuery(formatSelectedAirport(airport));
    setOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative min-w-0">
      <label className="block text-[11px] font-medium text-[#A1A1AA] mb-1.5">
        {label}
      </label>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#71717A]" />
        <input
          type="text"
          value={query}
          placeholder={placeholder}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            const hasText = val.trim().length > 0;
            setOpen(hasText);
            setHighlightIdx(0);
            if (!hasText && valueIata) {
              onChange('');
            }
          }}
          onKeyDown={(e) => {
            if (!shouldSuggest) return;
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setHighlightIdx((i) => Math.min(Math.max(0, results.length - 1), i + 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setHighlightIdx((i) => Math.max(0, i - 1));
            } else if (e.key === 'Enter' && results[highlightIdx]) {
              e.preventDefault();
              pick(results[highlightIdx]);
            } else if (e.key === 'Escape') {
              setOpen(false);
            }
          }}
          className="w-full rounded-xl bg-[#0B0B0E] pl-8 pr-3 py-2 text-sm text-[#F5F5F7] placeholder-[#52525B] ring-1 ring-white/[0.09] outline-none transition focus:ring-white/30"
        />
      </div>

      {shouldSuggest && (
        <div
          className="absolute left-0 right-0 top-full z-40 mt-1.5 max-h-52 overflow-y-auto rounded-xl bg-[#1C1C22] p-1"
          style={{
            boxShadow:
              '0 0 0 1px rgba(255,255,255,0.12), 0 18px 36px -8px rgba(0,0,0,0.85)',
          }}
        >
          {results.length === 0 ? (
            <div className="px-3 py-3 text-center text-xs text-[#71717A]">
              No matching airports
            </div>
          ) : (
            results.map((ap, idx) => (
              <button
                key={ap.iata}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(ap);
                }}
                onMouseEnter={() => setHighlightIdx(idx)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                  idx === highlightIdx
                    ? 'bg-white/[0.1] text-[#F5F5F7]'
                    : 'text-[#D4D4D8]'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-medium truncate">
                    {ap.name.replace(/(国际)?机场$/, '')}
                  </div>
                  <div className="text-[11px] text-[#71717A] truncate">
                    {ap.cityEn} · {ap.countryCode}
                  </div>
                </div>
                <span className="font-mono-num text-[11px] font-semibold text-[#E4E4E7] shrink-0">
                  {ap.iata}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export const FlightFormModal: React.FC<FlightFormModalProps> = ({
  isOpen,
  editingFlight,
  customAirports,
  onClose,
  onSave,
}) => {
  const [flightNumber, setFlightNumber] = useState('');
  const [date, setDate] = useState(getTodayIso());
  const [departureIata, setDepartureIata] = useState('');
  const [arrivalIata, setArrivalIata] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingFlight) {
      setFlightNumber(editingFlight.flightNumber);
      setDate(editingFlight.date);
      setDepartureIata(editingFlight.departureIata);
      setArrivalIata(editingFlight.arrivalIata);
    } else {
      setFlightNumber('');
      setDate(getTodayIso());
      setDepartureIata('');
      setArrivalIata('');
    }
    setError(null);
  }, [isOpen, editingFlight]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const inferredCode = extractAirlineCodeFromFlightNumber(flightNumber);
  const resolvedAirline = resolveAirline(
    inferredCode || editingFlight?.airlineCode || '',
    inferredCode ? undefined : editingFlight?.airlineName
  );
  const depAirport = getAirportByIata(departureIata, customAirports);
  const arrAirport = getAirportByIata(arrivalIata, customAirports);

  const previewStats = useMemo(() => {
    if (!depAirport || !arrAirport || depAirport.iata === arrAirport.iata) return null;
    const dist = haversineDistanceKm(
      depAirport.lat,
      depAirport.lon,
      arrAirport.lat,
      arrAirport.lon
    );
    return {
      distanceKm: dist,
      minutes: estimateFlightMinutes(dist),
    };
  }, [depAirport, arrAirport]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fn = flightNumber.trim().toUpperCase().replace(/\s+/g, '');
    if (!fn) {
      setError('Please enter a flight number');
      return;
    }
    if (!date) {
      setError('Please select a date');
      return;
    }
    if (!depAirport || !arrAirport) {
      setError('Please select both departure and arrival airports');
      return;
    }
    if (depAirport.iata === arrAirport.iata) {
      setError('Departure and arrival airports must be different');
      return;
    }

    onSave(
      {
        flightNumber: fn,
        date,
        departureIata: depAirport.iata,
        arrivalIata: arrAirport.iata,
        airlineCode: inferredCode || resolvedAirline.code,
        airlineName: resolvedAirline.name,
        departureTime: editingFlight?.departureTime,
        arrivalTime: editingFlight?.arrivalTime,
        aircraft: editingFlight?.aircraft,
        seat: editingFlight?.seat,
        cabin: editingFlight?.cabin ?? 'economy',
        notes: editingFlight?.notes,
      },
      editingFlight?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={editingFlight ? 'Edit Flight' : 'Add Flight'}
        className="w-full max-w-[500px] overflow-visible rounded-[20px] bg-[#151519] p-6"
        style={{
          boxShadow:
            '0 0 0 1px rgba(255,255,255,0.11), 0 28px 70px -16px rgba(0,0,0,0.9)',
        }}
      >
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.07]">
          <h2 className="text-base font-semibold text-[#F5F5F7]">
            {editingFlight ? `Edit ${editingFlight.flightNumber}` : 'Add Flight'}
          </h2>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#A1A1AA] transition hover:bg-white/[0.08] hover:text-[#F5F5F7]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-medium text-[#A1A1AA] mb-1.5">
                Flight Number
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={flightNumber}
                  onChange={(e) => setFlightNumber(e.target.value.toUpperCase())}
                  placeholder="CA1590"
                  className="w-full rounded-xl bg-[#0B0B0E] px-3 py-2 font-mono-num text-sm font-semibold text-[#F5F5F7] placeholder-[#52525B] ring-1 ring-white/[0.09] outline-none transition focus:ring-white/30"
                  autoFocus
                />
                {inferredCode && (
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-medium text-[#A1A1AA]">
                    {resolvedAirline.name}
                  </span>
                )}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#A1A1AA] mb-1.5">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl bg-[#0B0B0E] px-3 py-2 font-mono-num text-sm text-[#F5F5F7] ring-1 ring-white/[0.09] outline-none transition focus:ring-white/30 [color-scheme:dark]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-2.5">
            <AirportSelector
              label="Departure"
              valueIata={departureIata}
              placeholder="City or airport"
              customAirports={customAirports}
              onChange={setDepartureIata}
            />

            <button
              type="button"
              title="Swap airports"
              aria-label="Swap airports"
              onClick={() => {
                setDepartureIata(arrivalIata);
                setArrivalIata(departureIata);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.05] text-[#A1A1AA] ring-1 ring-white/[0.08] transition hover:bg-white/[0.1] hover:text-[#F5F5F7] mx-auto"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
            </button>

            <AirportSelector
              label="Arrival"
              valueIata={arrivalIata}
              placeholder="City or airport"
              customAirports={customAirports}
              onChange={setArrivalIata}
            />
          </div>

          {previewStats && depAirport && arrAirport && (
            <div className="flex items-center justify-between rounded-xl bg-[#0B0B0E] px-3.5 py-2.5 ring-1 ring-white/[0.07] text-xs">
              <div className="flex items-center gap-2 font-mono-num font-semibold text-[#F5F5F7]">
                <span>{depAirport.iata}</span>
                <Plane className="h-3 w-3 rotate-45 text-[#D4D4D8]" />
                <span>{arrAirport.iata}</span>
              </div>
              <div className="font-mono-num text-[#A1A1AA]">
                {previewStats.distanceKm.toLocaleString()} km ·{' '}
                {formatDuration(previewStats.minutes)}
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-[#FF453A]/15 px-3 py-2 text-xs text-[#FF6961]">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/[0.07]">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-xs font-medium text-[#A1A1AA] transition hover:bg-white/[0.06] hover:text-[#F5F5F7]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#F5F5F7] px-5 py-2 text-xs font-semibold text-black transition hover:bg-white active:scale-[0.98]"
            >
              {editingFlight ? 'Save' : 'Add'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
