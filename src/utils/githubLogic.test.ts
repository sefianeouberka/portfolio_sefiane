import test from 'node:test';
import assert from 'node:assert/strict';
import type { GitHubEvent, GitHubRepo } from '../types/portfolio';
import {
  calculateTotalForks,
  calculateTotalStars,
  computeLanguageDistribution,
  extractRepoLanguages,
  filterAndSortRepos,
  formatResetCountdown,
  isCacheFresh,
  parseRateLimitHeaders,
  summarizeGitHubEvent,
} from './githubLogic';

const mockRepos: GitHubRepo[] = [
  {
    id: 1,
    name: 'Machine-Learning-Lab',
    full_name: 'sefianeouberka/Machine-Learning-Lab',
    description: 'ML notebooks and experiments',
    html_url: 'https://github.com/sefianeouberka/Machine-Learning-Lab',
    homepage: null,
    language: 'Jupyter Notebook',
    stargazers_count: 1,
    forks_count: 0,
    fork: false,
    archived: false,
    topics: ['machine-learning'],
    updated_at: '2026-12-27T15:52:15Z',
    pushed_at: '2026-12-27T15:52:15Z',
    created_at: '2026-12-01T10:00:00Z',
  },
  {
    id: 2,
    name: 'LeetCode-Solution',
    full_name: 'sefianeouberka/LeetCode-Solution',
    description: 'Python algorithmic solutions',
    html_url: 'https://github.com/sefianeouberka/LeetCode-Solution',
    homepage: null,
    language: 'Python',
    stargazers_count: 3,
    forks_count: 1,
    fork: false,
    archived: false,
    topics: ['algorithms'],
    updated_at: '2026-12-24T13:33:58Z',
    pushed_at: '2026-12-24T13:33:58Z',
    created_at: '2026-10-01T10:00:00Z',
  },
  {
    id: 3,
    name: 'TensorTonic-Solutions',
    full_name: 'sefianeouberka/TensorTonic-Solutions',
    description: 'My solutions to TensorTonic problems',
    html_url: 'https://github.com/sefianeouberka/TensorTonic-Solutions',
    homepage: null,
    language: 'Python',
    stargazers_count: 2,
    forks_count: 0,
    fork: false,
    archived: false,
    topics: [],
    updated_at: '2026-12-27T15:51:44Z',
    pushed_at: '2026-12-27T15:51:44Z',
    created_at: '2026-11-01T10:00:00Z',
  },
  {
    id: 4,
    name: 'ai-engineering-from-scratch',
    full_name: 'sefianeouberka/ai-engineering-from-scratch',
    description: 'Forked repo',
    html_url: 'https://github.com/sefianeouberka/ai-engineering-from-scratch',
    homepage: null,
    language: 'Python',
    stargazers_count: 99,
    forks_count: 50,
    fork: true,
    archived: false,
    topics: [],
    updated_at: '2026-11-21T00:06:31Z',
    pushed_at: '2026-11-21T00:06:31Z',
    created_at: '2026-11-21T00:00:00Z',
  },
];

test('computeLanguageDistribution excludes forks and computes sorted percentages', () => {
  const stats = computeLanguageDistribution(mockRepos);
  assert.equal(stats.length, 2);
  assert.equal(stats[0].language, 'Python');
  assert.equal(stats[0].count, 2);
  assert.equal(stats[0].percentage, 67);
  assert.equal(stats[1].language, 'Jupyter Notebook');
  assert.equal(stats[1].percentage, 33);
});

test('filterAndSortRepos filters by search, language, fork toggle, and sorts accurately', () => {
  const byStars = filterAndSortRepos(mockRepos, {
    searchQuery: '',
    language: 'All',
    sortBy: 'stars',
    includeForks: false,
  });
  assert.deepEqual(
    byStars.map((r) => r.name),
    ['LeetCode-Solution', 'TensorTonic-Solutions', 'Machine-Learning-Lab']
  );

  const searchMatch = filterAndSortRepos(mockRepos, {
    searchQuery: 'tensortonic',
    language: 'Python',
    sortBy: 'updated',
    includeForks: false,
  });
  assert.equal(searchMatch.length, 1);
  assert.equal(searchMatch[0].name, 'TensorTonic-Solutions');

  const withForks = filterAndSortRepos(mockRepos, {
    searchQuery: '',
    language: 'All',
    sortBy: 'stars',
    includeForks: true,
  });
  assert.equal(withForks.length, 4);
  assert.equal(withForks[0].name, 'ai-engineering-from-scratch');
});

test('star, fork totals and languages respect non-fork ownership', () => {
  assert.equal(calculateTotalStars(mockRepos), 6);
  assert.equal(calculateTotalForks(mockRepos), 1);
  assert.deepEqual(extractRepoLanguages(mockRepos, false), ['All', 'Jupyter Notebook', 'Python']);
});

test('parseRateLimitHeaders, cache TTL, and reset countdown handle edge cases', () => {
  const headers = new Map<string, string>([
    ['x-ratelimit-limit', '60'],
    ['x-ratelimit-remaining', '0'],
    ['x-ratelimit-reset', '1800000600'],
  ]);
  const info = parseRateLimitHeaders((k) => headers.get(k) ?? null);
  assert.deepEqual(info, { limit: 60, remaining: 0, reset: 1800000600 });

  assert.equal(isCacheFresh(1000, 5000, 4000), true);
  assert.equal(isCacheFresh(1000, 5000, 7000), false);
  assert.equal(formatResetCountdown(1800000600, 1800000000 * 1000), 'in about 10 minutes');
  assert.equal(formatResetCountdown(1800000000, 1800000000 * 1000), 'now — try refreshing');
});

test('summarizeGitHubEvent formats push and create events cleanly', () => {
  const pushEvent: GitHubEvent = {
    id: 'evt-1',
    type: 'PushEvent',
    repo: { name: 'sefianeouberka/Machine-Learning-Lab' },
    created_at: '2026-12-27T15:52:15Z',
    payload: {
      commits: [{ message: 'Add gradient descent notebook\nDetailed notes' }],
    },
  };
  const summary = summarizeGitHubEvent(pushEvent);
  assert.equal(summary.action, 'Pushed 1 commit');
  assert.equal(summary.repoShortName, 'Machine-Learning-Lab');
  assert.equal(summary.detail, 'Add gradient descent notebook');
});
