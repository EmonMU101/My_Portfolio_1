import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PORTFOLIO_DATA,
  validateSegmentPayload,
  filterAndPaginateItems,
  computeOverviewStats,
  hydrateAdminCollections,
  isBootstrappedAdminEmail,
  generateSafeDocumentId,
  slugify,
  formatOrganizationDateRange,
  sortOrgActivities,
  groupOrgActivitiesByTab,
  getOrganizationsByLocation,
} from './default-portfolio-data.js';

test('validateSegmentPayload accepts valid payloads and strips shadow fields', () => {
  const res = validateSegmentPayload('projects', {
    title: 'Bôrmo Gateway',
    category: 'AI Security',
    description: 'Security middleware between apps and LLMs.',
    tags: 'Cybersecurity, LLM Gateway, Middleware',
    url: 'https://example.com',
    order: 3,
    isActive: true,
    ghostField: 'should-be-stripped',
  });

  assert.equal(res.valid, true);
  assert.equal(res.errors.length, 0);
  assert.equal('ghostField' in res.data, false);
  assert.deepEqual(res.data.tags, ['Cybersecurity', 'LLM Gateway', 'Middleware']);
});

test('validateSegmentPayload validates socialLinks protocol, placement enum, and required fields', () => {
  const validSocial = validateSegmentPayload('socialLinks', {
    platform: 'GitHub',
    label: '@rahad',
    url: 'https://github.com/rahad',
    icon: 'fab fa-github',
    placement: 'hero-footer',
    order: 1,
    isActive: true,
  });
  assert.equal(validSocial.valid, true);
  assert.equal(validSocial.data.placement, 'hero-footer');

  const badSocial = validateSegmentPayload('socialLinks', {
    platform: 'GitHub',
    label: '@rahad',
    url: 'javascript:alert(1)',
    placement: 'unknown',
  });
  assert.equal(badSocial.valid, false);
  assert.equal(badSocial.data.placement, 'all');
  assert.ok(badSocial.errors.some((e) => e.includes('Social link URL')));
});

test('validateSegmentPayload validates 3-level relational Experience entities (locations, organizations, orgActivities)', () => {
  const loc = validateSegmentPayload('experienceLocations', {
    name: 'Metropolitan University',
    slug: '',
    subtitle: 'Bateshwar Campus',
    order: 1,
    isActive: true,
  });
  assert.equal(loc.valid, true);
  assert.equal(loc.data.slug, 'metropolitan-university');

  const activeOrg = validateSegmentPayload('organizations', {
    locationId: 'loc-mu',
    name: 'MU Debating Club',
    slug: 'mu-debating-club',
    logo: 'fas fa-comments',
    currentRole: 'Office Secretary',
    startDate: 'Jan 2025',
    endDate: 'Dec 2026',
    isCurrentlyActive: true,
    summary: 'Digital platforms and parliamentary debate campaigns.',
    responsibilities: 'Lead visual design\nCoordinate events',
    roleTimeline: [{ roleTitle: 'Office Secretary', startDate: 'Oct 2026', endDate: 'Present', description: 'Board ops' }],
    impactMetrics: [{ label: 'Design Templates', value: '50+' }],
    order: 1,
    isActive: true,
  });
  assert.equal(activeOrg.valid, true);
  assert.equal(activeOrg.data.endDate, '');
  assert.equal(activeOrg.data.responsibilities.length, 2);

  const pastOrgMissingEnd = validateSegmentPayload('organizations', {
    locationId: 'loc-mu',
    name: 'Past Club',
    slug: 'past-club',
    currentRole: 'Secretary',
    startDate: 'Jan 2024',
    endDate: '',
    isCurrentlyActive: false,
    summary: 'Summary text.',
  });
  assert.equal(pastOrgMissingEnd.valid, false);
  assert.ok(pastOrgMissingEnd.errors.some((e) => e.includes('End date')));

  const badAct = validateSegmentPayload('orgActivities', {
    organizationId: 'org-mudc',
    title: 'Sample Poster',
    itemType: 'Invalid Type',
    date: 'Oct 2025',
    description: 'Poster details',
    liveLink: 'javascript:alert(1)',
  });
  assert.equal(badAct.valid, false);
  assert.ok(badAct.errors.some((e) => e.toLowerCase().includes('item type')));
  assert.ok(badAct.errors.some((e) => e.includes('Live proof URL')));
});

test('relational helpers format dates, sort featured items first, group tabs, and filter by location', () => {
  assert.equal(slugify('Metropolitan University (MU)!'), 'metropolitan-university-mu');
  assert.equal(
    formatOrganizationDateRange({ startDate: 'Jan 2025', endDate: 'Aug 2026', isCurrentlyActive: true }),
    'Jan 2025 – Present'
  );
  assert.equal(
    formatOrganizationDateRange({ startDate: 'Jan 2025', endDate: 'Aug 2026', isCurrentlyActive: false }),
    'Jan 2025 – Aug 2026'
  );

  const activities = [
    { id: 'a1', itemType: 'Design Sample', isFeatured: false, order: 1 },
    { id: 'a2', itemType: 'Design Sample', isFeatured: true, order: 5 },
    { id: 'a3', itemType: 'Event / Camp', isFeatured: false, order: 2 },
    { id: 'a4', itemType: 'Achievement / Award', isFeatured: true, order: 3 },
  ];
  const sorted = sortOrgActivities(activities);
  assert.equal(sorted[0].id, 'a4');
  assert.equal(sorted[1].id, 'a2');

  const grouped = groupOrgActivitiesByTab(activities);
  assert.deepEqual(grouped.workSamples.map((x) => x.id), ['a2', 'a1']);
  assert.deepEqual(grouped.eventsAndMore.map((x) => x.id), ['a4', 'a3']);

  const sylhetOrgs = getOrganizationsByLocation(DEFAULT_PORTFOLIO_DATA.organizations, 'loc-sylhet');
  assert.equal(sylhetOrgs.length, 1);
  assert.equal(sylhetOrgs[0].slug, 'battle-crew-ew-esports');
});

test('validateSegmentPayload rejects missing required fields and bad URLs', () => {
  const missingTitle = validateSegmentPayload('projects', {
    title: '',
    category: 'Web',
    description: 'Desc',
    url: 'javascript:alert(1)',
  });
  assert.equal(missingTitle.valid, false);
  assert.ok(missingTitle.errors.some((e) => e.includes('Project title')));
  assert.ok(missingTitle.errors.some((e) => e.includes('Project URL')));
});

test('validateSegmentPayload truncates overlong strings to blueprint maxLength', () => {
  const hugeTitle = 'A'.repeat(500);
  const res = validateSegmentPayload('projects', {
    title: hugeTitle,
    category: 'Web',
    description: 'Valid description',
    tags: ['React'],
    url: '',
    order: 1,
    isActive: true,
  });
  assert.equal(res.valid, true);
  assert.equal(res.data.title.length, 140);
});

test('hydrateAdminCollections immediately exposes existing live portfolio details when Firestore is empty', () => {
  const { hydrated, unsyncedCollections } = hydrateAdminCollections({});
  assert.equal(hydrated.experienceLocations.length, DEFAULT_PORTFOLIO_DATA.experienceLocations.length);
  assert.equal(hydrated.organizations.length, DEFAULT_PORTFOLIO_DATA.organizations.length);
  assert.equal(hydrated.orgActivities.length, DEFAULT_PORTFOLIO_DATA.orgActivities.length);
  assert.equal(hydrated.skills.length, DEFAULT_PORTFOLIO_DATA.skills.length);
  assert.equal(hydrated.projects.length, DEFAULT_PORTFOLIO_DATA.projects.length);
  assert.equal(hydrated.education.length, DEFAULT_PORTFOLIO_DATA.education.length);
  assert.equal(hydrated.languages.length, DEFAULT_PORTFOLIO_DATA.languages.length);
  assert.equal(hydrated.interests.length, DEFAULT_PORTFOLIO_DATA.interests.length);
  assert.equal(hydrated.projects[0]._builtIn, true);
  assert.ok(unsyncedCollections.includes('projects'));

  const partial = hydrateAdminCollections({
    projects: [{ id: 'custom-1', title: 'Cloud Project', isActive: true }],
  });
  assert.equal(partial.hydrated.projects.length, 1);
  assert.equal(partial.hydrated.projects[0]._builtIn, undefined);
  assert.equal(partial.unsyncedCollections.includes('projects'), false);
  assert.equal(partial.unsyncedCollections.includes('organizations'), true);
});

test('filterAndPaginateItems searches, filters by active/hidden, and paginates deterministically', () => {
  const sample = [
    { id: '1', title: 'CoverGenius', category: 'Full-Stack', order: 2, isActive: true },
    { id: '2', title: 'Bôrmo AI', category: 'Security', order: 1, isActive: false },
    { id: '3', title: 'BNCC Portal', category: 'Web Portal', order: 3, isActive: true },
  ];

  const activeOnly = filterAndPaginateItems(sample, { status: 'active', pageSize: 1, page: 2 });
  assert.equal(activeOnly.totalItems, 2);
  assert.equal(activeOnly.totalPages, 2);
  assert.equal(activeOnly.items.length, 1);
  assert.equal(activeOnly.items[0].title, 'BNCC Portal');

  const searchRes = filterAndPaginateItems(sample, { query: 'security', status: 'all' });
  assert.equal(searchRes.totalItems, 1);
  assert.equal(searchRes.items[0].id, '2');
});

test('computeOverviewStats tallies total, active, hidden, and visible sections accurately', () => {
  const state = {
    ...DEFAULT_PORTFOLIO_DATA,
    projects: [
      { id: 'p1', isActive: true },
      { id: 'p2', isActive: false },
    ],
    socialLinks: [{ id: 's1', isActive: true }],
    settings: {
      ...DEFAULT_PORTFOLIO_DATA.settings,
      showInterests: false,
    },
  };
  const stats = computeOverviewStats(state);
  const projSeg = stats.segments.find((s) => s.key === 'projects');
  const socialSeg = stats.segments.find((s) => s.key === 'socialLinks');
  const orgSeg = stats.segments.find((s) => s.key === 'organizations');
  assert.equal(projSeg.total, 2);
  assert.equal(projSeg.active, 1);
  assert.equal(projSeg.hidden, 1);
  assert.equal(socialSeg.total, 1);
  assert.equal(orgSeg.total, DEFAULT_PORTFOLIO_DATA.organizations.length);
  assert.equal(stats.visibleSections, 9);
  assert.equal(stats.totalSections, 10);
});

test('isBootstrappedAdminEmail strictly requires verified email', () => {
  assert.equal(isBootstrappedAdminEmail('rahadahmedemon11@gmail.com', true), true);
  assert.equal(isBootstrappedAdminEmail('rahadahmedemon11@gmail.com', false), false);
  assert.equal(isBootstrappedAdminEmail('other@example.com', true), false);
});

test('generateSafeDocumentId always satisfies Firestore isValidId pattern', () => {
  const id = generateSafeDocumentId('proj!@#');
  assert.match(id, /^[a-zA-Z0-9_-]{1,128}$/);
});

