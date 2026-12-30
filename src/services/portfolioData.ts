import type {
  CuratedProject,
  EducationEntry,
  EducationFile,
  ExperienceEntry,
  ExperienceFile,
  ProjectsFile,
  SkillDomain,
  SkillsFile,
} from '../types/portfolio';
import { getPublishedExperience, prepareCuratedProjects } from '../utils/portfolio';

export interface StaticPortfolioContent {
  projects: CuratedProject[];
  projectsUpdatedAt: string | null;
  skills: SkillDomain[];
  education: EducationEntry[];
  experience: ExperienceEntry[];
}

async function fetchJson<T>(relativePath: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(relativePath, { signal });
  if (!response.ok) {
    throw new Error(`Failed to load ${relativePath} (HTTP ${response.status})`);
  }
  return (await response.json()) as T;
}

export async function loadStaticPortfolioContent(
  signal?: AbortSignal
): Promise<StaticPortfolioContent> {
  const [projectsFile, skillsFile, educationFile, experienceFile] = await Promise.all([
    fetchJson<ProjectsFile>('./data/projects.json', signal),
    fetchJson<SkillsFile>('./data/skills.json', signal),
    fetchJson<EducationFile>('./data/education.json', signal),
    fetchJson<ExperienceFile>('./data/experience.json', signal),
  ]);

  return {
    projects: prepareCuratedProjects(projectsFile.projects ?? []),
    projectsUpdatedAt: projectsFile.updatedAt ?? null,
    skills: skillsFile.domains ?? [],
    education: educationFile.entries ?? [],
    experience: getPublishedExperience(experienceFile.entries ?? []),
  };
}
