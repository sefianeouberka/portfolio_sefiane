import { useCallback, useEffect, useMemo, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { EducationSection } from './components/EducationSection';
import { Footer } from './components/Footer';
import { GitHubSection } from './components/GitHubSection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillsSection } from './components/SkillsSection';
import { loadGitHubData, readCachedGitHubSnapshot } from './services/github';
import {
  loadStaticPortfolioContent,
  type StaticPortfolioContent,
} from './services/portfolioData';
import type { GitHubRepo, GitHubState } from './types/portfolio';

export default function App() {
  const [staticContent, setStaticContent] = useState<StaticPortfolioContent>({
    projects: [],
    projectsUpdatedAt: null,
    skills: [],
    education: [],
    experience: [],
  });
  const [staticLoading, setStaticLoading] = useState(true);
  const [staticError, setStaticError] = useState<string | null>(null);

  const [githubState, setGithubState] = useState<GitHubState>(() => {
    const cached = readCachedGitHubSnapshot();
    if (cached) {
      return {
        status: cached.repos.length > 0 ? 'success' : 'empty',
        data: cached,
        fromCache: true,
        errorMessage: null,
        rateLimitReset: cached.rateLimit.reset,
      };
    }
    return {
      status: 'loading',
      data: null,
      fromCache: false,
      errorMessage: null,
      rateLimitReset: null,
    };
  });
  const [isRefreshingGitHub, setIsRefreshingGitHub] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const controller = new AbortController();
    setStaticLoading(true);
    setStaticError(null);

    loadStaticPortfolioContent(controller.signal)
      .then((content) => {
        setStaticContent(content);
        setStaticLoading(false);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setStaticError(
          err instanceof Error ? err.message : 'Unable to read repository JSON files.'
        );
        setStaticLoading(false);
      });

    return () => controller.abort();
  }, []);

  const syncGitHub = useCallback(async (forceRefresh: boolean, signal?: AbortSignal) => {
    if (forceRefresh) {
      setIsRefreshingGitHub(true);
    }
    try {
      const next = await loadGitHubData({ forceRefresh, signal });
      setGithubState(next);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
    } finally {
      setIsRefreshingGitHub(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void syncGitHub(false, controller.signal);
    return () => controller.abort();
  }, [syncGitHub]);

  const hasExperience = staticContent.experience.length > 0;

  useEffect(() => {
    const sectionIds = [
      'home',
      'about',
      'skills',
      'education',
      ...(hasExperience ? ['experience'] : []),
      'projects',
      'github',
      'contact',
    ];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-20% 0px -55% 0px',
        threshold: [0.1, 0.35, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [hasExperience]);

  const reposByName = useMemo(() => {
    const map = new Map<string, GitHubRepo>();
    for (const repo of githubState.data?.repos ?? []) {
      map.set(repo.name.toLowerCase(), repo);
    }
    return map;
  }, [githubState.data]);

  const projectsIndex = hasExperience ? '05' : '04';
  const githubIndex = hasExperience ? '06' : '05';
  const contactIndex = hasExperience ? '07' : '06';

  return (
    <div className="min-h-screen flex flex-col">
      <a
        href="#main-content"
        className="visually-hidden-focusable position-fixed top-0 start-0 m-3 px-[16px] py-[8px] bg-[#FF5C35] text-[#0B0503] font-medium shadow-md z-50"
      >
        Skip to main content
      </a>

      <Navbar activeSection={activeSection} hasExperience={hasExperience} />

      <main id="main-content" className="flex-1">
        <HeroSection
          publicRepoCount={githubState.data?.profile.public_repos ?? null}
        />

        <AboutSection />

        <SkillsSection domains={staticContent.skills} loading={staticLoading} />

        <EducationSection
          entries={staticContent.education}
          experience={staticContent.experience}
          loading={staticLoading}
        />

        <ProjectsSection
          projects={staticContent.projects}
          reposByName={reposByName}
          loading={staticLoading}
          error={staticError}
          sectionIndex={projectsIndex}
        />

        <GitHubSection
          state={githubState}
          isRefreshing={isRefreshingGitHub}
          onRefresh={() => void syncGitHub(true)}
          sectionIndex={githubIndex}
        />

        <ContactSection sectionIndex={contactIndex} />
      </main>

      <Footer />
    </div>
  );
}
