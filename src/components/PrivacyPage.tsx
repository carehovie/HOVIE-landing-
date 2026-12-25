import { ArrowLeft } from 'lucide-react';
import { HovieLogo } from './HovieLogo';

interface PrivacyPageProps {
  onBack: () => void;
}

interface PolicyBullet {
  label: string;
  text: string;
}

interface PolicySection {
  num: string;
  id: string;
  title: string;
  intro: string;
  bullets?: PolicyBullet[];
}

const POLICY_SECTIONS: PolicySection[] = [
  {
    num: '01',
    id: 'information-not-collected',
    title: 'Information We Do Not Collect',
    intro: 'HOVIE is designed with a privacy-first approach.',
    bullets: [
      {
        label: 'No Account Required',
        text: 'We do not require you to sign up, log in, or create an account.',
      },
      {
        label: 'No Personal Data',
        text: 'We do not collect, store, or sell your name, email address, phone number, location, or payment details.',
      },
      {
        label: 'No Subscriptions or Ads',
        text: 'HOVIE does not use third-party advertising networks (no popup ads or tracking SDKs) and does not process any financial transactions.',
      },
    ],
  },
  {
    num: '02',
    id: 'local-storage-permissions',
    title: 'Local Device Storage & Permissions',
    intro: 'To provide core functionality, the app may request limited permissions on your Android device:',
    bullets: [
      {
        label: 'Storage / Media Access',
        text: 'Used solely to save movies or TV shows locally when you choose to download content for offline viewing.',
      },
      {
        label: 'Local Cache',
        text: 'Watch history, bookmarks, and playback progress are stored locally on your device. Uninstalling the app or clearing app data permanently removes this information.',
      },
      {
        label: 'App Updates',
        text: 'The app periodically checks a public configuration file to verify if a newer APK version is available. No personal device identifiers are transmitted during this check.',
      },
    ],
  },
  {
    num: '03',
    id: 'third-party-addons',
    title: 'Third-Party Content & External Addons',
    intro: 'HOVIE functions strictly as a media player and catalog interface.',
    bullets: [
      {
        label: 'No Hosted Content',
        text: 'We do not host, store, upload, or distribute any video files, movies, or TV series on our own servers.',
      },
      {
        label: 'Addons & Streams',
        text: 'Media streams are fetched dynamically via third-party addons (such as Stremio-compatible addons). These third-party sources operate independently and may have their own privacy policies and data practices. We do not control or take responsibility for the content or privacy practices of external streams.',
      },
      {
        label: 'Metadata',
        text: 'Movie and TV show posters, titles, and synopses are displayed using public metadata APIs.',
      },
    ],
  },
  {
    num: '04',
    id: 'security',
    title: 'Security',
    intro:
      'Because we do not store user accounts or personal databases on remote servers, the risk of a personal data breach is minimized. However, users should only download the official HOVIE APK from our verified landing page to avoid modified or malicious versions distributed by third parties.',
  },
  {
    num: '05',
    id: 'childrens-privacy',
    title: 'Children’s Privacy',
    intro:
      'Our application is not specifically directed at children under the age of 13. Since we do not knowingly collect any personal information from anyone, no data from minors is collected or retained.',
  },
  {
    num: '06',
    id: 'policy-changes',
    title: 'Changes to This Privacy Policy',
    intro:
      'We may update this Privacy Policy from time to time to reflect changes in app functionality or legal requirements. Any updates will be posted on this page with an updated "Last Updated" date.',
  },
];

export function PrivacyPage({ onBack }: PrivacyPageProps) {
  return (
    <div className="relative z-40 min-h-screen w-full bg-black">
      <div className="privacy-glow" aria-hidden="true" />

      <header className="sticky top-0 z-50 h-16 border-b border-white/10 bg-black/80 backdrop-blur-xl">
        <div className="mx-auto flex h-full max-w-4xl items-center justify-between px-4 sm:px-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 text-xs font-semibold text-[#F5F5F7] transition hover:border-white/30 hover:bg-white/10 whitespace-nowrap sm:text-sm"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
            <span>Back</span>
          </button>

          <div className="inline-flex items-center gap-2">
            <HovieLogo sizeClass="hovie-logo-privacy" />
            <span className="font-display text-2xl leading-none tracking-[0.14em] text-[#E50914]">HOVIE</span>
          </div>

          <div className="w-[74px]" aria-hidden="true" />
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-10">
          <p className="text-xs font-semibold text-[#E50914]">Legal &amp; Trust</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.025em] text-[#F5F5F7] sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-2 text-sm text-[#8E8E93]">Last Updated: December 2026</p>
          <p className="mt-5 max-w-prose text-[15px] leading-relaxed text-[#D4D4D8]">
            Welcome to HOVIE (&ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;). We are committed to
            protecting your privacy and ensuring a transparent, safe, and ad-free experience. This Privacy Policy
            explains how we handle information when you use the HOVIE Android application and our official website.
          </p>

          <nav
            aria-label="Privacy policy sections"
            className="mt-7 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 pt-5 text-xs font-medium text-[#A1A1AA]"
          >
            {POLICY_SECTIONS.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(section.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="transition-colors hover:text-[#F5F5F7] whitespace-nowrap"
              >
                <span className="mr-1.5 text-[#E50914] tabular-nums">{section.num}</span>
                <span>{section.title}</span>
              </a>
            ))}
          </nav>
        </div>

        <div className="divide-y divide-white/10 border-y border-white/10">
          {POLICY_SECTIONS.map((section) => (
            <article key={section.num} id={section.id} className="scroll-mt-24 py-7 sm:py-8">
              <div className="flex items-baseline gap-3">
                <span className="font-display text-xl leading-none text-[#E50914] tabular-nums">
                  {section.num}
                </span>
                <h2 className="text-lg font-bold tracking-[-0.015em] text-[#F5F5F7] sm:text-xl">
                  {section.title}
                </h2>
              </div>

              <p className="mt-3 max-w-prose text-[15px] leading-relaxed text-[#A1A1AA]">{section.intro}</p>

              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-4 max-w-prose space-y-3 pl-1">
                  {section.bullets.map((bullet) => (
                    <li key={bullet.label} className="flex items-start gap-3 text-[15px] leading-relaxed text-[#A1A1AA]">
                      <span
                        className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E50914]"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="font-semibold text-[#F5F5F7]">{bullet.label}:</strong> {bullet.text}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <p className="text-xs text-[#8E8E93]">
            &copy; 2026 HOVIE &middot; Last Updated: December 2026
          </p>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 bg-[#0a0a0f] px-6 text-sm font-semibold text-[#F5F5F7] transition hover:border-[#E50914]/60 hover:bg-[#111116] whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={2.4} aria-hidden="true" />
            <span>Back to HOVIE</span>
          </button>
        </div>
      </main>
    </div>
  );
}
