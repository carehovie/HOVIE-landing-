import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import type { CatalogItem } from '../data/catalog';

interface PosterCardProps {
  item: CatalogItem;
  rank?: number;
  isClone: boolean;
  onOpenDetail: (item: CatalogItem) => void;
  onOpenDownload: () => void;
}

function PosterCard({ item, rank, isClone, onOpenDetail, onOpenDownload }: PosterCardProps) {
  const [artworkSrc, setArtworkSrc] = useState(item.svgUrl);
  const [usingRemote, setUsingRemote] = useState(false);

  useEffect(() => {
    if (!item.remoteUrl) return;
    let cancelled = false;
    const loader = new Image();
    loader.referrerPolicy = 'no-referrer';
    loader.decoding = 'async';
    loader.onload = () => {
      if (!cancelled) {
        setArtworkSrc(item.remoteUrl);
        setUsingRemote(true);
      }
    };
    loader.src = item.remoteUrl;
    return () => {
      cancelled = true;
    };
  }, [item.remoteUrl]);

  const cardNode = (
    <div
      className="poster-card"
      role="button"
      tabIndex={isClone ? -1 : 0}
      aria-hidden={isClone || undefined}
      aria-label={isClone ? undefined : `${item.title} (${item.year}) — ${item.genre}`}
      onClick={() => onOpenDetail(item)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenDetail(item);
        }
      }}
    >
      <img
        src={artworkSrc}
        alt={item.title}
        referrerPolicy="no-referrer"
        decoding="async"
        onError={() => {
          if (usingRemote) {
            setArtworkSrc(item.svgUrl);
            setUsingRemote(false);
          }
        }}
        className="pointer-events-none h-full w-full object-cover transition-opacity duration-300"
      />
      <div className="poster-drawer">
        <p className="line-clamp-2 text-xs font-bold leading-snug text-[#F5F5F7]">{item.title}</p>
        <p className="mt-0.5 text-[11px] font-medium text-[#A1A1AA] tabular-nums">
          {item.year} &middot; {item.quality}
        </p>
        <button
          type="button"
          tabIndex={isClone ? -1 : undefined}
          onClick={(e) => {
            e.stopPropagation();
            onOpenDownload();
          }}
          className="mt-2 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-md bg-[#E50914] text-[11px] font-bold text-white transition hover:bg-[#f40612] whitespace-nowrap"
        >
          <Download className="h-3 w-3 shrink-0" strokeWidth={2.5} aria-hidden="true" />
          <span>APK</span>
        </button>
      </div>
    </div>
  );

  if (typeof rank === 'number') {
    return (
      <div className="rank-item">
        <span className="rank-number" aria-hidden="true">
          {rank}
        </span>
        {cardNode}
      </div>
    );
  }

  return cardNode;
}

interface PosterRowProps {
  id: string;
  title: string;
  subtitle: string;
  items: CatalogItem[];
  directionClass: 'marquee-left' | 'marquee-right' | 'marquee-left-fast' | 'marquee-right-fast';
  withRank?: boolean;
  onOpenDetail: (item: CatalogItem) => void;
  onOpenDownload: () => void;
}

export function PosterRow({
  id,
  title,
  subtitle,
  items,
  directionClass,
  withRank = false,
  onOpenDetail,
  onOpenDownload,
}: PosterRowProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [offscreen, setOffscreen] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => setOffscreen(!entry.isIntersecting),
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const renderGroup = (isClone: boolean) => (
    <div className="marquee-group" aria-hidden={isClone || undefined}>
      {items.map((item, idx) => (
        <PosterCard
          key={`${item.id}-${isClone ? 'clone' : 'orig'}`}
          item={item}
          rank={withRank ? idx + 1 : undefined}
          isClone={isClone}
          onOpenDetail={onOpenDetail}
          onOpenDownload={onOpenDownload}
        />
      ))}
    </div>
  );

  return (
    <section
      id={id}
      ref={sectionRef}
      className={`scroll-mt-24 ${offscreen ? 'is-offscreen' : ''}`}
      aria-label={title}
    >
      <div className="mx-auto flex max-w-7xl items-baseline justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-[#F5F5F7] sm:text-2xl">{title}</h2>
        <span className="shrink-0 text-xs font-medium text-[#8E8E93] whitespace-nowrap">{subtitle}</span>
      </div>
      <div className="marquee-viewport">
        <div className={`marquee-track ${directionClass}`}>
          {renderGroup(false)}
          {renderGroup(true)}
        </div>
      </div>
    </section>
  );
}
