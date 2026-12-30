export interface CuratedProject {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  year: string;
  order: number;
  featured: boolean;
  published: boolean;
  image: string | null;
  imageAlt: string | null;
  summary: string;
  highlights: string[];
  technologies: string[];
  githubUrl: string | null;
  liveUrl: string | null;
  repoName: string | null;
}

export interface ProjectsFile {
  updatedAt?: string;
  projects: CuratedProject[];
}

export interface SkillDomain {
  index: string;
  title: string;
  description: string;
  items: string[];
}

export interface SkillsFile {
  domains: SkillDomain[];
}

export interface EducationEntry {
  id: string;
  period: string;
  status: string;
  degree: string;
  institution: string;
  location: string;
  focus: string;
}

export interface EducationFile {
  entries: EducationEntry[];
}

export interface ExperienceEntry {
  id: string;
  period: string;
  role: string;
  organization: string;
  location: string;
  summary: string;
  highlights?: string[];
  published: boolean;
}

export interface ExperienceFile {
  note?: string;
  entries: ExperienceEntry[];
}

export interface GitHubProfile {
  login: string;
  name: string | null;
  bio: string | null;
  location: string | null;
  html_url: string;
  avatar_url: string;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  archived: boolean;
  topics?: string[];
  updated_at: string;
  pushed_at: string;
  created_at: string;
}

export interface GitHubEvent {
  id: string;
  type: string;
  repo: {
    name: string;
  };
  created_at: string;
  payload?: {
    ref?: string;
    ref_type?: string;
    size?: number;
    commits?: Array<{ message: string }>;
    action?: string;
  };
}

export interface RateLimitInfo {
  limit: number | null;
  remaining: number | null;
  reset: number | null;
}

export interface GitHubSnapshot {
  profile: GitHubProfile;
  repos: GitHubRepo[];
  events: GitHubEvent[];
  fetchedAt: number;
  rateLimit: RateLimitInfo;
}

export type GitHubFetchStatus = 'loading' | 'success' | 'empty' | 'rate-limited' | 'error';

export interface GitHubState {
  status: GitHubFetchStatus;
  data: GitHubSnapshot | null;
  fromCache: boolean;
  errorMessage: string | null;
  rateLimitReset: number | null;
}

export interface ContactFormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactFormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}
