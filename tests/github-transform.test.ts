import { describe, it, expect } from 'vitest';
import {
  formatNumber,
  formatDate,
  formatJoinDate,
  deduplicateVersionedTags,
  getRepoTechTags,
  getRepoLanguageBreakdown,
  sortRepositoriesByUpdated,
} from '@/lib/utils/github-transform';
import { calculateYearsActive, calculateLanguageStats } from '@/lib/server/github';
import type { GitHubRepository } from '@/lib/types/github';

describe('GitHub data transformations', () => {
  it('formats numbers correctly', () => {
    expect(formatNumber(500)).toBe('500');
    expect(formatNumber(1500)).toBe('1.5k');
    expect(formatNumber(1000000)).toBe('1M');
    expect(formatNumber(2500000)).toBe('2.5M');
  });

  it('formats dates cleanly', () => {
    const formatted = formatDate('2023-01-15T00:00:00Z');
    expect(formatted).toContain('2023');
    expect(formatted).toContain('Jan');
  });

  it('formats join date', () => {
    const joinDate = formatJoinDate('2020-05-10T00:00:00Z');
    expect(joinDate).toBe('Joined May 2020');
  });

  it('calculates years active safely', () => {
    const years = calculateYearsActive('2020-01-01T00:00:00Z');
    expect(years).toBeGreaterThanOrEqual(1);
  });

  it('calculates language statistics from repositories', () => {
    const sampleRepos: GitHubRepository[] = [
      {
        name: 'repo1',
        description: null,
        url: '',
        homepageUrl: null,
        stargazerCount: 10,
        forkCount: 2,
        primaryLanguage: { name: 'TypeScript', color: '#3178c6' },
        languages: {
          edges: [
            { size: 7000, node: { name: 'TypeScript', color: '#3178c6' } },
            { size: 3000, node: { name: 'CSS', color: '#563d7c' } },
          ],
        },
        isPrivate: false,
        isFork: false,
        isArchived: false,
        topics: [],
        pushedAt: '',
        createdAt: '',
      },
    ];

    const stats = calculateLanguageStats(sampleRepos);
    expect(stats.length).toBe(2);
    expect(stats[0].name).toBe('TypeScript');
    expect(stats[0].percentage).toBe(70);
    expect(stats[1].name).toBe('CSS');
    expect(stats[1].percentage).toBe(30);
  });

  it('deduplicates base languages when versioned tech pills are present', () => {
    const result = deduplicateVersionedTags([
      'Python 3.10',
      'Scikit-learn',
      'Pandas',
      'Python',
      'python',
    ]);
    expect(result).toEqual(['Python 3.10', 'Scikit-learn', 'Pandas']);

    const javaResult = deduplicateVersionedTags([
      'Java 21',
      'Spring Boot',
      'Java',
      'React',
    ]);
    expect(javaResult).toEqual(['Java 21', 'Spring Boot', 'React']);
  });

  it('computes repo tech tags and multi-language breakdown', () => {
    const repo: GitHubRepository = {
      name: 'Logistics-Dashboard-Full-Stack',
      description: null,
      url: '',
      homepageUrl: null,
      stargazerCount: 24,
      forkCount: 12,
      primaryLanguage: { name: 'TypeScript', color: '#3178c6' },
      languages: {
        edges: [
          { size: 5400, node: { name: 'Java', color: '#b07219' } },
          { size: 3800, node: { name: 'TypeScript', color: '#3178c6' } },
          { size: 800, node: { name: 'Shell', color: '#89e051' } },
        ],
      },
      isPrivate: false,
      isFork: false,
      isArchived: false,
      topics: ['java', 'spring-boot'],
      pushedAt: '2026-09-01T00:00:00Z',
      createdAt: '2026-01-01T00:00:00Z',
      analysis: {
        frameworks: ['Java 21', 'Spring Boot', 'React'],
      },
    };

    expect(getRepoTechTags(repo)).toEqual(['Java 21', 'Spring Boot', 'React', 'TypeScript', 'spring-boot']);

    const breakdown = getRepoLanguageBreakdown(repo);
    expect(breakdown).toEqual([
      { name: 'Java', color: '#b07219', percentage: 54 },
      { name: 'TypeScript', color: '#3178c6', percentage: 38 },
      { name: 'Shell', color: '#89e051', percentage: 8 },
    ]);
  });

  it('sorts repositories by last updated timestamp descending', () => {
    const older: GitHubRepository = {
      name: 'older',
      description: null,
      url: '',
      homepageUrl: null,
      stargazerCount: 10,
      forkCount: 0,
      primaryLanguage: null,
      isPrivate: false,
      isFork: false,
      isArchived: false,
      topics: [],
      pushedAt: '2025-11-01T00:00:00Z',
      createdAt: '2025-01-01T00:00:00Z',
    };
    const newer: GitHubRepository = {
      ...older,
      name: 'newer-fork',
      isFork: true,
      pushedAt: '2026-12-05T00:00:00Z',
    };

    expect(sortRepositoriesByUpdated([older, newer]).map((r) => r.name)).toEqual([
      'newer-fork',
      'older',
    ]);
  });
});

