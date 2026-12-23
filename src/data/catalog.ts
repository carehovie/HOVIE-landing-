export interface CatalogItem {
  id: string;
  title: string;
  overview: string;
  genre: string;
  year: string;
  runtime: string;
  language: string;
  quality: string;
  palette: [string, string, string];
  tmdbPath: string;
  remoteUrl: string;
  svgUrl: string;
}

const IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapTitleLines(title: string, maxChars = 14): string[] {
  const words = title.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

export function makeSvgPoster(
  title: string,
  genre: string,
  year: string,
  palette: [string, string, string]
): string {
  const [palA, palB, accent] = palette;
  const lines = wrapTitleLines(title, 13);
  const safeGenre = escapeXml(genre.toUpperCase());
  const safeYear = escapeXml(year);
  const idBase = escapeXml(title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12) || 'poster');

  const fontSize = lines.some((l) => l.length > 11) ? 34 : 40;
  const lineHeight = fontSize + 8;
  const startY = 532 - (lines.length - 1) * lineHeight;

  const textNodes = lines
    .map(
      (line, idx) =>
        `<text x="28" y="${startY + idx * lineHeight}" fill="#F5F5F7" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="${fontSize}" font-weight="800" letter-spacing="-0.6">${escapeXml(line)}</text>`
    )
    .join('');

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600">` +
    `<defs>` +
    `<linearGradient id="bg-${idBase}" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0%" stop-color="${palA}"/>` +
    `<stop offset="52%" stop-color="${palB}"/>` +
    `<stop offset="100%" stop-color="#050507"/>` +
    `</linearGradient>` +
    `<radialGradient id="gl-${idBase}" cx="65%" cy="28%" r="58%">` +
    `<stop offset="0%" stop-color="${accent}" stop-opacity="0.52"/>` +
    `<stop offset="65%" stop-color="${accent}" stop-opacity="0.1"/>` +
    `<stop offset="100%" stop-color="${accent}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<linearGradient id="sc-${idBase}" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0%" stop-color="#000000" stop-opacity="0.4"/>` +
    `<stop offset="45%" stop-color="#000000" stop-opacity="0"/>` +
    `<stop offset="76%" stop-color="#000000" stop-opacity="0.82"/>` +
    `<stop offset="100%" stop-color="#000000" stop-opacity="0.96"/>` +
    `</linearGradient>` +
    `</defs>` +
    `<rect width="400" height="600" fill="url(#bg-${idBase})"/>` +
    `<rect width="400" height="600" fill="url(#gl-${idBase})"/>` +
    `<circle cx="305" cy="140" r="145" fill="${accent}" opacity="0.14"/>` +
    `<path d="M-20 385 Q180 285 420 365 L420 600 L-20 600 Z" fill="${palB}" opacity="0.72"/>` +
    `<path d="M-10 430 Q210 350 420 425 L420 600 L-10 600 Z" fill="#040406" opacity="0.78"/>` +
    `<line x1="28" y1="304" x2="372" y2="112" stroke="${accent}" stroke-opacity="0.22" stroke-width="1"/>` +
    `<rect width="400" height="600" fill="url(#sc-${idBase})"/>` +
    `<text x="28" y="46" fill="#FFFFFF" fill-opacity="0.82" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="13" font-weight="800" letter-spacing="3.2">HOVIE</text>` +
    `<text x="372" y="46" text-anchor="end" fill="#FFFFFF" fill-opacity="0.58" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="12" font-weight="600" letter-spacing="1.2">${safeYear}</text>` +
    `<text x="28" y="${startY - fontSize - 8}" fill="${accent}" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="2.2">${safeGenre}</text>` +
    textNodes +
    `<rect x="28" y="558" width="56" height="4" rx="2" fill="#E50914"/>` +
    `</svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

interface RawCatalogEntry {
  id: string;
  title: string;
  overview: string;
  genre: string;
  year: string;
  runtime: string;
  language: string;
  quality: string;
  palette: [string, string, string];
  tmdbPath: string;
}

function hydrate(entries: RawCatalogEntry[]): CatalogItem[] {
  return entries.map((entry) => ({
    ...entry,
    remoteUrl: entry.tmdbPath ? `${IMAGE_BASE}${entry.tmdbPath}` : '',
    svgUrl: makeSvgPoster(entry.title, entry.genre, entry.year, entry.palette),
  }));
}

export const CATALOG: Record<'top10' | 'hindi' | 'movies' | 'tv', CatalogItem[]> = {
  top10: hydrate([
    {
      id: 't1',
      title: 'Crimson Protocol',
      overview: 'An elite courier races across night-lit borders to expose a covert satellite network before midnight.',
      genre: 'Action Thriller',
      year: '2026',
      runtime: '2h 08m',
      language: 'English · Hindi',
      quality: '4K HDR',
      palette: ['#2e060b', '#0d0b12', '#e50914'],
      tmdbPath: '/9l1eZiJHmhr5jIlthMdJN5WYoff.jpg',
    },
    {
      id: 't2',
      title: 'Dune: Horizons',
      overview: 'Across shifting desert storms, a reluctant heir unites rival clans to reclaim the frontier trade.',
      genre: 'Sci-Fi Epic',
      year: '2025',
      runtime: '2h 46m',
      language: 'English · Hindi',
      quality: '4K Dolby',
      palette: ['#3f210b', '#0f0b08', '#f59e0b'],
      tmdbPath: '/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
    },
    {
      id: 't3',
      title: 'Nightfall Syndicate',
      overview: 'A former detective infiltrates a harbor club where every quiet alliance hides a steep debt.',
      genre: 'Crime Drama',
      year: '2026',
      runtime: '2h 14m',
      language: 'English',
      quality: '4K HDR',
      palette: ['#0c1530', '#070a10', '#3b82f6'],
      tmdbPath: '/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg',
    },
    {
      id: 't4',
      title: 'Oppenheimer Files',
      overview: 'Behind closed desert gates, brilliant minds confront the irreversible cost of scientific ambition.',
      genre: 'Historical Drama',
      year: '2024',
      runtime: '3h 00m',
      language: 'English · Hindi',
      quality: '4K HDR',
      palette: ['#321908', '#09090b', '#ea580c'],
      tmdbPath: '/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
    },
    {
      id: 't5',
      title: 'Eclipse Runners',
      overview: 'Two estranged siblings hijack a mag-lev convoy carrying the last clean energy core on Earth.',
      genre: 'Sci-Fi Action',
      year: '2026',
      runtime: '2h 02m',
      language: 'English',
      quality: '4K HDR',
      palette: ['#220c3b', '#09090f', '#a855f7'],
      tmdbPath: '/kDp1vUBnMpe8ak4rjgl3cLELqjU.jpg',
    },
    {
      id: 't6',
      title: 'Ghost Harbor',
      overview: 'Fogbound investigators uncover a decades-old signal broadcasting from an abandoned lighthouse.',
      genre: 'Mystery',
      year: '2025',
      runtime: '1h 54m',
      language: 'English',
      quality: '4K HDR',
      palette: ['#0a282d', '#070a0d', '#14b8a6'],
      tmdbPath: '/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg',
    },
    {
      id: 't7',
      title: 'Iron Verdict',
      overview: 'Inside a high-security courtroom, one prosecutor risks everything to dismantle a citywide cartel.',
      genre: 'Legal Thriller',
      year: '2025',
      runtime: '2h 18m',
      language: 'English · Hindi',
      quality: '4K HDR',
      palette: ['#300c14', '#0b0b0e', '#f43f5e'],
      tmdbPath: '/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg',
    },
    {
      id: 't8',
      title: 'Solaris Drift',
      overview: 'A deep-space rescue crew awakens to find their destination station orbiting a dying twin star.',
      genre: 'Space Sci-Fi',
      year: '2024',
      runtime: '2h 29m',
      language: 'English',
      quality: '4K Dolby',
      palette: ['#0a1c36', '#06080f', '#38bdf8'],
      tmdbPath: '/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    },
    {
      id: 't9',
      title: 'Velvet Fury',
      overview: 'A retired stunt driver returns to the underground circuit for one final cross-country run.',
      genre: 'Action',
      year: '2025',
      runtime: '2h 06m',
      language: 'English · Hindi',
      quality: '4K HDR',
      palette: ['#331309', '#0b0807', '#fb7185'],
      tmdbPath: '/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    },
    {
      id: 't10',
      title: 'Zero Altitude',
      overview: 'Trapped above the clouds during a solar blackout, passengers must trust a rogue navigator.',
      genre: 'Survival',
      year: '2026',
      runtime: '1h 58m',
      language: 'English',
      quality: '4K HDR',
      palette: ['#152136', '#080b12', '#60a5fa'],
      tmdbPath: '/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg',
    },
  ]),
  hindi: hydrate([
    {
      id: 'h1',
      title: 'Angaar Express',
      overview: 'A fearless undercover officer boards an overnight express to stop a syndicate heist before dawn.',
      genre: 'Hindi Action',
      year: '2026',
      runtime: '2h 24m',
      language: 'Hindi',
      quality: '4K HDR',
      palette: ['#3f0c0c', '#0d0707', '#ef4444'],
      tmdbPath: '/jXJxMcVoEuXzym3vFnjqDW4ifo6.jpg',
    },
    {
      id: 'h2',
      title: 'Raat Ki Gali',
      overview: 'In the rain-soaked lanes of Old Delhi, a journalist follows clues tied to a vanished billionaire.',
      genre: 'Noir Mystery',
      year: '2025',
      runtime: '2h 11m',
      language: 'Hindi',
      quality: '4K HDR',
      palette: ['#1e1233', '#08070d', '#8b5cf6'],
      tmdbPath: '/rktDFPbfHfUbArZ6OOOKsXcv0Bm.jpg',
    },
    {
      id: 'h3',
      title: 'Toofan Rising',
      overview: 'A small-town boxer climbs the national championship bracket against fierce corporate rivals.',
      genre: 'Sports Drama',
      year: '2026',
      runtime: '2h 31m',
      language: 'Hindi',
      quality: '4K HDR',
      palette: ['#301607', '#0a0806', '#f97316'],
      tmdbPath: '/4m1Au3YkjqsxF8iwQy0fPYSxE0h.jpg',
    },
    {
      id: 'h4',
      title: 'Dil Se Door',
      overview: 'Two musicians separated by ambition reunite years later at a monsoon festival in Goa.',
      genre: 'Romance Drama',
      year: '2025',
      runtime: '2h 16m',
      language: 'Hindi',
      quality: '4K HDR',
      palette: ['#102830', '#070c0f', '#06b6d4'],
      tmdbPath: '/A7EByudX0eOzlkQ2FIbogzyazm2.jpg',
    },
    {
      id: 'h5',
      title: 'Vikramgarh',
      overview: 'A royal fortress guards an ancient treaty that could reshape two neighboring kingdoms.',
      genre: 'Period Epic',
      year: '2025',
      runtime: '2h 44m',
      language: 'Hindi',
      quality: '4K Dolby',
      palette: ['#362009', '#0c0905', '#eab308'],
      tmdbPath: '/sv1xJUazXeYqALzczSZ3O6nkH75.jpg',
    },
    {
      id: 'h6',
      title: 'Surya Strike',
      overview: 'A tactical air squadron launches a high-stakes mountain rescue before winter closes the pass.',
      genre: 'War Action',
      year: '2026',
      runtime: '2h 19m',
      language: 'Hindi',
      quality: '4K HDR',
      palette: ['#211e52', '#09090f', '#6366f1'],
      tmdbPath: '/NNxYkU70HPurnNCSiCjYAmacwm.jpg',
    },
    {
      id: 'h7',
      title: 'Kaala Bazaar',
      overview: 'An auctioneer discovers a forged heirloom hiding a secret map of the old shipping docks.',
      genre: 'Crime Thriller',
      year: '2024',
      runtime: '2h 09m',
      language: 'Hindi',
      quality: '4K HDR',
      palette: ['#2e1217', '#0b0708', '#e11d48'],
      tmdbPath: '/fiVW06jE7z9YnO4trhaMEdclSiC.jpg',
    },
    {
      id: 'h8',
      title: 'Mehfil Nights',
      overview: 'Three childhood friends open a rooftop vinyl lounge that transforms their neighborhood.',
      genre: 'Music Drama',
      year: '2025',
      runtime: '2h 04m',
      language: 'Hindi',
      quality: '4K HDR',
      palette: ['#31102c', '#0b070a', '#ec4899'],
      tmdbPath: '/r2J02Z2OpNTctfOSN1Ydgii51I3.jpg',
    },
  ]),
  movies: hydrate([
    {
      id: 'm1',
      title: 'Apex Chase',
      overview: 'Precision drivers tear through alpine tunnels during a high-stakes international summit.',
      genre: 'Action',
      year: '2026',
      runtime: '2h 01m',
      language: 'English · Hindi',
      quality: '4K HDR',
      palette: ['#102038', '#070a10', '#0ea5e9'],
      tmdbPath: '/iuFNMS8U5cb6xfzi51Dbkovj7vM.jpg',
    },
    {
      id: 'm2',
      title: 'Silent Meridian',
      overview: 'A submarine captain faces an impossible choice deep beneath the shifting Arctic shelf.',
      genre: 'Thriller',
      year: '2025',
      runtime: '2h 12m',
      language: 'English',
      quality: '4K HDR',
      palette: ['#0a292e', '#060c0e', '#2dd4bf'],
      tmdbPath: '/628Dep6AxEtDxjZoGP78TsOxYbK.jpg',
    },
    {
      id: 'm3',
      title: 'Glass Empire',
      overview: 'Rival architects battle over a towering skyline project hiding buried city secrets.',
      genre: 'Drama',
      year: '2025',
      runtime: '2h 07m',
      language: 'English',
      quality: '4K HDR',
      palette: ['#221d36', '#08080c', '#c084fc'],
      tmdbPath: '/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
    },
    {
      id: 'm4',
      title: 'Red Canyon',
      overview: 'A lone tracker navigates scorching mesas to recover a stolen expedition journal.',
      genre: 'Adventure',
      year: '2024',
      runtime: '1h 56m',
      language: 'English · Hindi',
      quality: '4K HDR',
      palette: ['#401909', '#0d0705', '#f59e0b'],
      tmdbPath: '/rCzpDGLbOoPwLjy3OAm5NUPOTrC.jpg',
    },
    {
      id: 'm5',
      title: 'Neon Circuit',
      overview: 'A street hacker enters a virtual tournament where losing erases your real identity.',
      genre: 'Cyber Thriller',
      year: '2026',
      runtime: '2h 05m',
      language: 'English',
      quality: '4K HDR',
      palette: ['#320b28', '#0b060a', '#f43f5e'],
      tmdbPath: '/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg',
    },
    {
      id: 'm6',
      title: 'Frostline',
      overview: 'Stranded rangers fortify an outpost as a record blizzard cuts off every radio channel.',
      genre: 'Survival',
      year: '2025',
      runtime: '2h 10m',
      language: 'English',
      quality: '4K HDR',
      palette: ['#0c253d', '#060b12', '#7dd3fc'],
      tmdbPath: '/3bhkrj58Vtu7enYsRolD1fZdja1.jpg',
    },
    {
      id: 'm7',
      title: 'Shadow Ledger',
      overview: 'An auditor uncovers a phantom bank account quietly funding half the city skyline.',
      genre: 'Mystery',
      year: '2024',
      runtime: '1h 59m',
      language: 'English',
      quality: '4K HDR',
      palette: ['#221f1c', '#09090b', '#a8a29e'],
      tmdbPath: '/qhb1qOilapbapxWQn9jtRCMwXJF.jpg',
    },
    {
      id: 'm8',
      title: 'Pulse Zero',
      overview: 'Medical researchers race the clock inside a sealed tower during a citywide blackout.',
      genre: 'Suspense',
      year: '2026',
      runtime: '1h 52m',
      language: 'English · Hindi',
      quality: '4K HDR',
      palette: ['#330a0e', '#0b0606', '#e50914'],
      tmdbPath: '/5a4JdoFwll5DRtKMe7JLuGQ9yJm.jpg',
    },
  ]),
  tv: hydrate([
    {
      id: 's1',
      title: 'Signal Nine',
      overview: 'Every episode uncovers a new frequency recorded from stations that never officially existed.',
      genre: 'Sci-Fi Series',
      year: '2026',
      runtime: '2 Seasons',
      language: 'English',
      quality: '4K HDR',
      palette: ['#131d30', '#06080d', '#38bdf8'],
      tmdbPath: '/ggFHVNu6YYI5L9pCfOacjizRGt.jpg',
    },
    {
      id: 's2',
      title: 'Crown of Ash',
      overview: 'Dynasties rise and fall across brutal winters in a sweeping historical drama.',
      genre: 'Epic Drama',
      year: '2025',
      runtime: '3 Seasons',
      language: 'English · Hindi',
      quality: '4K Dolby',
      palette: ['#351e09', '#0c0805', '#f59e0b'],
      tmdbPath: '/uKvVjHNqB5VmOrdxqAt2F7J78ED.jpg',
    },
    {
      id: 's3',
      title: 'Metro Precinct',
      overview: 'Late-shift detectives balance family life and impossible cases in a sleepless metropolis.',
      genre: 'Crime Series',
      year: '2025',
      runtime: '4 Seasons',
      language: 'English',
      quality: '4K HDR',
      palette: ['#1f1333', '#08070d', '#a78bfa'],
      tmdbPath: '/49WJfeN0moxb9IPfGn8AIqMGskD.jpg',
    },
    {
      id: 's4',
      title: 'Dark Orbit',
      overview: 'A multinational crew aboard a lunar colony confronts rising tensions and hidden agendas.',
      genre: 'Space Drama',
      year: '2026',
      runtime: '1 Season',
      language: 'English · Hindi',
      quality: '4K HDR',
      palette: ['#092030', '#050b10', '#22d3ee'],
      tmdbPath: '/reEMJA1uzscCbkpeRJeTT2bjqUp.jpg',
    },
    {
      id: 's5',
      title: 'Obsidian Court',
      overview: 'Power brokers trade favors behind velvet curtains inside the highest tribunal.',
      genre: 'Political Drama',
      year: '2025',
      runtime: '2 Seasons',
      language: 'English',
      quality: '4K HDR',
      palette: ['#2e0b11', '#0a0607', '#fb7185'],
      tmdbPath: '/rqeYMLryjcawh2JeRpCVUDXYM5b.jpg',
    },
    {
      id: 's6',
      title: 'Wild Frontier',
      overview: 'Conservationists track elusive wildlife through uncharted mountain valleys.',
      genre: 'Docuseries',
      year: '2024',
      runtime: '2 Seasons',
      language: 'English · Hindi',
      quality: '4K HDR',
      palette: ['#0c2b1b', '#050d08', '#22c55e'],
      tmdbPath: '/vUUqzWa2LnHIVqkaKVlVGkVcZIW.jpg',
    },
    {
      id: 's7',
      title: 'Codebreaker',
      overview: 'A quiet cryptographer is pulled into an international puzzle hidden in vintage radio shows.',
      genre: 'Mystery Series',
      year: '2025',
      runtime: '2 Seasons',
      language: 'English',
      quality: '4K HDR',
      palette: ['#23201c', '#09090b', '#fbbf24'],
      tmdbPath: '/z2yahl2uefxDCl0nogcRBstwruJ.jpg',
    },
    {
      id: 's8',
      title: 'Afterglow',
      overview: 'Five neighbors navigate love, ambition, and second chances in a coastal apartment block.',
      genre: 'Drama Series',
      year: '2026',
      runtime: '1 Season',
      language: 'English',
      quality: '4K HDR',
      palette: ['#331022', '#0c0609', '#f472b6'],
      tmdbPath: '/1XDDXPXGiI8id7MrUxK36ke7gkX.jpg',
    },
  ]),
};

export const ALL_CATALOG_ITEMS: CatalogItem[] = [
  ...CATALOG.top10,
  ...CATALOG.hindi,
  ...CATALOG.movies,
  ...CATALOG.tv,
];
