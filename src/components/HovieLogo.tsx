export function HovieLogoDefs() {
  return (
    <svg className="svg-defs-host" aria-hidden="true">
      <defs>
        <filter id="hovie-brushed-silver" filterUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.72" numOctaves="2" seed="7" result="noise" />
          <feColorMatrix
            type="matrix"
            in="noise"
            result="grayNoise"
            values="0.33 0.33 0.33 0 0
                    0.33 0.33 0.33 0 0
                    0.33 0.33 0.33 0 0
                    0    0    0    0.16 0"
          />
          <feComposite in="grayNoise" in2="SourceGraphic" operator="in" result="clippedNoise" />
          <feBlend mode="multiply" in="SourceGraphic" in2="clippedNoise" />
        </filter>

        <linearGradient id="hovie-silver-left" x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#f8f9fb" />
          <stop offset="28%" stopColor="#d7d9de" />
          <stop offset="56%" stopColor="#a4a7ae" />
          <stop offset="80%" stopColor="#75787f" />
          <stop offset="100%" stopColor="#e9ebef" />
        </linearGradient>

        <linearGradient id="hovie-silver-crossbar" x1="0%" y1="10%" x2="100%" y2="95%">
          <stop offset="0%" stopColor="#eef0f3" />
          <stop offset="22%" stopColor="#ffffff" />
          <stop offset="48%" stopColor="#b9bcc3" />
          <stop offset="76%" stopColor="#7a7e86" />
          <stop offset="100%" stopColor="#e3e5ea" />
        </linearGradient>

        <linearGradient id="hovie-crimson-top" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff6b72" />
          <stop offset="18%" stopColor="#e51925" />
          <stop offset="46%" stopColor="#b80a16" />
          <stop offset="78%" stopColor="#6e040b" />
          <stop offset="100%" stopColor="#2e0105" />
        </linearGradient>

        <linearGradient id="hovie-crimson-wrap" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#4a0208" />
          <stop offset="30%" stopColor="#9c0812" />
          <stop offset="56%" stopColor="#dc1622" />
          <stop offset="74%" stopColor="#ff6b72" />
          <stop offset="100%" stopColor="#6e040b" />
        </linearGradient>

        <linearGradient id="hovie-crimson-hollow" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#070001" />
          <stop offset="55%" stopColor="#240104" />
          <stop offset="100%" stopColor="#5c0309" />
        </linearGradient>

        <linearGradient id="hovie-bevel-top" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0d0e11" />
          <stop offset="100%" stopColor="#2c2f34" />
        </linearGradient>

        <linearGradient id="hovie-bevel-bottom" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#e7e9ed" />
          <stop offset="100%" stopColor="#7a7d82" />
        </linearGradient>

        <mask id="hovie-cutout-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000">
          <rect width="1000" height="1000" fill="#ffffff" />
          <path
            d="M 408 408 L 592 508 L 408 614 Z"
            fill="#000000"
            stroke="#000000"
            strokeWidth="28"
            strokeLinejoin="round"
          />
        </mask>

        <symbol id="hovie-logo-mark" viewBox="0 0 1000 1000">
          <path
            d="M 88 248 Q 160 88 332 26 L 332 492 Q 196 588 88 712 Z"
            fill="url(#hovie-silver-left)"
            filter="url(#hovie-brushed-silver)"
          />
          <path
            d="M 92 250 Q 162 92 328 32"
            fill="none"
            stroke="#ffffff"
            strokeWidth="5"
            strokeOpacity="0.9"
            strokeLinecap="round"
          />
          <path d="M 90 250 L 90 704" fill="none" stroke="#f0f2f5" strokeWidth="3" strokeOpacity="0.55" />

          <path d="M 674 218 Q 768 88 922 26 L 922 638 L 674 432 Z" fill="url(#hovie-crimson-top)" />
          <path
            d="M 676 218 Q 768 92 918 32"
            fill="none"
            stroke="#ffbfc3"
            strokeWidth="5"
            strokeOpacity="0.92"
            strokeLinecap="round"
          />
          <path d="M 676 220 L 676 430" fill="none" stroke="#220003" strokeWidth="4" strokeOpacity="0.7" />

          <path
            d="M 88 966 Q 244 868 332 724 L 332 840 Q 218 938 88 966 Z"
            fill="url(#hovie-crimson-hollow)"
          />
          <path d="M 90 964 Q 218 936 330 838" fill="none" stroke="#d81925" strokeWidth="4" strokeLinecap="round" />

          <path d="M 88 712 Q 155 572 378 492 L 422 638 Q 226 764 88 966 Z" fill="url(#hovie-crimson-wrap)" />
          <path
            d="M 92 710 Q 158 574 374 494"
            fill="none"
            stroke="#ffd2d5"
            strokeWidth="4"
            strokeOpacity="0.88"
            strokeLinecap="round"
          />

          <g mask="url(#hovie-cutout-mask)">
            <path
              d="M 332 402 Q 346 276 394 292 Q 548 348 680 418 Q 848 518 922 642 L 922 818 Q 842 930 674 974 L 674 690 Q 668 626 594 634 Q 456 668 332 724 Z"
              fill="url(#hovie-silver-crossbar)"
              filter="url(#hovie-brushed-silver)"
            />
            <path
              d="M 396 296 Q 546 350 678 420 Q 842 518 918 640"
              fill="none"
              stroke="#ffffff"
              strokeWidth="5"
              strokeOpacity="0.72"
              strokeLinecap="round"
            />
          </g>

          <path
            d="M 408 408 L 592 508 L 408 614 Z"
            fill="none"
            stroke="url(#hovie-bevel-top)"
            strokeWidth="26"
            strokeLinejoin="round"
            opacity="0.92"
          />
          <path
            d="M 408 408 L 592 508 L 408 614 Z"
            fill="none"
            stroke="url(#hovie-bevel-bottom)"
            strokeWidth="14"
            strokeLinejoin="round"
          />
          <path
            d="M 412 612 L 588 510"
            fill="none"
            stroke="#ffffff"
            strokeWidth="4"
            strokeOpacity="0.88"
            strokeLinecap="round"
          />
          <path d="M 410 412 L 410 610" fill="none" stroke="#484b52" strokeWidth="4" strokeOpacity="0.7" strokeLinecap="round" />
        </symbol>
      </defs>
    </svg>
  );
}

interface HovieLogoProps {
  sizeClass: string;
}

export function HovieLogo({ sizeClass }: HovieLogoProps) {
  return (
    <span className={`hovie-logo-frame ${sizeClass}`}>
      <svg className="block h-full w-full" viewBox="0 0 1000 1000" aria-hidden="true">
        <use href="#hovie-logo-mark" />
      </svg>
    </span>
  );
}
