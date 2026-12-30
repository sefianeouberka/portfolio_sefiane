import type {
  ContactFormErrors,
  ContactFormValues,
  CuratedProject,
  ExperienceEntry,
} from '../types/portfolio';

export function prepareCuratedProjects(projects: CuratedProject[]): CuratedProject[] {
  return [...projects]
    .filter((project) => project.published === true)
    .sort((a, b) => {
      if (a.featured !== b.featured) {
        return a.featured ? -1 : 1;
      }
      if (a.order !== b.order) {
        return a.order - b.order;
      }
      return a.title.localeCompare(b.title);
    });
}

export function extractCategories(projects: CuratedProject[]): string[] {
  const seen = new Set<string>();
  const ordered: string[] = ['All'];
  for (const project of projects) {
    if (project.category && !seen.has(project.category)) {
      seen.add(project.category);
      ordered.push(project.category);
    }
  }
  return ordered;
}

export function filterCuratedProjects(
  projects: CuratedProject[],
  category: string
): CuratedProject[] {
  if (!category || category === 'All') {
    return projects;
  }
  return projects.filter((project) => project.category === category);
}

export function getPublishedExperience(entries: ExperienceEntry[]): ExperienceEntry[] {
  return entries.filter((entry) => entry.published === true);
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContactForm(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {};

  if (!values.name.trim()) {
    errors.name = 'Please enter your name.';
  } else if (values.name.trim().length < 2) {
    errors.name = 'Name should be at least 2 characters.';
  }

  if (!values.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.subject.trim()) {
    errors.subject = 'Please add a short subject line.';
  }

  if (!values.message.trim()) {
    errors.message = 'Please describe your inquiry or project.';
  } else if (values.message.trim().length < 15) {
    errors.message = 'Please include at least 15 characters so I have useful context.';
  }

  return errors;
}

export function buildMailtoHref(values: ContactFormValues, recipientEmail: string): string {
  const subject = encodeURIComponent(`[Portfolio Inquiry] ${values.subject.trim()}`);
  const body = encodeURIComponent(
    `Hello Sefiane,\n\n${values.message.trim()}\n\n—\n${values.name.trim()}\nReply-to: ${values.email.trim()}`
  );
  return `mailto:${recipientEmail}?subject=${subject}&body=${body}`;
}
