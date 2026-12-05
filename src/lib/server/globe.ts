import { geocodeLocation, jitterPoint } from './geo/geocode';
import type { GlobePoint } from '@/lib/types/globe';
import { getStorage } from './cache/storage';

const GITHUB_GRAPHQL_URL = 'https://api.github.com/graphql';
const USER_AGENT = 'git-overview';
const CACHE_KEY = 'globe:points:v3';
const CACHE_TTL_SECONDS = 86400; // 24h
const PAGE_SIZE = 100;
const MAX_PAGES = 3;
const TARGET_POINTS = 100;

function getGitHubToken(): string | undefined {
  return process.env.GITHUB_TOKEN;
}

const TOP_USERS_LEAN_QUERY = `
query GlobeUsers($query: String!, $first: Int!, $after: String) {
  search(query: $query, type: USER, first: $first, after: $after) {
    pageInfo { endCursor hasNextPage }
    nodes {
      ... on User {
        login
        name
        avatarUrl
        location
        followers { totalCount }
      }
    }
  }
}`;

interface LeanUserNode {
  login: string;
  name: string | null;
  avatarUrl: string;
  location: string | null;
  followers: { totalCount: number };
}

const SAMPLE_SEED: Array<{ login: string; name: string; followers: number; location: string }> = [
  { login: 'torvalds', name: 'Linus Torvalds', followers: 230000, location: 'Portland, OR' },
  { login: 'yyx990803', name: 'Evan You', followers: 100000, location: 'Singapore' },
  { login: 'gaearon', name: 'Dan Abramov', followers: 95000, location: 'London, UK' },
  { login: 'sindresorhus', name: 'Sindre Sorhus', followers: 70000, location: 'Norway' },
  { login: 'tiangolo', name: 'Sebastián Ramírez', followers: 50000, location: 'Berlin, Germany' },
  { login: 'addyosmani', name: 'Addy Osmani', followers: 45000, location: 'Mountain View, CA' },
  { login: 'Rich-Harris', name: 'Rich Harris', followers: 40000, location: 'New York, USA' },
  { login: 'tj', name: 'TJ Holowaychuk', followers: 40000, location: 'San Francisco, CA' },
  { login: 'kentcdodds', name: 'Kent C. Dodds', followers: 35000, location: 'Utah, USA' },
  { login: 'antfu', name: 'Anthony Fu', followers: 32000, location: 'Paris, France' },
  { login: 'taylorotwell', name: 'Taylor Otwell', followers: 30000, location: 'Arkansas, USA' },
  { login: 'peng-zhihui', name: 'Zhihui Peng', followers: 28000, location: 'Shanghai, China' },
  { login: 'ruanyf', name: 'Ruan Yifeng', followers: 80000, location: 'Shanghai, China' },
  { login: 'midudev', name: 'Miguel Ángel Durán', followers: 20000, location: 'Barcelona, Spain' },
  {
    login: 'hiteshchoudhary',
    name: 'Hitesh Choudhary',
    followers: 25000,
    location: 'Jaipur, India',
  },
];

function seedToPoint(seed: {
  login: string;
  name: string;
  followers: number;
  location: string;
}): GlobePoint | null {
  const geo = geocodeLocation(seed.location);
  if (!geo) return null;
  const j = jitterPoint(seed.login, geo.lat, geo.lng);
  return {
    login: seed.login,
    name: seed.name,
    avatarUrl: `https://avatars.githubusercontent.com/${seed.login}`,
    followers: seed.followers,
    location: seed.location,
    lat: j.lat,
    lng: j.lng,
  };
}

export function buildSamplePoints(): GlobePoint[] {
  return SAMPLE_SEED.map(seedToPoint)
    .filter((p): p is GlobePoint => p !== null)
    .sort((a, b) => b.followers - a.followers);
}

function nodeToPoint(node: LeanUserNode): GlobePoint | null {
  const geo = geocodeLocation(node.location);
  if (!geo) return null;
  const j = jitterPoint(node.login, geo.lat, geo.lng);
  const raw = node.location?.trim();
  return {
    login: node.login,
    name: node.name,
    avatarUrl: node.avatarUrl,
    followers: node.followers.totalCount,
    location: raw && raw.length > 0 ? raw : geo.country,
    lat: j.lat,
    lng: j.lng,
  };
}

async function fetchLivePoints(): Promise<GlobePoint[]> {
  const token = getGitHubToken();
  if (!token) return [];

  const points: GlobePoint[] = [];
  const seen = new Set<string>();
  let after: string | null = null;

  for (let page = 0; page < MAX_PAGES && points.length < TARGET_POINTS; page++) {
    const response = await fetch(GITHUB_GRAPHQL_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'User-Agent': USER_AGENT,
      },
      body: JSON.stringify({
        query: TOP_USERS_LEAN_QUERY,
        variables: { query: 'followers:>1000 sort:followers type:user', first: PAGE_SIZE, after },
      }),
    });

    if (!response.ok) break;

    const json = (await response.json()) as {
      data?: {
        search?: {
          nodes?: (LeanUserNode | null)[];
          pageInfo?: { endCursor: string | null; hasNextPage: boolean };
        };
      };
      errors?: unknown;
    };
    if (json.errors || !json.data?.search?.nodes) break;

    for (const node of json.data.search.nodes) {
      if (!node || typeof node.login !== 'string' || seen.has(node.login)) continue;
      seen.add(node.login);
      const pt = nodeToPoint(node);
      if (pt) points.push(pt);
    }

    const pageInfo = json.data.search.pageInfo;
    if (!pageInfo?.hasNextPage || !pageInfo.endCursor) break;
    after = pageInfo.endCursor;
  }

  return points.sort((a, b) => b.followers - a.followers).slice(0, TARGET_POINTS);
}

export async function fetchGlobePoints(): Promise<GlobePoint[]> {
  const storage = getStorage();

  try {
    const cached = await storage.get(CACHE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached) as GlobePoint[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore cache error
  }

  let points: GlobePoint[] = [];
  try {
    points = await fetchLivePoints();
  } catch {
    points = [];
  }

  if (points.length === 0) {
    return buildSamplePoints();
  }

  try {
    await storage.set(CACHE_KEY, JSON.stringify(points), CACHE_TTL_SECONDS);
  } catch {
    // Ignore cache error
  }

  return points;
}

