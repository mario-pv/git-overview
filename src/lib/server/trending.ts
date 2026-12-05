import type { TrendingRepository, TrendingResult, TrendingWindow } from '@/lib/types/trending';
import { fetchTopRepositories } from './rankings';
import { getStorage } from './cache/storage';

const TRENDING_URL = 'https://github.com/trending';
const USER_AGENT = 'git-overview';

const TTL_BY_WINDOW: Record<TrendingWindow, number> = {
  daily: 60 * 60, // 1 hour
  weekly: 60 * 60 * 6, // 6 hours
  monthly: 60 * 60 * 24, // 24 hours
};

function buildCacheKey(since: TrendingWindow, language: string | undefined): string {
  const lang = language ? language.toLowerCase() : 'all';
  const dateSuffix = since === 'daily' ? `:${new Date().toISOString().slice(0, 10)}` : '';
  return `trending:${since}:${lang}${dateSuffix}`;
}

function buildTrendingUrl(since: TrendingWindow, language: string | undefined): string {
  const params = new URLSearchParams({ since });
  const url = new URL(TRENDING_URL);
  if (language) url.pathname = `/trending/${encodeURIComponent(language.toLowerCase())}`;
  url.search = params.toString();
  return url.toString();
}

const ARTICLE_RE = /<article class="Box-row">([\s\S]*?)<\/article>/g;
const REPO_HREF_RE = /<h2 class="h3 lh-condensed">[\s\S]*?<a [^>]*href="\/([^"]+)"/;
const DESC_RE = /<p class="col-9 color-fg-muted my-1 tmp-pr-4">\s*([\s\S]*?)\s*<\/p>/;
const LANG_NAME_RE = /<span itemprop="programmingLanguage">([^<]+)<\/span>/;
const LANG_COLOR_RE = /<span class="repo-language-color" style="background-color:\s*([^"]+)"/;
const STARS_RE = /href="\/[^"]+\/stargazers"[\s\S]*?<\/svg>\s*([\d,]+)\s*<\/a>/;
const FORKS_RE = /href="\/[^"]+\/forks"[\s\S]*?<\/svg>\s*([\d,]+)\s*<\/a>/;
const PERIOD_STARS_RE = /class="d-inline-block float-sm-right">[\s\S]*?<\/svg>\s*([\d,]+)\s+stars/;

function decodeHtmlEntities(s: string): string {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function parseNumberWithCommas(text: string): number {
  return parseInt(text.replace(/,/g, ''), 10) || 0;
}

function parseTrendingHtml(html: string): TrendingRepository[] {
  const repos: TrendingRepository[] = [];
  let match: RegExpExecArray | null;
  let rank = 0;

  ARTICLE_RE.lastIndex = 0;
  while ((match = ARTICLE_RE.exec(html)) !== null) {
    const block = match[1];
    const repoMatch = REPO_HREF_RE.exec(block);
    if (!repoMatch) continue;

    const path = repoMatch[1].trim();
    const [owner, name] = path.split('/');
    if (!owner || !name) continue;

    const descMatch = DESC_RE.exec(block);
    const description = descMatch
      ? decodeHtmlEntities(descMatch[1].replace(/\s+/g, ' ').trim())
      : null;

    const langName = LANG_NAME_RE.exec(block)?.[1] ?? null;
    const langColor = LANG_COLOR_RE.exec(block)?.[1]?.trim() ?? null;
    const language = langName ? { name: langName, color: langColor || '#888' } : null;

    const starsMatch = STARS_RE.exec(block);
    const forksMatch = FORKS_RE.exec(block);
    const periodMatch = PERIOD_STARS_RE.exec(block);

    rank += 1;
    repos.push({
      rank,
      owner,
      name,
      nameWithOwner: `${owner}/${name}`,
      url: `https://github.com/${owner}/${name}`,
      description: description || null,
      language,
      stargazerCount: starsMatch ? parseNumberWithCommas(starsMatch[1]) : 0,
      forkCount: forksMatch ? parseNumberWithCommas(forksMatch[1]) : 0,
      periodStars: periodMatch ? parseNumberWithCommas(periodMatch[1]) : 0,
      avatarUrl: `https://avatars.githubusercontent.com/${owner}?size=80`,
    });
  }

  return repos;
}

async function fetchAndParse(
  since: TrendingWindow,
  language: string | undefined
): Promise<TrendingRepository[]> {
  const response = await fetch(buildTrendingUrl(since, language), {
    headers: { 'User-Agent': USER_AGENT, Accept: 'text/html' },
  });

  if (!response.ok) {
    throw new Error(`GitHub trending fetch failed: ${response.status}`);
  }

  const html = await response.text();
  return parseTrendingHtml(html);
}

export async function fetchTrending(options: {
  since: TrendingWindow;
  language?: string;
}): Promise<TrendingResult> {
  const storage = getStorage();
  const cacheKey = buildCacheKey(options.since, options.language);
  const ttl = TTL_BY_WINDOW[options.since];

  try {
    const cached = await storage.get(cacheKey);
    if (cached) {
      return {
        success: true,
        data: JSON.parse(cached),
        source: 'cache',
      };
    }
  } catch {
    // Continue on cache miss
  }

  try {
    const data = await fetchAndParse(options.since, options.language);
    if (data.length === 0) throw new Error('Parsed zero repositories');

    try {
      await storage.set(cacheKey, JSON.stringify(data), ttl);
    } catch {
      // Non-fatal cache write failure
    }

    return { success: true, data, source: 'live' };
  } catch (error) {
    const fallback = await fetchTopRepositories(options.language, 25, true);
    if (fallback.success) {
      const data: TrendingRepository[] = fallback.data.map((r) => ({
        rank: r.rank,
        owner: r.owner.login,
        name: r.nameWithOwner.split('/')[1] ?? r.nameWithOwner,
        nameWithOwner: r.nameWithOwner,
        url: r.url,
        description: r.description,
        language: r.primaryLanguage,
        stargazerCount: r.stargazerCount,
        forkCount: r.forkCount,
        periodStars: 0,
        avatarUrl: r.owner.avatarUrl,
      }));

      try {
        await storage.set(cacheKey, JSON.stringify(data), Math.min(ttl, 1800));
      } catch {}

      return {
        success: true,
        data,
        source: 'fallback',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }

    return {
      success: false,
      data: [],
      source: 'fallback',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

