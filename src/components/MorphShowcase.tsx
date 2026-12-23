import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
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

      const isCompact = winW < 1024;
      const clipX = isCompact ? lerp(0, 14, p) : lerp(0, 29, p);
      const clipY = isCompact ? lerp(21, 0, p) : lerp(11, 0, p);
      const radius = lerp(20, 36, p);

      const tiltX = prefersReduced ? 0 : Math.sin(p * Math.PI) * 7;
      const tiltY = prefersReduced ? 0 : Math.sin(p * Math.PI) * -5;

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
      const phoneFade = clamp01((p - 0.38) / 0.28);

      if (cinema) {
        cinema.style.opacity = `${(1 - phoneFade).toFixed(3)}`;
        cinema.style.transform = `scale(${lerp(1, 0.94, phoneFade).toFixed(3)})`;
      }
      if (phone) {
        phone.style.opacity = `${phoneFade.toFixed(3)}`;
        phone.style.pointerEvents = phoneFade > 0.65 ? 'auto' : 'none';
        phone.style.transform = `scale(${lerp(0.94, 1, phoneFade).toFixed(3)})`;
      }

      if (scrubRef.current) {
        scrubRef.current.style.transform = `scaleX(${Math.min(1, 0.2 + p * 0.8).toFixed(3)})`;
      }

      const featureP = prefersReduced ? 1 : clamp01((p - 0.44) / 0.32);
      const offset = (1 - featureP) * 26;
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
        <div className="mx-auto mb-5 max-w-2xl text-center">
          <h2
            className="text-[clamp(1.65rem,3.2vw,2.5rem)] font-extrabold leading-tight tracking-[-0.025em] text-[#F5F5F7]"
            style={{ textWrap: 'balance' }}
          >
            Built for widescreen. Made for your phone.
          </h2>
          <p className="mt-1.5 text-sm text-[#8E8E93]">Scroll to transition from cinema view into the Android app.</p>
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

          {/* Fixed-geometry compositor morph stage */}
          <div className="morph-stage h-[440px] w-[320px] shrink-0 sm:h-[490px] sm:w-[460px] lg:h-[510px] lg:w-[660px]">
            <div ref={surfaceRef} className="morph-device-surface border-0 shadow-none">
              {/* Widescreen Cinema View */}
              <div ref={cinemaRef} className="absolute inset-0 flex flex-col justify-between bg-[#0a0a0f]">
                <img
                  src={heroArt}
                  alt={heroItem.title}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-black/65" />

                <div className="relative z-10 flex items-center justify-between px-5 pt-24 pb-4 lg:pt-18">
                  <div className="inline-flex items-center gap-2">
                    <HovieLogo sizeClass="hovie-logo-morph" />
                    <span className="font-display text-lg leading-none tracking-[0.14em] text-[#E50914]">HOVIE</span>
                  </div>
                  <span className="text-[11px] font-semibold tracking-wider text-white/85">
                    {heroItem.quality}
                  </span>
                </div>

                <div className="relative z-10 px-5 pb-24 lg:pb-18">
                  <p className="text-[11px] font-semibold tracking-wider text-[#E50914]">
                    {heroItem.genre} &middot; {heroItem.year}
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-[#F5F5F7] sm:text-xl">{heroItem.title}</p>
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                    <div
                      ref={scrubRef}
                      className="h-full w-full origin-left rounded-full bg-[#E50914]"
                      style={{ transform: 'scaleX(0.2)' }}
                    />
                  </div>
                </div>
              </div>

              {/* Android Phone View */}
              <div
                ref={phoneRef}
                className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#060609] opacity-0"
              >
                <div className="flex h-full w-[224px] flex-col justify-between sm:w-[320px] lg:w-[272px]">
                  <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
                    <div className="inline-flex items-center gap-1.5">
                      <HovieLogo sizeClass="hovie-logo-morph" />
                      <span className="font-display text-lg leading-none tracking-[0.14em] text-[#E50914]">
                        HOVIE
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-[#A1A1AA]">4K</span>
                  </div>

                  <div className="grid flex-1 grid-cols-2 gap-2.5 overflow-hidden p-3">
                    {phoneMinis.map(({ item, src }) => (
                      <div key={item.id} className="overflow-hidden rounded-lg border border-white/10 bg-[#111116]">
                        <img
                          src={src}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-white/10 bg-black/90 px-3.5 py-3.5">
                    <div className="mb-2.5 flex items-center justify-between text-[11px] font-medium text-[#A1A1AA]">
                      <span>Ready offline</span>
                      <span className="text-[#F5F5F7]">No ads</span>
                    </div>
                    <button
                      type="button"
                      onClick={onDownloadClick}
                      className="btn-crimson h-10 w-full text-xs whitespace-nowrap"
                    >
                      <Download className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                      <span>Download APK</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Synced glass bezel & ambient glow hugging the morphing viewport */}
            <div
              ref={bezelRef}
              aria-hidden="true"
              className="pointer-events-none absolute z-20 border-2 border-white/20 shadow-[0_36px_90px_rgba(0,0,0,0.92),0_0_64px_rgba(229,9,20,0.16)]"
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
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-medium text-[#A1A1AA] lg:hidden">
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
