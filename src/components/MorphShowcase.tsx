import { useEffect, useRef, useState } from 'react';
import { Download, Wifi } from 'lucide-react';
import { CATALOG, type CatalogItem } from '../data/catalog';
import { HovieLogo } from './HovieLogo';

interface MorphShowcaseProps {
  onDownloadClick: () => void;
}

const LEFT_FEATURES = [
  { num: '01', title: '4K HDR Playback', desc: 'Sharp cinema streaming tuned for OLED displays.' },
  { num: '02', title: 'Hindi & English', desc: 'Dual-language catalog ready with no regional locks.' },
  { num: '03', title: 'Offline Watch', desc: 'Save favorites directly to Android storage.' },
];

const RIGHT_FEATURES = [
  { num: '04', title: 'No Ads', desc: 'Uninterrupted movies and back-to-back episodes.' },
  { num: '05', title: 'No Subscription', desc: 'Open the app and press play without an account.' },
];

function useResolvedPoster(item: CatalogItem | undefined): string {
  const [src, setSrc] = useState(item?.svgUrl ?? '');

  useEffect(() => {
    if (!item?.remoteUrl) return;
    let cancelled = false;
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.decoding = 'async';
    img.onload = () => {
      if (!cancelled) setSrc(item.remoteUrl);
    };
    img.src = item.remoteUrl;
    return () => {
      cancelled = true;
    };
  }, [item?.remoteUrl]);

  return src;
}

const clamp01 = (v: number) => (Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function MorphShowcase({ onDownloadClick }: MorphShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const bezelRef = useRef<HTMLDivElement>(null);
  const cinemaRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const scrubRef = useRef<HTMLDivElement>(null);
  const leftRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rightRefs = useRef<(HTMLDivElement | null)[]>([]);

  const heroItem = CATALOG.top10[0];
  const mini1 = useResolvedPoster(CATALOG.top10[1]);
  const mini2 = useResolvedPoster(CATALOG.top10[2]);
  const mini3 = useResolvedPoster(CATALOG.top10[3]);
  const mini4 = useResolvedPoster(CATALOG.top10[4]);
  const heroArt = useResolvedPoster(heroItem);
  const phoneMinis = [
    { item: CATALOG.top10[1], src: mini1 },
    { item: CATALOG.top10[2], src: mini2 },
    { item: CATALOG.top10[3], src: mini3 },
    { item: CATALOG.top10[4], src: mini4 },
  ];

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let smoothP = prefersReduced ? 1 : 0;
    let rafId = 0;
    let running = false;

    const applyFrame = () => {
      const section = sectionRef.current;
      const surface = surfaceRef.current;
      if (!section || !surface) {
        running = false;
        return;
      }

      const winH = window.innerHeight || 1;
      const winW = window.innerWidth || 1;
      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - winH);
      const targetP = prefersReduced ? 1 : clamp01(-rect.top / scrollable);
      smoothP = prefersReduced ? 1 : clamp01(lerp(smoothP, targetP, 0.14));
      const p = smoothP;

      const isMobile = winW < 640;
      const isTablet = winW >= 640 && winW < 1024;
      const targetClipX = isMobile ? 16 : isTablet ? 22 : 29;
      const startClipY = isMobile ? 18 : isTablet ? 16 : 11;

      const clipX = lerp(0, targetClipX, p);
      const clipY = lerp(startClipY, 0, p);
      const radius = lerp(18, isMobile ? 28 : 34, p);

      const tiltX = prefersReduced ? 0 : Math.sin(p * Math.PI) * (isMobile ? 4.5 : 6.5);
      const tiltY = prefersReduced ? 0 : Math.sin(p * Math.PI) * (isMobile ? -3 : -4.5);

      surface.style.clipPath = `inset(${clipY.toFixed(2)}% ${clipX.toFixed(2)}% ${clipY.toFixed(2)}% ${clipX.toFixed(2)}% round ${radius.toFixed(1)}px)`;
      surface.style.transform = `perspective(1400px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;

      if (bezelRef.current) {
        bezelRef.current.style.top = `${clipY.toFixed(2)}%`;
        bezelRef.current.style.bottom = `${clipY.toFixed(2)}%`;
        bezelRef.current.style.left = `${clipX.toFixed(2)}%`;
        bezelRef.current.style.right = `${clipX.toFixed(2)}%`;
        bezelRef.current.style.borderRadius = `${radius.toFixed(1)}px`;
        bezelRef.current.style.transform = `perspective(1400px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
      }

      const cinema = cinemaRef.current;
      const phone = phoneRef.current;
      const phoneFade = clamp01((p - 0.36) / 0.28);

      if (cinema) {
        cinema.style.opacity = `${(1 - phoneFade).toFixed(3)}`;
        cinema.style.transform = `scale(${lerp(1, 0.94, phoneFade).toFixed(3)})`;
      }
      if (phone) {
        phone.style.opacity = `${phoneFade.toFixed(3)}`;
        phone.style.pointerEvents = phoneFade > 0.65 ? 'auto' : 'none';
        phone.style.transform = `scale(${lerp(0.95, 1, phoneFade).toFixed(3)})`;
      }

      if (scrubRef.current) {
        scrubRef.current.style.transform = `scaleX(${Math.min(1, 0.2 + p * 0.8).toFixed(3)})`;
      }

      const featureP = prefersReduced ? 1 : clamp01((p - 0.42) / 0.34);
      const offset = (1 - featureP) * 24;
      leftRefs.current.forEach((el) => {
        if (!el) return;
        el.style.opacity = `${featureP.toFixed(3)}`;
        el.style.transform = `translate3d(${(-offset).toFixed(1)}px, 0, 0)`;
      });
      rightRefs.current.forEach((el) => {
        if (!el) return;
        el.style.opacity = `${featureP.toFixed(3)}`;
        el.style.transform = `translate3d(${offset.toFixed(1)}px, 0, 0)`;
      });

      if (!prefersReduced && Math.abs(targetP - smoothP) > 0.001) {
        rafId = window.requestAnimationFrame(applyFrame);
      } else {
        running = false;
      }
    };

    const schedule = () => {
      if (!running) {
        running = true;
        rafId = window.requestAnimationFrame(applyFrame);
      }
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    schedule();

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section id="preview" ref={sectionRef} className="showcase-track relative z-10 scroll-mt-12" aria-label="HOVIE App Preview">
      <div className="showcase-sticky">
        <div className="mx-auto mb-3 max-w-2xl px-2 text-center sm:mb-5">
          <h2
            className="text-[clamp(1.45rem,4.5vw,2.6rem)] font-extrabold leading-[1.1] tracking-[-0.025em] text-[#F5F5F7]"
            style={{ textWrap: 'balance' }}
          >
            Built for widescreen. Made for your phone.
          </h2>
          <p className="mt-1.5 text-xs text-[#8E8E93] sm:text-sm">
            Scroll to transition from cinema view into the Android app.
          </p>
        </div>

        <div className="relative mx-auto flex w-full max-w-6xl items-center justify-center gap-6 lg:gap-10">
          {/* Desktop Left Editorial Features */}
          <div className="hidden w-56 flex-col gap-6 text-right lg:flex">
            {LEFT_FEATURES.map((feat, idx) => (
              <div
                key={feat.num}
                ref={(el) => {
                  leftRefs.current[idx] = el;
                }}
                className="morph-feature-item opacity-0"
              >
                <span className="font-display text-lg tracking-wider text-[#E50914] tabular-nums">{feat.num}</span>
                <h3 className="mt-0.5 text-sm font-bold text-[#F5F5F7]">{feat.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">{feat.desc}</p>
              </div>
            ))}
          </div>

          {/* Fixed-geometry compositor morph stage sized to fit all mobile & desktop heights */}
          <div className="morph-stage h-[min(56dvh,420px)] w-[min(100%,310px)] shrink-0 sm:h-[min(60dvh,490px)] sm:w-[450px] lg:h-[510px] lg:w-[660px]">
            <div ref={surfaceRef} className="morph-device-surface border-0 shadow-none">
              {/* Widescreen Cinema View */}
              <div ref={cinemaRef} className="absolute inset-0 bg-[#0a0a0f]">
                <img
                  src={heroArt}
                  alt={heroItem.title}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-black/65" />

                <div className="absolute inset-x-0 top-[18%] bottom-[18%] z-10 flex flex-col justify-between px-4 py-3.5 sm:top-[16%] sm:bottom-[16%] sm:px-5 sm:py-4 lg:top-[11%] lg:bottom-[11%]">
                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center gap-2">
                      <HovieLogo sizeClass="hovie-logo-morph" />
                      <span className="font-display text-lg leading-none tracking-[0.14em] text-[#E50914]">HOVIE</span>
                    </div>
                    <span className="text-[11px] font-semibold tracking-wider text-white/85">
                      {heroItem.quality}
                    </span>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold tracking-wider text-[#E50914]">
                      {heroItem.genre} &middot; {heroItem.year}
                    </p>
                    <p className="mt-1 truncate text-base font-extrabold text-[#F5F5F7] sm:text-xl">
                      {heroItem.title}
                    </p>
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/20 sm:mt-3">
                      <div
                        ref={scrubRef}
                        className="h-full w-full origin-left rounded-full bg-[#E50914]"
                        style={{ transform: 'scaleX(0.2)' }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Android Phone View — aligned strictly inside the clipped phone screen bounds */}
              <div ref={phoneRef} className="pointer-events-none absolute inset-0 bg-[#060609] opacity-0">
                <div className="absolute inset-y-0 left-[16%] right-[16%] flex flex-col justify-between sm:left-[22%] sm:right-[22%] lg:left-[29%] lg:right-[29%]">
                  {/* Android Phone Status Bar & Camera Punch-Hole */}
                  <div className="relative flex items-center justify-between px-3.5 pt-2.5 pb-1 text-[10px] font-semibold text-white/75">
                    <span className="tabular-nums">9:41</span>
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-white/15 bg-black shadow-inner"
                      aria-hidden="true"
                    />
                    <span className="inline-flex items-center gap-1.5">
                      <Wifi className="h-3 w-3 text-white/80" strokeWidth={2.2} aria-hidden="true" />
                      <span className="inline-block h-2.5 w-4 rounded-[3px] border border-white/50 p-[1px]">
                        <span className="block h-full w-full rounded-[1px] bg-white/85" />
                      </span>
                    </span>
                  </div>

                  {/* App Header */}
                  <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2">
                    <div className="inline-flex items-center gap-1.5">
                      <HovieLogo sizeClass="hovie-logo-morph" />
                      <span className="font-display text-base leading-none tracking-[0.14em] text-[#E50914] sm:text-lg">
                        HOVIE
                      </span>
                    </div>
                    <span className="text-[10px] font-semibold tracking-wider text-[#A1A1AA]">4K HDR</span>
                  </div>

                  {/* 2x2 Catalog Grid */}
                  <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-2 p-2.5 sm:gap-2.5 sm:p-3">
                    {phoneMinis.map(({ item, src }) => (
                      <div key={item.id} className="relative min-h-0 overflow-hidden rounded-lg border border-white/10 bg-[#111116]">
                        <img
                          src={src}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent px-1.5 py-1">
                          <p className="truncate text-[9px] font-bold text-white/95 sm:text-[10px]">{item.title}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Bottom CTA & Android Navigation Gesture Bar */}
                  <div className="border-t border-white/10 bg-black/90 px-3 pt-2.5 pb-2 sm:px-3.5 sm:pt-3">
                    <div className="mb-2 flex items-center justify-between text-[10px] font-medium text-[#A1A1AA] sm:text-[11px]">
                      <span>Ready offline</span>
                      <span className="text-[#F5F5F7]">No ads</span>
                    </div>
                    <button
                      type="button"
                      onClick={onDownloadClick}
                      className="btn-crimson h-9 w-full text-[11px] whitespace-nowrap sm:h-10 sm:text-xs"
                    >
                      <Download className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                      <span>Download APK</span>
                    </button>
                    <div className="mx-auto mt-2 h-1 w-14 rounded-full bg-white/25" aria-hidden="true" />
                  </div>
                </div>
              </div>
            </div>

            {/* Synced outer phone/cinema bezel & ambient glow */}
            <div
              ref={bezelRef}
              aria-hidden="true"
              className="pointer-events-none absolute z-20 border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_32px_90px_rgba(0,0,0,0.92),0_0_64px_rgba(229,9,20,0.18)]"
            />
          </div>

          {/* Desktop Right Editorial Features */}
          <div className="hidden w-56 flex-col gap-6 text-left lg:flex">
            {RIGHT_FEATURES.map((feat, idx) => (
              <div
                key={feat.num}
                ref={(el) => {
                  rightRefs.current[idx] = el;
                }}
                className="morph-feature-item opacity-0"
              >
                <span className="font-display text-lg tracking-wider text-[#E50914] tabular-nums">{feat.num}</span>
                <h3 className="mt-0.5 text-sm font-bold text-[#F5F5F7]">{feat.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile/Tablet concise unboxed feature line */}
        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 px-2 text-center text-[11px] font-medium text-[#A1A1AA] sm:mt-5 sm:gap-x-3 sm:text-xs lg:hidden">
          <span>4K HDR Playback</span>
          <span className="text-white/30" aria-hidden="true">
            &middot;
          </span>
          <span>Hindi &amp; English</span>
          <span className="text-white/30" aria-hidden="true">
            &middot;
          </span>
          <span>Offline Watch</span>
          <span className="text-white/30" aria-hidden="true">
            &middot;
          </span>
          <span>No Ads</span>
        </div>
      </div>
    </section>
  );
}
