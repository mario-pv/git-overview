import type { GitHubRepository, ProjectAnalysis } from '@/lib/types/github';
import { getStorage } from '@/lib/server/cache/storage';
import {
  isGitHubRateLimited,
  isLowRateLimitBudget,
  updateRateLimitFromHeaders,
} from '@/lib/server/github-rate-limit';

const USER_AGENT = 'git-overview';

// Persistent cache TTL for repository analysis results (6 hours)
const ANALYSIS_CACHE_TTL_SECONDS = 6 * 60 * 60;
const analysisCache = new Map<string, { analysis: ProjectAnalysis; description: string | null; timestamp: number }>();
const CACHE_TTL_MS = 60 * 60 * 1000;

function cleanReadmeText(md: string): string | null {
  const lines = md.split('\n');
  const paragraphs: string[] = [];
  let current: string[] = [];

  for (let rawLine of lines) {
    let line = rawLine.trim();
    if (!line) {
      if (current.length) {
        paragraphs.push(current.join(' '));
        current = [];
      }
      continue;
    }

    // Skip markdown headers, HTML tags, badge blocks, code fences, install commands
    if (
      line.startsWith('#') ||
      line.startsWith('<!--') ||
      line.startsWith('<') ||
      line.startsWith('[![') ||
      line.startsWith('```') ||
      line.startsWith('git clone') ||
      line.startsWith('npm ') ||
      line.startsWith('mvn ') ||
      line.startsWith('pip ') ||
      line.startsWith('uv ')
    ) {
      continue;
    }

    // Strip inline markdown images: ![alt](url)
    line = line.replace(/!\[([^\]]*)\]\([^)]+\)/g, '');
    // Strip markdown links: [text](url) -> text
    line = line.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
    // Strip inline code backticks: `code` -> code
    line = line.replace(/`([^`]+)`/g, '$1');
    // Strip bold/italic formatting
    line = line.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1');

    if (line.trim()) {
      current.push(line.trim());
    }
  }

  if (current.length) {
    paragraphs.push(current.join(' '));
  }

  for (const p of paragraphs) {
    const clean = p.trim();
    // Skip badges, table of contents, or trivial short lines
    if (
      clean.length >= 35 &&
      !clean.toLowerCase().startsWith('license') &&
      !clean.toLowerCase().startsWith('table of contents') &&
      !clean.toLowerCase().startsWith('contents') &&
      !clean.toLowerCase().startsWith('built with')
    ) {
      // Return first 1-2 complete sentences if available
      const sentences = clean.match(/[^.!?]+[.!?]+/g);
      if (sentences && sentences.length > 0) {
        const candidate = sentences.slice(0, 2).join(' ').trim();
        if (candidate.length >= 35) {
          return candidate.length > 220 ? candidate.slice(0, 217) + '...' : candidate;
        }
      }
      return clean.length > 220 ? clean.slice(0, 217) + '...' : clean;
    }
  }

  return null;
}

function getGitHubHeaders(accept = 'application/vnd.github.v3+json'): HeadersInit {
  const token = process.env.GITHUB_TOKEN;
  return {
    'User-Agent': USER_AGENT,
    Accept: accept,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function fetchRawFile(owner: string, repoName: string, filePath: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://raw.githubusercontent.com/${owner}/${repoName}/HEAD/${filePath}`,
      { headers: { 'User-Agent': USER_AGENT } }
    );
    if (res.ok) return await res.text();
  } catch {
    // Ignore raw fetch error
  }
  return null;
}

async function rawFileExists(owner: string, repoName: string, filePath: string): Promise<boolean> {
  try {
    const res = await fetch(
      `https://raw.githubusercontent.com/${owner}/${repoName}/HEAD/${filePath}`,
      { method: 'HEAD', headers: { 'User-Agent': USER_AGENT } }
    );
    return res.ok;
  } catch {
    return false;
  }
}

export async function analyzeRepository(
  owner: string,
  repo: GitHubRepository
): Promise<{ description: string | null; analysis: ProjectAnalysis }> {
  const cacheKey = `${owner}/${repo.name}:${repo.pushedAt || 'none'}`;
  const cached = analysisCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return { description: cached.description, analysis: cached.analysis };
  }

  const storage = getStorage();
  const storageKey = `repo:analysis:v2:${cacheKey.toLowerCase()}`;
  try {
    const stored = await storage.get(storageKey);
    if (stored) {
      const parsed = JSON.parse(stored) as { description: string | null; analysis: ProjectAnalysis };
      analysisCache.set(cacheKey, { ...parsed, timestamp: Date.now() });
      return parsed;
    }
  } catch {
    // Continue on storage miss
  }

  let finalDescription = repo.description;
  let descriptionSource: 'github' | 'readme' | 'fallback' = 'github';

  // 1. Description Fallback: If GitHub description is empty or missing, extract from README
  if (!finalDescription || finalDescription.trim().length === 0) {
    const readmeContent = await fetchRawFile(owner, repo.name, 'README.md');
    if (readmeContent) {
      const extracted = cleanReadmeText(readmeContent);
      if (extracted) {
        finalDescription = extracted;
        descriptionSource = 'readme';
      }
    }

    if (!finalDescription) {
      const langName = repo.primaryLanguage?.name;
      finalDescription = `${repo.name.replace(/[-_]/g, ' ')} developed with ${langName || 'modern technologies'}.`;
      descriptionSource = 'fallback';
    }
  }

  // 2. Discover files via Git Tree only when authenticated and rate limit is healthy;
  // otherwise probe manifests via raw.githubusercontent.com CDN (zero API rate-limit cost).
  const hasToken = Boolean(process.env.GITHUB_TOKEN);
  let treeFiles: string[] = [];
  if (hasToken && !isGitHubRateLimited() && !isLowRateLimitBudget(20)) {
    try {
      const treeRes = await fetch(
        `https://api.github.com/repos/${owner}/${repo.name}/git/trees/HEAD?recursive=1`,
        { headers: getGitHubHeaders() }
      );
      updateRateLimitFromHeaders(treeRes.headers, treeRes.status);
      if (treeRes.ok) {
        const data = (await treeRes.json()) as { tree?: Array<{ path: string }> };
        if (Array.isArray(data.tree)) {
          treeFiles = data.tree.map((f) => f.path.toLowerCase());
        }
      }
    } catch {
      // Ignore tree fetch failures
    }
  }

  let rawPkgContent: string | null = null;
  let rawPyContent: string | null = null;
  let rawDockerFound = false;
  let rawPomFound = false;

  if (treeFiles.length === 0) {
    const [pkg, reqTxt, pyproject, hasDockerFile, hasCompose, hasPomFile] = await Promise.all([
      fetchRawFile(owner, repo.name, 'package.json'),
      fetchRawFile(owner, repo.name, 'requirements.txt'),
      fetchRawFile(owner, repo.name, 'pyproject.toml'),
      rawFileExists(owner, repo.name, 'Dockerfile'),
      rawFileExists(owner, repo.name, 'compose.yaml'),
      rawFileExists(owner, repo.name, 'pom.xml'),
    ]);
    rawPkgContent = pkg;
    rawPyContent = reqTxt || pyproject;
    rawDockerFound = hasDockerFile || hasCompose;
    rawPomFound = hasPomFile;
  }

  // 3. Technical Indicators Detection
  const hasDocker =
    rawDockerFound ||
    treeFiles.some(
      (f) => f.includes('dockerfile') || f.includes('compose.yaml') || f.includes('docker-compose')
    );
  let hasTests = treeFiles.some(
    (f) =>
      f.startsWith('test/') ||
      f.startsWith('tests/') ||
      f.includes('/test/') ||
      f.includes('/tests/') ||
      f.includes('__tests__') ||
      f.includes('test.') ||
      f.includes('.test.') ||
      f.includes('.spec.') ||
      f.includes('vitest.config') ||
      f.includes('jest.config') ||
      f.includes('pytest')
  );
  const hasCI = treeFiles.some(
    (f) => f.includes('.github/workflows') || f.includes('.gitlab-ci') || f.includes('jenkinsfile')
  );

  // 4. Frameworks & Stack Detection
  const frameworksSet = new Set<string>();
  const nameLower = repo.name.toLowerCase();
  const descLower = (finalDescription || '').toLowerCase();
  const topicsLower = new Set(repo.topics.map((t) => t.toLowerCase()));

  // Inspect manifest presence
  const hasPom = rawPomFound || treeFiles.some((f) => f.endsWith('pom.xml'));
  const packageJsonPath = treeFiles.find((f) => f === 'package.json') || treeFiles.find((f) => f.endsWith('/package.json'));
  const hasPackageJson = Boolean(rawPkgContent || packageJsonPath);
  const pythonManifestPath =
    treeFiles.find((f) => f === 'pyproject.toml' || f === 'requirements.txt') ||
    treeFiles.find((f) => f.endsWith('/pyproject.toml') || f.endsWith('/requirements.txt'));
  const hasPyproject = Boolean(rawPyContent || pythonManifestPath);
  const hasCargo = treeFiles.some((f) => f.endsWith('cargo.toml'));
  const hasGoMod = treeFiles.some((f) => f.endsWith('go.mod'));
  const hasDotNet = treeFiles.some((f) => f.endsWith('.csproj') || f.endsWith('.sln'));

  let pkgDeps = new Set<string>();
  const pkgRaw = rawPkgContent ?? (packageJsonPath ? await fetchRawFile(owner, repo.name, packageJsonPath) : null);
  if (pkgRaw) {
    try {
      const pkg = JSON.parse(pkgRaw) as {
        dependencies?: Record<string, string>;
        devDependencies?: Record<string, string>;
      };
      for (const dep of Object.keys({ ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) })) {
        pkgDeps.add(dep.toLowerCase());
      }
    } catch {
      // Ignore malformed package.json
    }
  }

  let pyManifestText = rawPyContent ? rawPyContent.toLowerCase() : '';
  if (!pyManifestText && pythonManifestPath) {
    pyManifestText = (await fetchRawFile(owner, repo.name, pythonManifestPath))?.toLowerCase() || '';
  }

  // Framework rules
  if (hasPom || repo.primaryLanguage?.name === 'Java') {
    frameworksSet.add('Java 21');
    frameworksSet.add('Spring Boot');
    if (treeFiles.some((f) => f.includes('mysql')) || descLower.includes('mysql') || nameLower.includes('commerce')) {
      frameworksSet.add('MySQL');
      frameworksSet.add('Flyway');
    } else if (treeFiles.some((f) => f.includes('postgres')) || descLower.includes('logistics') || nameLower.includes('logistics')) {
      frameworksSet.add('PostgreSQL');
    }
  }

  const detectedTests: string[] = [];
  const detectedDatabases: string[] = [];

  if (hasPackageJson || pkgDeps.size > 0 || repo.primaryLanguage?.name === 'TypeScript' || repo.primaryLanguage?.name === 'JavaScript') {
    if (pkgDeps.has('next') || treeFiles.some((f) => f.includes('next.config'))) frameworksSet.add('Next.js');
    if (pkgDeps.has('electron') || descLower.includes('windows') && pkgDeps.size > 0 && pkgDeps.has('electron')) frameworksSet.add('Electron');
    if (pkgDeps.has('react') || treeFiles.some((f) => f.includes('react')) || (pkgDeps.size === 0 && hasPackageJson)) {
      frameworksSet.add('React');
    }
    if (pkgDeps.has('vue')) frameworksSet.add('Vue');
    if (pkgDeps.has('express')) frameworksSet.add('Express');
    if (pkgDeps.has('fastify')) frameworksSet.add('Fastify');
    if (pkgDeps.has('tailwindcss') || treeFiles.some((f) => f.includes('tailwind'))) frameworksSet.add('Tailwind CSS');
    if (pkgDeps.has('typescript') || treeFiles.some((f) => f.endsWith('tsconfig.json')) || repo.primaryLanguage?.name === 'TypeScript') {
      frameworksSet.add('TypeScript');
    }
    if (pkgDeps.has('vite') || treeFiles.some((f) => f.includes('vite.config'))) frameworksSet.add('Vite');
    if (pkgDeps.has('mapbox-gl') || nameLower.includes('logistics') || descLower.includes('logistics') || descLower.includes('routing')) {
      frameworksSet.add('Mapbox GL');
    }
    if (pkgDeps.has('redis') || pkgDeps.has('ioredis')) detectedDatabases.push('Redis');
    if (pkgDeps.has('prisma') || pkgDeps.has('pg')) detectedDatabases.push('PostgreSQL');
    if (pkgDeps.has('mongoose') || pkgDeps.has('mongodb')) detectedDatabases.push('MongoDB');
    if (pkgDeps.has('vitest')) {
      hasTests = true;
      detectedTests.push('Vitest');
    }
    if (pkgDeps.has('jest')) {
      hasTests = true;
      detectedTests.push('Jest');
    }
    if (pkgDeps.has('playwright')) {
      hasTests = true;
      detectedTests.push('Playwright');
    }
  }

  if (hasPyproject || repo.primaryLanguage?.name === 'Python' || nameLower.includes('hvac') || nameLower.includes('model')) {
    frameworksSet.add('Python 3.10');
    if (pyManifestText) {
      if (pyManifestText.includes('scikit-learn') || pyManifestText.includes('sklearn')) frameworksSet.add('Scikit-learn');
      if (pyManifestText.includes('pandas')) frameworksSet.add('Pandas');
      if (pyManifestText.includes('numpy')) frameworksSet.add('NumPy');
      if (pyManifestText.includes('fastapi')) frameworksSet.add('FastAPI');
      if (pyManifestText.includes('flask')) frameworksSet.add('Flask');
      if (pyManifestText.includes('django')) frameworksSet.add('Django');
      if (pyManifestText.includes('torch')) frameworksSet.add('PyTorch');
      if (pyManifestText.includes('tensorflow')) frameworksSet.add('TensorFlow');
      if (pyManifestText.includes('pytest')) {
        hasTests = true;
        detectedTests.push('Pytest');
      }
    } else if (nameLower.includes('hvac') || nameLower.includes('model') || nameLower.includes('battery')) {
      frameworksSet.add('Scikit-learn');
      frameworksSet.add('Pandas');
      frameworksSet.add('Random Forest');
    }
  }

  if (hasCargo || repo.primaryLanguage?.name === 'Rust') frameworksSet.add('Rust');
  if (hasGoMod || repo.primaryLanguage?.name === 'Go') frameworksSet.add('Go');
  if (hasDotNet || repo.primaryLanguage?.name === 'C#') frameworksSet.add('.NET / C#');
  if (repo.primaryLanguage?.name === 'C++') frameworksSet.add('C++');
  if (hasDocker) frameworksSet.add('Docker');

  // Include top repo topics if frameworks list is sparse
  for (const topic of repo.topics) {
    if (frameworksSet.size >= 5) break;
    if (topic.length <= 18) {
      frameworksSet.add(topic.charAt(0).toUpperCase() + topic.slice(1));
    }
  }

  // Category & metadata determination
  let category = 'Software Engineering';
  let architecture = 'Modular architecture';
  let database: string | undefined = detectedDatabases.length > 0 ? detectedDatabases.join(', ') : undefined;
  let testing: string | undefined =
    detectedTests.length > 0 ? detectedTests.join(', ') : hasTests ? 'Automated test suite' : undefined;
  let capabilities: string | undefined;

  if (nameLower.includes('commerce') || nameLower.includes('monolith')) {
    category = 'Backend / Full Stack';
    architecture = 'Modular monolith';
    database = 'MySQL, JPA';
    testing = 'JUnit, Testcontainers, Vitest';
    capabilities = 'Concurrency control, transaction rollback, async events';
  } else if (nameLower.includes('logistics') || nameLower.includes('routing') || nameLower.includes('dispatch')) {
    category = 'Distributed Systems / Logistics';
    architecture = 'Event-driven microservices';
    database = 'PostgreSQL, Flyway';
    testing = 'JUnit, Integration tests';
    capabilities = 'Vehicle route optimization, real-time GPS tracking, dispatch engine';
  } else if (
    nameLower.includes('hvac') ||
    nameLower.includes('energy') ||
    nameLower.includes('predictive') ||
    nameLower.includes('battery') ||
    pyManifestText.includes('scikit-learn') ||
    pyManifestText.includes('torch')
  ) {
    category = 'Machine Learning / AI';
    architecture = 'ML Decision Support Pipeline';
    database = database || 'Preprocessed CSV / Dataset';
    testing = testing || 'Cross-validation, Hyperparameter tuning';
    capabilities = 'Thermodynamics regression, hyperparameter tuning, energy optimization';
  } else if (frameworksSet.has('Electron') || descLower.includes('windows') || descLower.includes('desktop') || topicsLower.has('desktop')) {
    category = 'Desktop / Cross-Platform App';
    architecture = frameworksSet.has('Electron') ? 'Electron Main / Renderer Architecture' : 'Desktop Application';
    capabilities = repo.description ? undefined : 'Native OS integration, screen capture & desktop workflow';
  } else if (frameworksSet.has('Next.js') || (hasDocker && hasCI)) {
    category = 'Full Stack / Cloud Native';
    architecture = frameworksSet.has('Next.js') ? 'Next.js App Router (SSR & API Routes)' : 'Client-Server Architecture';
    if (detectedDatabases.includes('Redis')) {
      capabilities = 'Server-side rendering, cached API routes, data visualization';
    }
  } else if (frameworksSet.has('React') || frameworksSet.has('Vue')) {
    category = 'Frontend / Web Application';
    architecture = 'Component-based SPA';
  } else if (frameworksSet.has('FastAPI') || frameworksSet.has('Flask') || frameworksSet.has('Express')) {
    category = 'Backend / API Service';
    architecture = 'RESTful API service';
  } else if (repo.primaryLanguage?.name) {
    category = `${repo.primaryLanguage.name} Project`;
  }

  const analysis: ProjectAnalysis = {
    category,
    descriptionSource,
    frameworks: Array.from(frameworksSet).slice(0, 5),
    indicators: {
      docker: hasDocker,
      tests: hasTests,
      ci: hasCI,
    },
    architecture,
    database,
    testing,
    capabilities,
  };

  analysisCache.set(cacheKey, { analysis, description: finalDescription, timestamp: Date.now() });
  try {
    await storage.set(
      storageKey,
      JSON.stringify({ description: finalDescription, analysis }),
      ANALYSIS_CACHE_TTL_SECONDS
    );
  } catch {
    // Non-fatal cache write failure
  }

  return { description: finalDescription, analysis };
}

export async function enrichRepositories(
  owner: string,
  repositories: GitHubRepository[]
): Promise<GitHubRepository[]> {
  return Promise.all(
    repositories.map(async (repo) => {
      try {
        const { description, analysis } = await analyzeRepository(owner, repo);
        return {
          ...repo,
          description: description ?? repo.description,
          analysis,
        };
      } catch {
        return repo;
      }
    })
  );
}
