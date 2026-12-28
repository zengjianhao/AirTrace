import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Plus, RefreshCw, Search, Upload, X } from 'lucide-react';
import { FlightCard } from './components/FlightCard';
import { FlightFormModal } from './components/FlightFormModal';
import { FlightMap } from './components/FlightMap';
import { ImportExportModal } from './components/ImportExportModal';
import type { ImportModalTab } from './components/ImportExportModal';
import { PassportExportModal } from './components/PassportExportModal';
import { PassportPanel } from './components/PassportPanel';
import type {
  ActiveView,
  Airport,
  EnrichedFlight,
  FlightRecord,
} from './types/flight';
import { computeFlightAnalytics, enrichFlights } from './utils/flightMath';
import {
  clearNotionSyncConfig,
  fetchNotionFlights,
  loadNotionSyncConfig,
  normalizeWorkerUrl,
  saveNotionSyncConfig,
} from './utils/notionSync';
import type { NotionSyncConfig, NotionSyncResult } from './utils/notionSync';
import {
  createFlightId,
  loadCustomAirports,
  loadFlights,
  saveFlights,
} from './utils/storage';

export function App() {
  const [records, setRecords] = useState<FlightRecord[]>(() => loadFlights());
  const [customAirports] = useState<Airport[]>(() => loadCustomAirports());

  const [activeView, setActiveView] = useState<ActiveView>('map');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [selectedFlightId, setSelectedFlightId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const flightListRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const globeRotationRef = useRef<[number, number] | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingFlight, setEditingFlight] = useState<EnrichedFlight | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [importInitialTab, setImportInitialTab] = useState<ImportModalTab>('import');
  const [exportOpen, setExportOpen] = useState(false);
  const [exportGlobeRotation, setExportGlobeRotation] = useState<[number, number] | null>(null);

  const [notionSyncConfig, setNotionSyncConfig] = useState<NotionSyncConfig | null>(() =>
    loadNotionSyncConfig()
  );
  const [isSyncingNotion, setIsSyncingNotion] = useState(false);
  const didAutoSyncRef = useRef(false);

  useEffect(() => {
    saveFlights(records);
  }, [records]);

  const allEnriched = useMemo(
    () => enrichFlights(records, customAirports),
    [records, customAirports]
  );

  const availableYears = useMemo(() => {
    const years = new Set<string>();
    for (const f of allEnriched) {
      years.add(f.date.slice(0, 4));
    }
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [allEnriched]);

  const yearScopedFlights = useMemo(() => {
    if (yearFilter === 'all') return allEnriched;
    return allEnriched.filter((f) => f.date.slice(0, 4) === yearFilter);
  }, [allEnriched, yearFilter]);

  const passportFlights = useMemo(
    () => yearScopedFlights.filter((f) => f.status !== 'upcoming'),
    [yearScopedFlights]
  );

  const passportAnalytics = useMemo(
    () => computeFlightAnalytics(passportFlights),
    [passportFlights]
  );

  const yearUpcomingCount = yearScopedFlights.length - passportFlights.length;

  const filteredFlights = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return yearScopedFlights;

    return yearScopedFlights.filter((f) => {
      const hay = [
        f.flightNumber,
        f.departure.iata,
        f.departure.name,
        f.departure.city,
        f.departure.cityEn,
        f.arrival.iata,
        f.arrival.name,
        f.arrival.city,
        f.arrival.cityEn,
        f.airline.name,
        f.airline.nameEn,
        f.airline.code,
        f.aircraft ?? '',
        f.notes ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [yearScopedFlights, searchQuery]);

  const { upcomingFlights, pastFlights } = useMemo(() => {
    const orderIndex = new Map(records.map((r, i) => [r.id, i]));
    const upcoming: EnrichedFlight[] = [];
    const past: EnrichedFlight[] = [];
    for (const f of filteredFlights) {
      if (f.status === 'upcoming' || f.status === 'today') {
        upcoming.push(f);
      } else {
        past.push(f);
      }
    }
    upcoming.sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        (orderIndex.get(a.id) ?? 0) - (orderIndex.get(b.id) ?? 0)
    );
    past.sort(
      (a, b) =>
        b.date.localeCompare(a.date) ||
        (orderIndex.get(b.id) ?? 0) - (orderIndex.get(a.id) ?? 0)
    );
    return { upcomingFlights: upcoming, pastFlights: past };
  }, [filteredFlights, records]);

  const analytics = useMemo(
    () => computeFlightAnalytics(filteredFlights),
    [filteredFlights]
  );

  // Flights view shows both flown + upcoming arcs; Passport view strictly shows flown arcs
  const mapFlights = activeView === 'report' ? passportFlights : filteredFlights;
  const mapAnalytics = activeView === 'report' ? passportAnalytics : analytics;

  useEffect(() => {
    if (selectedFlightId && !mapFlights.some((f) => f.id === selectedFlightId)) {
      setSelectedFlightId(null);
    }
  }, [mapFlights, selectedFlightId]);

  useEffect(() => {
    if (activeView !== 'map' || !selectedFlightId || !flightListRef.current) return;
    const target = flightListRef.current.querySelector<HTMLElement>(
      `[data-flight-id="${CSS.escape(selectedFlightId)}"]`
    );
    target?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [selectedFlightId, activeView]);

  // Global keyboard shortcuts: Esc to deselect flight, Cmd/Ctrl+K or / to focus search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (formOpen || importOpen || exportOpen) return;

      const target = e.target as HTMLElement | null;
      const isEditingField =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        Boolean(target?.isContentEditable);

      if (e.key === 'Escape') {
        if (selectedFlightId) {
          setSelectedFlightId(null);
        } else if (isEditingField && target === searchInputRef.current) {
          searchInputRef.current?.blur();
        }
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (activeView !== 'map') {
          setActiveView('map');
          window.requestAnimationFrame(() => searchInputRef.current?.focus());
        } else {
          searchInputRef.current?.focus();
          searchInputRef.current?.select();
        }
        return;
      }

      if (e.key === '/' && !isEditingField && activeView === 'map') {
        e.preventDefault();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (formOpen || importOpen || exportOpen) return;
      if (e.key !== '/' || activeView !== 'map') return;
      const target = e.target as HTMLElement | null;
      const isEditingField =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        Boolean(target?.isContentEditable);
      if (!isEditingField) {
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [formOpen, importOpen, exportOpen, selectedFlightId, activeView]);

  const handleSaveFlight = (record: Omit<FlightRecord, 'id'>, existingId?: string) => {
    if (existingId) {
      setRecords((prev) =>
        prev.map((item) => (item.id === existingId ? { ...record, id: existingId } : item))
      );
      setSelectedFlightId(existingId);
    } else {
      const id = createFlightId();
      setRecords((prev) => [...prev, { ...record, id }]);
      setSelectedFlightId(id);
    }
  };

  const handleDeleteFlight = (flight: EnrichedFlight) => {
    setRecords((prev) => prev.filter((item) => item.id !== flight.id));
    if (selectedFlightId === flight.id) setSelectedFlightId(null);
  };

  const handleImportRecords = (incoming: Omit<FlightRecord, 'id'>[]) => {
    const withIds: FlightRecord[] = incoming.map((r) => ({
      ...r,
      id: createFlightId(),
    }));
    setRecords((prev) => [...prev, ...withIds]);
  };

  const handleSyncNotion = useCallback(
    async (
      cfg: Pick<NotionSyncConfig, 'workerUrl' | 'syncKey'>
    ): Promise<NotionSyncResult> => {
      setIsSyncingNotion(true);
      try {
        const result = await fetchNotionFlights(cfg, customAirports);
        const saved: NotionSyncConfig = {
          workerUrl: normalizeWorkerUrl(cfg.workerUrl),
          syncKey: cfg.syncKey.trim(),
          lastSyncedAt: result.syncedAt,
        };
        saveNotionSyncConfig(saved);
        setNotionSyncConfig(saved);
        setRecords(result.flights);
        return result;
      } finally {
        setIsSyncingNotion(false);
      }
    },
    [customAirports]
  );

  const handleDisconnectNotion = useCallback(() => {
    clearNotionSyncConfig();
    setNotionSyncConfig(null);
  }, []);

  // Silent background refresh on startup when Notion Sync is configured on this browser
  useEffect(() => {
    if (didAutoSyncRef.current || !notionSyncConfig) return;
    didAutoSyncRef.current = true;
    handleSyncNotion(notionSyncConfig).catch(() => {
      // Keep cached flights cleanly if offline or Worker is unreachable
    });
  }, [notionSyncConfig, handleSyncNotion]);

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-black text-[#F5F5F7]">
      {/* ==================== RESTRAINED TOP BAR (48px) ==================== */}
      <header className="z-30 flex h-12 shrink-0 items-center justify-between gap-4 border-b border-white/[0.07] bg-[#08080A] px-4">
        <div className="flex items-center gap-4">
          <span className="font-display text-[15px] font-semibold tracking-tight text-[#F5F5F7]">
            Airtrace
          </span>

          <nav className="inline-flex items-center rounded-lg bg-[#151519] p-0.5 ring-1 ring-white/[0.07]">
            <button
              type="button"
              onClick={() => setActiveView('map')}
              className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                activeView === 'map'
                  ? 'bg-white/[0.13] text-[#F5F5F7]'
                  : 'text-[#71717A] hover:text-[#D4D4D8]'
              }`}
            >
              Flights
            </button>
            <button
              type="button"
              onClick={() => setActiveView('report')}
              className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                activeView === 'report'
                  ? 'bg-white/[0.13] text-[#F5F5F7]'
                  : 'text-[#71717A] hover:text-[#D4D4D8]'
              }`}
            >
              Passport
            </button>
          </nav>
        </div>

        {/* Center: Year Filter */}
        <div className="hidden md:inline-flex items-center rounded-lg bg-[#151519] p-0.5 ring-1 ring-white/[0.07] max-w-[440px] overflow-x-auto">
          <button
            type="button"
            onClick={() => setYearFilter('all')}
            className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition ${
              yearFilter === 'all'
                ? 'bg-white/[0.13] text-[#F5F5F7]'
                : 'text-[#71717A] hover:text-[#D4D4D8]'
            }`}
          >
            All
          </button>
          {availableYears.map((yr) => (
            <button
              key={yr}
              type="button"
              onClick={() => setYearFilter(yr)}
              className={`shrink-0 rounded-md px-2 py-1 font-mono-num text-xs font-medium transition ${
                yearFilter === yr
                  ? 'bg-white/[0.13] text-[#F5F5F7]'
                  : 'text-[#71717A] hover:text-[#D4D4D8]'
              }`}
            >
              {yr}
            </button>
          ))}
        </div>

        {/* Right: Narrow-Screen Year Selector + Quiet Actions */}
        <div className="flex items-center gap-2">
          <div className="relative md:hidden">
            <select
              aria-label="Filter by year"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="appearance-none rounded-lg bg-[#151519] pl-2.5 pr-6 py-1 font-mono-num text-xs font-medium text-[#F5F5F7] ring-1 ring-white/[0.07] outline-none focus:ring-white/[0.22] [color-scheme:dark]"
            >
              <option value="all">All</option>
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-[#71717A]" />
          </div>

          {notionSyncConfig && (
            <button
              type="button"
              disabled={isSyncingNotion}
              onClick={() => {
                handleSyncNotion(notionSyncConfig).catch(() => {
                  setImportInitialTab('notion');
                  setImportOpen(true);
                });
              }}
              title="Sync from Notion"
              aria-label="Sync from Notion"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#A1A1AA] transition hover:bg-white/[0.07] hover:text-[#F5F5F7] disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isSyncingNotion ? 'animate-spin' : ''}`} />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setImportInitialTab('import');
              setImportOpen(true);
            }}
            title="Import / Sync"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#A1A1AA] transition hover:bg-white/[0.07] hover:text-[#F5F5F7]"
          >
            <Upload className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Import</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingFlight(null);
              setFormOpen(true);
            }}
            aria-label="Add flight"
            className="inline-flex h-8 w-8 sm:w-auto sm:px-3 items-center justify-center gap-1 rounded-full bg-[#F5F5F7] text-xs font-semibold text-black transition hover:bg-white active:scale-95"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            <span className="hidden sm:inline">Add</span>
          </button>
        </div>
      </header>

      {/* ==================== UNIFIED WORKSPACE: FIXED-WIDTH SIDEBAR + PERSISTENT BIG GLOBE ==================== */}
      <main className="flex flex-1 flex-col-reverse lg:flex-row min-h-0 overflow-hidden">
        <aside className="flex w-full lg:w-[396px] xl:w-[408px] shrink-0 flex-col border-t lg:border-t-0 lg:border-r border-white/[0.07] bg-[#0A0A0D] min-h-0 max-h-[50vh] lg:max-h-none">
          {activeView === 'map' ? (
            <>
              <div className="shrink-0 px-4 py-3 border-b border-white/[0.06]">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#52525B]" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search flights, cities, airports"
                    className="w-full rounded-xl bg-[#141418] pl-8 pr-7 py-2 text-xs text-[#F5F5F7] placeholder-[#52525B] ring-1 ring-white/[0.06] outline-none transition focus:ring-white/[0.18]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#F5F5F7]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div ref={flightListRef} className="flex-1 overflow-y-scroll pl-4 pr-[11px] py-3.5 space-y-5">
                {records.length === 0 ? (
                  <div className="flex h-full min-h-[260px] flex-col items-center justify-center px-6 text-center">
                    <p className="text-sm font-medium text-[#F5F5F7]">No flights yet</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#71717A]">
                      Add your first flight or upload a saved Airtrace JSON file to light up your globe.
                    </p>
                    <div className="mt-5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingFlight(null);
                          setFormOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F7] px-3.5 py-1.5 text-xs font-semibold text-black transition hover:bg-white"
                      >
                        <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                        <span>Add Flight</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setImportInitialTab('import');
                          setImportOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] px-3.5 py-1.5 text-xs font-medium text-[#E4E4E7] ring-1 ring-white/[0.09] transition hover:bg-white/[0.12] hover:text-white"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>Import / Sync</span>
                      </button>
                    </div>
                  </div>
                ) : filteredFlights.length === 0 ? (
                  <div className="py-12 text-center">
                    <p className="text-xs text-[#71717A]">No matching flights</p>
                    {(yearFilter !== 'all' || searchQuery) && (
                      <button
                        type="button"
                        onClick={() => {
                          setYearFilter('all');
                          setSearchQuery('');
                        }}
                        className="mt-2 text-xs text-[#E4E4E7] hover:text-white hover:underline underline-offset-4"
                      >
                        Reset filters
                      </button>
                    )}
                  </div>
                ) : (
                  <>
                    {upcomingFlights.length > 0 && (
                      <section className="space-y-2">
                        <div className="flex items-center justify-between px-1">
                          <h2 className="font-mono-num text-[10.5px] font-medium tracking-[0.12em] uppercase text-[#71717A]">
                            UPCOMING
                          </h2>
                          <span className="font-mono-num text-[11px] text-[#52525B]">
                            {upcomingFlights.length}
                          </span>
                        </div>
                        <div className="space-y-2">
                          {upcomingFlights.map((flight) => (
                            <FlightCard
                              key={flight.id}
                              flight={flight}
                              isSelected={selectedFlightId === flight.id}
                              onSelect={() =>
                                setSelectedFlightId((prev) =>
                                  prev === flight.id ? null : flight.id
                                )
                              }
                            />
                          ))}
                        </div>
                      </section>
                    )}

                    {pastFlights.length > 0 && (
                      <section className="space-y-2">
                        <div className="flex items-center justify-between px-1">
                          <h2 className="font-mono-num text-[10.5px] font-medium tracking-[0.12em] uppercase text-[#71717A]">
                            PAST
                          </h2>
                          <span className="font-mono-num text-[11px] text-[#52525B]">
                            {pastFlights.length}
                          </span>
                        </div>
                        <div className="space-y-2">
                          {pastFlights.map((flight) => (
                            <FlightCard
                              key={flight.id}
                              flight={flight}
                              isSelected={selectedFlightId === flight.id}
                              onSelect={() =>
                                setSelectedFlightId((prev) =>
                                  prev === flight.id ? null : flight.id
                                )
                              }
                            />
                          ))}
                        </div>
                      </section>
                    )}
                  </>
                )}
              </div>
            </>
          ) : (
            <PassportPanel
              analytics={passportAnalytics}
              upcomingCount={yearUpcomingCount}
              onExportPoster={() => {
                setExportGlobeRotation(
                  globeRotationRef.current ? [...globeRotationRef.current] : null
                );
                setExportOpen(true);
              }}
            />
          )}
        </aside>

        {/* RIGHT STAGE: Persistent Full-Bleed 3D Globe / 2D Map */}
        <div className="relative flex-1 min-w-0 min-h-[360px] lg:min-h-0 bg-black overflow-hidden">
          <FlightMap
            flights={mapFlights}
            analytics={mapAnalytics}
            selectedFlightId={selectedFlightId}
            globeRotationRef={globeRotationRef}
            onSelectFlight={setSelectedFlightId}
            onEditFlight={(flight) => {
              setEditingFlight(flight);
              setFormOpen(true);
            }}
            onDeleteFlight={handleDeleteFlight}
          />
        </div>
      </main>

      <FlightFormModal
        isOpen={formOpen}
        editingFlight={editingFlight}
        customAirports={customAirports}
        onClose={() => {
          setFormOpen(false);
          setEditingFlight(null);
        }}
        onSave={handleSaveFlight}
      />

      <ImportExportModal
        isOpen={importOpen}
        initialTab={importInitialTab}
        existingFlights={records}
        customAirports={customAirports}
        notionSyncConfig={notionSyncConfig}
        isSyncingNotion={isSyncingNotion}
        onClose={() => setImportOpen(false)}
        onImportRecords={handleImportRecords}
        onReplaceAllFlights={(next) => setRecords(next)}
        onClearAllFlights={() => {
          setRecords([]);
          setSelectedFlightId(null);
          setYearFilter('all');
        }}
        onSyncNotion={handleSyncNotion}
        onDisconnectNotion={handleDisconnectNotion}
      />

      <PassportExportModal
        isOpen={exportOpen}
        flights={passportFlights}
        analytics={passportAnalytics}
        yearFilter={yearFilter}
        initialGlobeRotation={exportGlobeRotation}
        onClose={() => setExportOpen(false)}
      />
    </div>
  );
}

export default App;
