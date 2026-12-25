import { Download } from 'lucide-react';
import type { UpdateConfig } from '../services/updateConfig';
import { HovieLogo } from './HovieLogo';

interface AppStoreCardProps {
  updateConfig: UpdateConfig;
  onDownloadClick: () => void;
}

const SPECS = [
  { label: 'Category', value: 'Entertainment' },
  { label: 'Price', value: 'Free' },
  { label: 'Subscription', value: 'None' },
  { label: 'Ads', value: 'No Ads' },
  { label: 'Quality', value: '4K HDR' },
];

export function AppStoreCard({ updateConfig, onDownloadClick }: AppStoreCardProps) {
  return (
    <section
      id="top"
      className="relative z-10 w-full px-4 pt-24 pb-5 sm:px-6 sm:pt-28 sm:pb-7 lg:px-8"
      aria-label="HOVIE App Overview"
    >
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto mb-8 max-w-3xl text-center sm:mb-10">
          <div className="mb-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs font-medium tracking-wide text-[#A1A1AA] sm:text-sm">
            <span>Android APK</span>
            <span className="text-white/30" aria-hidden="true">
              &middot;
            </span>
            <span>No subscription required</span>
            <span className="text-white/30" aria-hidden="true">
              &middot;
            </span>
            <span>Zero ads</span>
          </div>

          <h1
            className="text-[clamp(1.85rem,6.8vw,3.45rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#F5F5F7]"
            style={{ textWrap: 'balance' }}
          >
            Cinema in your pocket. <span className="text-[#E50914]">Nothing in the way.</span>
          </h1>
          <p className="mx-auto mt-3.5 max-w-2xl text-[15px] leading-relaxed text-[#A1A1AA] sm:text-base">
            Stream movies, Hindi hits, and global TV series in 4K HDR directly on Android without sign-ups, monthly fees, or ad breaks.
          </p>
        </div>

        <div className="appstore-card p-5 sm:p-7 lg:px-8">
          <div className="appstore-icon-glow" aria-hidden="true" />

          <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
            <div className="flex min-w-0 flex-1 items-center gap-4 sm:gap-5">
              <div className="appstore-squircle h-[82px] w-[82px] shrink-0 sm:h-[98px] sm:w-[98px]">
                <HovieLogo sizeClass="hovie-logo-appstore" />
                <span className="appstore-squircle-sheen" aria-hidden="true" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-extrabold leading-none tracking-[-0.025em] text-[#F5F5F7] sm:text-[28px]">
                    HOVIE
                  </h2>
                  <svg className="h-5 w-5 shrink-0 text-[#E50914]" viewBox="0 0 24 24" fill="currentColor" aria-label="Official release">
                    <path d="M12 2.25l2.42 1.85 3.04-.09 1.03 2.86 2.52 1.72-.85 2.92.85 2.92-2.52 1.72-1.03 2.86-3.04-.09L12 21.75l-2.42-1.85-3.04.09-1.03-2.86-2.52-1.72.85-2.92-.85-2.92 2.52-1.72 1.03-2.86 3.04.09L12 2.25z" />
                    <path d="M10.45 15.2l-2.6-2.6 1.25-1.25 1.35 1.35 4.45-4.45 1.25 1.25-5.7 5.7z" fill="#FFFFFF" />
                  </svg>
                </div>
                <p className="mt-1.5 text-sm font-medium text-[#A1A1AA]">Movies &amp; TV Shows</p>
                <p className="mt-2 line-clamp-2 text-[13.5px] leading-snug text-[#D4D4D8] sm:text-[14.5px] lg:line-clamp-1">
                  {updateConfig.fileName}
                  {updateConfig.versionName ? ` (${updateConfig.versionName})` : ''} &middot; {updateConfig.releaseNotes}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-col items-stretch sm:items-center">
              <button
                type="button"
                onClick={onDownloadClick}
                className="btn-crimson h-11 min-w-[152px] px-7 text-sm whitespace-nowrap"
              >
                <Download className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                <span>Download APK</span>
              </button>
              <span className="mt-2 text-center text-xs font-medium text-[#9CA3AF]">Free &middot; Android</span>
            </div>
          </div>

          <div className="relative z-10 my-5 h-px w-full bg-white/[0.08] sm:my-6" aria-hidden="true" />

          <div className="appstore-meta-strip relative z-10" role="list" aria-label="App Specifications">
            {SPECS.map((spec) => (
              <div
                key={spec.label}
                className="appstore-meta-item relative px-2 py-1 text-center sm:min-w-[112px] sm:flex-1 sm:px-4 sm:py-0.5 sm:first:pl-1 sm:last:pr-1"
                role="listitem"
              >
                <span className="block text-[11px] font-medium text-[#8E8E93]">{spec.label}</span>
                <span className="mt-1 block text-xs font-bold tracking-[-0.01em] text-[#F5F5F7] whitespace-nowrap sm:text-sm">
                  {spec.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
