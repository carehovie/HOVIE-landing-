export interface OttPlatform {
  name: string;
  key: string;
  tagline: string;
}

export const OFFICIAL_OTT_PLATFORMS: OttPlatform[] = [
  { name: 'Netflix', key: 'netflix', tagline: 'Originals & global hits' },
  { name: 'HBO Max', key: 'hbomax', tagline: 'Prestige series & cinema' },
  { name: 'Disney+', key: 'disney', tagline: 'Family epics & blockbusters' },
  { name: 'Prime Video', key: 'prime', tagline: 'Trending movies & shows' },
  { name: 'Apple TV+', key: 'appletv', tagline: 'Award-winning 4K originals' },
  { name: 'Paramount+', key: 'paramount', tagline: 'Franchise classics & drama' },
  { name: 'Peacock', key: 'peacock', tagline: 'Comedy & live favorites' },
  { name: 'Hulu', key: 'hulu', tagline: 'Next-day TV & documentaries' },
  { name: 'Netflix Kids', key: 'netflixkids', tagline: 'Family & animated worlds' },
  { name: 'SonyLIV', key: 'sonyliv', tagline: 'Hindi originals & thrillers' },
];
