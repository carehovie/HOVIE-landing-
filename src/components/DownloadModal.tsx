import { useEffect, useRef, useState } from 'react';
import { Check, Download, ExternalLink, X } from 'lucide-react';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../services/firebase';
import { fetchUpdateConfig, isValidHttpUrl, type UpdateConfig } from '../services/updateConfig';
import { HovieLogo } from './HovieLogo';

interface DownloadModalProps {
  open: boolean;
  updateConfig: UpdateConfig;
  onConfigUpdate: (config: UpdateConfig) => void;
  onClose: () => void;
  onDownloadComplete: (fileName: string) => void;
}

function triggerDirectApkDownload(url: string, fileName: string) {
  try {
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();
  } catch {
    // Graceful no-op; direct anchor link remains available below
  }
}

async function logDownloadEvent(fileName: string) {
  try {
    const id = 'dl_' + Math.random().toString(36).substring(2, 11) + '_' + Date.now();
    await addDoc(collection(db, 'downloads'), {
      id,
      fileName: fileName.slice(0, 128),
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent.slice(0, 256),
    });
  } catch (err) {
    console.error('Failed to log download:', err);
  }
}

export function DownloadModal({
  open,
  updateConfig,
  onConfigUpdate,
  onClose,
  onDownloadComplete,
}: DownloadModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'missing'>('idle');
  const [progress, setProgress] = useState(0);
  const [activeConfig, setActiveConfig] = useState<UpdateConfig>(updateConfig);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    setActiveConfig(updateConfig);
  }, [updateConfig]);

  useEffect(() => {
    if (!open) {
      setStatus('idle');
      setProgress(0);
      return;
    }

    closeBtnRef.current?.focus();
    setStatus('loading');
    setProgress(12);

    let cancelled = false;
    let timer: number | null = null;

    fetchUpdateConfig().then((latest) => {
      if (cancelled) return;
      setActiveConfig(latest);
      onConfigUpdate(latest);

      if (!latest.downloadUrl || !isValidHttpUrl(latest.downloadUrl)) {
        setStatus('missing');
        setProgress(0);
        return;
      }

      let current = 20;
      setProgress(current);
      timer = window.setInterval(() => {
        current = Math.min(100, current + Math.floor(Math.random() * 18 + 16));
        setProgress(current);
        if (current >= 100) {
          if (timer) window.clearInterval(timer);
          setStatus('ready');
          triggerDirectApkDownload(latest.downloadUrl, latest.fileName);
          logDownloadEvent(latest.fileName);
          onDownloadComplete(latest.fileName);
        }
      }, 110);
    });

    return () => {
      cancelled = true;
      if (timer) window.clearInterval(timer);
    };
  }, [open, runId, onConfigUpdate, onDownloadComplete]);

  const fileName = activeConfig.fileName || 'Hovie.apk';
  const hasUrl = Boolean(activeConfig.downloadUrl && isValidHttpUrl(activeConfig.downloadUrl));
  const done = status === 'ready';
  const missing = status === 'missing';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-modal-title"
      className={`smooth-modal fixed inset-0 z-[105] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md ${
        open ? 'is-open' : ''
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel relative w-full max-w-sm overflow-hidden rounded-2xl border border-white/15 bg-[#111116] p-6 shadow-2xl">
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close download dialog"
          className="absolute right-3.5 top-3.5 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#E50914]"
        >
          <X className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="relative mb-3 flex items-center justify-center">
            <div className="logo-radial-glow" />
            <HovieLogo sizeClass="hovie-logo-modal" />
          </div>

          <h3 id="download-modal-title" className="font-display text-3xl leading-none tracking-[0.18em] text-[#F5F5F7]">
            HOVIE
          </h3>
          <p className="mt-2 text-xs font-medium text-[#A1A1AA]">
            {activeConfig.versionName ? `${activeConfig.versionName} · ` : ''}No subscription &middot; No ads
          </p>
        </div>

        <div className="mt-5">
          {missing ? (
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5 text-center">
              <p className="text-xs font-semibold text-[#F5F5F7]">APK link not configured yet</p>
              <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                Add your direct <code className="text-[#E50914]">downloadUrl</code> inside{' '}
                <code className="text-[#F5F5F7]">public/update.json</code> to enable instant downloads.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#F5F5F7]">
                  {done && <Check className="h-3.5 w-3.5 text-[#E50914]" strokeWidth={2.6} aria-hidden="true" />}
                  <span className="truncate">{done ? 'Download started' : `Preparing ${fileName}`}</span>
                </span>
                <span className="font-bold text-[#E50914] tabular-nums">{progress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[#E50914] transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </>
          )}
        </div>

        <div className="mt-5 space-y-3 border-t border-white/10 pt-4 text-left text-xs text-[#A1A1AA]">
          <div className="flex items-start gap-2.5">
            <span className="font-display text-sm leading-none text-[#E50914] tabular-nums">01</span>
            <p>
              Allow <span className="font-semibold text-[#F5F5F7]">Unknown Sources</span> in Android settings.
            </p>
          </div>
          <div className="flex items-start gap-2.5">
            <span className="font-display text-sm leading-none text-[#E50914] tabular-nums">02</span>
            <p>
              Open <span className="font-semibold text-[#F5F5F7]">{fileName}</span> to install.
            </p>
          </div>
          <div className="flex items-start gap-2.5">
            <span className="font-display text-sm leading-none text-[#E50914] tabular-nums">03</span>
            <p>Launch HOVIE and stream with no sign-up and no ads.</p>
          </div>
        </div>

        {done && hasUrl && (
          <div className="mt-5 flex flex-col gap-2">
            <a
              href={activeConfig.downloadUrl}
              download={fileName}
              rel="noopener noreferrer"
              className="btn-crimson h-10 w-full text-xs whitespace-nowrap"
            >
              <ExternalLink className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
              <span>Direct download link</span>
            </a>
            <button
              type="button"
              onClick={() => setRunId((n) => n + 1)}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 text-xs font-semibold text-[#F5F5F7] transition hover:border-white/30 hover:bg-white/10 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
              <span>Check &amp; download again</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
