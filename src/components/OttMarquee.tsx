import { useEffect, useRef, useState } from 'react';
import { OFFICIAL_OTT_PLATFORMS, type OttPlatform } from '../data/ottPlatforms';

function OttIconSvg({ platformKey }: { platformKey: string }) {
  switch (platformKey) {
    case 'netflix':
      return (
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="nf-rib" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FF1E26" />
              <stop offset="55%" stopColor="#E50914" />
              <stop offset="100%" stopColor="#C80711" />
            </linearGradient>
            <linearGradient id="nf-sh" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#000" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#000" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="100" height="100" fill="#000000" />
          <rect x="30" y="16" width="13.5" height="68" fill="#B20710" />
          <rect x="56.5" y="16" width="13.5" height="68" fill="#B20710" />
          <polygon points="30,16 43.5,16 70,84 56.5,84" fill="url(#nf-rib)" />
          <polygon points="43.5,16 49,30 43.5,38" fill="url(#nf-sh)" />
          <polygon points="56.5,84 51,70 56.5,62" fill="url(#nf-sh)" />
        </svg>
      );
    case 'hbomax':
      return (
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="hbo-glow" cx="50%" cy="45%" r="65%">
              <stop offset="0%" stopColor="#2b0c4f" />
              <stop offset="100%" stopColor="#050209" />
            </radialGradient>
          </defs>
          <rect width="100" height="100" fill="url(#hbo-glow)" />
          <text
            x="50"
            y="48"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Plus Jakarta Sans, Arial Black, sans-serif"
            fontSize="25"
            fontWeight="800"
            letterSpacing="0.4"
          >
            HBO
          </text>
          <circle cx="66.5" cy="39" r="3.4" fill="#130524" />
          <text
            x="50"
            y="70"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontSize="22"
            fontWeight="600"
            letterSpacing="-0.4"
          >
            max
          </text>
        </svg>
      );
    case 'disney':
      return (
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="dp-bg" cx="50%" cy="40%" r="75%">
              <stop offset="0%" stopColor="#0c3a59" />
              <stop offset="100%" stopColor="#051326" />
            </radialGradient>
            <linearGradient id="dp-arc" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="55%" stopColor="#9BE7FF" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
            </linearGradient>
          </defs>
          <rect width="100" height="100" fill="url(#dp-bg)" />
          <path d="M 16 44 C 31 20, 62 18, 76 41" fill="none" stroke="url(#dp-arc)" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="76" cy="41" r="2.2" fill="#FFFFFF" />
          <text
            x="45"
            y="61"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Georgia, Times New Roman, serif"
            fontStyle="italic"
            fontSize="22"
            fontWeight="700"
            letterSpacing="-0.5"
          >
            Disney
          </text>
          <path d="M 80 48 V 60 M 74 54 H 86" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'prime':
      return (
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="100" fill="#FFFFFF" />
          <text
            x="50"
            y="38"
            textAnchor="middle"
            fill="#00A8E1"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontSize="24"
            fontWeight="800"
            letterSpacing="-0.8"
          >
            prime
          </text>
          <text
            x="50"
            y="61"
            textAnchor="middle"
            fill="#00A8E1"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontSize="24"
            fontWeight="800"
            letterSpacing="-0.8"
          >
            video
          </text>
          <path d="M 21 71 Q 50 86 78 70" fill="none" stroke="#00A8E1" strokeWidth="4" strokeLinecap="round" />
          <path
            d="M 72 67 L 80 69.5 L 75.5 76.5"
            fill="none"
            stroke="#00A8E1"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'appletv':
      return (
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="100" fill="#000000" />
          <g transform="translate(13,34) scale(0.95)">
            <path
              fill="#FFFFFF"
              d="M 16.6 10.2 C 16.6 7.5 18.8 6 18.9 5.9 C 17.6 4.1 15.7 3.8 15 3.8 C 13.4 3.6 11.8 4.8 11 4.8 C 10.2 4.8 8.9 3.8 7.5 3.8 C 5.7 3.8 4 4.9 3.1 6.5 C 1.2 9.8 2.6 14.7 4.4 17.4 C 5.3 18.7 6.4 20.1 7.8 20.1 C 9.2 20 9.7 19.2 11.4 19.2 C 13.1 19.2 13.5 20.1 15 20 C 16.5 20 17.4 18.7 18.3 17.4 C 19.3 15.9 19.7 14.4 19.8 14.3 C 19.7 14.3 16.6 13.1 16.6 10.2 Z"
            />
            <path
              fill="#FFFFFF"
              d="M 13.9 2.1 C 14.6 1.2 15.1 0 15 -1.2 C 13.9 -1.1 12.6 -0.5 11.8 0.4 C 11.2 1.2 10.6 2.4 10.7 3.6 C 11.9 3.7 13.2 3 13.9 2.1 Z"
            />
          </g>
          <text
            x="36"
            y="59"
            fill="#FFFFFF"
            fontFamily="Plus Jakarta Sans, Arial, sans-serif"
            fontSize="28"
            fontWeight="700"
            letterSpacing="-0.8"
          >
            tv+
          </text>
        </svg>
      );
    case 'paramount':
      return (
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="pm-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0064FF" />
              <stop offset="100%" stopColor="#0046C7" />
            </linearGradient>
          </defs>
          <rect width="100" height="100" fill="url(#pm-bg)" />
          <g fill="#FFFFFF">
            <circle cx="50" cy="18" r="1.7" />
            <circle cx="38" cy="21" r="1.6" />
            <circle cx="62" cy="21" r="1.6" />
            <circle cx="29" cy="28" r="1.6" />
            <circle cx="71" cy="28" r="1.6" />
            <circle cx="24" cy="39" r="1.5" />
            <circle cx="76" cy="39" r="1.5" />
            <circle cx="25" cy="50" r="1.5" />
            <circle cx="75" cy="50" r="1.5" />
            <circle cx="31" cy="58" r="1.4" />
            <circle cx="69" cy="58" r="1.4" />
          </g>
          <path fill="#FFFFFF" d="M 31 54 L 44 37 L 48 42 L 50 25 L 55 41 L 59 38 L 69 54 Z" />
          <path fill="#0046C7" opacity="0.22" d="M 50 25 L 55 41 L 59 38 L 69 54 L 52 54 Z" />
          <text
            x="50"
            y="75"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Georgia, Times New Roman, serif"
            fontStyle="italic"
            fontSize="14.5"
            fontWeight="700"
            letterSpacing="-0.2"
          >
            Paramount+
          </text>
        </svg>
      );
    case 'peacock':
      return (
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="100" fill="#17171B" />
          <text
            x="45"
            y="55"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontSize="15.5"
            fontWeight="700"
            letterSpacing="-0.3"
          >
            peacock
          </text>
          <g transform="translate(83,0)">
            <circle cx="0" cy="31" r="2.7" fill="#FCCC12" />
            <circle cx="0" cy="38.5" r="2.7" fill="#F26722" />
            <circle cx="0" cy="46" r="2.7" fill="#EF1C24" />
            <circle cx="0" cy="53.5" r="2.7" fill="#7B4FA2" />
            <circle cx="0" cy="61" r="2.7" fill="#0093D5" />
            <circle cx="0" cy="68.5" r="2.7" fill="#27B34D" />
          </g>
        </svg>
      );
    case 'hulu':
      return (
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="hl-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1CE783" />
              <stop offset="100%" stopColor="#13B86A" />
            </linearGradient>
          </defs>
          <rect width="100" height="100" fill="url(#hl-bg)" />
          <text
            x="50"
            y="60"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontSize="31"
            fontWeight="800"
            letterSpacing="-1.2"
          >
            hulu
          </text>
        </svg>
      );
    case 'netflixkids':
      return (
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <path id="nk-arch" d="M 14 48 Q 50 38 86 48" />
          </defs>
          <rect width="100" height="100" fill="#FFFFFF" />
          <text
            fill="#E50914"
            fontFamily="Plus Jakarta Sans, Arial Black, sans-serif"
            fontSize="16"
            fontWeight="800"
            letterSpacing="0.8"
          >
            <textPath href="#nk-arch" startOffset="50%" textAnchor="middle">
              NETFLIX
            </textPath>
          </text>
          <text
            x="50"
            y="72"
            textAnchor="middle"
            fill="#1F1F1F"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontSize="22"
            fontWeight="800"
            letterSpacing="-0.2"
          >
            K<tspan fontSize="19" dx="-0.5">i</tspan>DS
          </text>
        </svg>
      );
    case 'sonyliv':
      return (
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="sl-r1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#153BFF" />
              <stop offset="100%" stopColor="#0B1B7A" />
            </linearGradient>
            <linearGradient id="sl-r2" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E11D84" />
              <stop offset="100%" stopColor="#FF7A18" />
            </linearGradient>
            <linearGradient id="sl-v" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFD60A" />
              <stop offset="100%" stopColor="#FF6B00" />
            </linearGradient>
          </defs>
          <rect width="100" height="100" fill="#080A18" />
          <path d="M 0 46 Q 48 28 100 62 L 100 100 L 0 100 Z" fill="url(#sl-r1)" />
          <path d="M 0 68 Q 44 44 100 78 L 100 100 L 0 100 Z" fill="url(#sl-r2)" opacity="0.92" />
          <path d="M 28 100 Q 65 72 100 84 L 100 100 Z" fill="#FF7A18" opacity="0.72" />
          <text
            x="50"
            y="34"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Georgia, Times New Roman, serif"
            fontSize="20"
            fontWeight="700"
            letterSpacing="2.4"
          >
            SONY
          </text>
          <rect x="33" y="54" width="6" height="27" rx="3" fill="#FFFFFF" />
          <rect x="44" y="61" width="6" height="20" rx="3" fill="#FFFFFF" />
          <path
            d="M 55 61 L 63 79 L 73 57"
            fill="none"
            stroke="url(#sl-v)"
            strokeWidth="6.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return null;
  }
}

interface OttMarqueeProps {
  onSelectPlatform: (platform: OttPlatform) => void;
}

export function OttMarquee({ onSelectPlatform }: OttMarqueeProps) {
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
    <div className="ott-group" aria-hidden={isClone || undefined}>
      {OFFICIAL_OTT_PLATFORMS.map((platform) => (
        <button
          key={`${platform.key}-${isClone ? 'clone' : 'orig'}`}
          type="button"
          className="ott-tile"
          tabIndex={isClone ? -1 : undefined}
          aria-label={isClone ? undefined : `${platform.name} — ${platform.tagline}`}
          onClick={() => onSelectPlatform(platform)}
        >
          <span className="ott-svg-wrap">
            <OttIconSvg platformKey={platform.key} />
            <span className="ott-sheen" aria-hidden="true" />
          </span>
          <span className="ott-tooltip">{platform.name}</span>
        </button>
      ))}
    </div>
  );

  return (
    <section
      ref={sectionRef}
      className={`relative z-10 w-full pb-4 ${offscreen ? 'is-offscreen' : ''}`}
      aria-label="Included Streaming Catalogs"
    >
      <p className="mx-auto max-w-7xl px-4 text-center text-xs font-medium text-[#8E8E93] sm:px-6 lg:px-8">
        Titles across major streaming catalogs, unified in one app
      </p>
      <div className="ott-viewport">
        <div className="ott-track">
          {renderGroup(false)}
          {renderGroup(true)}
        </div>
      </div>
    </section>
  );
}
