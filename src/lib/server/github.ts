import { cache } from 'react';
import type {
  GitHubProfile,
  GitHubUser,
  GitHubRepository,
  GitHubOrganization,
  LanguageStats,
  ContributionsCollection,
  ContributionWeek,
  ContributionDay,
  ExternalContribution,
  GraphQLUserResponse,
  GraphQLOrganizationResponse,
  GraphQLRepositoryNode,
  RESTUserResponse,
  RESTRepoResponse,
  RESTOrgResponse,
  GitHubResult,
  GitHubError,
} from '@/lib/types/github';
import { LANGUAGE_COLORS } from '@/lib/types/portfolio';
import { enrichRepositories } from '@/lib/server/repo-analyzer';
import { getStorage } from '@/lib/server/cache/storage';
import {
  getRateLimitResetMinutes,
  isGitHubRateLimited,
  isLowRateLimitBudget,
  updateRateLimitFromHeaders,
} from '@/lib/server/github-rate-limit';

const GITHUB_GRAPHQL_URL = 'https://api.github.com/graphql';
const GITHUB_REST_URL = 'https://api.github.com';
const USER_AGENT = 'git-overview';
const PROFILE_CACHE_TTL_SECONDS = 1800; // 30 minutes
const PROFILE_STALE_TTL_SECONDS = 86400; // 24 hours
const inFlightProfileRequests = new Map<string, Promise<GitHubResult<GitHubProfile>>>();

function getGitHubToken(): string | undefined {
  return process.env.GITHUB_TOKEN;
}

const REPO_FIELDS = `
  name
  description
  url
  homepageUrl
  stargazerCount
  forkCount
  licenseInfo { spdxId name }
  defaultBranchRef {
    target {
      ... on Commit {
        history(first: 0) {
          totalCount
        }
      }
    }
  }
  primaryLanguage { name color }
  languages(first: 10) {
    edges {
      size
      node {
        name
        color
      }
    }
  }
  isPrivate
  isFork
  isArchived
  repositoryTopics(first: 10) {
    nodes { topic { name } }
  }
  pushedAt
  createdAt
`;

const USER_QUERY = `
query GetUserProfile($username: String!) {
  user(login: $username) {
    login
    name
    bio
    avatarUrl
    location
    company
    websiteUrl
    twitterUsername
    email
    followers { totalCount }
    following { totalCount }
    createdAt
    updatedAt
    repositories(first: 100, orderBy: {field: STARGAZERS, direction: DESC}, privacy: PUBLIC) {
      totalCount
      nodes { ${REPO_FIELDS} }
    }
    pinnedItems(first: 6, types: REPOSITORY) {
      nodes {
        ... on Repository { ${REPO_FIELDS} }
      }
    }
    contributionsCollection {
      totalCommitContributions
      totalIssueContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
            color
          }
        }
      }
      pullRequestContributionsByRepository(maxRepositories: 100) {
        repository {
          nameWithOwner
          owner { login }
          primaryLanguage { name color }
          stargazerCount
        }
        contributions {
          totalCount
        }
      }
      commitContributionsByRepository(maxRepositories: 100) {
        repository {
          nameWithOwner
          owner { login }
          primaryLanguage { name color }
        }
        contributions {
          totalCount
        }
      }
    }
  }
}
`;

const ORG_QUERY = `
query GetOrgProfile($username: String!) {
  organization(login: $username) {
    login
    name
    description
    avatarUrl
    location
    websiteUrl
    twitterUsername
    email
    createdAt
    updatedAt
    repositories(first: 100, orderBy: {field: STARGAZERS, direction: DESC}, privacy: PUBLIC) {
      totalCount
      nodes { ${REPO_FIELDS} }
    }
    pinnedItems(first: 6, types: REPOSITORY) {
      nodes {
        ... on Repository { ${REPO_FIELDS} }
      }
    }
  }
}
`;

// Fetch public organizations via REST API (does not require read:org scope)
async function fetchUserOrgsREST(username: string): Promise<GitHubOrganization[]> {
  try {
    const token = getGitHubToken();
    const headers: HeadersInit = {
      'User-Agent': USER_AGENT,
      Accept: 'application/vnd.github.v3+json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
    const response = await fetch(`${GITHUB_REST_URL}/users/${username}/orgs`, { headers });
    updateRateLimitFromHeaders(response.headers, response.status);
    if (!response.ok) return [];
    const orgs = (await response.json()) as RESTOrgResponse[];
    return orgs.map((org) => ({
      login: org.login,
      name: org.description || org.login,
      avatarUrl: org.avatar_url,
      url: `https://github.com/${org.login}`,
      description: org.description,
    }));
  } catch {
    return [];
  }
}

async function executeGraphQL<T>(query: string, username: string, token: string): Promise<{
  ok: boolean;
  status: number;
  statusText: string;
  data?: T;
  errors?: Array<{ message: string }>;
}> {
  const response = await fetch(GITHUB_GRAPHQL_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': USER_AGENT,
    },
    body: JSON.stringify({ query, variables: { username } }),
  });

  updateRateLimitFromHeaders(response.headers, response.status);
  if (!response.ok) {
    return { ok: false, status: response.status, statusText: response.statusText };
  }

  const json = (await response.json()) as { data?: T; errors?: Array<{ message: string }> };
  return { ok: true, status: response.status, statusText: response.statusText, ...json };
}

// Fetch user (or organization fallback) via GraphQL API
async function fetchUserGraphQL(username: string): Promise<GitHubResult<GitHubProfile>> {
  const token = getGitHubToken();
  if (!token) {
    return {
      success: false,
      error: {
        type: 'UNAUTHORIZED',
        message: 'GitHub token not configured. Using REST API fallback.',
      },
    };
  }

  try {
    const userRes = await executeGraphQL<GraphQLUserResponse>(USER_QUERY, username, token);

    if (!userRes.ok) {
      if (userRes.status === 401) {
        return {
          success: false,
          error: { type: 'UNAUTHORIZED', message: 'Invalid GitHub token', status: 401 },
        };
      }
      if (userRes.status === 403 || userRes.status === 429) {
        return {
          success: false,
          error: { type: 'RATE_LIMIT', message: 'GitHub API rate limit exceeded', status: userRes.status },
        };
      }
      return {
        success: false,
        error: {
          type: 'UNKNOWN',
          message: `GitHub API error: ${userRes.statusText}`,
          status: userRes.status,
        },
      };
    }

    if (userRes.data?.user) {
      const profile = await transformGraphQLResponse(userRes.data);
      profile.organizations = await fetchUserOrgsREST(username);
      return { success: true, data: profile };
    }

    const notFound = userRes.errors?.some((e) => e.message.includes('Could not resolve')) ?? true;
    if (!notFound && userRes.errors?.length) {
      return {
        success: false,
        error: { type: 'UNKNOWN', message: userRes.errors[0].message },
      };
    }

    // Account login may belong to a GitHub Organization rather than a personal User
    const orgRes = await executeGraphQL<GraphQLOrganizationResponse>(ORG_QUERY, username, token);
    if (orgRes.ok && orgRes.data?.organization) {
      const profile = await transformGraphQLOrgResponse(orgRes.data);
      return { success: true, data: profile };
    }

    // Tokens without read:org cannot query GraphQL organization fields; fall back to REST API
    const orgScopeError = orgRes.errors?.some(
      (e) =>
        e.message.includes('INSUFFICIENT_SCOPES') ||
        e.message.includes('required scopes') ||
        e.message.includes('read:org')
    );
    if (orgScopeError || !orgRes.ok) {
      return {
        success: false,
        error: {
          type: 'UNAUTHORIZED',
          message: 'Organization GraphQL query requires read:org scope; using REST fallback.',
        },
      };
    }

    return {
      success: false,
      error: { type: 'NOT_FOUND', message: `User "${username}" not found` },
    };
  } catch (error) {
    return {
      success: false,
      error: {
        type: 'UNKNOWN',
        message: error instanceof Error ? error.message : 'Unknown error occurred',
      },
    };
  }
}

// Fetch user via REST API (fallback, no token needed)
async function fetchUserREST(username: string): Promise<GitHubResult<GitHubProfile>> {
  if (isGitHubRateLimited()) {
    const mins = getRateLimitResetMinutes();
    return {
      success: false,
      error: {
        type: 'RATE_LIMIT',
        message: `GitHub API rate limit exceeded.${mins ? ` Resets in ~${mins} min.` : ''}`,
        status: 403,
      },
    };
  }

  try {
    const token = getGitHubToken();
    const headers: HeadersInit = {
      'User-Agent': USER_AGENT,
      Accept: 'application/vnd.github.v3+json',
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const userResponse = await fetch(`${GITHUB_REST_URL}/users/${username}`, { headers });
    updateRateLimitFromHeaders(userResponse.headers, userResponse.status);

    if (!userResponse.ok) {
      if (userResponse.status === 404) {
        return {
          success: false,
          error: { type: 'NOT_FOUND', message: `User "${username}" not found`, status: 404 },
        };
      }
      if (userResponse.status === 403 || userResponse.status === 429) {
        return {
          success: false,
          error: { type: 'RATE_LIMIT', message: 'GitHub API rate limit exceeded', status: userResponse.status },
        };
      }
      return {
        success: false,
        error: {
          type: 'UNKNOWN',
          message: `GitHub API error: ${userResponse.statusText}`,
          status: userResponse.status,
        },
      };
    }

    const userData = (await userResponse.json()) as RESTUserResponse;

    const reposEndpoint =
      userData.public_repos > 100
        ? `${GITHUB_REST_URL}/search/repositories?q=user:${encodeURIComponent(username)}&sort=stars&order=desc&per_page=100`
        : `${GITHUB_REST_URL}/users/${username}/repos?sort=pushed&direction=desc&per_page=100`;

    const [reposResponse, orgsResponse, contributions] = await Promise.all([
      fetch(reposEndpoint, { headers }),
      fetch(`${GITHUB_REST_URL}/users/${username}/orgs?per_page=10`, { headers }),
      fetchPublicContributions(username),
    ]);

    updateRateLimitFromHeaders(reposResponse.headers, reposResponse.status);
    updateRateLimitFromHeaders(orgsResponse.headers, orgsResponse.status);

    let reposData: RESTRepoResponse[] = [];
    if (reposResponse.ok) {
      const rawRepos = (await reposResponse.json()) as RESTRepoResponse[] | { items?: RESTRepoResponse[] };
      reposData = Array.isArray(rawRepos) ? rawRepos : rawRepos.items || [];
    }
    const orgsData = orgsResponse.ok ? ((await orgsResponse.json()) as RESTOrgResponse[]) : [];

    // Prioritize top starred + most recently updated public repos (including forks) while staying within rate budget
    const publicAll = reposData.filter((r) => !r.private);
    const maxEnrichCount = token ? 15 : 6;
    const byStars = [...publicAll].sort((a, b) => b.stargazers_count - a.stargazers_count);
    const byPushed = [...publicAll].sort(
      (a, b) =>
        new Date(b.pushed_at || b.created_at || 0).getTime() -
        new Date(a.pushed_at || a.created_at || 0).getTime()
    );
    const priorityMap = new Map<string, RESTRepoResponse>();
    for (let i = 0; i < maxEnrichCount; i++) {
      if (byStars[i] && priorityMap.size < maxEnrichCount) priorityMap.set(byStars[i].name, byStars[i]);
      if (byPushed[i] && priorityMap.size < maxEnrichCount) priorityMap.set(byPushed[i].name, byPushed[i]);
    }
    const priorityRepos = Array.from(priorityMap.values());

    const repoLanguagesMap = new Map<string, Record<string, number>>();
    const repoCommitCountMap = new Map<string, number>();

    const allowLanguages = Boolean(token) || (!isGitHubRateLimited() && !isLowRateLimitBudget(10));
    const allowCommits = Boolean(token) || (!isGitHubRateLimited() && !isLowRateLimitBudget(20));

    if (allowLanguages || allowCommits) {
      await Promise.all(
        priorityRepos.map(async (repo) => {
          const tasks: Promise<void>[] = [];
          if (allowLanguages) {
            tasks.push(
              fetch(`${GITHUB_REST_URL}/repos/${username}/${repo.name}/languages`, { headers })
                .then(async (res) => {
                  updateRateLimitFromHeaders(res.headers, res.status);
                  if (res.ok) {
                    const data = (await res.json()) as Record<string, number>;
                    repoLanguagesMap.set(repo.name, data);
                  }
                })
                .catch(() => {})
            );
          }
          if (allowCommits) {
            tasks.push(
              fetch(`${GITHUB_REST_URL}/repos/${username}/${repo.name}/commits?per_page=1`, { headers })
                .then(async (res) => {
                  updateRateLimitFromHeaders(res.headers, res.status);
                  if (!res.ok) return;
                  const linkHeader = res.headers.get('Link');
                  const lastMatch = linkHeader?.match(/[?&]page=(\d+)>;\s*rel="last"/);
                  if (lastMatch) {
                    repoCommitCountMap.set(repo.name, parseInt(lastMatch[1], 10));
                  } else {
                    const commits = (await res.json()) as unknown[];
                    if (Array.isArray(commits) && commits.length > 0) {
                      repoCommitCountMap.set(repo.name, commits.length);
                    }
                  }
                })
                .catch(() => {})
            );
          }
          await Promise.all(tasks);
        })
      );
    }

    const profile = await transformRESTResponse(
      userData,
      reposData,
      orgsData,
      contributions,
      repoLanguagesMap,
      repoCommitCountMap
    );
    return { success: true, data: profile };
  } catch (error) {
    return {
      success: false,
      error: {
        type: 'UNKNOWN',
        message: error instanceof Error ? error.message : 'Unknown error occurred',
      },
    };
  }
}

async function fetchUncachedGitHubProfile(username: string): Promise<GitHubResult<GitHubProfile>> {
  const token = getGitHubToken();

  if (token) {
    const graphqlResult = await fetchUserGraphQL(username);
    if (graphqlResult.success) {
      return graphqlResult;
    }
    if (graphqlResult.error.type === 'NOT_FOUND') {
      return graphqlResult;
    }
    // Fall back to REST on token/scope or transient errors
  }

  return fetchUserREST(username);
}

// Main cached fetch function - deduplicates within request, concurrent callers, and Redis/Memory storage
export const fetchGitHubProfile = cache(
  async (username: string): Promise<GitHubResult<GitHubProfile>> => {
    const cleanUsername = username.trim().replace(/^@/, '');
    if (!cleanUsername) {
      return {
        success: false,
        error: { type: 'NOT_FOUND', message: 'Username is required' },
      };
    }

    const keyLower = cleanUsername.toLowerCase();
    const freshKey = `profile:v2:${keyLower}`;
    const staleKey = `profile:stale:v2:${keyLower}`;
    const storage = getStorage();

    try {
      const cached = await storage.get(freshKey);
      if (cached) {
        return { success: true, data: JSON.parse(cached) as GitHubProfile };
      }
    } catch {
      // Ignore cache read error
    }

    const existingInFlight = inFlightProfileRequests.get(keyLower);
    if (existingInFlight) {
      return existingInFlight;
    }

    const promise = (async (): Promise<GitHubResult<GitHubProfile>> => {
      const result = await fetchUncachedGitHubProfile(cleanUsername);

      if (result.success) {
        try {
          const serialized = JSON.stringify(result.data);
          await Promise.all([
            storage.set(freshKey, serialized, PROFILE_CACHE_TTL_SECONDS),
            storage.set(staleKey, serialized, PROFILE_STALE_TTL_SECONDS),
          ]);
        } catch {
          // Non-fatal cache write failure
        }
        return result;
      }

      // If rate-limited or transient failure, serve stale cached profile if available
      if (result.error.type === 'RATE_LIMIT' || result.error.type === 'UNKNOWN') {
        try {
          const stale = await storage.get(staleKey);
          if (stale) {
            return { success: true, data: JSON.parse(stale) as GitHubProfile };
          }
        } catch {
          // Ignore stale read failure
        }
      }

      return result;
    })();

    inFlightProfileRequests.set(keyLower, promise);
    try {
      return await promise;
    } finally {
      inFlightProfileRequests.delete(keyLower);
    }
  }
);

function normalizeLicense(
  spdxId?: string | null,
  name?: string | null
): { spdxId: string; name?: string | null } | null {
  if (!spdxId || spdxId === 'NOASSERTION') return null;
  return { spdxId, name: name ?? null };
}

function mapGraphQLRepo(repo: GraphQLRepositoryNode): GitHubRepository {
  return {
    name: repo.name,
    description: repo.description,
    url: repo.url,
    homepageUrl: repo.homepageUrl,
    stargazerCount: repo.stargazerCount,
    forkCount: repo.forkCount,
    commitCount: repo.defaultBranchRef?.target?.history?.totalCount ?? null,
    license: normalizeLicense(repo.licenseInfo?.spdxId, repo.licenseInfo?.name),
    primaryLanguage: repo.primaryLanguage,
    languages: repo.languages,
    isPrivate: repo.isPrivate,
    isFork: repo.isFork,
    isArchived: repo.isArchived,
    topics: repo.repositoryTopics.nodes.map((t) => t.topic.name),
    pushedAt: repo.pushedAt,
    createdAt: repo.createdAt,
  };
}

async function enrichAndResolvePinned(
  login: string,
  repositories: GitHubRepository[],
  pinnedRepositories: GitHubRepository[]
): Promise<{ enrichedRepositories: GitHubRepository[]; enrichedPinned: GitHubRepository[] }> {
  const enrichedRepositories = await enrichRepositories(login, repositories);
  const enrichedByName = new Map(enrichedRepositories.map((r) => [r.name, r]));
  const missingPinned = pinnedRepositories.filter((r) => !enrichedByName.has(r.name));
  const extraEnrichedPinned =
    missingPinned.length > 0 ? await enrichRepositories(login, missingPinned) : [];
  for (const r of extraEnrichedPinned) {
    enrichedByName.set(r.name, r);
  }
  const enrichedPinned =
    pinnedRepositories.length > 0
      ? pinnedRepositories.map((r) => enrichedByName.get(r.name) ?? r)
      : enrichedRepositories.filter((r) => !r.isFork).slice(0, 6);

  return { enrichedRepositories, enrichedPinned };
}

async function transformGraphQLOrgResponse(data: GraphQLOrganizationResponse): Promise<GitHubProfile> {
  const org = data.organization!;
  const repositories: GitHubRepository[] = org.repositories.nodes.map(mapGraphQLRepo);
  const pinnedRepositories: GitHubRepository[] = org.pinnedItems.nodes.map(mapGraphQLRepo);

  const originalRepos = repositories.filter((repo) => !repo.isFork);
  const languages = calculateLanguageStats(originalRepos);
  const yearsActive = calculateYearsActive(org.createdAt);
  const { enrichedRepositories, enrichedPinned } = await enrichAndResolvePinned(
    org.login,
    repositories,
    pinnedRepositories
  );

  const totalStars = repositories.reduce((sum, repo) => sum + repo.stargazerCount, 0);
  const originalStars = originalRepos.reduce((sum, repo) => sum + repo.stargazerCount, 0);
  const totalForks = repositories.reduce((sum, repo) => sum + repo.forkCount, 0);

  return {
    user: {
      login: org.login,
      name: org.name,
      bio: org.description,
      avatarUrl: org.avatarUrl,
      location: org.location,
      company: null,
      websiteUrl: org.websiteUrl,
      twitterUsername: org.twitterUsername,
      email: org.email,
      followers: 0,
      following: 0,
      createdAt: org.createdAt,
      updatedAt: org.updatedAt,
    },
    repositories: enrichedRepositories,
    pinnedRepositories: enrichedPinned,
    contributions: null,
    languages,
    organizations: [],
    stats: {
      totalRepos: org.repositories.totalCount,
      totalStars,
      originalStars,
      totalForks,
      followers: 0,
      following: 0,
      yearsActive,
    },
  };
}
async function transformGraphQLResponse(data: GraphQLUserResponse): Promise<GitHubProfile> {
  const user = data.user!;

  const repositories: GitHubRepository[] = user.repositories.nodes.map(mapGraphQLRepo);
  const pinnedRepositories: GitHubRepository[] = user.pinnedItems.nodes.map(mapGraphQLRepo);

  const userLogin = user.login.toLowerCase();
  const externalContributionsMap = new Map<string, ExternalContribution>();

  for (const prContrib of user.contributionsCollection?.pullRequestContributionsByRepository || []) {
    const ownerLogin = prContrib.repository.owner.login.toLowerCase();
    if (ownerLogin !== userLogin) {
      const repoKey = prContrib.repository.nameWithOwner;
      const existing = externalContributionsMap.get(repoKey);
      if (existing) {
        existing.prCount += prContrib.contributions.totalCount;
      } else {
        externalContributionsMap.set(repoKey, {
          repoName: prContrib.repository.nameWithOwner,
          owner: prContrib.repository.owner.login,
          prCount: prContrib.contributions.totalCount,
          commitCount: 0,
          language: prContrib.repository.primaryLanguage,
          stargazerCount: prContrib.repository.stargazerCount,
        });
      }
    }
  }

  for (const commitContrib of user.contributionsCollection?.commitContributionsByRepository || []) {
    const ownerLogin = commitContrib.repository.owner.login.toLowerCase();
    if (ownerLogin !== userLogin) {
      const repoKey = commitContrib.repository.nameWithOwner;
      const existing = externalContributionsMap.get(repoKey);
      if (existing) {
        existing.commitCount += commitContrib.contributions.totalCount;
      } else {
        externalContributionsMap.set(repoKey, {
          repoName: commitContrib.repository.nameWithOwner,
          owner: commitContrib.repository.owner.login,
          prCount: 0,
          commitCount: commitContrib.contributions.totalCount,
          language: commitContrib.repository.primaryLanguage,
          stargazerCount: 0,
        });
      }
    }
  }

  const externalContributions = Array.from(externalContributionsMap.values()).sort(
    (a, b) => b.prCount + b.commitCount - (a.prCount + a.commitCount)
  );

  const externalPRCount = externalContributions.reduce((sum, c) => sum + c.prCount, 0);
  const externalCommitCount = externalContributions.reduce((sum, c) => sum + c.commitCount, 0);

  const contributions: ContributionsCollection = {
    totalCommitContributions: user.contributionsCollection?.totalCommitContributions || 0,
    totalIssueContributions: user.contributionsCollection?.totalIssueContributions || 0,
    totalPullRequestContributions: user.contributionsCollection?.totalPullRequestContributions || 0,
    totalPullRequestReviewContributions:
      user.contributionsCollection?.totalPullRequestReviewContributions || 0,
    contributionCalendar: user.contributionsCollection?.contributionCalendar || {
      totalContributions: 0,
      weeks: [],
    },
    externalContributions,
    externalPRCount,
    externalCommitCount,
  };

  const originalRepos = repositories.filter((repo) => !repo.isFork);
  const languages = calculateLanguageStats(originalRepos);
  const yearsActive = calculateYearsActive(user.createdAt);

  const { enrichedRepositories, enrichedPinned } = await enrichAndResolvePinned(
    user.login,
    repositories,
    pinnedRepositories
  );

  const totalStars = repositories.reduce((sum, repo) => sum + repo.stargazerCount, 0);
  const originalStars = originalRepos.reduce((sum, repo) => sum + repo.stargazerCount, 0);
  const totalForks = repositories.reduce((sum, repo) => sum + repo.forkCount, 0);

  const organizations: GitHubOrganization[] = (user.organizations?.nodes || []).map((org) => ({
    login: org.login,
    name: org.name,
    avatarUrl: org.avatarUrl,
    url: org.url,
    description: org.description,
  }));

  return {
    user: {
      login: user.login,
      name: user.name,
      bio: user.bio,
      avatarUrl: user.avatarUrl,
      location: user.location,
      company: user.company,
      websiteUrl: user.websiteUrl,
      twitterUsername: user.twitterUsername,
      email: user.email,
      followers: user.followers.totalCount,
      following: user.following.totalCount,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
    repositories: enrichedRepositories,
    pinnedRepositories: enrichedPinned,
    contributions,
    languages,
    organizations,
    stats: {
      totalRepos: user.repositories.totalCount,
      totalStars,
      originalStars,
      totalForks,
      followers: user.followers.totalCount,
      following: user.following.totalCount,
      yearsActive,
    },
  };
}

// Fetch public contribution calendar without token (fallback)
async function fetchPublicContributions(username: string): Promise<ContributionsCollection | null> {
  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
      {
        headers: { 'User-Agent': USER_AGENT },
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.contributions || !Array.isArray(data.contributions)) return null;

    const totalContributions =
      data.total?.lastYear ??
      Object.values(data.total || {}).reduce(
        (a: number, b: unknown) => a + (typeof b === 'number' ? b : 0),
        0
      );

    const colorMap: Record<number, string> = {
      0: '#161b22',
      1: '#0e4429',
      2: '#006d32',
      3: '#26a641',
      4: '#39d353',
    };

    const days = data.contributions as Array<{ date: string; count: number; level: number }>;
    const weeks: ContributionWeek[] = [];
    let currentWeek: ContributionDay[] = [];

    for (const d of days) {
      currentWeek.push({
        date: d.date,
        contributionCount: d.count,
        color: colorMap[d.level] || (d.count > 0 ? '#26a641' : '#161b22'),
      });
      if (currentWeek.length === 7) {
        weeks.push({ contributionDays: currentWeek });
        currentWeek = [];
      }
    }
    if (currentWeek.length > 0) {
      weeks.push({ contributionDays: currentWeek });
    }

    return {
      totalCommitContributions: typeof totalContributions === 'number' ? totalContributions : 0,
      totalIssueContributions: 0,
      totalPullRequestContributions: 0,
      totalPullRequestReviewContributions: 0,
      contributionCalendar: {
        totalContributions: typeof totalContributions === 'number' ? totalContributions : 0,
        weeks: weeks.slice(-52),
      },
      externalContributions: [],
      externalPRCount: 0,
      externalCommitCount: 0,
    };
  } catch {
    return null;
  }
}

// Transform REST response to normalized profile
async function transformRESTResponse(
  userData: RESTUserResponse,
  reposData: RESTRepoResponse[],
  orgsData: RESTOrgResponse[],
  contributions: ContributionsCollection | null = null,
  repoLanguagesMap?: Map<string, Record<string, number>>,
  repoCommitCountMap?: Map<string, number>
): Promise<GitHubProfile> {
  const repositories: GitHubRepository[] = reposData
    .filter((repo) => !repo.private)
    .map((repo) => {
      const langData = repoLanguagesMap?.get(repo.name);
      const sortedEdges = langData
        ? Object.entries(langData)
            .sort(([, a], [, b]) => b - a)
            .map(([name, size]) => ({
              size,
              node: {
                name,
                color: LANGUAGE_COLORS[name] || '#8b949e',
              },
            }))
        : [];
      const languages = sortedEdges.length > 0 ? { edges: sortedEdges } : undefined;
      const primaryLanguage = repo.language
        ? { name: repo.language, color: LANGUAGE_COLORS[repo.language] || '#8b949e' }
        : sortedEdges[0]
          ? sortedEdges[0].node
          : null;

      return {
        name: repo.name,
        description: repo.description,
        url: repo.html_url,
        homepageUrl: repo.homepage,
        stargazerCount: repo.stargazers_count,
        forkCount: repo.forks_count,
        commitCount: repoCommitCountMap?.get(repo.name) ?? null,
        license: normalizeLicense(repo.license?.spdx_id, repo.license?.name),
        primaryLanguage,
        isPrivate: repo.private,
        isFork: repo.fork,
        isArchived: repo.archived,
        topics: repo.topics || [],
        pushedAt: repo.pushed_at,
        createdAt: repo.created_at,
        languages,
      };
    })
    .sort((a, b) => b.stargazerCount - a.stargazerCount);

  const originalRepos = repositories.filter((repo) => !repo.isFork);
  const languages = calculateLanguageStats(originalRepos);
  const yearsActive = calculateYearsActive(userData.created_at);

  const enrichedRepositories = await enrichRepositories(userData.login, repositories);
  const enrichedPinned = enrichedRepositories.filter((repo) => !repo.isFork).slice(0, 6);

  const totalStars = repositories.reduce((sum, repo) => sum + repo.stargazerCount, 0);
  const originalStars = originalRepos.reduce((sum, repo) => sum + repo.stargazerCount, 0);
  const totalForks = repositories.reduce((sum, repo) => sum + repo.forkCount, 0);

  const organizations: GitHubOrganization[] = orgsData.map((org) => ({
    login: org.login,
    name: null,
    avatarUrl: org.avatar_url,
    url: `https://github.com/${org.login}`,
    description: org.description,
  }));

  return {
    user: {
      login: userData.login,
      name: userData.name,
      bio: userData.bio,
      avatarUrl: userData.avatar_url,
      location: userData.location,
      company: userData.company,
      websiteUrl: userData.blog,
      twitterUsername: userData.twitter_username,
      email: userData.email,
      followers: userData.followers,
      following: userData.following,
      createdAt: userData.created_at,
      updatedAt: userData.updated_at,
    },
    repositories: enrichedRepositories,
    pinnedRepositories: enrichedPinned,
    contributions,
    languages,
    organizations,
    stats: {
      totalRepos: userData.public_repos,
      totalStars,
      originalStars,
      totalForks,
      followers: userData.followers,
      following: userData.following,
      yearsActive,
    },
  };
}

export function calculateLanguageStats(repositories: GitHubRepository[]): LanguageStats[] {
  const languageBytes = new Map<string, { bytes: number; color: string }>();

  for (const repo of repositories) {
    if (repo.languages?.edges) {
      for (const edge of repo.languages.edges) {
        const existing = languageBytes.get(edge.node.name);
        if (existing) {
          existing.bytes += edge.size;
        } else {
          languageBytes.set(edge.node.name, {
            bytes: edge.size,
            color: edge.node.color,
          });
        }
      }
    } else if (repo.primaryLanguage) {
      const existing = languageBytes.get(repo.primaryLanguage.name);
      if (existing) {
        existing.bytes += 1;
      } else {
        languageBytes.set(repo.primaryLanguage.name, {
          bytes: 1,
          color: repo.primaryLanguage.color,
        });
      }
    }
  }

  const totalBytes = Array.from(languageBytes.values()).reduce((sum, lang) => sum + lang.bytes, 0);
  if (totalBytes === 0) return [];

  const stats: LanguageStats[] = Array.from(languageBytes.entries())
    .map(([name, data]) => ({
      name,
      color: data.color,
      percentage: Math.round((data.bytes / totalBytes) * 100),
      size: data.bytes,
    }))
    .sort((a, b) => b.size - a.size)
    .slice(0, 10);

  const sum = stats.reduce((s, x) => s + x.percentage, 0);
  if (stats.length > 0 && sum !== 100) {
    stats[0].percentage += 100 - sum;
  }

  return stats;
}

export function calculateYearsActive(createdAt: string): number {
  const created = new Date(createdAt);
  const now = new Date();
  const years = (now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24 * 365);
  return Math.max(1, Math.round(years));
}

export async function checkRateLimit(): Promise<{ remaining: number; reset: Date } | null> {
  try {
    const token = getGitHubToken();
    const headers: HeadersInit = {
      'User-Agent': USER_AGENT,
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${GITHUB_REST_URL}/rate_limit`, { headers });
    if (!response.ok) return null;

    const data = await response.json();
    return {
      remaining: data.resources.core.remaining,
      reset: new Date(data.resources.core.reset * 1000),
    };
  } catch {
    return null;
  }
}
