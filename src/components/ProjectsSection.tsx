import { useMemo, useState } from 'react';
import { ArrowUpRight, Star } from 'lucide-react';
import type { CuratedProject, GitHubRepo } from '../types/portfolio';
import { extractCategories, filterCuratedProjects } from '../utils/portfolio';
import { CornerBrackets } from './CornerBrackets';
import { ProjectModal } from './ProjectModal';
import { ProjectVisualPlate } from './ProjectVisualPlate';

interface ProjectsSectionProps {
  projects: CuratedProject[];
  reposByName: Map<string, GitHubRepo>;
  loading: boolean;
  error: string | null;
  sectionIndex: string;
}

export function ProjectsSection({
  projects,
  reposByName,
  loading,
  error,
  sectionIndex,
}: ProjectsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeProject, setActiveProject] = useState<CuratedProject | null>(null);

  const categories = useMemo(() => extractCategories(projects), [projects]);
  const filteredProjects = useMemo(
    () => filterCuratedProjects(projects, selectedCategory),
    [projects, selectedCategory]
  );

  const featuredProjects = useMemo(
    () => filteredProjects.filter((project) => project.featured),
    [filteredProjects]
  );
  const archiveProjects = useMemo(
    () => filteredProjects.filter((project) => !project.featured),
    [filteredProjects]
  );

  const matchedRepoForModal = activeProject?.repoName
    ? reposByName.get(activeProject.repoName.toLowerCase()) ?? null
    : null;

  return (
    <section
      id="projects"
      className="bb-canvas-dark bb-rails bb-grain py-[64px] lg:py-[96px] border-b border-[#F4ECE6]/10 overflow-hidden"
    >
      <div className="container relative z-10">
        <div className="mb-[40px]">
          <div className="row g-4 align-items-end mb-[28px]">
            <div className="col-lg-8">
              <div className="mb-[16px]">
                <span className="bb-section-tag">{sectionIndex} · Projects</span>
              </div>
              <h2
                className="font-display font-medium mb-[14px]"
                style={{ fontSize: 'clamp(2rem, 3.6vw, 3.1rem)', lineHeight: 1.08 }}
              >
                <span className="text-[#F4ECE6]">Selected </span>
                <span className="text-[#B89A8D]">Projects</span>
              </h2>
              <p className="text-[15px] text-[#B89F92] max-w-[58ch] mb-0 leading-relaxed">
                A few projects I picked out to share in more detail. The rest of my public
                repos live right below.
              </p>
            </div>
            <div className="col-lg-4 flex lg:justify-end">
              <p className="font-mono-tabular text-[12px] text-[#A88F82] mb-0">
                {filteredProjects.length}{' '}
                {filteredProjects.length === 1 ? 'project' : 'projects'}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto pb-[4px]">
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="inline-flex items-center gap-[4px] p-[4px] bg-[#120805]/80 border border-[#F4ECE6]/12"
            >
              {categories.map((category) => {
                const isSelected = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-[14px] py-[7px] font-mono-tabular text-[12px] transition-colors whitespace-nowrap shrink-0 border-0 ${
                      isSelected
                        ? 'bg-[#FF5C35] text-[#0B0503] font-medium'
                        : 'bg-transparent text-[#B89F92] hover:text-[#F4ECE6]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {loading && (
          <div className="flex flex-col gap-[24px]">
            {[1, 2].map((slot) => (
              <div key={slot} className="bb-card p-[28px] lg:p-[36px]">
                <div className="row g-4 align-items-center">
                  <div className="col-lg-5">
                    <div className="h-4 w-20 skeleton-ember mb-4" />
                    <div className="h-7 w-3/4 skeleton-ember mb-3" />
                    <div className="h-4 w-full skeleton-ember" />
                  </div>
                  <div className="col-lg-7">
                    <div className="aspect-[16/9] skeleton-ember" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="p-[24px] border border-[#FF5C35]/40 bg-[#260D06]/70 text-sm text-[#FFD2C6]"
          >
            <p className="font-semibold mb-1">Couldn&apos;t load projects</p>
            <p className="mb-0">{error}</p>
          </div>
        )}

        {!loading && !error && filteredProjects.length === 0 && (
          <div className="bb-card p-[40px] text-center">
            <CornerBrackets colorClass="border-[#F4ECE6]/50" size={10} />
            <p className="font-display text-xl font-medium text-[#F4ECE6] mb-[8px]">
              Nothing in this category yet
            </p>
            <p className="text-sm text-[#B89F92] mb-[20px]">
              Try another filter to see the rest of my work.
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="bb-underline-cta"
            >
              <span>Show all projects</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Featured Split Blueprint Cards (Alternating BusyBox Layout) */}
        {!loading && !error && featuredProjects.length > 0 && (
          <div className="flex flex-col gap-[28px]" data-testid="featured-projects-grid">
            {featuredProjects.map((project, idx) => {
              const liveRepo = project.repoName
                ? reposByName.get(project.repoName.toLowerCase()) ?? null
                : null;
              const reversed = idx % 2 === 1;

              return (
                <article
                  key={project.id}
                  className="bb-card overflow-hidden"
                >
                  <CornerBrackets colorClass="border-[#F4ECE6]/65" size={12} />
                  <div className="row g-0 align-items-stretch">
                    {/* Text Narrative Pane */}
                    <div
                      className={`col-lg-5 p-[24px] sm:p-[32px] lg:p-[40px] flex flex-col justify-between ${
                        reversed ? 'order-lg-2 border-t lg:border-t-0 lg:border-l' : 'border-b lg:border-b-0 lg:border-r'
                      } border-[#F4ECE6]/10`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3 mb-[24px]">
                          <span className="bb-index-badge">
                            <span>{String(idx + 1).padStart(2, '0')}</span>
                          </span>
                          <div className="flex items-center gap-[10px] font-mono-tabular text-[11.5px] text-[#A88F82]">
                            <span>{project.year}</span>
                            {liveRepo && liveRepo.stargazers_count > 0 && (
                              <span className="inline-flex items-center gap-1 text-[#F4ECE6]">
                                <Star size={12} aria-hidden="true" />
                                {liveRepo.stargazers_count}
                              </span>
                            )}
                          </div>
                        </div>

                        <p className="font-mono-tabular text-[11.5px] text-[#FF8C70] mb-[8px]">
                          {project.category}
                        </p>

                        <h3 className="font-display text-[24px] lg:text-[28px] font-medium text-[#F4ECE6] mb-[12px] leading-[1.15]">
                          {project.title}
                        </h3>

                        <p className="text-[14.5px] text-[#C9B5AA] leading-relaxed mb-[20px]">
                          {project.subtitle}
                        </p>
                      </div>

                      <div>
                        <p className="font-mono-tabular text-[11.5px] text-[#988176] pb-[18px] mb-[18px] border-b border-[#F4ECE6]/10">
                          {project.technologies.join(' · ')}
                        </p>

                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <button
                            type="button"
                            onClick={() => setActiveProject(project)}
                            className="bb-underline-cta"
                          >
                            <span>Read more</span>
                            <ArrowUpRight size={15} aria-hidden="true" />
                          </button>

                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Open ${project.title} on GitHub`}
                              className="inline-flex items-center gap-1.5 font-mono-tabular text-[12px] text-[#B89F92] hover:text-[#FF5C35] no-underline whitespace-nowrap shrink-0 transition-colors"
                            >
                              <span>Source</span>
                              <ArrowUpRight size={14} aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Generative Mathematical Visual Plate */}
                    <div className={`col-lg-7 relative bg-[#0B0503] ${reversed ? 'order-lg-1' : ''}`}>
                      <ProjectVisualPlate project={project} variant="card" />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Secondary Curated Archive Index */}
        {!loading && !error && archiveProjects.length > 0 && (
          <div className="mt-[56px] pt-[40px] border-t border-[#F4ECE6]/12">
            <div className="flex items-baseline justify-between gap-4 mb-[20px]">
              <h3 className="font-display text-[22px] font-medium text-[#F4ECE6] mb-0">
                More projects
              </h3>
              <span className="font-mono-tabular text-[12px] text-[#988176]">
                {archiveProjects.length}{' '}
                {archiveProjects.length === 1 ? 'project' : 'projects'}
              </span>
            </div>

            <div className="divide-y divide-[#F4ECE6]/10 border-t border-b border-[#F4ECE6]/10">
              {archiveProjects.map((project, i) => (
                <article
                  key={project.id}
                  className="py-[20px] flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#1E0C06]/40 px-[12px] transition-colors"
                >
                  <div className="min-w-0 flex flex-col sm:flex-row sm:items-start gap-[16px]">
                    <span className="bb-index-badge shrink-0 mt-[4px]">
                      <span>{String(featuredProjects.length + i + 1).padStart(2, '0')}</span>
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-[11.5px] text-[#A88F82] mb-[4px]">
                        <span className="text-[#FF8C70]">{project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.year}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.technologies.slice(0, 3).join(' · ')}</span>
                      </div>
                      <h4 className="font-display text-[19px] font-medium text-[#F4ECE6] mb-[4px]">
                        {project.title}
                      </h4>
                      <p className="text-[13.5px] text-[#B89F92] mb-0 max-w-[66ch]">
                        {project.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-[20px] shrink-0 pl-[46px] sm:pl-0">
                    <button
                      type="button"
                      onClick={() => setActiveProject(project)}
                      className="bb-underline-cta text-[13px]"
                    >
                      <span>Details</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </button>
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${project.title} repository on GitHub`}
                        className="inline-flex items-center gap-1 font-mono-tabular text-[12px] text-[#B89F92] hover:text-[#FF5C35] no-underline whitespace-nowrap shrink-0 transition-colors"
                      >
                        <span>GitHub</span>
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      <ProjectModal
        project={activeProject}
        matchedRepo={matchedRepoForModal}
        onClose={() => setActiveProject(null)}
      />
    </section>
  );
}
