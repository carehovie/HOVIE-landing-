import { useEffect, useRef, useState } from 'react';
import { Check, Download, X } from 'lucide-react';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../services/firebase';
import { fetchUpdateConfig, isValidHttpUrl, type UpdateConfig } from '../services/updateConfig';
import { HovieLogo } from './HovieLogo';

const NATIVE_AD_SCRIPT_SRC = 'https://bicea.org/21/7c49f3d1db864ccc9ebda5bd611fd903';
const NATIVE_AD_CONTAINER_ID = 'container-7c49f3d1db864ccc9ebda5bd611fd903';
const COUNTDOWN_SECONDS = 15;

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
    // Graceful no-op; 'Download Now' fallback button remains visible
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
  const adWrapperRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'counting' | 'ready' | 'missing'>('idle');
  const [secondsLeft, setSecondsLeft] = useState(COUNTDOWN_SECONDS);
  const [activeConfig, setActiveConfig] = useState<UpdateConfig>(updateConfig);

  useEffect(() => {
    setActiveConfig(updateConfig);
  }, [updateConfig]);

  // Inject Adsterra Native Banner inside the modal via useEffect when modal is open
  useEffect(() => {
    if (!open) return;
    const wrapper = adWrapperRef.current;
    if (!wrapper) return;

    const existing = wrapper.querySelector<HTMLScriptElement>(`script[src="${NATIVE_AD_SCRIPT_SRC}"]`);
    if (!existing) {
      const script = document.createElement('script');
      script.async = true;
      script.setAttribute('fetchpriority', 'high');
      script.setAttribute('data-cfasync', 'false');
      script.src = NATIVE_AD_SCRIPT_SRC;
      wrapper.appendChild(script);
    }

    return () => {
      const scripts = wrapper.querySelectorAll<HTMLScriptElement>(`script[src="${NATIVE_AD_SCRIPT_SRC}"]`);
      scripts.forEach((s) => s.remove());
      const container = document.getElementById(NATIVE_AD_CONTAINER_ID);
      if (container) {
        container.innerHTML = '';
      }
    };
  }, [open]);

  // Fetch latest /update.json and run 15-second countdown
  useEffect(() => {
    if (!open) {
      setStatus('idle');
      setSecondsLeft(COUNTDOWN_SECONDS);
      return;
    }

    closeBtnRef.current?.focus();
    setStatus('loading');
    setSecondsLeft(COUNTDOWN_SECONDS);

    let cancelled = false;
    let intervalId: number | null = null;

    fetchUpdateConfig().then((latest) => {
      if (cancelled) return;
      setActiveConfig(latest);
      onConfigUpdate(latest);

      if (!latest.downloadUrl || !isValidHttpUrl(latest.downloadUrl)) {
        setStatus('missing');
        return;
      }

      setStatus('counting');
      let remaining = COUNTDOWN_SECONDS;
      setSecondsLeft(remaining);

      intervalId = window.setInterval(() => {
        remaining -= 1;
        setSecondsLeft(Math.max(0, remaining));
        if (remaining <= 0) {
          if (intervalId) window.clearInterval(intervalId);
          setStatus('ready');
          triggerDirectApkDownload(latest.downloadUrl, latest.fileName);
          logDownloadEvent(latest.fileName);
          onDownloadComplete(latest.fileName);
        }
      }, 1000);
    });

    return () => {
      cancelled = true;
      if (intervalId) window.clearInterval(intervalId);
    };
  }, [open, onConfigUpdate, onDownloadComplete]);

  const fileName = activeConfig.fileName || 'Hovie.apk';
  const hasUrl = Boolean(activeConfig.downloadUrl && isValidHttpUrl(activeConfig.downloadUrl));
  const done = status === 'ready';
  const missing = status === 'missing';
  const progress = done
    ? 100
    : status === 'counting'
      ? Math.round(((COUNTDOWN_SECONDS - secondsLeft) / COUNTDOWN_SECONDS) * 100)
      : 0;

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
      <div className="modal-panel relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/10 bg-[#0a0a0f] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.92)] sm:p-6">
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

          <h3 id="download-modal-title" className="font-display text-3xl leading-none tracking-[0.2em] text-[#F5F5F7]">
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
                Add your direct <code className="text-[#E50914]">apk_url</code> or{' '}
                <code className="text-[#E50914]">downloadUrl</code> inside{' '}
                <code className="text-[#F5F5F7]">public/update.json</code> to enable instant downloads.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#F5F5F7]">
                  {done && <Check className="h-3.5 w-3.5 shrink-0 text-[#E50914]" strokeWidth={2.6} aria-hidden="true" />}
                  <span className="truncate">
                    {done
                      ? `Download started (${fileName})`
                      : status === 'loading'
                        ? 'Checking latest update...'
                        : `Preparing your download... ${secondsLeft}s`}
                  </span>
                </span>
                <span className="shrink-0 font-bold text-[#E50914] tabular-nums">
                  {done ? 'Ready' : `${secondsLeft}s`}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[#E50914] transition-all duration-500 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </>
          )}
        </div>

        {/* Adsterra Native Banner inside the modal */}
        <div
          ref={adWrapperRef}
          className="mt-5 flex min-h-[96px] w-full items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-black/40 p-2"
          aria-label="Sponsored advertisement"
        >
          <div id={NATIVE_AD_CONTAINER_ID} className="flex w-full justify-center" />
        </div>

        {/* Download CTA: disabled during 15s countdown, enabled 'Download Now' fallback once timer reaches 0 */}
        {!missing && (
          <div className="mt-5">
            {done && hasUrl ? (
              <a
                href={activeConfig.downloadUrl}
                download={fileName}
                rel="noopener noreferrer"
                onClick={() => logDownloadEvent(fileName)}
                className="btn-crimson h-11 w-full text-sm whitespace-nowrap"
              >
                <Download className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                <span>Download Now</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="inline-flex h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-6 text-sm font-semibold text-[#8E8E93] opacity-70 whitespace-nowrap"
              >
                <Download className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                <span>
                  {status === 'loading' ? 'Checking update...' : `Download Now (${secondsLeft}s)`}
                </span>
              </button>
            )}
          </div>
        )}

        <div className="mt-5 space-y-2.5 border-t border-white/10 pt-4 text-left text-xs text-[#A1A1AA]">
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
        </div>
      </div>
    </div>
  );
}
