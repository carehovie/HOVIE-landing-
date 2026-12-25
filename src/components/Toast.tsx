interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  return (
    <div
      className={`toast-container bottom-[74px] sm:bottom-6 ${message ? 'is-visible' : ''}`}
      role="status"
      aria-live="polite"
    >
      <div className="inline-flex max-w-[calc(100vw-2rem)] items-center gap-2.5 rounded-full border border-white/15 bg-[#111116]/95 px-4 py-2.5 text-xs font-semibold tracking-wide text-[#F5F5F7] shadow-2xl backdrop-blur-md sm:px-5">
        <span className="shrink-0 text-[#E50914]" aria-hidden="true">
          &bull;
        </span>
        <span className="truncate">{message ?? ''}</span>
      </div>
    </div>
  );
}
