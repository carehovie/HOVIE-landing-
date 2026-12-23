interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  return (
    <div className={`toast-container ${message ? 'is-visible' : ''}`} role="status" aria-live="polite">
      <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#111116]/95 px-5 py-2.5 text-xs font-semibold tracking-wide text-[#F5F5F7] shadow-2xl backdrop-blur-md">
        <span className="text-[#E50914]" aria-hidden="true">
          &bull;
        </span>
        <span className="whitespace-nowrap">{message ?? ''}</span>
      </div>
    </div>
  );
}
