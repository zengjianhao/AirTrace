import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileJson,
  RefreshCw,
  Trash2,
  Unlink,
  Upload,
  X,
} from 'lucide-react';
import type { Airport, FlightRecord } from '../types/flight';
import type { NotionSyncConfig, NotionSyncResult } from '../utils/notionSync';
import { exportFlightsToCsv, parseTabularFlights } from '../utils/parser';
import { createFlightId } from '../utils/storage';

export type ImportModalTab = 'import' | 'notion' | 'backup';

interface ImportExportModalProps {
  isOpen: boolean;
  initialTab?: ImportModalTab;
  existingFlights: FlightRecord[];
  customAirports: Airport[];
  notionSyncConfig: NotionSyncConfig | null;
  isSyncingNotion: boolean;
  onClose: () => void;
  onImportRecords: (records: Omit<FlightRecord, 'id'>[]) => void;
  onReplaceAllFlights: (records: FlightRecord[]) => void;
  onClearAllFlights: () => void;
  onSyncNotion: (
    config: Pick<NotionSyncConfig, 'workerUrl' | 'syncKey'>
  ) => Promise<NotionSyncResult>;
  onDisconnectNotion: () => void;
}

const SAMPLE_PASTE = `CA1501\t北京首都\t上海虹桥\t中国国航\t2025年4月12日
NH920\t上海浦东\t东京成田\t全日空\t2025年7月18日
CX888\t香港\t纽约肯尼迪\t国泰航空\t2025年10月3日`;

function normalizeImportedJson(parsed: unknown): FlightRecord[] {
  if (!Array.isArray(parsed)) {
    throw new Error('JSON root must be an array of flight objects');
  }
  const normalized: FlightRecord[] = [];
  for (const item of parsed) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Partial<FlightRecord>;
    if (
      typeof rec.flightNumber !== 'string' ||
      typeof rec.date !== 'string' ||
      typeof rec.departureIata !== 'string' ||
      typeof rec.arrivalIata !== 'string'
    ) {
      continue;
    }
    normalized.push({
      id: typeof rec.id === 'string' && rec.id.trim() ? rec.id : createFlightId(),
      flightNumber: rec.flightNumber.trim().toUpperCase(),
      date: rec.date.trim(),
      departureIata: rec.departureIata.trim().toUpperCase(),
      arrivalIata: rec.arrivalIata.trim().toUpperCase(),
      airlineCode: (rec.airlineCode ?? '').trim().toUpperCase(),
      airlineName: typeof rec.airlineName === 'string' ? rec.airlineName : undefined,
      departureTime: typeof rec.departureTime === 'string' ? rec.departureTime : undefined,
      arrivalTime: typeof rec.arrivalTime === 'string' ? rec.arrivalTime : undefined,
      aircraft: typeof rec.aircraft === 'string' ? rec.aircraft : undefined,
      seat: typeof rec.seat === 'string' ? rec.seat : undefined,
      cabin: rec.cabin,
      notes: typeof rec.notes === 'string' ? rec.notes : undefined,
    });
  }
  if (normalized.length === 0) {
    throw new Error('No valid flight records found in JSON');
  }
  return normalized;
}

function formatSyncTimestamp(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export const ImportExportModal: React.FC<ImportExportModalProps> = ({
  isOpen,
  initialTab = 'import',
  existingFlights,
  customAirports,
  notionSyncConfig,
  isSyncingNotion,
  onClose,
  onImportRecords,
  onReplaceAllFlights,
  onClearAllFlights,
  onSyncNotion,
  onDisconnectNotion,
}) => {
  const [tab, setTab] = useState<ImportModalTab>(initialTab);
  const [rawText, setRawText] = useState('');
  const [skipDuplicates, setSkipDuplicates] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  // Notion Sync form fields
  const [workerUrl, setWorkerUrl] = useState(notionSyncConfig?.workerUrl ?? '');
  const [syncKey, setSyncKey] = useState(notionSyncConfig?.syncKey ?? '');
  const [showKey, setShowKey] = useState(false);
  const [skippedRows, setSkippedRows] = useState<
    Array<{ label: string; reason: string }>
  >([]);

  useEffect(() => {
    if (!isOpen) return;
    setTab(initialTab);
    setStatusMsg(null);
    setErrorMsg(null);
    setConfirmClear(false);
    setSkippedRows([]);
    setWorkerUrl(notionSyncConfig?.workerUrl ?? '');
    setSyncKey(notionSyncConfig?.syncKey ?? '');
    setShowKey(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, initialTab, notionSyncConfig, onClose]);

  const parsedRows = useMemo(
    () => parseTabularFlights(rawText, customAirports),
    [rawText, customAirports]
  );

  const existingSignatures = useMemo(() => {
    return new Set(
      existingFlights.map(
        (f) => `${f.flightNumber.toUpperCase()}|${f.date}|${f.departureIata}|${f.arrivalIata}`
      )
    );
  }, [existingFlights]);

  const validRows = useMemo(() => {
    return parsedRows
      .filter((r): r is Required<Pick<typeof r, 'record'>> & typeof r => Boolean(r.record))
      .map((r) => {
        const sig = `${r.record.flightNumber}|${r.record.date}|${r.record.departureIata}|${r.record.arrivalIata}`;
        return { ...r, isDuplicate: existingSignatures.has(sig) };
      });
  }, [parsedRows, existingSignatures]);

  const errorRows = useMemo(() => parsedRows.filter((r) => Boolean(r.error)), [parsedRows]);

  const importableRecords = useMemo(() => {
    return validRows
      .filter((r) => (!skipDuplicates ? true : !r.isDuplicate))
      .map((r) => r.record);
  }, [validRows, skipDuplicates]);

  if (!isOpen) return null;

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleJsonUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    closeOnSuccess: boolean
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const normalized = normalizeImportedJson(parsed);
        onReplaceAllFlights(normalized);
        setErrorMsg(null);
        setStatusMsg(`Imported ${normalized.length} flights`);
        if (closeOnSuccess) {
          onClose();
        }
      } catch (err) {
        setStatusMsg(null);
        setErrorMsg(
          `Import failed: ${err instanceof Error ? err.message : 'Invalid JSON format'}`
        );
      }
    };
    reader.readAsText(file);
  };

  const handleNotionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    setSkippedRows([]);
    try {
      const result = await onSyncNotion({ workerUrl, syncKey });
      setSkippedRows(result.skipped);
      setStatusMsg(
        result.skipped.length > 0
          ? `Synced ${result.flights.length} flights (${result.skipped.length} skipped)`
          : `Synced ${result.flights.length} flights from Notion`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Notion sync failed');
    }
  };

  const switchTab = (next: ImportModalTab) => {
    setTab(next);
    setErrorMsg(null);
    setStatusMsg(null);
    setConfirmClear(false);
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
        aria-label="Import & Sync"
        className="w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-[20px] bg-[#151519] p-6"
        style={{
          boxShadow: '0 0 0 1px rgba(255,255,255,0.11), 0 28px 70px -16px rgba(0,0,0,0.9)',
        }}
      >
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.07]">
          <h2 className="text-base font-semibold text-[#F5F5F7]">Import & Sync</h2>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#A1A1AA] transition hover:bg-white/[0.08] hover:text-[#F5F5F7]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 inline-flex rounded-xl bg-[#0B0B0E] p-1 ring-1 ring-white/[0.08]">
          <button
            type="button"
            onClick={() => switchTab('import')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              tab === 'import'
                ? 'bg-white/[0.12] text-[#F5F5F7]'
                : 'text-[#71717A] hover:text-[#D4D4D8]'
            }`}
          >
            Import JSON / CSV
          </button>
          <button
            type="button"
            onClick={() => switchTab('notion')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              tab === 'notion'
                ? 'bg-white/[0.12] text-[#F5F5F7]'
                : 'text-[#71717A] hover:text-[#D4D4D8]'
            }`}
          >
            <span>Notion Sync</span>
            {notionSyncConfig && (
              <span className="h-1.5 w-1.5 rounded-full bg-[#30D158]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => switchTab('backup')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              tab === 'backup'
                ? 'bg-white/[0.12] text-[#F5F5F7]'
                : 'text-[#71717A] hover:text-[#D4D4D8]'
            }`}
          >
            Backup
          </button>
        </div>

        {tab === 'import' ? (
          <div className="mt-4 space-y-4">
            {/* Direct 1-click JSON Upload */}
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-[#0B0B0E] px-4 py-3.5 ring-1 ring-white/[0.09] transition hover:bg-white/[0.04] hover:ring-white/[0.18]">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-[#E4E4E7]">
                  <FileJson className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#F5F5F7]">
                    Upload Airtrace JSON
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#71717A] truncate">
                    Select an exported .json file to load your flight log immediately
                  </div>
                </div>
              </div>
              <span className="shrink-0 rounded-lg bg-[#F5F5F7] px-3 py-1.5 text-[11px] font-semibold text-black">
                Choose File
              </span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={(e) => handleJsonUpload(e, true)}
                className="hidden"
              />
            </label>

            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.14em] text-[#52525B]">
              <span className="h-px flex-1 bg-white/[0.07]" />
              <span>or paste table / csv</span>
              <span className="h-px flex-1 bg-white/[0.07]" />
            </div>

            <div className="flex items-center justify-between text-xs text-[#71717A]">
              <span>Paste rows from Notion, Excel, or CSV (auto-matches airports & dates)</span>
              <button
                type="button"
                onClick={() => setRawText(SAMPLE_PASTE)}
                className="text-[#E4E4E7] hover:text-white hover:underline underline-offset-4 shrink-0 ml-2"
              >
                Load sample
              </button>
            </div>

            <textarea
              rows={5}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder={`CA1501\t北京首都\t上海虹桥\t中国国航\t2025年4月12日`}
              className="w-full rounded-xl bg-[#0B0B0E] p-3 font-mono-num text-xs leading-relaxed text-[#F5F5F7] placeholder-[#52525B] ring-1 ring-white/[0.09] outline-none focus:ring-white/30"
            />

            {parsedRows.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1 text-[#30D158]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Parsed {validRows.length}
                    </span>
                    {errorRows.length > 0 && (
                      <span className="inline-flex items-center gap-1 text-[#FF453A]">
                        <AlertCircle className="h-3.5 w-3.5" />
                        Failed {errorRows.length}
                      </span>
                    )}
                  </div>
                  <label className="inline-flex items-center gap-1.5 text-[#A1A1AA] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={skipDuplicates}
                      onChange={(e) => setSkipDuplicates(e.target.checked)}
                      className="accent-[#F5F5F7]"
                    />
                    <span>Skip duplicates</span>
                  </label>
                </div>

                <div className="max-h-40 overflow-y-auto rounded-xl bg-[#0B0B0E] ring-1 ring-white/[0.07] divide-y divide-white/[0.05]">
                  {validRows.map((row) => (
                    <div
                      key={`${row.lineNumber}-${row.record.flightNumber}`}
                      className="flex items-center justify-between gap-2 px-3 py-2 text-xs font-mono-num"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="font-semibold text-[#F5F5F7]">
                          {row.record.flightNumber}
                        </span>
                        <span className="text-[#D4D4D8]">
                          {row.record.departureIata} → {row.record.arrivalIata}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[#71717A]">{row.record.date}</span>
                        {row.isDuplicate && (
                          <span className="text-[10px] text-[#71717A]">Duplicate</span>
                        )}
                      </div>
                    </div>
                  ))}
                  {errorRows.map((err) => (
                    <div
                      key={`err-${err.lineNumber}`}
                      className="px-3 py-2 text-xs text-[#FF6961]"
                    >
                      Line {err.lineNumber}: {err.error}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl bg-[#FF453A]/15 px-3 py-2 text-xs text-[#FF6961]">
                {errorMsg}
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
                type="button"
                disabled={importableRecords.length === 0}
                onClick={() => {
                  onImportRecords(importableRecords);
                  setRawText('');
                  onClose();
                }}
                className="rounded-xl bg-[#F5F5F7] px-5 py-2 text-xs font-semibold text-black transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Import {importableRecords.length}
              </button>
            </div>
          </div>
        ) : tab === 'notion' ? (
          <form onSubmit={handleNotionSubmit} className="mt-4 space-y-4">
            <div className="rounded-2xl bg-[#0B0B0E] p-4 ring-1 ring-white/[0.07] space-y-3.5">
              <div>
                <label className="block text-[11px] font-medium text-[#A1A1AA] mb-1.5">
                  Cloudflare Worker URL
                </label>
                <input
                  type="url"
                  required
                  value={workerUrl}
                  onChange={(e) => setWorkerUrl(e.target.value)}
                  placeholder="https://airtrace-notion-sync.your-subdomain.workers.dev"
                  className="w-full rounded-xl bg-[#141418] px-3 py-2 font-mono-num text-xs text-[#F5F5F7] placeholder-[#52525B] ring-1 ring-white/[0.09] outline-none transition focus:ring-white/30"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#A1A1AA] mb-1.5">
                  Access Key
                </label>
                <div className="relative">
                  <input
                    type={showKey ? 'text' : 'password'}
                    required
                    value={syncKey}
                    onChange={(e) => setSyncKey(e.target.value)}
                    placeholder="Your private SYNC_KEY"
                    className="w-full rounded-xl bg-[#141418] pl-3 pr-9 py-2 font-mono-num text-xs text-[#F5F5F7] placeholder-[#52525B] ring-1 ring-white/[0.09] outline-none transition focus:ring-white/30"
                  />
                  <button
                    type="button"
                    aria-label={showKey ? 'Hide access key' : 'Show access key'}
                    onClick={() => setShowKey((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#D4D4D8]"
                  >
                    {showKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px] text-[#71717A]">
                <span>Stored only in this browser. Syncs read-only on page load.</span>
                {notionSyncConfig?.lastSyncedAt && (
                  <span className="font-mono-num shrink-0 text-[#A1A1AA]">
                    Last: {formatSyncTimestamp(notionSyncConfig.lastSyncedAt)}
                  </span>
                )}
              </div>
            </div>

            {statusMsg && (
              <div className="rounded-xl bg-[#30D158]/15 px-3 py-2 text-xs text-[#30D158]">
                {statusMsg}
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl bg-[#FF453A]/15 px-3 py-2 text-xs text-[#FF6961]">
                {errorMsg}
              </div>
            )}

            {skippedRows.length > 0 && (
              <div className="max-h-32 overflow-y-auto rounded-xl bg-[#0B0B0E] p-3 ring-1 ring-white/[0.07] space-y-1 text-xs">
                <div className="text-[11px] font-medium text-[#A1A1AA]">Skipped rows</div>
                {skippedRows.map((item, idx) => (
                  <div key={idx} className="font-mono-num text-[11px] text-[#FF6961]">
                    {item.label}: {item.reason}
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/[0.07]">
              <div>
                {notionSyncConfig && (
                  <button
                    type="button"
                    disabled={isSyncingNotion}
                    onClick={() => {
                      onDisconnectNotion();
                      setWorkerUrl('');
                      setSyncKey('');
                      setSkippedRows([]);
                      setStatusMsg('Disconnected Notion Sync on this browser');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-[#A1A1AA] transition hover:bg-white/[0.06] hover:text-[#FF6961] disabled:opacity-40"
                  >
                    <Unlink className="h-3.5 w-3.5" />
                    <span>Disconnect</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl px-4 py-2 text-xs font-medium text-[#A1A1AA] transition hover:bg-white/[0.06] hover:text-[#F5F5F7]"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={isSyncingNotion || !workerUrl.trim() || !syncKey.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5F5F7] px-4 py-2 text-xs font-semibold text-black transition hover:bg-white active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${isSyncingNotion ? 'animate-spin' : ''}`}
                  />
                  <span>
                    {isSyncingNotion
                      ? 'Syncing...'
                      : notionSyncConfig
                        ? 'Sync Now'
                        : 'Connect & Sync'}
                  </span>
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="mt-5 space-y-2.5">
            <div className="overflow-hidden rounded-2xl bg-[#0B0B0E] ring-1 ring-white/[0.07] divide-y divide-white/[0.06]">
              <button
                type="button"
                disabled={existingFlights.length === 0}
                onClick={() =>
                  downloadFile(
                    JSON.stringify(existingFlights, null, 2),
                    `airtrace-${new Date().toISOString().slice(0, 10)}.json`,
                    'application/json'
                  )
                }
                className="flex w-full items-center justify-between px-4 py-3.5 text-left transition hover:bg-white/[0.03] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <div>
                  <div className="text-sm font-medium text-[#F5F5F7]">Export JSON</div>
                  <div className="text-xs text-[#71717A]">{existingFlights.length} flights</div>
                </div>
                <Download className="h-4 w-4 text-[#A1A1AA]" />
              </button>

              <button
                type="button"
                disabled={existingFlights.length === 0}
                onClick={() =>
                  downloadFile(
                    exportFlightsToCsv(existingFlights),
                    `airtrace-${new Date().toISOString().slice(0, 10)}.csv`,
                    'text/csv;charset=utf-8'
                  )
                }
                className="flex w-full items-center justify-between px-4 py-3.5 text-left transition hover:bg-white/[0.03] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <div>
                  <div className="text-sm font-medium text-[#F5F5F7]">Export CSV</div>
                  <div className="text-xs text-[#71717A]">Compatible with Notion & Excel</div>
                </div>
                <Download className="h-4 w-4 text-[#A1A1AA]" />
              </button>

              <label className="flex w-full cursor-pointer items-center justify-between px-4 py-3.5 transition hover:bg-white/[0.03]">
                <div>
                  <div className="text-sm font-medium text-[#F5F5F7]">Restore from JSON</div>
                  <div className="text-xs text-[#71717A]">Replaces current local records</div>
                </div>
                <Upload className="h-4 w-4 text-[#A1A1AA]" />
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={(e) => handleJsonUpload(e, false)}
                  className="hidden"
                />
              </label>

              {existingFlights.length > 0 && (
                <div className="flex w-full items-center justify-between px-4 py-3.5">
                  <div>
                    <div className="text-sm font-medium text-[#F5F5F7]">Clear Local Flights</div>
                    <div className="text-xs text-[#71717A]">
                      Remove all {existingFlights.length} flights from this browser
                    </div>
                  </div>
                  {confirmClear ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onClearAllFlights();
                          setConfirmClear(false);
                          setStatusMsg('Cleared all local flights');
                        }}
                        className="rounded-lg bg-[#FF453A]/20 px-2.5 py-1 text-[11px] font-semibold text-[#FF6961] ring-1 ring-[#FF453A]/35 transition hover:bg-[#FF453A]/30"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClear(false)}
                        className="rounded-lg px-2 py-1 text-[11px] text-[#A1A1AA] transition hover:bg-white/[0.08] hover:text-[#F5F5F7]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmClear(true)}
                      aria-label="Clear local flights"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#A1A1AA] transition hover:bg-[#FF453A]/15 hover:text-[#FF453A]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {statusMsg && (
              <div className="rounded-xl bg-[#30D158]/15 px-3 py-2 text-xs text-[#30D158]">
                {statusMsg}
              </div>
            )}
            {errorMsg && (
              <div className="rounded-xl bg-[#FF453A]/15 px-3 py-2 text-xs text-[#FF6961]">
                {errorMsg}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
