import { Download } from 'lucide-react';
import { HovieLogo } from './HovieLogo';

export interface NavItem {
  id: string;
  label: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'top10', label: 'Top 10' },
  { id: 'hindi', label: 'Hindi Hits' },
  { id: 'movies', label: 'Movies' },
  { id: 'tv', label: 'TV Shows' },
  { id: 'preview', label: 'Preview' },
];

interface NavbarProps {
  scrolled: boolean;
  activeSection: string;
  onBrandClick: () => void;
  onDownloadClick: () => void;
}

export function Navbar({ scrolled, activeSection, onBrandClick, onDownloadClick }: NavbarProps) {
  return (
    <header className={`site-navbar fixed inset-x-0 top-0 z-50 ${scrolled ? 'scrolled' : ''}`}>
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onBrandClick();
          }}
          aria-label="HOVIE Home"
          className="inline-flex shrink-0 items-center gap-2.5 rounded-lg whitespace-nowrap"
        >
          <HovieLogo sizeClass="hovie-logo-nav" />
          <span className="font-display text-2xl leading-none tracking-[0.14em] text-[#E50914]">HOVIE</span>
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary sections">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`nav-anchor shrink-0 text-sm font-medium whitespace-nowrap ${
                activeSection === item.id ? 'is-active' : ''
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          onClick={onDownloadClick}
          className="btn-crimson h-10 shrink-0 px-5 text-xs font-bold whitespace-nowrap sm:text-sm"
        >
          <Download className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
          <span>Download</span>
        </button>
      </div>
    </header>
  );
}
