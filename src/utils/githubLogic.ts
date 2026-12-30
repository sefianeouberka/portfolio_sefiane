import type { GitHubEvent, GitHubRepo, RateLimitInfo } from '../types/portfolio';

export type RepoSortOption = 'updated' | 'stars' | 'name';

export interface RepoFilterOptions {
  searchQuery: string;
  language: string;
  sortBy: RepoSortOption;
  includeForks: boolean;
}

export interface LanguageStat {
  language: string;
  count: number;
  percentage: number;
  color: string;
}

export const LANGUAGE_COLORS: Record<string, string> = {
  Python: '#3572A5',
  'Jupyter Notebook': '#DA5B0B',
  Java: '#B07219',
  TypeScript: '#3178C6',
  JavaScript: '#D4B106',
  HTML: '#E34C26',
  CSS: '#563D7C',
  C: '#555555',
  'C++': '#F34B7D',
  Shell: '#3E8E41',
};

export function getLanguageColor(language: string | null): string {
  if (!language) return '#64748B';
  return LANGUAGE_COLORS[language] ?? '#3B82F6';
}

export function parseRateLimitHeaders(
  getHeader: (name: string) => string | null
): RateLimitInfo {
  const parseNum = (val: string | null): number | null => {
    if (val === null || val.trim() === '') return null;
    const n = Number(val);
    return Number.isFinite(n) ? n : null;
  };
  return {
    limit: parseNum(getHeader('x-ratelimit-limit')),
    remaining: parseNum(getHeader('x-ratelimit-remaining')),
    reset: parseNum(getHeader('x-ratelimit-reset')),
  };
}

export function isCacheFresh(
  fetchedAtMs: number,
  ttlMs: number,
  nowMs: number = Date.now()
): boolean {
  return nowMs - fetchedAtMs >= 0 && nowMs - fetchedAtMs < ttlMs;
}

export function computeLanguageDistribution(repos: GitHubRepo[]): LanguageStat[] {
  const counts = new Map<string, number>();
  let total = 0;

  for (const repo of repos) {
    if (repo.fork) continue;
    if (!repo.language) continue;
    counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
    total += 1;
  }

  if (total === 0) return [];

  return Array.from(counts.entries())
    .map(([language, count]) => ({
      language,
      count,
      percentage: Math.round((count / total) * 100),
      color: getLanguageColor(language),
    }))
    .sort((a, b) => b.count - a.count || a.language.localeCompare(b.language));
}

export function extractRepoLanguages(repos: GitHubRepo[], includeForks: boolean): string[] {
  const set = new Set<string>();
  for (const repo of repos) {
    if (!includeForks && repo.fork) continue;
    if (repo.language) {
      set.add(repo.language);
    }
  }
  return ['All', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
}

export function filterAndSortRepos(
  repos: GitHubRepo[],
  options: RepoFilterOptions
): GitHubRepo[] {
  const query = options.searchQuery.trim().toLowerCase();

  const filtered = repos.filter((repo) => {
    if (!options.includeForks && repo.fork) {
      return false;
    }
    if (options.language && options.language !== 'All') {
      if (repo.language !== options.language) {
        return false;
      }
    }
    if (query) {
      const haystack = [
        repo.name,
        repo.description ?? '',
        repo.language ?? '',
        ...(repo.topics ?? []),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (options.sortBy === 'stars') {
      if (b.stargazers_count !== a.stargazers_count) {
        return b.stargazers_count - a.stargazers_count;
      }
      return Date.parse(b.pushed_at || b.updated_at) - Date.parse(a.pushed_at || a.updated_at);
    }
    if (options.sortBy === 'name') {
      return a.name.localeCompare(b.name);
    }
    return Date.parse(b.pushed_at || b.updated_at) - Date.parse(a.pushed_at || a.updated_at);
  });
}

export function calculateTotalStars(repos: GitHubRepo[]): number {
  return repos.reduce((sum, repo) => sum + (repo.fork ? 0 : repo.stargazers_count), 0);
}

export function calculateTotalForks(repos: GitHubRepo[]): number {
  return repos.reduce((sum, repo) => sum + (repo.fork ? 0 : repo.forks_count), 0);
}

export function summarizeGitHubEvent(event: GitHubEvent): {
  action: string;
  repoShortName: string;
  detail: string | null;
} {
  const repoShortName = event.repo.name.includes('/')
    ? event.repo.name.split('/').slice(1).join('/')
    : event.repo.name;

  switch (event.type) {
    case 'PushEvent': {
      const commitCount = event.payload?.commits?.length ?? event.payload?.size ?? 1;
      const latestMessage = event.payload?.commits?.[0]?.message?.split('\n')[0] ?? null;
      return {
        action: `Pushed ${commitCount} ${commitCount === 1 ? 'commit' : 'commits'}`,
        repoShortName,
        detail: latestMessage,
      };
    }
    case 'CreateEvent': {
      const refType = event.payload?.ref_type ?? 'repository';
      return {
        action: `Created ${refType}`,
        repoShortName,
        detail: event.payload?.ref ?? null,
      };
    }
    case 'PullRequestEvent': {
      const verb = event.payload?.action ?? 'updated';
      return {
        action: `Pull request ${verb}`,
        repoShortName,
        detail: null,
      };
    }
    case 'IssuesEvent': {
      const verb = event.payload?.action ?? 'updated';
      return {
        action: `Issue ${verb}`,
        repoShortName,
        detail: null,
      };
    }
    case 'WatchEvent':
      return {
        action: 'Starred repository',
        repoShortName,
        detail: null,
      };
    case 'ForkEvent':
      return {
        action: 'Forked repository',
        repoShortName,
        detail: null,
      };
    case 'PublicEvent':
      return {
        action: 'Published repository',
        repoShortName,
        detail: null,
      };
    default:
      return {
        action: event.type.replace(/Event$/, ' activity'),
        repoShortName,
        detail: null,
      };
  }
}

export function formatShortDate(isoDate: string): string {
  const parsed = Date.parse(isoDate);
  if (Number.isNaN(parsed)) return isoDate;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(parsed));
}

export function formatResetCountdown(
  resetEpochSeconds: number | null,
  nowMs: number = Date.now()
): string {
  if (!resetEpochSeconds) {
    return 'within an hour';
  }
  const diffSeconds = Math.max(0, Math.ceil(resetEpochSeconds - nowMs / 1000));
  if (diffSeconds === 0) {
    return 'now — try refreshing';
  }
  const minutes = Math.ceil(diffSeconds / 60);
  if (minutes === 1) {
    return 'in about 1 minute';
  }
  return `in about ${minutes} minutes`;
}
