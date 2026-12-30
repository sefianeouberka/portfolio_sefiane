import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Clock,
  GitFork,
  RefreshCw,
  Search,
  Star,
} from 'lucide-react';
import type { GitHubState } from '../types/portfolio';
import {
  calculateTotalForks,
  calculateTotalStars,
  computeLanguageDistribution,
  extractRepoLanguages,
  filterAndSortRepos,
  formatResetCountdown,
  formatShortDate,
  getLanguageColor,
  summarizeGitHubEvent,
  type RepoSortOption,
} from '../utils/githubLogic';
import { CornerBrackets } from './CornerBrackets';

interface GitHubSectionProps {
  state: GitHubState;
  isRefreshing: boolean;
  onRefresh: () => void;
  sectionIndex: string;
}

const INITIAL_REPO_LIMIT = 9;

export function GitHubSection({
  state,
  isRefreshing,
  onRefresh,
  sectionIndex,
}: GitHubSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [sortBy, setSortBy] = useState<RepoSortOption>('updated');
  const [includeForks, setIncludeForks] = useState(false);
  const [showAllRepos, setShowAllRepos] = useState(false);

  const repos = state.data?.repos ?? [];
  const events = state.data?.events ?? [];
  const profile = state.data?.profile ?? null;

  const languages = useMemo(
    () => extractRepoLanguages(repos, includeForks),
    [repos, includeForks]
  );

  const languageStats = useMemo(
    () => computeLanguageDistribution(repos),
    [repos]
  );

  const filteredRepos = useMemo(
    () =>
      filterAndSortRepos(repos, {
        searchQuery,
        language: selectedLanguage,
        sortBy,
        includeForks,
      }),
    [repos, searchQuery, selectedLanguage, sortBy, includeForks]
  );

  const visibleRepos = showAllRepos
    ? filteredRepos
    : filteredRepos.slice(0, INITIAL_REPO_LIMIT);

  const totalStars = useMemo(() => calculateTotalStars(repos), [repos]);
  const totalForks = useMemo(() => calculateTotalForks(repos), [repos]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedLanguage !== 'All' || includeForks;

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedLanguage('All');
    setSortBy('updated');
    setIncludeForks(false);
  };

  return (
    <section
      id="github"
      className="bb-canvas-ember bb-rails bb-grain py-[64px] lg:py-[96px] border-b border-[#F4ECE6]/10 overflow-hidden"
    >
      <div className="container relative z-10">
        {/* Section Header */}
        <div className="row g-4 mb-[40px] align-items-end">
          <div className="col-lg-8">
            <div className="mb-[16px]">
              <span className="bb-section-tag">{sectionIndex} · GitHub</span>
            </div>
            <h2
              className="font-display font-medium mb-[14px]"
              style={{ fontSize: 'clamp(2rem, 3.6vw, 3.1rem)', lineHeight: 1.08 }}
            >
              <span className="text-[#F4ECE6]">Code &amp; GitHub </span>
              <span className="text-[#B89A8D]">activity</span>
            </h2>
            <p className="text-[15px] text-[#B89F92] max-w-[62ch] mb-0 leading-relaxed">
              Pulled straight from my GitHub account{' '}
              <a
                href="https://github.com/sefianeouberka"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#F4ECE6] underline decoration-[#F4ECE6]/35 underline-offset-4 hover:text-[#FF5C35]"
              >
                @sefianeouberka
              </a>
              {' '}so anything I push shows up here automatically.
            </p>
          </div>

          <div className="col-lg-4 flex flex-wrap items-center lg:justify-end gap-[12px]">
            {state.data?.fetchedAt && (
              <span className="font-mono-tabular text-[11.5px] text-[#A88F82]">
                {state.fromCache ? 'Cached · ' : 'Synced · '}
                {new Intl.DateTimeFormat('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                }).format(new Date(state.data.fetchedAt))}
              </span>
            )}
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing || state.status === 'loading'}
              className="inline-flex items-center gap-[8px] px-[16px] py-[8px] font-mono-tabular text-[12px] border border-[#F4ECE6]/25 bg-[#120805]/80 text-[#F4ECE6] hover:border-[#FF5C35] hover:text-[#FF5C35] disabled:opacity-55 whitespace-nowrap shrink-0 transition-colors"
            >
              <RefreshCw
                size={13}
                aria-hidden="true"
                className={isRefreshing ? 'animate-spin' : ''}
              />
              <span>{isRefreshing ? 'Syncing...' : 'Refresh GitHub'}</span>
            </button>
          </div>
        </div>

        {/* Rate-Limit Notice */}
        {state.status === 'rate-limited' && (
          <div
            role="alert"
            data-testid="github-rate-limit-alert"
            className="p-[20px] mb-[32px] border border-[#E09132]/45 bg-[#211106]/85 text-[#FDE6C4]"
          >
            <div className="flex items-start gap-[12px]">
              <Clock size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-[#FF8C70]" />
              <div className="text-sm">
                <p className="font-semibold mb-1 text-[#F4ECE6]">
                  GitHub paused requests for a bit
                </p>
                <p className="mb-2 text-[#D8BFA6]">
                  GitHub limits how often a network can fetch data without logging in. It resets{' '}
                  <strong className="text-[#F4ECE6]">
                    {formatResetCountdown(state.rateLimitReset)}
                  </strong>
                  .
                  {state.data
                    ? ' Showing the latest saved list below.'
                    : ' You can still see everything directly on my GitHub profile.'}
                </p>
                <a
                  href="https://github.com/sefianeouberka"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bb-underline-cta text-[12.5px]"
                >
                  <span>Open github.com/sefianeouberka</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Generic Network/API Error Notice */}
        {state.status === 'error' && (
          <div
            role="alert"
            data-testid="github-error-alert"
            className="p-[20px] mb-[32px] border border-[#FF5C35]/45 bg-[#260D06]/85 text-[#FFD2C6]"
          >
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex items-start gap-3">
                <AlertCircle size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-[#FF5C35]" />
                <div className="text-sm">
                  <p className="font-semibold mb-1 text-[#F4ECE6]">
                    Couldn&apos;t load GitHub right now
                  </p>
                  <p className="mb-0 text-[#E6B8AA]">
                    {state.errorMessage ??
                      'Something went wrong while fetching repositories.'}
                    {state.data ? ' Showing the last saved list below.' : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onRefresh}
                className="px-[14px] py-[8px] font-mono-tabular text-[12px] border border-[#FF5C35]/60 bg-transparent text-[#F4ECE6] hover:bg-[#FF5C35] hover:text-[#0B0503] whitespace-nowrap shrink-0 transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* Initial Loading Skeleton */}
        {state.status === 'loading' && !state.data && (
          <div data-testid="github-loading-state">
            <div className="row g-3 mb-[32px]">
              {[1, 2, 3, 4].map((slot) => (
                <div key={slot} className="col-6 col-lg-3">
                  <div className="bb-card p-[20px]">
                    <div className="h-3 w-24 skeleton-ember mb-3" />
                    <div className="h-7 w-16 skeleton-ember" />
                  </div>
                </div>
              ))}
            </div>
            <div className="row g-3">
              {[1, 2, 3, 4, 5, 6].map((slot) => (
                <div key={slot} className="col-md-6 col-lg-4">
                  <div className="bb-card p-[20px] h-44 flex flex-col justify-between">
                    <div>
                      <div className="h-5 w-2/3 skeleton-ember mb-3" />
                      <div className="h-3 w-full skeleton-ember mb-2" />
                      <div className="h-3 w-4/5 skeleton-ember" />
                    </div>
                    <div className="h-3 w-36 skeleton-ember" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Populated Profile, Language Breakdown, Repo Directory & Activity */}
        {profile && (
          <>
            <div className="row g-3 mb-[28px]">
              <div className="col-6 col-lg-3">
                <div className="bb-card p-[20px] h-100">
                  <CornerBrackets colorClass="border-[#F4ECE6]/45" size={8} />
                  <p className="font-mono-tabular text-[11px] text-[#A88F82] mb-[6px]">
                    Public repos
                  </p>
                  <p className="font-mono-tabular text-2xl font-medium text-[#F4ECE6] mb-0">
                    {profile.public_repos}
                  </p>
                </div>
              </div>
              <div className="col-6 col-lg-3">
                <div className="bb-card p-[20px] h-100">
                  <CornerBrackets colorClass="border-[#F4ECE6]/45" size={8} />
                  <p className="font-mono-tabular text-[11px] text-[#A88F82] mb-[6px]">
                    Stars
                  </p>
                  <p className="font-mono-tabular text-2xl font-medium text-[#F4ECE6] mb-0">
                    {totalStars}
                  </p>
                </div>
              </div>
              <div className="col-6 col-lg-3">
                <div className="bb-card p-[20px] h-100">
                  <CornerBrackets colorClass="border-[#F4ECE6]/45" size={8} />
                  <p className="font-mono-tabular text-[11px] text-[#A88F82] mb-[6px]">
                    Followers / Forks
                  </p>
                  <p className="font-mono-tabular text-2xl font-medium text-[#F4ECE6] mb-0">
                    {profile.followers}{' '}
                    <span className="text-sm font-normal text-[#A88F82]">
                      / {totalForks}
                    </span>
                  </p>
                </div>
              </div>
              <div className="col-6 col-lg-3">
                <div className="bb-card p-[20px] h-100">
                  <CornerBrackets colorClass="border-[#F4ECE6]/45" size={8} />
                  <p className="font-mono-tabular text-[11px] text-[#A88F82] mb-[6px]">
                    On GitHub since
                  </p>
                  <p className="font-mono-tabular text-2xl font-medium text-[#F4ECE6] mb-0">
                    {new Date(profile.created_at).getFullYear()}
                  </p>
                </div>
              </div>
            </div>

            {languageStats.length > 0 && (
              <div className="bb-card p-[20px] lg:p-[24px] mb-[28px]">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-[12px]">
                  <h3 className="font-display text-[17px] font-medium text-[#F4ECE6] mb-0">
                    Languages I use most
                  </h3>
                  <span className="font-mono-tabular text-[11.5px] text-[#A88F82]">
                    {languageStats.reduce((sum, item) => sum + item.count, 0)} repos
                  </span>
                </div>

                <div
                  className="w-full h-[8px] overflow-hidden flex bg-[#090402] mb-[16px]"
                  aria-label="Programming language distribution"
                >
                  {languageStats.map((stat) => (
                    <div
                      key={stat.language}
                      style={{
                        width: `${Math.max(stat.percentage, 2)}%`,
                        backgroundColor: stat.color,
                      }}
                      title={`${stat.language}: ${stat.percentage}% (${stat.count})`}
                    />
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-x-[24px] gap-y-[8px] text-[12px] text-[#C9B5AA]">
                  {languageStats.map((stat) => (
                    <span key={stat.language} className="inline-flex items-center gap-2">
                      <span
                        className="inline-block w-2.5 h-2.5 shrink-0"
                        style={{ backgroundColor: stat.color }}
                        aria-hidden="true"
                      />
                      <span className="font-medium text-[#F4ECE6]">{stat.language}</span>
                      <span className="font-mono-tabular text-[#988176]">
                        {stat.percentage}% ({stat.count})
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Repository Filter Bar */}
            <div className="row g-3 mb-[24px] align-items-center">
              <div className="col-md-5">
                <label htmlFor="github-repo-search" className="visually-hidden">
                  Search GitHub repositories
                </label>
                <div className="relative">
                  <Search
                    size={15}
                    aria-hidden="true"
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#988176] pointer-events-none"
                  />
                  <input
                    id="github-repo-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShowAllRepos(false);
                    }}
                    placeholder="Search repositories by name or keyword..."
                    className="form-control-ember form-control-ember-search w-full"
                  />
                </div>
              </div>

              <div className="col-6 col-md-3">
                <label htmlFor="github-language-filter" className="visually-hidden">
                  Filter by programming language
                </label>
                <select
                  id="github-language-filter"
                  value={selectedLanguage}
                  onChange={(e) => {
                    setSelectedLanguage(e.target.value);
                    setShowAllRepos(false);
                  }}
                  className="form-control-ember w-full"
                >
                  {languages.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang === 'All' ? 'All Languages' : lang}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-6 col-md-2">
                <label htmlFor="github-sort-select" className="visually-hidden">
                  Sort repositories
                </label>
                <select
                  id="github-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as RepoSortOption)}
                  className="form-control-ember w-full"
                >
                  <option value="updated">Recently Updated</option>
                  <option value="stars">Most Stars</option>
                  <option value="name">Name (A–Z)</option>
                </select>
              </div>

              <div className="col-md-2 flex items-center md:justify-end">
                <label className="inline-flex items-center gap-2 font-mono-tabular text-[12px] text-[#C9B5AA] cursor-pointer select-none mb-0">
                  <input
                    type="checkbox"
                    checked={includeForks}
                    onChange={(e) => {
                      setIncludeForks(e.target.checked);
                      setShowAllRepos(false);
                    }}
                    className="checkbox-ember"
                  />
                  <span className="whitespace-nowrap">Include forks</span>
                </label>
              </div>
            </div>

            {state.status === 'empty' || filteredRepos.length === 0 ? (
              <div
                data-testid="github-empty-state"
                className="bb-card p-[40px] text-center mb-[40px]"
              >
                <p className="font-display text-lg font-medium text-[#F4ECE6] mb-2">
                  {repos.length === 0
                    ? 'No public repositories found'
                    : 'No repositories match your current filter'}
                </p>
                <p className="text-sm text-[#B89F92] mb-[20px]">
                  {repos.length === 0
                    ? 'Public repositories added to @sefianeouberka will appear here automatically.'
                    : 'Try adjusting your search query, language filter, or fork setting.'}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="bb-underline-cta"
                  >
                    <span>Reset Filters</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="row g-3" data-testid="github-repos-grid">
                  {visibleRepos.map((repo) => (
                    <div key={repo.id} className="col-md-6 col-lg-4">
                      <article className="bb-card h-100 p-[20px] flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-3 mb-[10px]">
                            <a
                              href={repo.html_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-display text-[17px] font-medium text-[#F4ECE6] hover:text-[#FF5C35] no-underline break-words transition-colors"
                            >
                              {repo.name}
                            </a>
                            <a
                              href={repo.html_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Open ${repo.name} on GitHub`}
                              className="text-[#988176] hover:text-[#FF5C35] shrink-0 mt-0.5 transition-colors"
                            >
                              <ArrowUpRight size={15} aria-hidden="true" />
                            </a>
                          </div>

                          <p className="text-[13px] text-[#B89F92] leading-relaxed mb-[16px] line-clamp-3">
                            {repo.description ?? 'No description added yet.'}
                          </p>
                        </div>

                        <div className="pt-[12px] border-t border-[#F4ECE6]/10 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#988176]">
                          <div className="flex items-center gap-[12px]">
                            {repo.language && (
                              <span className="inline-flex items-center gap-1.5 text-[#E6DAD2]">
                                <span
                                  className="inline-block w-2 h-2 shrink-0"
                                  style={{
                                    backgroundColor: getLanguageColor(repo.language),
                                  }}
                                  aria-hidden="true"
                                />
                                {repo.language}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 font-mono-tabular">
                              <Star size={12} aria-hidden="true" />
                              {repo.stargazers_count}
                            </span>
                            <span className="inline-flex items-center gap-1 font-mono-tabular">
                              <GitFork size={12} aria-hidden="true" />
                              {repo.forks_count}
                            </span>
                          </div>
                          <span className="font-mono-tabular">
                            {formatShortDate(repo.pushed_at || repo.updated_at)}
                          </span>
                        </div>
                      </article>
                    </div>
                  ))}
                </div>

                {filteredRepos.length > INITIAL_REPO_LIMIT && (
                  <div className="mt-[28px] flex items-center justify-between flex-wrap gap-3">
                    <p className="font-mono-tabular text-[12px] text-[#A88F82] mb-0">
                      Showing {visibleRepos.length} of {filteredRepos.length} matching
                      repositories
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowAllRepos((prev) => !prev)}
                      className="bb-underline-cta text-[13px]"
                    >
                      <span>
                        {showAllRepos
                          ? 'Show Fewer Repositories'
                          : `Show All ${filteredRepos.length} Repositories`}
                      </span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </>
            )}

            {/* Recent Public GitHub Activity */}
            <div className="mt-[56px] pt-[40px] border-t border-[#F4ECE6]/12">
              <div className="row g-4">
                <div className="col-lg-4">
                  <h3 className="font-display text-[22px] font-medium text-[#F4ECE6] mb-[8px]">
                    Recent activity
                  </h3>
                  <p className="text-[13.5px] text-[#B89F92] mb-[16px] leading-relaxed">
                    Latest pushes and repo updates from the past 90 days. For the full
                    contribution graph, check my profile on GitHub.
                  </p>
                  <a
                    href="https://github.com/sefianeouberka"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bb-underline-cta text-[13px]"
                  >
                    <span>See full GitHub profile</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </div>

                <div className="col-lg-8">
                  {events.length === 0 ? (
                    <div className="bb-card p-[24px] text-sm text-[#B89F92]">
                      No recent public updates in the last 90 days.
                    </div>
                  ) : (
                    <ol className="list-none p-0 m-0 divide-y divide-[#F4ECE6]/10 border-t border-b border-[#F4ECE6]/10">
                      {events.slice(0, 6).map((event) => {
                        const summary = summarizeGitHubEvent(event);
                        return (
                          <li
                            key={event.id}
                            className="py-[14px] flex flex-col sm:flex-row sm:items-baseline justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <span className="text-[13.5px] text-[#E6DAD2]">
                                {summary.action} in{' '}
                              </span>
                              <a
                                href={`https://github.com/${event.repo.name}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-mono-tabular text-[13px] text-[#FF8C70] hover:underline break-all"
                              >
                                {summary.repoShortName}
                              </a>
                              {summary.detail && (
                                <p className="text-[12px] text-[#988176] mb-0 mt-1 truncate">
                                  {summary.detail}
                                </p>
                              )}
                            </div>
                            <span className="font-mono-tabular text-[11.5px] text-[#988176] shrink-0">
                              {formatShortDate(event.created_at)}
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
