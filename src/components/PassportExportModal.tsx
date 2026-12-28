import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, X } from 'lucide-react';
import type { EnrichedFlight, FlightAnalytics } from '../types/flight';
import { computeGlobeFocus } from '../utils/globeRender';

interface PassportExportModalProps {
  isOpen: boolean;
  flights: EnrichedFlight[];
  analytics: FlightAnalytics;
  yearFilter: string;
  initialGlobeRotation?: [number, number] | null;
  onClose: () => void;
}

function anglesDiffer(a: [number, number], b: [number, number]): boolean {
  let dLon = ((a[0] - b[0] + 540) % 360) - 180;
  if (dLon < -180) dLon += 360;
  return Math.abs(dLon) > 2 || Math.abs(a[1] - b[1]) > 2;
}

export const PassportExportModal: React.FC<PassportExportModalProps> = ({
  isOpen,
  flights,
  analytics,
  yearFilter,
  initialGlobeRotation,
  onClose,
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [pngBlob, setPngBlob] = useState<Blob | null>(null);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [useDefaultAngle, setUseDefaultAngle] = useState(false);

  const canCopyImage =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.clipboard?.write) &&
    typeof ClipboardItem !== 'undefined';

  const defaultRotation = useMemo<[number, number]>(() => {
    const pts: [number, number][] = analytics.airportStats.map((s) => [
      s.airport.lon,
      s.airport.lat,
    ]);
    return computeGlobeFocus(pts).rotation;
  }, [analytics.airportStats]);

  const hasCustomRotation = Boolean(
    initialGlobeRotation && anglesDiffer(initialGlobeRotation, defaultRotation)
  );

  const activeRotation =
    !useDefaultAngle && initialGlobeRotation ? initialGlobeRotation : undefined;

  useEffect(() => {
    if (isOpen) {
      setUseDefaultAngle(false);
    }
  }, [isOpen, initialGlobeRotation]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setRendering(true);
    setError(null);
    setCopied(false);

    import('../utils/exportPassportPoster')
      .then(({ renderPassportPosterBlob }) =>
        renderPassportPosterBlob({
          flights,
          analytics,
          yearFilter,
          globeRotation: activeRotation,
        })
      )
      .then(({ blob, dataUrl }) => {
        if (!cancelled) {
          setPngBlob(blob);
          setPreviewUrl(dataUrl);
          setRendering(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to render poster');
          setRendering(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, flights, analytics, yearFilter, activeRotation]);

  if (!isOpen) return null;

  const filename =
    yearFilter === 'all'
      ? 'airtrace-passport-all-time.png'
      : `airtrace-passport-${yearFilter}.png`;

  const handleDownload = () => {
    if (!pngBlob) return;
    const url = URL.createObjectURL(pngBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    if (!pngBlob || !canCopyImage) return;
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': pngBlob }),
      ]);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback silently if browser blocks clipboard write
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Export Passport Poster"
        className="w-full max-w-[440px] rounded-[22px] bg-[#151519] p-5"
        style={{
          boxShadow:
            '0 0 0 1px rgba(255,255,255,0.11), 0 32px 80px -16px rgba(0,0,0,0.92)',
        }}
      >
        <div className="flex items-center justify-between pb-3.5 border-b border-white/[0.07]">
          <div>
            <h2 className="text-sm font-semibold text-[#F5F5F7]">
              Export Passport Poster
            </h2>
            <p className="mt-0.5 font-mono-num text-[11px] text-[#71717A]">
              2400 × 3200 PNG · {yearFilter === 'all' ? 'ALL-TIME' : yearFilter}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#A1A1AA] transition hover:bg-white/[0.08] hover:text-[#F5F5F7]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Crisp 3:4 Poster Preview */}
        <div className="mt-4 flex items-center justify-center">
          <div className="relative w-full max-w-[336px] aspect-[3/4] overflow-hidden rounded-2xl bg-[#090A0D] ring-1 ring-white/[0.12]">
            {rendering ? (
              <div className="flex h-full w-full items-center justify-center">
                <span className="font-mono-num text-xs text-[#71717A]">
                  Rendering high-res PNG...
                </span>
              </div>
            ) : error ? (
              <div className="flex h-full w-full items-center justify-center px-4 text-center text-xs text-[#FF6961]">
                {error}
              </div>
            ) : previewUrl ? (
              <img
                src={previewUrl}
                alt="Airtrace Passport Poster Preview"
                className="block h-full w-full object-contain"
              />
            ) : null}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 pt-3.5 border-t border-white/[0.07]">
          <div>
            {hasCustomRotation && !useDefaultAngle && (
              <button
                type="button"
                disabled={rendering}
                onClick={() => setUseDefaultAngle(true)}
                className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[#A1A1AA] transition hover:bg-white/[0.06] hover:text-[#F5F5F7] disabled:opacity-40"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset angle</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {canCopyImage && (
              <button
                type="button"
                disabled={!pngBlob || rendering}
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.07] px-3.5 py-2 text-xs font-medium text-[#E4E4E7] ring-1 ring-white/[0.09] transition hover:bg-white/[0.12] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#30D158]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              disabled={!pngBlob || rendering}
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5F5F7] px-4 py-2 text-xs font-semibold text-black transition hover:bg-white active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download PNG</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
