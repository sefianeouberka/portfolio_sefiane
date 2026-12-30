import type {
  GitHubEvent,
  GitHubProfile,
  GitHubRepo,
  GitHubSnapshot,
  GitHubState,
} from '../types/portfolio';
import { isCacheFresh, parseRateLimitHeaders } from '../utils/githubLogic';

export const GITHUB_USERNAME = 'sefianeouberka';
const CACHE_KEY = 'sefiane_ouberka_github_cache_v1';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes — protects GitHub's 60 req/hr unauthenticated quota

const GITHUB_HEADERS: Record<string, string> = {
  Accept: 'application/vnd.github+json',
};

export function readCachedGitHubSnapshot(): GitHubSnapshot | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GitHubSnapshot;
    if (!parsed || !parsed.profile || !Array.isArray(parsed.repos)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeCachedGitHubSnapshot(snapshot: GitHubSnapshot): void {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota or private-mode failures
  }
}

export async function loadGitHubData(options?: {
  forceRefresh?: boolean;
  signal?: AbortSignal;
}): Promise<GitHubState> {
  const forceRefresh = options?.forceRefresh ?? false;
  const cached = readCachedGitHubSnapshot();

  if (!forceRefresh && cached && isCacheFresh(cached.fetchedAt, CACHE_TTL_MS)) {
    return {
      status: cached.repos.length > 0 ? 'success' : 'empty',
      data: cached,
      fromCache: true,
      errorMessage: null,
      rateLimitReset: cached.rateLimit.reset,
    };
  }

  try {
    const [profileRes, reposRes, eventsRes] = await Promise.all([
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
        headers: GITHUB_HEADERS,
        signal: options?.signal,
      }),
      fetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`,
        {
          headers: GITHUB_HEADERS,
          signal: options?.signal,
        }
      ),
      fetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/events/public?per_page=25`,
        {
          headers: GITHUB_HEADERS,
          signal: options?.signal,
        }
      ).catch(() => null),
    ]);

    const rateLimit = parseRateLimitHeaders((name) => reposRes.headers.get(name) ?? profileRes.headers.get(name));

    const isRateLimited =
      profileRes.status === 403 ||
      reposRes.status === 403 ||
      profileRes.status === 429 ||
      reposRes.status === 429 ||
      rateLimit.remaining === 0;

    if (isRateLimited && (!profileRes.ok || !reposRes.ok)) {
      return {
        status: 'rate-limited',
        data: cached,
        fromCache: Boolean(cached),
        errorMessage:
          'GitHub unauthenticated API rate limit (60 requests/hour per IP) has been reached.',
        rateLimitReset: rateLimit.reset,
      };
    }

    if (!profileRes.ok || !reposRes.ok) {
      return {
        status: 'error',
        data: cached,
        fromCache: Boolean(cached),
        errorMessage: `GitHub returned HTTP ${!profileRes.ok ? profileRes.status : reposRes.status}. Please try again shortly.`,
        rateLimitReset: rateLimit.reset,
      };
    }

    const profile = (await profileRes.json()) as GitHubProfile;
    const repos = (await reposRes.json()) as GitHubRepo[];
    let events: GitHubEvent[] = [];

    if (eventsRes && eventsRes.ok) {
      const parsedEvents = (await eventsRes.json()) as unknown;
      if (Array.isArray(parsedEvents)) {
        events = parsedEvents as GitHubEvent[];
      }
    }

    const snapshot: GitHubSnapshot = {
      profile,
      repos: Array.isArray(repos) ? repos : [],
      events,
      fetchedAt: Date.now(),
      rateLimit,
    };

    writeCachedGitHubSnapshot(snapshot);

    return {
      status: snapshot.repos.length > 0 ? 'success' : 'empty',
      data: snapshot,
      fromCache: false,
      errorMessage: null,
      rateLimitReset: rateLimit.reset,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    return {
      status: 'error',
      data: cached,
      fromCache: Boolean(cached),
      errorMessage:
        'Unable to reach api.github.com right now. Check your connection or try refreshing again.',
      rateLimitReset: cached?.rateLimit.reset ?? null,
    };
  }
}
