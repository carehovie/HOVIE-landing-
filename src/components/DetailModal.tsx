import { useEffect, useRef, useState } from 'react';
import { Download, X } from 'lucide-react';
import type { CatalogItem } from '../data/catalog';

interface DetailModalProps {
  item: CatalogItem | null;
  onClose: () => void;
  onDownload: () => void;
}

export function DetailModal({ item, onClose, onDownload }: DetailModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [artworkSrc, setArtworkSrc] = useState(item?.svgUrl ?? '');

  useEffect(() => {
    if (!item) return;
    setArtworkSrc(item.svgUrl);
    if (!item.remoteUrl) return;
    let cancelled = false;
    const loader = new Image();
    loader.referrerPolicy = 'no-referrer';
    loader.decoding = 'async';
    loader.onload = () => {
      if (!cancelled) setArtworkSrc(item.remoteUrl);
    };
    loader.src = item.remoteUrl;
    return () => {
      cancelled = true;
    };
  }, [item]);

  useEffect(() => {
    if (item) {
      closeBtnRef.current?.focus();
    }
  }, [item]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      className={`smooth-modal fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md ${
        item ? 'is-open' : ''
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel relative w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-[#111116] shadow-2xl">
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close details"
          className="absolute right-3.5 top-3.5 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/75 text-white transition hover:bg-[#E50914]"
        >
          <X className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
        </button>

        {item && (
          <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr]">
            <div className="relative aspect-[2/3] max-h-[300px] w-full overflow-hidden bg-black sm:max-h-none">
              <img
                src={artworkSrc}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-7">
              <div>
                <p className="text-xs font-semibold text-[#E50914]">{item.genre}</p>
                <h3
                  id="detail-modal-title"
                  className="mt-1.5 text-2xl font-extrabold leading-tight tracking-[-0.02em] text-[#F5F5F7]"
                >
                  {item.title}
                </h3>

                <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#A1A1AA]">
                  <span>{item.year}</span>
                  <span className="text-white/25" aria-hidden="true">
                    &middot;
                  </span>
                  <span>{item.runtime}</span>
                  <span className="text-white/25" aria-hidden="true">
                    &middot;
                  </span>
                  <span>{item.language}</span>
                  <span className="text-white/25" aria-hidden="true">
                    &middot;
                  </span>
                  <span className="text-[#F5F5F7]">{item.quality}</span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#D4D4D8]">{item.overview}</p>
              </div>

              <div className="mt-6 border-t border-white/10 pt-5">
                <p className="mb-3 text-xs font-medium text-[#8E8E93]">
                  Included free on HOVIE &middot; No subscription &middot; No ads
                </p>
                <button
                  type="button"
                  onClick={onDownload}
                  className="btn-crimson h-11 w-full text-sm whitespace-nowrap"
                >
                  <Download className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                  <span>Download APK</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
