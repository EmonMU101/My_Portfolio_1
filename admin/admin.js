import {
  DEFAULT_PORTFOLIO_DATA,
  SEGMENTS_META,
  SOCIAL_LINK_PRESETS,
  computeOverviewStats,
  filterAndPaginateItems,
  hydrateAdminCollections,
  validateSegmentPayload,
} from '/shared/default-portfolio-data.js';
import {
  createCollectionItem,
  deleteCollectionItem,
  loadAllAdminData,
  saveSingletonSegment,
  seedDefaultsToFirestore,
  signInAdminWithGoogle,
  signOutAdmin,
  subscribeAuth,
  toggleItemVisibility,
  updateCollectionItem,
  verifyIsAdmin,
} from '/shared/firebase-client.js';
import { renderExperienceHub } from './experience-hub.js';

const COLLECTION_FIELD_SCHEMAS = {
  experiences: {
    singular: 'Experience Entry',
    columns: [
      { key: 'role', label: 'Role & Organization' },
      { key: 'period', label: 'Period' },
      { key: 'mapCity', label: 'Map Pin' },
      { key: 'order', label: 'Order', numeric: true },
    ],
    fields: [
      { name: 'role', label: 'Role Title', type: 'text', maxLength: 140, required: true, placeholder: 'e.g., Cadet Corporal' },
      { name: 'organization', label: 'Organization', type: 'text', maxLength: 140, required: true, placeholder: 'e.g., Bangladesh National Cadet Corps' },
      { name: 'period', label: 'Period', type: 'text', maxLength: 140, required: true, full: true, placeholder: 'e.g., May 2026 - Present' },
      { name: 'location', label: 'Location Label', type: 'text', maxLength: 140, required: true, placeholder: 'e.g., Metropolitan University, Sylhet' },
      {
        name: 'mapCity',
        label: 'Interactive Map Pin',
        type: 'select',
        options: ['Metropolitan Univ.', 'Sylhet City', 'Lalabazar'],
      },
      { name: 'description', label: 'Description', type: 'textarea', maxLength: 600, required: true, full: true },
      { name: 'order', label: 'Display Order', type: 'number', min: 0, max: 10000 },
      { name: 'isActive', label: 'Visible on Live Site', type: 'checkbox' },
    ],
  },
  skills: {
    singular: 'Skill Category',
    columns: [
      { key: 'title', label: 'Category' },
      { key: 'skills', label: 'Skills' },
      { key: 'order', label: 'Order', numeric: true },
    ],
    fields: [
      { name: 'title', label: 'Category Title', type: 'text', maxLength: 100, required: true, placeholder: 'e.g., Web & Databases' },
      { name: 'icon', label: 'FontAwesome Icon Class', type: 'text', maxLength: 60, required: true, placeholder: 'e.g., fas fa-code' },
      { name: 'skills', label: 'Skills (comma or newline separated, max 20)', type: 'textarea', required: true, full: true, isList: true, placeholder: 'React, Node.js, Firebase, MySQL' },
      { name: 'order', label: 'Display Order', type: 'number', min: 0, max: 10000 },
      { name: 'isActive', label: 'Visible on Live Site', type: 'checkbox' },
    ],
  },
  projects: {
    singular: 'Project',
    columns: [
      { key: 'title', label: 'Project' },
      { key: 'category', label: 'Category' },
      { key: 'tags', label: 'Stack / Tags' },
      { key: 'order', label: 'Order', numeric: true },
    ],
    fields: [
      { name: 'title', label: 'Project Title', type: 'text', maxLength: 140, required: true, placeholder: 'e.g., CoverGenius' },
      { name: 'category', label: 'Category', type: 'text', maxLength: 60, required: true, placeholder: 'e.g., Full-Stack' },
      { name: 'description', label: 'Description', type: 'textarea', maxLength: 600, required: true, full: true },
      { name: 'tags', label: 'Technologies / Tags (comma separated, max 12)', type: 'text', full: true, isList: true, placeholder: 'React, Node.js, Express, MySQL' },
      { name: 'url', label: 'Optional Project URL', type: 'text', maxLength: 500, full: true, placeholder: 'https://...' },
      { name: 'order', label: 'Display Order', type: 'number', min: 0, max: 10000 },
      { name: 'isActive', label: 'Visible on Live Site', type: 'checkbox' },
    ],
  },
  education: {
    singular: 'Education Record',
    columns: [
      { key: 'degree', label: 'Degree & Institution' },
      { key: 'details', label: 'GPA / Progress' },
      { key: 'year', label: 'Year' },
      { key: 'order', label: 'Order', numeric: true },
    ],
    fields: [
      { name: 'degree', label: 'Degree / Certificate', type: 'text', maxLength: 140, required: true, placeholder: 'e.g., B.Sc. in Computer Science & Engineering' },
      { name: 'institution', label: 'Institution', type: 'text', maxLength: 140, required: true, placeholder: 'e.g., Metropolitan University, Sylhet' },
      { name: 'details', label: 'GPA / Progress Details', type: 'text', maxLength: 160, required: true, placeholder: 'e.g., Semester 3.2 • CGPA: 3.72*' },
      { name: 'year', label: 'Year / Graduation', type: 'text', maxLength: 40, required: true, placeholder: 'e.g., Expected 2027' },
      { name: 'location', label: 'Location', type: 'text', maxLength: 120, required: true, full: true, placeholder: 'e.g., Sylhet, Bangladesh' },
      { name: 'order', label: 'Display Order', type: 'number', min: 0, max: 10000 },
      { name: 'isActive', label: 'Visible on Live Site', type: 'checkbox' },
    ],
  },
  languages: {
    singular: 'Language',
    columns: [
      { key: 'name', label: 'Language' },
      { key: 'proficiency', label: 'Proficiency' },
      { key: 'order', label: 'Order', numeric: true },
    ],
    fields: [
      { name: 'name', label: 'Language Name', type: 'text', maxLength: 60, required: true, placeholder: 'e.g., English' },
      { name: 'proficiency', label: 'Proficiency Level', type: 'text', maxLength: 120, required: true, placeholder: 'e.g., Strong reading & writing; conversational' },
      { name: 'order', label: 'Display Order', type: 'number', min: 0, max: 10000 },
      { name: 'isActive', label: 'Visible on Live Site', type: 'checkbox' },
    ],
  },
  interests: {
    singular: 'Interest',
    columns: [
      { key: 'label', label: 'Interest' },
      { key: 'icon', label: 'Icon Class' },
      { key: 'order', label: 'Order', numeric: true },
    ],
    fields: [
      { name: 'label', label: 'Interest Label', type: 'text', maxLength: 80, required: true, placeholder: 'e.g., Cybersecurity' },
      { name: 'icon', label: 'FontAwesome Icon Class', type: 'text', maxLength: 60, required: true, placeholder: 'e.g., fas fa-shield-alt' },
      { name: 'order', label: 'Display Order', type: 'number', min: 0, max: 10000 },
      { name: 'isActive', label: 'Visible on Live Site', type: 'checkbox' },
    ],
  },
  socialLinks: {
    singular: 'Social Link',
    columns: [
      { key: 'platform', label: 'Platform & Label' },
      { key: 'url', label: 'Profile URL' },
      { key: 'placement', label: 'Placement' },
      { key: 'order', label: 'Order', numeric: true },
    ],
    fields: [
      { name: 'platform', label: 'Platform Name', type: 'text', maxLength: 60, required: true, placeholder: 'e.g., GitHub, LinkedIn, Facebook' },
      { name: 'label', label: 'Display Label / Handle', type: 'text', maxLength: 80, required: true, placeholder: 'e.g., @rahad or GitHub' },
      { name: 'url', label: 'Profile URL', type: 'url', maxLength: 500, required: true, full: true, placeholder: 'https://github.com/username' },
      { name: 'icon', label: 'FontAwesome Icon Class', type: 'text', maxLength: 60, required: true, placeholder: 'e.g., fab fa-github' },
      {
        name: 'placement',
        label: 'Where to Display',
        type: 'select',
        options: [
          { value: 'all', label: 'Hero, Contact & Footer' },
          { value: 'hero-footer', label: 'Hero & Footer Only' },
          { value: 'contact', label: 'Contact Section Only' },
        ],
      },
      { name: 'order', label: 'Display Order', type: 'number', min: 0, max: 10000 },
      { name: 'isActive', label: 'Visible on Live Site', type: 'checkbox' },
    ],
  },
};

const initialHydrated = hydrateAdminCollections({});

const state = {
  user: null,
  isAdmin: false,
  loadingData: false,
  saving: false,
  activeSegment: 'overview',
  data: {
    settings: { ...DEFAULT_PORTFOLIO_DATA.settings },
    hero: { ...DEFAULT_PORTFOLIO_DATA.hero },
    about: { ...DEFAULT_PORTFOLIO_DATA.about },
    contact: { ...DEFAULT_PORTFOLIO_DATA.contact },
    ...initialHydrated.hydrated,
    hasSeededData: false,
    unsyncedCollections: initialHydrated.unsyncedCollections,
  },
  tableFilter: {
    query: '',
    status: 'all',
    page: 1,
    pageSize: 6,
  },
  modalContext: null,
  deleteContext: null,
};

// DOM References
const els = {
  authLoading: document.getElementById('auth-loading'),
  authGate: document.getElementById('auth-gate'),
  authError: document.getElementById('auth-error-banner'),
  accessDenied: document.getElementById('access-denied'),
  deniedEmail: document.getElementById('denied-user-email'),
  adminApp: document.getElementById('admin-app'),
  sidebar: document.getElementById('admin-sidebar'),
  sidebarBackdrop: document.getElementById('sidebar-backdrop'),
  sidebarNav: document.getElementById('sidebar-nav'),
  adminEmailLabel: document.getElementById('admin-email-label'),
  breadcrumbCurrent: document.getElementById('breadcrumb-current'),
  main: document.getElementById('admin-main'),
  toastContainer: document.getElementById('toast-container'),
  itemModal: document.getElementById('item-modal'),
  itemModalTitle: document.getElementById('item-modal-title'),
  itemModalForm: document.getElementById('item-modal-form'),
  itemModalFields: document.getElementById('item-modal-fields'),
  itemModalErrors: document.getElementById('item-modal-errors'),
  itemModalSubmit: document.getElementById('item-modal-submit'),
  deleteModal: document.getElementById('delete-modal'),
  deleteItemName: document.getElementById('delete-item-name'),
  deleteConfirmBtn: document.getElementById('delete-modal-confirm'),
  themeToggleBtn: document.getElementById('admin-theme-toggle'),
};

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<i class="fa-solid ${type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check'}" aria-hidden="true"></i><span>${esc(message)}</span>`;
  els.toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3600);
}

function initTheme() {
  const saved = localStorage.getItem('admin-theme') || 'light';
  document.documentElement.classList.toggle('dark', saved === 'dark');
  updateThemeIcon();
}

function updateThemeIcon() {
  const isDark = document.documentElement.classList.contains('dark');
  els.themeToggleBtn.innerHTML = `<i class="fa-solid ${isDark ? 'fa-sun' : 'fa-moon'}"></i>`;
}

function setScreen(mode) {
  els.authLoading.hidden = mode !== 'loading';
  els.authGate.hidden = mode !== 'signin';
  els.accessDenied.hidden = mode !== 'denied';
  els.adminApp.hidden = mode !== 'app';
}

function closeSidebarMobile() {
  els.sidebar.classList.remove('open');
  els.sidebarBackdrop.hidden = true;
}

function renderSidebar() {
  const groups = ['Workspace', 'Global', 'Sections', 'Collections'];
  els.sidebarNav.innerHTML = groups
    .map((groupName) => {
      const items = SEGMENTS_META.filter((m) => m.group === groupName);
      return `
        <div class="nav-group">
          <div class="nav-group-label">${esc(groupName)}</div>
          <div class="nav-group-list">
            ${items
              .map((item) => {
                const isActive = state.activeSegment === item.key;
                const count =
                  item.kind === 'collection' || item.kind === 'experience-hub'
                    ? (state.data[item.key]?.length ?? 0)
                    : null;
                return `
                  <button type="button" class="nav-item-btn ${isActive ? 'active' : ''}" data-segment="${esc(item.key)}">
                    <span class="nav-item-left">
                      <i class="${esc(item.icon)}" aria-hidden="true"></i>
                      <span class="nav-item-label">${esc(item.label)}</span>
                    </span>
                    ${count !== null ? `<span class="nav-item-count">${count}</span>` : ''}
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      `;
    })
    .join('');

  els.sidebarNav.querySelectorAll('.nav-item-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeSegment = btn.dataset.segment;
      state.tableFilter = { query: '', status: 'all', page: 1, pageSize: 6 };
      closeSidebarMobile();
      renderWorkspace();
    });
  });
}

function renderLoadingSkeleton() {
  els.main.innerHTML = `
    <div class="surface-panel">
      <div class="panel-header"><h2 class="panel-title">Loading portfolio data...</h2></div>
      <div class="skeleton-row"></div>
      <div class="skeleton-row"></div>
      <div class="skeleton-row"></div>
      <div class="skeleton-row"></div>
    </div>
  `;
}

function renderOverview() {
  const stats = computeOverviewStats(state.data);
  const unsyncedCount = (state.data.unsyncedCollections || []).length;
  const syncBanner =
    unsyncedCount > 0
      ? `
      <div class="alert-banner alert-info">
        <div>
          <strong>All existing portfolio details are loaded below.</strong>
          Any edit, toggle, or new item automatically syncs to Firebase, or you can sync all existing sections to the cloud now.
        </div>
        <button type="button" id="seed-defaults-btn" class="btn btn-primary btn-sm">Sync All to Cloud</button>
      </div>
    `
      : '';

  const pageSections = [
    {
      key: 'hero',
      label: 'Hero Section',
      preview: state.data.hero?.headline || 'Main headline & bio',
      visible: state.data.settings?.showHero !== false,
    },
    {
      key: 'about',
      label: 'About Summary',
      preview: `${(state.data.about?.paragraphs || []).length} summary paragraphs`,
      visible: state.data.settings?.showAbout !== false,
    },
    {
      key: 'contact',
      label: 'Contact & Details',
      preview: state.data.contact?.email || 'Email, phone & location',
      visible: state.data.settings?.showContact !== false,
    },
    {
      key: 'settings',
      label: 'Site & Visibility',
      preview: `${stats.visibleSections}/${stats.totalSections} sections visible`,
      visible: true,
    },
  ];

  els.main.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Portfolio Overview</h1>
        <p class="page-description">Inspect and manage every live section, project, experience, and social link from one place.</p>
      </div>
      <div class="page-actions">
        <button type="button" id="quick-add-social-btn" class="btn btn-primary btn-sm">
          <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>
          <span>Add Social Link</span>
        </button>
        ${
          unsyncedCount === 0
            ? `<button type="button" id="reseed-defaults-btn" class="btn btn-secondary btn-sm">Restore Default CV Data</button>`
            : ''
        }
      </div>
    </div>

    ${syncBanner}

    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Total Entries</div>
        <div class="kpi-value">${stats.totalEntries}</div>
        <div class="kpi-meta">Across ${stats.segments.length} dynamic collections</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Published Entries</div>
        <div class="kpi-value">${stats.activeEntries}</div>
        <div class="kpi-meta">Visible to portfolio visitors</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Hidden Drafts</div>
        <div class="kpi-value">${stats.hiddenEntries}</div>
        <div class="kpi-meta">Stored privately for admins</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Visible Sections</div>
        <div class="kpi-value">${stats.visibleSections}/${stats.totalSections}</div>
        <div class="kpi-meta">Controlled in Site &amp; Visibility</div>
      </div>
    </div>

    <div class="surface-panel" style="margin-bottom:20px;">
      <div class="panel-header">
        <h2 class="panel-title">Page Sections</h2>
      </div>
      <div class="sections-summary-grid">
        ${pageSections
          .map(
            (sec) => `
          <div class="section-summary-card">
            <div class="section-summary-top">
              <span class="cell-primary">${esc(sec.label)}</span>
              <span class="status-text ${sec.visible ? 'active' : 'hidden-state'}">${sec.visible ? 'Visible' : 'Hidden'}</span>
            </div>
            <div class="section-summary-preview">${esc(sec.preview)}</div>
            <button type="button" class="btn btn-secondary btn-sm jump-segment-btn" data-segment="${esc(sec.key)}">Edit Section</button>
          </div>
        `
          )
          .join('')}
      </div>
    </div>

    <div class="surface-panel">
      <div class="panel-header">
        <h2 class="panel-title">Content Collections</h2>
      </div>
      <div class="table-scroll">
        <table class="data-table">
          <thead>
            <tr>
              <th>Segment</th>
              <th>Section Status</th>
              <th class="num-col">Total</th>
              <th class="num-col">Active</th>
              <th class="num-col">Hidden</th>
              <th class="num-col">Action</th>
            </tr>
          </thead>
          <tbody>
            ${stats.segments
              .map(
                (seg) => `
              <tr>
                <td>
                  <span class="cell-primary">${esc(seg.label)}</span>
                  ${seg.isBuiltIn ? `<span class="source-label">Live site default</span>` : ''}
                </td>
                <td>
                  <span class="status-text ${seg.sectionVisible ? 'active' : 'hidden-state'}">
                    ${seg.sectionVisible ? 'Visible on site' : 'Section hidden'}
                  </span>
                </td>
                <td class="num-col">${seg.total}</td>
                <td class="num-col">${seg.active}</td>
                <td class="num-col">${seg.hidden}</td>
                <td class="num-col">
                  <button type="button" class="btn btn-secondary btn-sm jump-segment-btn" data-segment="${esc(seg.routeKey || seg.key)}" data-hub-tab="${seg.key === 'experienceLocations' ? 'locations' : seg.key === 'orgActivities' ? 'activities' : 'orgs'}">Manage</button>
                </td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  els.main.querySelectorAll('.jump-segment-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeSegment = btn.dataset.segment;
      if (btn.dataset.segment === 'organizations' && btn.dataset.hubTab) {
        state.expHub = {
          ...(state.expHub || { locationFilter: 'all', search: '', itemTypeFilter: 'all', statusFilter: 'all' }),
          tab: btn.dataset.hubTab,
        };
      }
      state.tableFilter = { query: '', status: 'all', page: 1, pageSize: 6 };
      renderWorkspace();
    });
  });

  document.getElementById('quick-add-social-btn')?.addEventListener('click', () => {
    state.activeSegment = 'socialLinks';
    state.tableFilter = { query: '', status: 'all', page: 1, pageSize: 6 };
    renderWorkspace();
    openItemModal('socialLinks', null);
  });

  const seedBtn = document.getElementById('seed-defaults-btn') || document.getElementById('reseed-defaults-btn');
  if (seedBtn) {
    seedBtn.addEventListener('click', async () => {
      const originalText = seedBtn.textContent;
      seedBtn.disabled = true;
      seedBtn.textContent = 'Syncing...';
      try {
        await seedDefaultsToFirestore();
        await refreshAdminData();
        showToast('All existing portfolio content synced to Firestore.');
      } catch (err) {
        showToast(err.message || 'Failed to sync defaults.', 'error');
        seedBtn.disabled = false;
        seedBtn.textContent = originalText;
      }
    });
  }
}

function renderSettingsEditor() {
  const s = state.data.settings;
  const toggles = [
    ['showHero', 'Hero Section'],
    ['showAbout', 'About Summary'],
    ['showExperience', 'Experience & Leadership'],
    ['showSkills', 'Skills Categories'],
    ['showProjects', 'Selected Projects'],
    ['showEducation', 'Education'],
    ['showLanguages', 'Languages'],
    ['showInterests', 'Interests'],
    ['showSocialLinks', 'Social Links (Hero, Contact & Footer)'],
    ['showContact', 'Contact Section'],
    ['showTerminalLink', 'Terminal Link in Navbar & Footer'],
  ];

  els.main.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Site &amp; Section Visibility</h1>
        <p class="page-description">Control global metadata, brand assets, and show or hide entire sections on your live portfolio.</p>
      </div>
    </div>

    <div class="surface-panel">
      <form id="singleton-form" class="editor-form" novalidate>
        <div id="singleton-errors" class="alert-banner alert-error" hidden></div>
        <div class="form-grid">
          <div class="field-group full-span">
            <label class="field-label" for="f-siteTitle">Browser Page Title</label>
            <input class="field-input" id="f-siteTitle" name="siteTitle" maxlength="140" value="${esc(s.siteTitle)}" required />
          </div>
          <div class="field-group">
            <label class="field-label" for="f-logoUrl">Brand Logo URL</label>
            <input class="field-input" id="f-logoUrl" name="logoUrl" maxlength="500" value="${esc(s.logoUrl)}" required />
          </div>
          <div class="field-group">
            <label class="field-label" for="f-cvPdfUrl">CV PDF URL</label>
            <input class="field-input" id="f-cvPdfUrl" name="cvPdfUrl" maxlength="500" value="${esc(s.cvPdfUrl)}" required />
          </div>
          <div class="field-group">
            <label class="field-label" for="f-footerSubtitle">Footer Role Subtitle</label>
            <input class="field-input" id="f-footerSubtitle" name="footerSubtitle" maxlength="160" value="${esc(s.footerSubtitle)}" required />
          </div>
          <div class="field-group">
            <label class="field-label" for="f-footerCopyright">Footer Copyright Line</label>
            <input class="field-input" id="f-footerCopyright" name="footerCopyright" maxlength="160" value="${esc(s.footerCopyright)}" required />
          </div>

          <div class="field-group full-span">
            <span class="field-label">Live Section Visibility</span>
            <span class="field-hint">Toggle any segment off to hide it from visitors without deleting its records.</span>
            <div class="visibility-grid">
              ${toggles
                .map(
                  ([key, label]) => `
                <label class="visibility-row">
                  <span class="visibility-row-label">${esc(label)}</span>
                  <span class="switch-wrap">
                    <input type="checkbox" class="switch-input" name="${esc(key)}" ${s[key] !== false ? 'checked' : ''} />
                    <span class="switch-track"></span>
                  </span>
                </label>
              `
                )
                .join('')}
            </div>
          </div>
        </div>
        <div class="form-footer">
          <button type="submit" class="btn btn-primary" id="singleton-save-btn">Save Site Settings</button>
        </div>
      </form>
    </div>
  `;

  wireSingletonSubmit('settings', (form) => {
    const fd = new FormData(form);
    const payload = {
      siteTitle: fd.get('siteTitle'),
      logoUrl: fd.get('logoUrl'),
      cvPdfUrl: fd.get('cvPdfUrl'),
      footerSubtitle: fd.get('footerSubtitle'),
      footerCopyright: fd.get('footerCopyright'),
      isActive: true,
    };
    toggles.forEach(([key]) => {
      payload[key] = form.elements[key].checked;
    });
    return payload;
  });
}

function renderHeroEditor() {
  const h = state.data.hero;
  const badges = Array.isArray(h.techBadges) ? h.techBadges : [];

  els.main.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Hero Section</h1>
        <p class="page-description">Update your main greeting, headline, bio, portrait image, and highlighted tech stack badges.</p>
      </div>
    </div>

    <div class="surface-panel">
      <form id="singleton-form" class="editor-form" novalidate>
        <div id="singleton-errors" class="alert-banner alert-error" hidden></div>
        <div class="form-grid">
          <div class="field-group">
            <label class="field-label" for="f-greeting">Greeting Line</label>
            <input class="field-input" id="f-greeting" name="greeting" maxlength="80" value="${esc(h.greeting)}" required />
          </div>
          <div class="field-group">
            <label class="field-label" for="f-headline">Main Headline</label>
            <input class="field-input" id="f-headline" name="headline" maxlength="120" value="${esc(h.headline)}" required />
          </div>
          <div class="field-group full-span">
            <label class="field-label" for="f-description">Hero Bio</label>
            <textarea class="field-textarea" id="f-description" name="description" maxlength="600" required>${esc(h.description)}</textarea>
          </div>
          <div class="field-group">
            <label class="field-label" for="f-photoUrl">Portrait Image URL</label>
            <input class="field-input" id="f-photoUrl" name="photoUrl" maxlength="500" value="${esc(h.photoUrl)}" required />
          </div>
          <div class="field-group">
            <label class="field-label" for="f-photoBadge">Portrait Caption Badge</label>
            <input class="field-input" id="f-photoBadge" name="photoBadge" maxlength="80" value="${esc(h.photoBadge)}" required />
          </div>
          <div class="field-group">
            <label class="field-label" for="f-ctaText">Primary Button Label</label>
            <input class="field-input" id="f-ctaText" name="ctaText" maxlength="60" value="${esc(h.ctaText)}" required />
          </div>
          <div class="field-group">
            <label class="field-label" for="f-cvLabel">CV Pointer Label</label>
            <input class="field-input" id="f-cvLabel" name="cvLabel" maxlength="60" value="${esc(h.cvLabel)}" required />
          </div>

          <div class="field-group full-span">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span class="field-label">Hero Tech Badges (up to 12)</span>
              <button type="button" id="add-badge-row-btn" class="btn btn-secondary btn-sm">Add Badge</button>
            </div>
            <div id="badge-rows" class="badge-editor-list"></div>
          </div>
        </div>
        <div class="form-footer">
          <button type="submit" class="btn btn-primary" id="singleton-save-btn">Save Hero Section</button>
        </div>
      </form>
    </div>
  `;

  const badgeRowsEl = document.getElementById('badge-rows');
  const addBadgeRow = (icon = 'fas fa-code', label = '') => {
    if (badgeRowsEl.children.length >= 12) {
      showToast('Maximum of 12 hero badges reached.', 'error');
      return;
    }
    const row = document.createElement('div');
    row.className = 'badge-editor-row';
    row.innerHTML = `
      <input type="text" class="field-input badge-label-input" placeholder="Label (e.g., React)" maxlength="60" value="${esc(label)}" />
      <input type="text" class="field-input badge-icon-input" placeholder="Icon class (e.g., fab fa-react)" maxlength="60" value="${esc(icon)}" />
      <button type="button" class="btn btn-ghost btn-sm remove-badge-btn" aria-label="Remove badge"><i class="fa-solid fa-trash"></i></button>
    `;
    row.querySelector('.remove-badge-btn').addEventListener('click', () => row.remove());
    badgeRowsEl.appendChild(row);
  };

  badges.forEach((b) => addBadgeRow(b.icon, b.label));
  document.getElementById('add-badge-row-btn').addEventListener('click', () => addBadgeRow());

  wireSingletonSubmit('hero', (form) => {
    const fd = new FormData(form);
    const techBadges = [...badgeRowsEl.querySelectorAll('.badge-editor-row')]
      .map((row) => ({
        label: row.querySelector('.badge-label-input').value.trim(),
        icon: row.querySelector('.badge-icon-input').value.trim() || 'fas fa-code',
      }))
      .filter((b) => b.label);
    return {
      greeting: fd.get('greeting'),
      headline: fd.get('headline'),
      description: fd.get('description'),
      photoUrl: fd.get('photoUrl'),
      photoBadge: fd.get('photoBadge'),
      ctaText: fd.get('ctaText'),
      cvLabel: fd.get('cvLabel'),
      techBadges,
      isActive: true,
    };
  });
}

function renderAboutEditor() {
  const a = state.data.about;
  const paragraphsText = (Array.isArray(a.paragraphs) ? a.paragraphs : []).join('\n\n');

  els.main.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">About Summary</h1>
        <p class="page-description">Edit the About heading and biography paragraphs shown on your portfolio.</p>
      </div>
    </div>

    <div class="surface-panel">
      <form id="singleton-form" class="editor-form" novalidate>
        <div id="singleton-errors" class="alert-banner alert-error" hidden></div>
        <div class="form-grid">
          <div class="field-group full-span">
            <label class="field-label" for="f-sectionTitle">Section Heading</label>
            <input class="field-input" id="f-sectionTitle" name="sectionTitle" maxlength="80" value="${esc(a.sectionTitle)}" required />
          </div>
          <div class="field-group full-span">
            <label class="field-label" for="f-paragraphs">Summary Paragraphs (separate paragraphs with a blank line, max 6)</label>
            <textarea class="field-textarea" style="min-height:220px;" id="f-paragraphs" name="paragraphs" required>${esc(paragraphsText)}</textarea>
          </div>
        </div>
        <div class="form-footer">
          <button type="submit" class="btn btn-primary" id="singleton-save-btn">Save About Section</button>
        </div>
      </form>
    </div>
  `;

  wireSingletonSubmit('about', (form) => {
    const fd = new FormData(form);
    const paragraphs = String(fd.get('paragraphs') || '')
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    return {
      sectionTitle: fd.get('sectionTitle'),
      paragraphs,
      isActive: true,
    };
  });
}

function renderContactEditor() {
  const c = state.data.contact;

  els.main.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Contact &amp; Details</h1>
        <p class="page-description">Update your public email, phone number, CV card label, and location note.</p>
      </div>
      <div class="page-actions">
        <button type="button" id="open-social-links-btn" class="btn btn-secondary btn-sm">
          <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>
          <span>Manage Social Links (${(state.data.socialLinks || []).length})</span>
        </button>
      </div>
    </div>

    <div class="surface-panel">
      <form id="singleton-form" class="editor-form" novalidate>
        <div id="singleton-errors" class="alert-banner alert-error" hidden></div>
        <div class="form-grid">
          <div class="field-group">
            <label class="field-label" for="f-sectionTitle">Section Heading</label>
            <input class="field-input" id="f-sectionTitle" name="sectionTitle" maxlength="80" value="${esc(c.sectionTitle)}" required />
          </div>
          <div class="field-group">
            <label class="field-label" for="f-cvButtonLabel">CV Card Label</label>
            <input class="field-input" id="f-cvButtonLabel" name="cvButtonLabel" maxlength="80" value="${esc(c.cvButtonLabel)}" required />
          </div>
          <div class="field-group full-span">
            <label class="field-label" for="f-subtitle">Contact Subtitle</label>
            <input class="field-input" id="f-subtitle" name="subtitle" maxlength="240" value="${esc(c.subtitle)}" required />
          </div>
          <div class="field-group">
            <label class="field-label" for="f-email">Public Contact Email</label>
            <input class="field-input" id="f-email" name="email" type="email" maxlength="160" value="${esc(c.email)}" required />
          </div>
          <div class="field-group">
            <label class="field-label" for="f-phone">Public Phone Number</label>
            <input class="field-input" id="f-phone" name="phone" maxlength="40" value="${esc(c.phone)}" required />
          </div>
          <div class="field-group full-span">
            <label class="field-label" for="f-locationNote">Location &amp; References Note</label>
            <input class="field-input" id="f-locationNote" name="locationNote" maxlength="300" value="${esc(c.locationNote)}" required />
          </div>
        </div>
        <div class="form-footer">
          <button type="submit" class="btn btn-primary" id="singleton-save-btn">Save Contact Details</button>
        </div>
      </form>
    </div>
  `;

  document.getElementById('open-social-links-btn')?.addEventListener('click', () => {
    state.activeSegment = 'socialLinks';
    state.tableFilter = { query: '', status: 'all', page: 1, pageSize: 6 };
    renderWorkspace();
  });

  wireSingletonSubmit('contact', (form) => {
    const fd = new FormData(form);
    return {
      sectionTitle: fd.get('sectionTitle'),
      subtitle: fd.get('subtitle'),
      email: fd.get('email'),
      phone: fd.get('phone'),
      cvButtonLabel: fd.get('cvButtonLabel'),
      locationNote: fd.get('locationNote'),
      isActive: true,
    };
  });
}

function wireSingletonSubmit(segmentKey, buildPayload) {
  const form = document.getElementById('singleton-form');
  const errBox = document.getElementById('singleton-errors');
  const saveBtn = document.getElementById('singleton-save-btn');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errBox.hidden = true;
    const raw = buildPayload(form);
    const check = validateSegmentPayload(segmentKey, raw);
    if (!check.valid) {
      errBox.textContent = check.errors.join(' ');
      errBox.hidden = false;
      return;
    }

    const originalText = saveBtn.textContent;
    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving...';
    try {
      const saved = await saveSingletonSegment(segmentKey, raw);
      state.data[segmentKey] = { ...state.data[segmentKey], ...saved };
      state.data.hasSeededData = true;
      showToast('Changes published to live site.');
    } catch (err) {
      errBox.textContent = err.message || 'Could not save changes.';
      errBox.hidden = false;
      showToast('Failed to save changes.', 'error');
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = originalText;
    }
  });
}

const PLACEMENT_LABELS = {
  all: 'Hero, Contact & Footer',
  'hero-footer': 'Hero & Footer',
  contact: 'Contact Only',
};

function formatCell(segmentKey, colKey, item) {
  if (segmentKey === 'experiences' && colKey === 'role') {
    return `<span class="cell-primary">${esc(item.role)}</span><span class="cell-secondary">${esc(item.organization)}</span>`;
  }
  if (segmentKey === 'education' && colKey === 'degree') {
    return `<span class="cell-primary">${esc(item.degree)}</span><span class="cell-secondary">${esc(item.institution)}</span>`;
  }
  if (segmentKey === 'projects' && colKey === 'title') {
    return `<span class="cell-primary">${esc(item.title)}</span><span class="cell-secondary">${esc(item.description)}</span>`;
  }
  if (segmentKey === 'socialLinks' && colKey === 'platform') {
    return `<div class="social-platform-cell"><span class="social-icon-preview"><i class="${esc(item.icon || 'fas fa-link')}" aria-hidden="true"></i></span><div><span class="cell-primary">${esc(item.platform)}</span><span class="cell-secondary">${esc(item.label)}</span></div></div>`;
  }
  if (segmentKey === 'socialLinks' && colKey === 'url') {
    return `<a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer" class="text-link cell-url-link">${esc(item.url)}</a>`;
  }
  if (segmentKey === 'socialLinks' && colKey === 'placement') {
    return `<span class="cell-meta">${esc(PLACEMENT_LABELS[item.placement] || 'Hero, Contact & Footer')}</span>`;
  }
  if (colKey === 'skills' || colKey === 'tags') {
    const arr = Array.isArray(item[colKey]) ? item[colKey] : [];
    const preview = arr.slice(0, 4).join(' · ') + (arr.length > 4 ? ` · +${arr.length - 4}` : '');
    return `<span class="cell-meta">${esc(preview || '—')}</span>`;
  }
  if (colKey === 'order') {
    return `<span class="tabular">${Number(item.order) || 0}</span>`;
  }
  return `<span class="${colKey === 'title' || colKey === 'name' || colKey === 'label' ? 'cell-primary' : 'cell-meta'}">${esc(item[colKey] ?? '')}</span>`;
}

function getItemDisplayName(segmentKey, item) {
  return item.title || item.role || item.degree || item.platform || item.name || item.label || item.id;
}

function renderCollectionView(segmentKey) {
  const meta = SEGMENTS_META.find((m) => m.key === segmentKey);
  const schema = COLLECTION_FIELD_SCHEMAS[segmentKey];
  const allItems = state.data[segmentKey] || [];
  const paged = filterAndPaginateItems(allItems, state.tableFilter);
  const sectionVisible = meta?.visibilityKey ? state.data.settings[meta.visibilityKey] !== false : true;
  const isSocial = segmentKey === 'socialLinks';

  const socialPresetStrip = isSocial
    ? `
      <div class="preset-strip">
        <span class="preset-strip-label">Quick Add Platform:</span>
        <div class="preset-buttons">
          ${SOCIAL_LINK_PRESETS.map(
            (p) => `
            <button type="button" class="btn btn-secondary btn-sm social-preset-btn" data-platform="${esc(p.platform)}" data-icon="${esc(p.icon)}" data-placeholder="${esc(p.placeholder)}">
              <i class="${esc(p.icon)}" aria-hidden="true"></i>
              <span>${esc(p.platform)}</span>
            </button>
          `
          ).join('')}
        </div>
      </div>
    `
    : '';

  els.main.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${esc(meta.label)}</h1>
        <p class="page-description">${
          isSocial
            ? 'Add links to your GitHub, LinkedIn, Facebook, Instagram, X, or any profile. Active links appear live in your Hero, Contact, and Footer.'
            : 'Add, edit, hide, or remove entries in this segment. Active items appear immediately on the live portfolio.'
        }</p>
      </div>
      <div class="page-actions">
        ${
          meta.visibilityKey
            ? `
          <label class="switch-wrap" title="Show or hide this entire section on the live site">
            <input type="checkbox" class="switch-input" id="section-visibility-toggle" ${sectionVisible ? 'checked' : ''} />
            <span class="switch-track"></span>
            <span class="status-text ${sectionVisible ? 'active' : 'hidden-state'}">
              ${sectionVisible ? 'Section Visible' : 'Section Hidden'}
            </span>
          </label>
        `
            : ''
        }
        <button type="button" id="add-item-btn" class="btn btn-primary">
          <i class="fa-solid fa-plus" aria-hidden="true"></i>
          <span>Add ${esc(schema.singular)}</span>
        </button>
      </div>
    </div>

    ${socialPresetStrip}

    <div class="surface-panel">
      <div class="table-toolbar">
        <div class="search-box">
          <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
          <input type="search" id="table-search-input" class="search-input" placeholder="Search ${esc(meta.label.toLowerCase())}..." value="${esc(state.tableFilter.query)}" aria-label="Search entries" />
        </div>
        <div class="segmented-filter" role="tablist" aria-label="Filter by status">
          ${['all', 'active', 'hidden']
            .map(
              (st) => `
            <button type="button" class="filter-tab ${state.tableFilter.status === st ? 'active' : ''}" data-status="${st}">
              ${st === 'all' ? 'All' : st === 'active' ? 'Active' : 'Hidden'}
            </button>
          `
            )
            .join('')}
        </div>
      </div>

      ${
        paged.items.length === 0
          ? `
        <div class="empty-state">
          <h3 class="empty-title">${allItems.length === 0 ? `No ${esc(meta.label.toLowerCase())} yet` : 'No matching entries'}</h3>
          <p class="empty-desc">
            ${
              allItems.length === 0
                ? isSocial
                  ? 'Pick a platform above or click Add Social Link to connect GitHub, LinkedIn, Facebook, Instagram, or your personal profiles.'
                  : 'Add your first entry manually to publish it on the live site.'
                : 'Try adjusting your search query or switching the status filter.'
            }
          </p>
          <button type="button" id="empty-add-btn" class="btn btn-primary">Add ${esc(schema.singular)}</button>
        </div>
      `
          : `
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                ${schema.columns.map((c) => `<th class="${c.numeric ? 'num-col' : ''}">${esc(c.label)}</th>`).join('')}
                <th>Visibility</th>
                <th class="num-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${paged.items
                .map(
                  (item) => `
                <tr>
                  ${schema.columns
                    .map((c) => `<td class="${c.numeric ? 'num-col' : ''}">${formatCell(segmentKey, c.key, item)}</td>`)
                    .join('')}
                  <td>
                    <label class="switch-wrap">
                      <input type="checkbox" class="switch-input row-visibility-toggle" data-id="${esc(item.id)}" ${item.isActive !== false ? 'checked' : ''} aria-label="Toggle visibility for ${esc(getItemDisplayName(segmentKey, item))}" />
                      <span class="switch-track"></span>
                      <span class="status-text ${item.isActive !== false ? 'active' : 'hidden-state'}">
                        ${item.isActive !== false ? 'Active' : 'Hidden'}
                      </span>
                    </label>
                  </td>
                  <td class="num-col">
                    <div class="actions-cell">
                      <button type="button" class="btn btn-secondary btn-sm edit-item-btn" data-id="${esc(item.id)}">Edit</button>
                      <button type="button" class="btn btn-ghost btn-sm danger-link delete-item-btn" data-id="${esc(item.id)}">Delete</button>
                    </div>
                  </td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
        <div class="pagination-bar">
          <span class="tabular">Showing ${paged.startIndex}–${paged.endIndex} of ${paged.totalItems}</span>
          <div class="pagination-controls">
            <button type="button" id="prev-page-btn" class="btn btn-secondary btn-sm" ${paged.currentPage <= 1 ? 'disabled' : ''}>Previous</button>
            <span class="tabular">Page ${paged.currentPage} of ${paged.totalPages}</span>
            <button type="button" id="next-page-btn" class="btn btn-secondary btn-sm" ${paged.currentPage >= paged.totalPages ? 'disabled' : ''}>Next</button>
          </div>
        </div>
      `
      }
    </div>
  `;

  const secToggle = document.getElementById('section-visibility-toggle');
  if (secToggle && meta.visibilityKey) {
    secToggle.addEventListener('change', async () => {
      const nextVal = secToggle.checked;
      try {
        const updated = await saveSingletonSegment('settings', {
          ...state.data.settings,
          [meta.visibilityKey]: nextVal,
        });
        state.data.settings = { ...state.data.settings, ...updated };
        renderCollectionView(segmentKey);
        showToast(`${meta.label} ${nextVal ? 'shown' : 'hidden'} on live site.`);
      } catch (err) {
        secToggle.checked = !nextVal;
        showToast(err.message || 'Could not update section visibility.', 'error');
      }
    });
  }

  document.getElementById('add-item-btn')?.addEventListener('click', () => openItemModal(segmentKey, null));
  document.getElementById('empty-add-btn')?.addEventListener('click', () => openItemModal(segmentKey, null));

  els.main.querySelectorAll('.social-preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      openItemModal('socialLinks', null, {
        platform: btn.dataset.platform,
        label: btn.dataset.platform,
        icon: btn.dataset.icon,
        urlPlaceholder: btn.dataset.placeholder,
      });
    });
  });

  const searchInput = document.getElementById('table-search-input');
  searchInput?.addEventListener('input', (e) => {
    state.tableFilter.query = e.target.value;
    state.tableFilter.page = 1;
    renderCollectionView(segmentKey);
    const refreshed = document.getElementById('table-search-input');
    if (refreshed) {
      refreshed.focus();
      refreshed.setSelectionRange(refreshed.value.length, refreshed.value.length);
    }
  });

  els.main.querySelectorAll('.filter-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      state.tableFilter.status = tab.dataset.status;
      state.tableFilter.page = 1;
      renderCollectionView(segmentKey);
    });
  });

  els.main.querySelectorAll('.row-visibility-toggle').forEach((input) => {
    input.addEventListener('change', async () => {
      const id = input.dataset.id;
      const nextVal = input.checked;
      input.disabled = true;
      try {
        await toggleItemVisibility(segmentKey, id, nextVal, state.data[segmentKey]);
        state.data[segmentKey] = state.data[segmentKey].map((x) => {
          const cleaned = { ...x };
          delete cleaned._builtIn;
          if (cleaned.id === id) cleaned.isActive = nextVal;
          return cleaned;
        });
        state.data.unsyncedCollections = (state.data.unsyncedCollections || []).filter((k) => k !== segmentKey);
        renderCollectionView(segmentKey);
        showToast(`Entry marked as ${nextVal ? 'Active' : 'Hidden'}.`);
      } catch (err) {
        input.checked = !nextVal;
        input.disabled = false;
        showToast(err.message || 'Failed to toggle visibility.', 'error');
      }
    });
  });

  els.main.querySelectorAll('.edit-item-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = state.data[segmentKey].find((x) => x.id === btn.dataset.id);
      if (item) openItemModal(segmentKey, item);
    });
  });

  els.main.querySelectorAll('.delete-item-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = state.data[segmentKey].find((x) => x.id === btn.dataset.id);
      if (item) openDeleteModal(segmentKey, item);
    });
  });

  document.getElementById('prev-page-btn')?.addEventListener('click', () => {
    state.tableFilter.page = Math.max(1, state.tableFilter.page - 1);
    renderCollectionView(segmentKey);
  });

  document.getElementById('next-page-btn')?.addEventListener('click', () => {
    state.tableFilter.page = Math.min(paged.totalPages, state.tableFilter.page + 1);
    renderCollectionView(segmentKey);
  });
}

function openItemModal(segmentKey, existingItem, preset = null) {
  const modalPanel = els.itemModal?.querySelector('.modal-panel');
  if (modalPanel) modalPanel.classList.remove('modal-panel-lg');
  const schema = COLLECTION_FIELD_SCHEMAS[segmentKey];
  state.modalContext = { segmentKey, existingItem };
  els.itemModalTitle.textContent = existingItem
    ? `Edit ${schema.singular}`
    : `Add ${schema.singular}`;
  els.itemModalSubmit.textContent = existingItem ? 'Save Changes' : `Create ${schema.singular}`;
  els.itemModalErrors.hidden = true;

  const defaultOrder = (state.data[segmentKey]?.length || 0) + 1;

  els.itemModalFields.innerHTML = schema.fields
    .map((f) => {
      const firstOptionVal =
        f.type === 'select'
          ? typeof f.options[0] === 'object'
            ? f.options[0].value
            : f.options[0]
          : '';
      const rawVal = existingItem
        ? existingItem[f.name]
        : preset && preset[f.name] !== undefined
          ? preset[f.name]
          : f.name === 'order'
            ? defaultOrder
            : f.name === 'isActive'
              ? true
              : f.type === 'select'
                ? firstOptionVal
                : '';
      const displayVal = f.isList && Array.isArray(rawVal) ? rawVal.join(', ') : rawVal ?? '';
      const placeholder =
        f.name === 'url' && preset?.urlPlaceholder ? preset.urlPlaceholder : f.placeholder || '';

      if (f.type === 'checkbox') {
        return `
          <div class="field-group" style="justify-content:center;">
            <label class="switch-wrap">
              <input type="checkbox" class="switch-input" name="${esc(f.name)}" ${rawVal !== false ? 'checked' : ''} />
              <span class="switch-track"></span>
              <span class="field-label">${esc(f.label)}</span>
            </label>
          </div>
        `;
      }

      if (f.type === 'select') {
        return `
          <div class="field-group ${f.full ? 'full-span' : ''}">
            <label class="field-label" for="m-${esc(f.name)}">${esc(f.label)}</label>
            <select class="field-select" id="m-${esc(f.name)}" name="${esc(f.name)}">
              ${f.options
                .map((opt) => {
                  const val = typeof opt === 'object' ? opt.value : opt;
                  const lbl = typeof opt === 'object' ? opt.label : opt;
                  return `<option value="${esc(val)}" ${displayVal === val ? 'selected' : ''}>${esc(lbl)}</option>`;
                })
                .join('')}
            </select>
          </div>
        `;
      }

      if (f.type === 'textarea') {
        return `
          <div class="field-group ${f.full ? 'full-span' : ''}">
            <label class="field-label" for="m-${esc(f.name)}">${esc(f.label)}</label>
            <textarea class="field-textarea" id="m-${esc(f.name)}" name="${esc(f.name)}" ${f.maxLength ? `maxlength="${f.maxLength}"` : ''} placeholder="${esc(placeholder)}" ${f.required ? 'required' : ''}>${esc(displayVal)}</textarea>
          </div>
        `;
      }

      return `
        <div class="field-group ${f.full ? 'full-span' : ''}">
          <label class="field-label" for="m-${esc(f.name)}">${esc(f.label)}</label>
          <input class="field-input" type="${esc(f.type)}" id="m-${esc(f.name)}" name="${esc(f.name)}" value="${esc(displayVal)}" ${f.maxLength ? `maxlength="${f.maxLength}"` : ''} ${f.min !== undefined ? `min="${f.min}"` : ''} ${f.max !== undefined ? `max="${f.max}"` : ''} placeholder="${esc(placeholder)}" ${f.required ? 'required' : ''} />
        </div>
      `;
    })
    .join('');

  els.itemModal.hidden = false;
  const focusTarget =
    preset?.platform && document.getElementById('m-url')
      ? document.getElementById('m-url')
      : els.itemModalFields.querySelector('input, textarea, select');
  focusTarget?.focus();
}

function closeItemModal() {
  els.itemModal.hidden = true;
  const modalPanel = els.itemModal?.querySelector('.modal-panel');
  if (modalPanel) modalPanel.classList.remove('modal-panel-lg');
  state.modalContext = null;
}

function openDeleteModal(segmentKey, item) {
  state.deleteContext = { segmentKey, item };
  els.deleteItemName.textContent = getItemDisplayName(segmentKey, item);
  els.deleteModal.hidden = false;
}

function closeDeleteModal() {
  els.deleteModal.hidden = true;
  state.deleteContext = null;
}

function renderWorkspace() {
  const meta = SEGMENTS_META.find((m) => m.key === state.activeSegment) || SEGMENTS_META[0];
  els.breadcrumbCurrent.textContent = meta.label;
  renderSidebar();

  if (state.loadingData) {
    renderLoadingSkeleton();
    return;
  }

  switch (state.activeSegment) {
    case 'overview':
      renderOverview();
      break;
    case 'settings':
      renderSettingsEditor();
      break;
    case 'hero':
      renderHeroEditor();
      break;
    case 'about':
      renderAboutEditor();
      break;
    case 'contact':
      renderContactEditor();
      break;
    case 'organizations':
      renderExperienceHub({
        state,
        els,
        esc,
        showToast,
        openDeleteModal,
        closeItemModal,
        renderWorkspace,
      });
      break;
    default:
      renderCollectionView(state.activeSegment);
  }
}

async function refreshAdminData() {
  state.loadingData = true;
  renderWorkspace();
  try {
    state.data = await loadAllAdminData();
  } catch (err) {
    showToast('Could not load data from Firestore.', 'error');
    console.error(err);
  } finally {
    state.loadingData = false;
    renderWorkspace();
  }
}

function wireGlobalHandlers() {
  // Google Sign-In
  document.getElementById('google-signin-btn')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    els.authError.hidden = true;
    btn.disabled = true;
    try {
      await signInAdminWithGoogle();
    } catch (err) {
      els.authError.textContent = err?.message || 'Google sign-in failed or was cancelled.';
      els.authError.hidden = false;
    } finally {
      btn.disabled = false;
    }
  });

  // Sign-Out buttons
  const doSignOut = async () => {
    await signOutAdmin();
    showToast('Signed out.');
  };
  document.getElementById('signout-btn')?.addEventListener('click', doSignOut);
  document.getElementById('denied-signout-btn')?.addEventListener('click', doSignOut);

  // Refresh button
  document.getElementById('refresh-data-btn')?.addEventListener('click', async () => {
    await refreshAdminData();
    showToast('Data refreshed from Firestore.');
  });

  // Theme toggle
  els.themeToggleBtn?.addEventListener('click', () => {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('admin-theme', isDark ? 'dark' : 'light');
    updateThemeIcon();
  });

  // Mobile sidebar drawer
  document.getElementById('sidebar-open-btn')?.addEventListener('click', () => {
    els.sidebar.classList.add('open');
    els.sidebarBackdrop.hidden = false;
  });
  document.getElementById('sidebar-close-btn')?.addEventListener('click', closeSidebarMobile);
  els.sidebarBackdrop?.addEventListener('click', closeSidebarMobile);

  // Modal close handlers
  document.getElementById('item-modal-close')?.addEventListener('click', closeItemModal);
  document.getElementById('item-modal-cancel')?.addEventListener('click', closeItemModal);
  document.getElementById('delete-modal-close')?.addEventListener('click', closeDeleteModal);
  document.getElementById('delete-modal-cancel')?.addEventListener('click', closeDeleteModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!els.itemModal.hidden) closeItemModal();
      if (!els.deleteModal.hidden) closeDeleteModal();
    }
  });

  // Add / Edit submit
  els.itemModalForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.modalContext) return;

    if (typeof state.modalContext.customSubmit === 'function') {
      await state.modalContext.customSubmit();
      return;
    }

    const { segmentKey, existingItem } = state.modalContext;
    const schema = COLLECTION_FIELD_SCHEMAS[segmentKey];
    const fd = new FormData(els.itemModalForm);
    const raw = {};

    schema.fields.forEach((f) => {
      if (f.type === 'checkbox') {
        raw[f.name] = els.itemModalForm.elements[f.name].checked;
      } else if (f.type === 'number') {
        raw[f.name] = Number(fd.get(f.name) || 0);
      } else {
        raw[f.name] = fd.get(f.name) ?? '';
      }
    });

    const check = validateSegmentPayload(segmentKey, raw);
    if (!check.valid) {
      els.itemModalErrors.textContent = check.errors.join(' ');
      els.itemModalErrors.hidden = false;
      return;
    }

    els.itemModalErrors.hidden = true;
    els.itemModalSubmit.disabled = true;
    const prevLabel = els.itemModalSubmit.textContent;
    els.itemModalSubmit.textContent = 'Saving...';

    try {
      if (existingItem) {
        const updated = await updateCollectionItem(segmentKey, existingItem.id, raw, state.data[segmentKey], state.data);
        state.data[segmentKey] = state.data[segmentKey].map((x) => {
          const cleaned = { ...x };
          delete cleaned._builtIn;
          return cleaned.id === existingItem.id ? { ...cleaned, ...updated } : cleaned;
        });
        state.data.unsyncedCollections = (state.data.unsyncedCollections || []).filter((k) => k !== segmentKey);
        showToast(`${schema.singular} updated.`);
      } else {
        const created = await createCollectionItem(segmentKey, raw, state.data[segmentKey], state.data);
        state.data[segmentKey] = state.data[segmentKey].map((x) => {
          const cleaned = { ...x };
          delete cleaned._builtIn;
          return cleaned;
        });
        state.data[segmentKey].push(created);
        state.data.unsyncedCollections = (state.data.unsyncedCollections || []).filter((k) => k !== segmentKey);
        showToast(`${schema.singular} added.`);
      }
      closeItemModal();
      renderWorkspace();
    } catch (err) {
      els.itemModalErrors.textContent = err.message || 'Save failed.';
      els.itemModalErrors.hidden = false;
      showToast('Could not save entry.', 'error');
    } finally {
      els.itemModalSubmit.disabled = false;
      els.itemModalSubmit.textContent = prevLabel;
    }
  });

  // Confirm Delete
  els.deleteConfirmBtn.addEventListener('click', async () => {
    if (!state.deleteContext) return;
    const { segmentKey, item } = state.deleteContext;
    els.deleteConfirmBtn.disabled = true;
    els.deleteConfirmBtn.textContent = 'Deleting...';
    try {
      await deleteCollectionItem(segmentKey, item.id, state.data[segmentKey], state.data);
      const keysToClean = [segmentKey];
      if (segmentKey === 'organizations') keysToClean.push('experienceLocations');
      if (segmentKey === 'orgActivities') keysToClean.push('experienceLocations', 'organizations');
      keysToClean.forEach((k) => {
        if (Array.isArray(state.data[k])) {
          state.data[k] = state.data[k]
            .filter((x) => !(k === segmentKey && x.id === item.id))
            .map((x) => {
              const cleaned = { ...x };
              delete cleaned._builtIn;
              return cleaned;
            });
        }
        state.data.unsyncedCollections = (state.data.unsyncedCollections || []).filter((u) => u !== k);
      });
      closeDeleteModal();
      renderWorkspace();
      showToast('Entry permanently deleted.');
    } catch (err) {
      showToast(err.message || 'Delete failed.', 'error');
    } finally {
      els.deleteConfirmBtn.disabled = false;
      els.deleteConfirmBtn.textContent = 'Delete Permanently';
    }
  });
}

async function boot() {
  initTheme();
  wireGlobalHandlers();
  setScreen('loading');

  try {
    await subscribeAuth(async (user) => {
      state.user = user;
      if (!user) {
        state.isAdmin = false;
        setScreen('signin');
        return;
      }

      setScreen('loading');
      const allowed = await verifyIsAdmin(user);
      state.isAdmin = allowed;
      if (!allowed) {
        els.deniedEmail.textContent = user.email || user.uid;
        setScreen('denied');
        return;
      }

      els.adminEmailLabel.textContent = user.email || 'Admin';
      setScreen('app');
      await refreshAdminData();
    });
  } catch (err) {
    console.error('Admin boot error:', err);
    setScreen('signin');
    els.authError.textContent = 'Could not initialize Firebase authentication. Please refresh the page.';
    els.authError.hidden = false;
  }
}

boot();
