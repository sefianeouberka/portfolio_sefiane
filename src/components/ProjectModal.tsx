import { useEffect, useRef } from 'react';
import { ArrowUpRight, GitFork, Star, X } from 'lucide-react';
import type { CuratedProject, GitHubRepo } from '../types/portfolio';
import { formatShortDate } from '../utils/githubLogic';
import { CornerBrackets } from './CornerBrackets';
import { ProjectVisualPlate } from './ProjectVisualPlate';

interface ProjectModalProps {
  project: CuratedProject | null;
  matchedRepo: GitHubRepo | null;
  onClose: () => void;
}

export function ProjectModal({ project, matchedRepo, onClose }: ProjectModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!project) return;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-[16px] sm:p-[24px] bg-[#060201]/84 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#120805] border border-[#F4ECE6]/18 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.95)]"
        onClick={(e) => e.stopPropagation()}
      >
        <CornerBrackets colorClass="border-[#F4ECE6]/60" size={12} />

        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-[24px] py-[16px] bg-[#120805]/95 backdrop-blur-sm border-b border-[#F4ECE6]/12">
          <div className="font-mono-tabular text-[11.5px] text-[#A88F82] flex items-center gap-2 min-w-0">
            <span className="text-[#FF8C70] truncate">{project.category}</span>
            <span aria-hidden="true">·</span>
            <span className="shrink-0">{project.year}</span>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={`Close ${project.title} details`}
            className="inline-flex items-center justify-center w-[36px] h-[36px] border border-[#F4ECE6]/20 text-[#F4ECE6] bg-transparent hover:border-[#FF5C35] hover:text-[#FF5C35] shrink-0 transition-colors"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="border-b border-[#F4ECE6]/12">
          <ProjectVisualPlate project={project} variant="modal" />
        </div>

        <div className="p-[24px] sm:p-[32px]">
          <h3
            id="project-modal-title"
            className="font-display text-2xl sm:text-3xl font-medium text-[#F4ECE6] mb-[8px]"
          >
            {project.title}
          </h3>
          <p className="text-[15.5px] text-[#C9B5AA] mb-[20px]">{project.subtitle}</p>

          {matchedRepo && (
            <div className="flex flex-wrap items-center gap-x-[20px] gap-y-2 py-[12px] mb-[24px] border-y border-[#F4ECE6]/12 font-mono-tabular text-[12px] text-[#B89F92]">
              <span className="inline-flex items-center gap-1.5 text-[#F4ECE6]">
                <Star size={14} aria-hidden="true" />
                {matchedRepo.stargazers_count}{' '}
                {matchedRepo.stargazers_count === 1 ? 'star' : 'stars'}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#F4ECE6]">
                <GitFork size={14} aria-hidden="true" />
                {matchedRepo.forks_count}{' '}
                {matchedRepo.forks_count === 1 ? 'fork' : 'forks'}
              </span>
              {matchedRepo.language && <span>Primary: {matchedRepo.language}</span>}
              <span>Updated {formatShortDate(matchedRepo.pushed_at || matchedRepo.updated_at)}</span>
            </div>
          )}

          <div className="mb-[24px]">
            <h4 className="font-mono-tabular text-[11.5px] uppercase tracking-wider text-[#FF8C70] mb-[8px]">
              What it&apos;s about
            </h4>
            <p className="text-[14.5px] text-[#D8C7BD] leading-relaxed mb-0">
              {project.summary}
            </p>
          </div>

          {project.highlights.length > 0 && (
            <div className="mb-[24px]">
              <h4 className="font-mono-tabular text-[11.5px] uppercase tracking-wider text-[#FF8C70] mb-[10px]">
                What I focused on
              </h4>
              <ul className="pl-5 m-0 space-y-2 text-[14px] text-[#D8C7BD]">
                {project.highlights.map((highlight) => (
                  <li key={highlight} className="leading-relaxed">
                    {highlight}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mb-[28px]">
            <h4 className="font-mono-tabular text-[11.5px] uppercase tracking-wider text-[#FF8C70] mb-[8px]">
              Built with
            </h4>
            <p className="font-mono-tabular text-[13px] text-[#C9B5AA] mb-0">
              {project.technologies.join(' · ')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-[24px] pt-[20px] border-t border-[#F4ECE6]/12">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bb-underline-cta"
              >
                <span>View on GitHub</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bb-underline-cta text-[#C9B5AA]"
              >
                <span>Try it live</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
