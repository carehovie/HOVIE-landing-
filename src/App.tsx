import { useCallback, useEffect, useRef, useState } from 'react';
import { LifeBuoy } from 'lucide-react';
import { AdBanner, ExtraAdScript, SocialBarAd } from './components/AdBanner';
import { AppStoreCard } from './components/AppStoreCard';
import { DetailModal } from './components/DetailModal';
import { DownloadModal } from './components/DownloadModal';
import { HovieLogo, HovieLogoDefs } from './components/HovieLogo';
import { IntroOverlay } from './components/IntroOverlay';
import { MorphShowcase } from './components/MorphShowcase';
import { NAV_ITEMS, Navbar } from './components/Navbar';
import { OttMarquee } from './components/OttMarquee';
import { PosterRow } from './components/PosterRow';
import { PrivacyPage } from './components/PrivacyPage';
import { SupportModal } from './components/SupportModal';
import { Toast } from './components/Toast';
import { CATALOG, type CatalogItem } from './data/catalog';
import type { OttPlatform } from './data/ottPlatforms';
import { DEFAULT_UPDATE_CONFIG, fetchUpdateConfig, type UpdateConfig } from './services/updateConfig';

export default function App() {
  const [showPrivacy, setShowPrivacy] = useState(() => window.location.hash === '#privacy');
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [shimmering, setShimmering] = useState(false);
  const [selectedItem, setSelectedItem] = useState<CatalogItem | null>(null);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [updateConfig, setUpdateConfig] = useState<UpdateConfig>(DEFAULT_UPDATE_CONFIG);

  useEffect(() => {
    let active = true;
    fetchUpdateConfig().then((cfg) => {
      if (active) setUpdateConfig(cfg);
    });
    return () => {
      active = false;
    };
  }, []);

  // Sync canonical URL, OpenGraph/Twitter tags, title, and JSON-LD dynamically
  useEffect(() => {
    const canonicalOrigin = window.location.hostname.endsWith('hovie.site')
      ? window.location.origin
      : 'https://hovie.site';
    const baseUrl = canonicalOrigin + (window.location.pathname === '/' ? '/' : window.location.pathname);
    const ogImageUrl = `${canonicalOrigin}/og-image.jpg`;
    const pageTitle = showPrivacy
      ? 'Privacy Policy — HOVIE'
      : 'HOVIE — Free 4K HDR Movies & TV Shows App';
    const pageDescription = showPrivacy
      ? 'Read the HOVIE Privacy Policy. Learn how HOVIE protects your privacy with zero accounts, zero ad trackers, and local-only playback data.'
      : 'Download HOVIE for Android to stream 4K HDR movies, Hindi hits, and global TV shows with zero subscriptions, zero ad breaks, and offline playback.';

    document.title = pageTitle;

    const canonical = document.getElementById('canonical-link') as HTMLLinkElement | null;
    if (canonical) canonical.href = baseUrl;

    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector<HTMLMetaElement>(selector);
      if (el) el.content = content;
    };

    setMeta('meta[name="description"]', pageDescription);
    setMeta('meta[property="og:url"]', baseUrl);
    setMeta('meta[property="og:title"]', pageTitle);
    setMeta('meta[property="og:description"]', pageDescription);
    setMeta('meta[property="og:image"]', ogImageUrl);
    setMeta('meta[name="twitter:title"]', pageTitle);
    setMeta('meta[name="twitter:description"]', pageDescription);
    setMeta('meta[name="twitter:image"]', ogImageUrl);

    const ldNode = document.getElementById('hovie-jsonld');
    if (ldNode?.textContent) {
      try {
        const parsed = JSON.parse(ldNode.textContent) as {
          '@graph'?: Array<Record<string, unknown>>;
        };
        if (Array.isArray(parsed['@graph'])) {
          parsed['@graph'].forEach((entry) => {
            if (entry['@type'] === 'SoftwareApplication') {
              entry.url = baseUrl;
              entry.image = ogImageUrl;
              if (updateConfig.versionName) {
                entry.softwareVersion = updateConfig.versionName;
              }
            } else if (entry['@type'] === 'WebSite') {
              entry.url = baseUrl;
            }
          });
          ldNode.textContent = JSON.stringify(parsed);
        }
      } catch {
        // Keep static JSON-LD intact if parsing fails
      }
    }
  }, [showPrivacy, updateConfig.versionName]);

  const progressBarRef = useRef<HTMLDivElement>(null);
  const savedScrollYRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 3200);
  }, []);

  const triggerSoftRefresh = useCallback(() => {
    setShimmering(false);
    window.requestAnimationFrame(() => {
      setShimmering(true);
      window.setTimeout(() => setShimmering(false), 720);
    });
  }, []);

  const openDownloadModal = useCallback(() => {
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    setSelectedItem(null);
    setSupportOpen(false);
    setDownloadOpen(true);
  }, []);

  const closeDownloadModal = useCallback(() => {
    setDownloadOpen(false);
    lastFocusedRef.current?.focus();
  }, []);

  const openDetailModal = useCallback((item: CatalogItem) => {
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    setSupportOpen(false);
    setSelectedItem(item);
  }, []);

  const closeDetailModal = useCallback(() => {
    setSelectedItem(null);
    lastFocusedRef.current?.focus();
  }, []);

  const openSupportModal = useCallback(() => {
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    setSelectedItem(null);
    setDownloadOpen(false);
    setSupportOpen(true);
  }, []);

  const closeSupportModal = useCallback(() => {
    setSupportOpen(false);
    lastFocusedRef.current?.focus();
  }, []);

  const handleSelectPlatform = useCallback(
    (platform: OttPlatform) => {
      showToast(`${platform.name} — ${platform.tagline} on HOVIE`);
    },
    [showToast]
  );

  const openPrivacy = useCallback(() => {
    savedScrollYRef.current = window.scrollY || window.pageYOffset || 0;
    setShowPrivacy(true);
    if (window.location.hash !== '#privacy') {
      window.history.pushState({ view: 'privacy' }, '', '#privacy');
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const closePrivacy = useCallback(() => {
    setShowPrivacy(false);
    if (window.location.hash === '#privacy') {
      window.history.pushState({ view: 'home' }, '', window.location.pathname + window.location.search);
    }
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: savedScrollYRef.current, behavior: 'instant' as ScrollBehavior });
    });
  }, []);

  // Sync browser back/forward hash navigation
  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#privacy') {
        savedScrollYRef.current = window.scrollY || 0;
        setShowPrivacy(true);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      } else {
        setShowPrivacy(false);
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: savedScrollYRef.current, behavior: 'instant' as ScrollBehavior });
        });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Pause marquees when browser tab is hidden
  useEffect(() => {
    const onVisChange = () => {
      document.body.classList.toggle('tab-hidden', document.hidden);
    };
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  // Body scroll lock for modals
  useEffect(() => {
    document.body.style.overflow = selectedItem || downloadOpen || supportOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedItem, downloadOpen, supportOpen]);

  // Global Escape key handler
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (supportOpen) {
        closeSupportModal();
      } else if (downloadOpen) {
        closeDownloadModal();
      } else if (selectedItem) {
        closeDetailModal();
      } else if (showPrivacy) {
        closePrivacy();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [supportOpen, downloadOpen, selectedItem, showPrivacy, closeSupportModal, closeDownloadModal, closeDetailModal, closePrivacy]);

  // Smooth lerped scroll progress bar + scrolled navbar state
  useEffect(() => {
    let smoothRatio = 0;
    let rafId = 0;
    let running = false;

    const update = () => {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const winH = window.innerHeight || 1;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - winH);
      const targetRatio = Math.max(0, Math.min(1, scrollY / maxScroll));
      smoothRatio += (targetRatio - smoothRatio) * 0.18;

      if (progressBarRef.current && !shimmering) {
        progressBarRef.current.style.transform = `scaleX(${smoothRatio.toFixed(4)})`;
      }
      setScrolled(scrollY > 12);

      if (Math.abs(targetRatio - smoothRatio) > 0.001) {
        rafId = window.requestAnimationFrame(update);
      } else {
        running = false;
      }
    };

    const schedule = () => {
      if (!running) {
        running = true;
        rafId = window.requestAnimationFrame(update);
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
  }, [shimmering, showPrivacy]);

  // Active section spy for navbar highlight
  useEffect(() => {
    if (showPrivacy || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: 0 }
    );

    NAV_ITEMS.forEach((item) => {
      const node = document.getElementById(item.id);
      if (node) observer.observe(node);
    });

    return () => observer.disconnect();
  }, [showPrivacy]);

  const handleBrandClick = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    triggerSoftRefresh();
  }, [triggerSoftRefresh]);

  const handleDownloadComplete = useCallback(
    (fileName: string) => {
      showToast(`Downloading ${fileName}`);
    },
    [showToast]
  );

  return (
    <>
      <HovieLogoDefs />
      <div className="ambient-glow" aria-hidden="true" />
      <div
        ref={progressBarRef}
        className={`top-progress-bar ${shimmering ? 'shimmer' : ''}`}
        aria-hidden="true"
      />
      <IntroOverlay skip={showPrivacy} />

      {showPrivacy ? (
        <PrivacyPage onBack={closePrivacy} />
      ) : (
        <div className="relative z-10 flex min-h-screen flex-col">
          <Navbar
            scrolled={scrolled}
            activeSection={activeSection}
            onBrandClick={handleBrandClick}
            onDownloadClick={openDownloadModal}
          />

          <AppStoreCard updateConfig={updateConfig} onDownloadClick={openDownloadModal} />

          <OttMarquee onSelectPlatform={handleSelectPlatform} />

          <main className="relative z-10 flex-1 space-y-6 pt-4 pb-10 sm:space-y-8 sm:pt-6">
            <PosterRow
              id="top10"
              title="Top 10 Today"
              subtitle="Most watched this week"
              items={CATALOG.top10}
              directionClass="marquee-left"
              withRank
              onOpenDetail={openDetailModal}
              onOpenDownload={openDownloadModal}
            />

            <PosterRow
              id="hindi"
              title="Hindi Hits"
              subtitle="Action, noir & drama"
              items={CATALOG.hindi}
              directionClass="marquee-right"
              onOpenDetail={openDetailModal}
              onOpenDownload={openDownloadModal}
            />

            <PosterRow
              id="movies"
              title="Popular Movies"
              subtitle="4K HDR feature films"
              items={CATALOG.movies}
              directionClass="marquee-left-fast"
              onOpenDetail={openDetailModal}
              onOpenDownload={openDownloadModal}
            />

            <PosterRow
              id="tv"
              title="TV Shows"
              subtitle="Complete seasons ready"
              items={CATALOG.tv}
              directionClass="marquee-right-fast"
              onOpenDetail={openDetailModal}
              onOpenDownload={openDownloadModal}
            />
          </main>

          <MorphShowcase onDownloadClick={openDownloadModal} />

          {!downloadOpen && <AdBanner />}
          <SocialBarAd />
          <ExtraAdScript />

          <footer className="relative z-10 border-t border-white/10 bg-black/90">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 pt-6 pb-20 sm:px-6 sm:py-6 lg:px-8">
              <div className="inline-flex items-center gap-2.5">
                <HovieLogo sizeClass="hovie-logo-footer" />
                <span className="text-xs font-medium text-[#A1A1AA] sm:text-sm">&copy; 2026 HOVIE</span>
              </div>

              <div className="flex items-center gap-5">
                <button
                  type="button"
                  onClick={openSupportModal}
                  className="footer-link cursor-pointer text-xs font-medium text-[#A1A1AA] sm:text-sm"
                >
                  Support
                </button>
                <a
                  href="#privacy"
                  onClick={(e) => {
                    e.preventDefault();
                    openPrivacy();
                  }}
                  className="footer-link text-xs font-medium text-[#A1A1AA] sm:text-sm"
                >
                  Privacy Policy
                </a>
              </div>
            </div>
          </footer>
        </div>
      )}

      <DetailModal
        item={selectedItem}
        onClose={closeDetailModal}
        onDownload={openDownloadModal}
      />

      <DownloadModal
        open={downloadOpen}
        updateConfig={updateConfig}
        onConfigUpdate={setUpdateConfig}
        onClose={closeDownloadModal}
        onDownloadComplete={handleDownloadComplete}
      />

      <SupportModal open={supportOpen} onClose={closeSupportModal} onNotify={showToast} />

      {!showPrivacy && !downloadOpen && !selectedItem && !supportOpen && (
        <button
          type="button"
          onClick={openSupportModal}
          aria-label="Open support request form"
          className="support-fab inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-[#E50914]/65 bg-[#161620]/95 px-4 text-xs font-bold text-[#FFFFFF] shadow-[0_8px_28px_rgba(229,9,20,0.34),0_12px_32px_rgba(0,0,0,0.92)] backdrop-blur-md transition hover:border-[#E50914] hover:bg-[#1e1e2b] active:scale-95 whitespace-nowrap sm:text-sm"
        >
          <LifeBuoy className="h-4 w-4 shrink-0 text-[#E50914]" strokeWidth={2.4} aria-hidden="true" />
          <span>Support</span>
        </button>
      )}

      <Toast message={toastMessage} />
    </>
  );
}
