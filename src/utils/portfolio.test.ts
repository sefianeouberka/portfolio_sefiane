import test from 'node:test';
import assert from 'node:assert/strict';
import type { CuratedProject, ExperienceEntry } from '../types/portfolio';
import {
  buildMailtoHref,
  extractCategories,
  filterCuratedProjects,
  getPublishedExperience,
  prepareCuratedProjects,
  validateContactForm,
} from './portfolio';

const sampleProjects: CuratedProject[] = [
  {
    id: 'draft-item',
    title: 'Unpublished Draft',
    subtitle: 'Should not appear publicly',
    category: 'Machine Learning',
    year: '2026',
    order: 0,
    featured: true,
    published: false,
    image: null,
    imageAlt: null,
    summary: 'Draft summary',
    highlights: [],
    technologies: ['Python'],
    githubUrl: null,
    liveUrl: null,
    repoName: null,
  },
  {
    id: 'regular-item',
    title: 'Algorithm Archive',
    subtitle: 'Algorithms in Python',
    category: 'Algorithms & Engineering',
    year: '2026',
    order: 1,
    featured: false,
    published: true,
    image: null,
    imageAlt: null,
    summary: 'Regular project',
    highlights: [],
    technologies: ['Python'],
    githubUrl: 'https://github.com/sefianeouberka/LeetCode-Solution',
    liveUrl: null,
    repoName: 'LeetCode-Solution',
  },
  {
    id: 'featured-second',
    title: 'Time Series Study',
    subtitle: 'Demand forecasting',
    category: 'Time Series & Statistics',
    year: '2026',
    order: 3,
    featured: true,
    published: true,
    image: './src/assets/images/sample.jpg',
    imageAlt: 'Sample',
    summary: 'Forecasting study',
    highlights: [],
    technologies: ['Python'],
    githubUrl: null,
    liveUrl: null,
    repoName: null,
  },
  {
    id: 'featured-first',
    title: 'Machine Learning Lab',
    subtitle: 'Experiments',
    category: 'Machine Learning',
    year: '2026',
    order: 1,
    featured: true,
    published: true,
    image: './src/assets/images/sample2.jpg',
    imageAlt: 'Sample 2',
    summary: 'ML lab',
    highlights: [],
    technologies: ['Python'],
    githubUrl: null,
    liveUrl: null,
    repoName: null,
  },
];

test('prepareCuratedProjects hides unpublished projects and sorts featured then order', () => {
  const prepared = prepareCuratedProjects(sampleProjects);
  assert.deepEqual(
    prepared.map((p) => p.id),
    ['featured-first', 'featured-second', 'regular-item']
  );
});

test('extractCategories and filterCuratedProjects return unique categories and accurate subsets', () => {
  const prepared = prepareCuratedProjects(sampleProjects);
  const categories = extractCategories(prepared);
  assert.deepEqual(categories, [
    'All',
    'Machine Learning',
    'Time Series & Statistics',
    'Algorithms & Engineering',
  ]);
  assert.equal(filterCuratedProjects(prepared, 'All').length, 3);
  assert.equal(filterCuratedProjects(prepared, 'Machine Learning').length, 1);
  assert.equal(filterCuratedProjects(prepared, 'Nonexistent').length, 0);
});

test('getPublishedExperience returns only published items and handles empty arrays cleanly', () => {
  assert.deepEqual(getPublishedExperience([]), []);
  const entries: ExperienceEntry[] = [
    {
      id: '1',
      period: '2027',
      role: 'AI Intern',
      organization: 'Lab',
      location: 'Agadir',
      summary: 'Work',
      published: false,
    },
    {
      id: '2',
      period: '2028',
      role: 'ML Engineer Intern',
      organization: 'Research',
      location: 'Rabat',
      summary: 'Work',
      published: true,
    },
  ];
  assert.deepEqual(
    getPublishedExperience(entries).map((e) => e.id),
    ['2']
  );
});

test('validateContactForm rejects empty or malformed input and accepts valid inquiries', () => {
  const emptyErrors = validateContactForm({
    name: '',
    email: 'invalid-email',
    subject: '   ',
    message: 'Short',
  });
  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.subject);
  assert.ok(emptyErrors.message);

  const validErrors = validateContactForm({
    name: 'Amina Benali',
    email: 'amina@example.org',
    subject: 'AI Engineering Collaboration',
    message: 'Hello Sefiane, we would like to discuss a time-series forecasting freelance project.',
  });
  assert.deepEqual(validErrors, {});
});

test('buildMailtoHref encodes recipient, subject, and message body safely', () => {
  const href = buildMailtoHref(
    {
      name: 'Alex',
      email: 'alex@example.com',
      subject: 'Freelance ML & Data',
      message: 'Let us discuss a forecasting prototype.',
    },
    'sofianeobra@gmail.com'
  );
  assert.ok(href.startsWith('mailto:sofianeobra@gmail.com?subject='));
  assert.ok(href.includes('Freelance%20ML%20%26%20Data'));
  assert.ok(href.includes('alex%40example.com'));
});
