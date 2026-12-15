import {
  formatOrganizationDateRange,
  groupOrgActivitiesByTab,
} from '/shared/default-portfolio-data.js';
import {
  loadPublicExperienceShowcase,
  subscribePublicPortfolio,
} from '/shared/firebase-client.js';

const state = {
  slug: '',
  locations: [],
  organizations: [],
  activities: [],
  activeTab: 'overview',
  lightbox: {
    images: [],
    title: '',
    index: 0,
  },
};

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeIconClass(icon, fallback = 'fas fa-building') {
  const cleaned = String(icon || '')
    .trim()
    .replace(/[^a-zA-Z0-9\s_-]/g, '');
  return cleaned || fallback;
}

function sanitizeHref(url) {
  const raw = String(url || '').trim();
  if (!raw) return '';
  if (/^(https?:\/\/|\/|mailto:|tel:)/i.test(raw)) return raw;
  return '';
}

function extractSlugFromLocation() {
  const path = window.location.pathname.replace(/\/+$/, '');
  const match = path.match(/^\/experience\/([^/]+)$/);
  if (match) return decodeURIComponent(match[1]).toLowerCase();
  const params = new URLSearchParams(window.location.search);
  return String(params.get('slug') || '').trim().toLowerCase();
}

function applySavedTheme() {
  const saved = localStorage.getItem('theme') || 'light';
  document.body.setAttribute('data-theme', saved);
  const btn = document.getElementById('sc-theme-toggle');
  if (btn) {
    btn.innerHTML =
      saved === 'dark'
        ? '<i class="fas fa-sun" aria-hidden="true"></i>'
        : '<i class="fas fa-moon" aria-hidden="true"></i>';
  }
}

function initThemeToggle() {
  applySavedTheme();
  const btn = document.getElementById('sc-theme-toggle');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const current = document.body.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', next);
    applySavedTheme();
  });
}

function renderLogoMarkup(logo, name) {
  const raw = String(logo || '').trim();
  const safe = sanitizeHref(raw);
  if (safe && (/^https?:\/\//i.test(safe) || safe.startsWith('/'))) {
    return `<img src="${escapeHtml(safe)}" alt="${escapeHtml(name)} logo" referrerpolicy="no-referrer" />`;
  }
  return `<i class="${sanitizeIconClass(raw, 'fas fa-building')}" aria-hidden="true"></i>`;
}

function switchTab(tabKey) {
  state.activeTab = tabKey;
  document.querySelectorAll('.sc-tab').forEach((btn) => {
    const isCurrent = btn.getAttribute('data-tab') === tabKey;
    btn.classList.toggle('active', isCurrent);
    btn.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
  });
  document.querySelectorAll('.sc-tabpanel').forEach((panel) => {
    panel.hidden = panel.id !== `panel-${tabKey}`;
  });
}

function initTabs() {
  document.querySelectorAll('.sc-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tabKey = btn.getAttribute('data-tab');
      if (tabKey) switchTab(tabKey);
    });
  });
}

function openLightbox(images, title, startIndex = 0) {
  if (!Array.isArray(images) || images.length === 0) return;
  state.lightbox = {
    images,
    title: title || 'Work Sample',
    index: Math.max(0, Math.min(startIndex, images.length - 1)),
  };
  renderLightbox();
  const dialog = document.getElementById('sc-lightbox');
  if (dialog) {
    dialog.hidden = false;
    document.body.style.overflow = 'hidden';
  }
}

function closeLightbox() {
  const dialog = document.getElementById('sc-lightbox');
  if (dialog) {
    dialog.hidden = true;
    document.body.style.overflow = '';
  }
}

function stepLightbox(delta) {
  const count = state.lightbox.images.length;
  if (count <= 1) return;
  state.lightbox.index = (state.lightbox.index + delta + count) % count;
  renderLightbox();
}

function renderLightbox() {
  const { images, title, index } = state.lightbox;
  const current = images[index];
  if (!current) return;

  const titleEl = document.getElementById('lb-title');
  const counterEl = document.getElementById('lb-counter');
  const imgEl = document.getElementById('lb-image');
  const capEl = document.getElementById('lb-caption');
  const prevBtn = document.getElementById('lb-prev');
  const nextBtn = document.getElementById('lb-next');

  if (titleEl) titleEl.textContent = title;
  if (counterEl) counterEl.textContent = images.length > 1 ? `${index + 1} / ${images.length}` : '';
  if (imgEl) {
    imgEl.src = sanitizeHref(current.url);
    imgEl.alt = current.caption || title;
  }
  if (capEl) capEl.textContent = current.caption || '';

  const showNav = images.length > 1;
  if (prevBtn) prevBtn.hidden = !showNav;
  if (nextBtn) nextBtn.hidden = !showNav;
}

function initLightboxControls() {
  document.getElementById('lb-close')?.addEventListener('click', closeLightbox);
  document.getElementById('lb-prev')?.addEventListener('click', () => stepLightbox(-1));
  document.getElementById('lb-next')?.addEventListener('click', () => stepLightbox(1));
  document.querySelector('[data-lb-close]')?.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', (event) => {
    const dialog = document.getElementById('sc-lightbox');
    if (!dialog || dialog.hidden) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') stepLightbox(-1);
    if (event.key === 'ArrowRight') stepLightbox(1);
  });
}

function renderShowcase() {
  const loadingEl = document.getElementById('sc-loading');
  const notFoundEl = document.getElementById('sc-not-found');
  const studyEl = document.getElementById('sc-case-study');

  if (loadingEl) loadingEl.hidden = true;

  const org = state.organizations.find((o) => String(o.slug || '').toLowerCase() === state.slug);

  if (!org) {
    if (studyEl) studyEl.hidden = true;
    if (notFoundEl) {
      notFoundEl.hidden = false;
      const linksWrap = document.getElementById('sc-not-found-links');
      if (linksWrap) {
        linksWrap.innerHTML = state.organizations
          .map(
            (item) =>
              `<a href="/experience/${encodeURIComponent(item.slug)}">${escapeHtml(item.name)}</a>`
          )
          .join('');
      }
    }
    return;
  }

  if (notFoundEl) notFoundEl.hidden = true;
  if (studyEl) studyEl.hidden = false;

  document.title = `${org.name} — Experience Showcase | Rahad Ahmed Emon`;

  const locationMap = new Map(state.locations.map((l) => [l.id, l]));
  const locationName = locationMap.get(org.locationId)?.name || 'Sylhet';
  const dateRange = formatOrganizationDateRange(org);

  // 1. Header & Impact Metrics
  const logoEl = document.getElementById('sc-org-logo');
  if (logoEl) logoEl.innerHTML = renderLogoMarkup(org.logo, org.name);

  const locEl = document.getElementById('sc-org-location');
  if (locEl) locEl.innerHTML = `<i class="fas fa-map-marker-alt" aria-hidden="true"></i> ${escapeHtml(locationName)}`;

  const statusEl = document.getElementById('sc-org-status');
  if (statusEl) {
    statusEl.className = `sc-status-badge ${org.isCurrentlyActive ? 'is-active' : 'is-past'}`;
    statusEl.textContent = org.isCurrentlyActive ? 'Active · Present' : 'Past Role';
  }

  const datesEl = document.getElementById('sc-org-dates');
  if (datesEl) datesEl.textContent = dateRange;

  const titleEl = document.getElementById('sc-org-title');
  if (titleEl) titleEl.textContent = org.name;

  const roleEl = document.getElementById('sc-org-role');
  if (roleEl) roleEl.textContent = org.currentRole;

  const summaryEl = document.getElementById('sc-org-summary');
  if (summaryEl) summaryEl.textContent = org.summary;

  const metricsEl = document.getElementById('sc-metrics-grid');
  const metrics = Array.isArray(org.impactMetrics) ? org.impactMetrics.slice(0, 4) : [];
  if (metricsEl) {
    metricsEl.hidden = metrics.length === 0;
    metricsEl.innerHTML = metrics
      .map(
        (m) => `
        <div class="sc-metric-card">
          <strong class="sc-metric-value">${escapeHtml(m.value)}</strong>
          <span class="sc-metric-label">${escapeHtml(m.label)}</span>
        </div>
      `
      )
      .join('');
  }

  // 2. Tab 1: Overview & Role Progression Timeline
  const respEl = document.getElementById('sc-resp-list');
  const responsibilities = Array.isArray(org.responsibilities) ? org.responsibilities : [];
  if (respEl) {
    respEl.innerHTML =
      responsibilities.length > 0
        ? responsibilities.map((line) => `<li>${escapeHtml(line)}</li>`).join('')
        : `<li>${escapeHtml(org.summary)}</li>`;
  }

  const timelineEl = document.getElementById('sc-role-timeline');
  const timeline =
    Array.isArray(org.roleTimeline) && org.roleTimeline.length > 0
      ? org.roleTimeline
      : [
          {
            roleTitle: org.currentRole,
            startDate: org.startDate,
            endDate: org.isCurrentlyActive ? 'Present' : org.endDate,
            description: org.summary,
          },
        ];

  if (timelineEl) {
    timelineEl.innerHTML = timeline
      .map((step) => {
        const period = step.endDate ? `${step.startDate} – ${step.endDate}` : step.startDate;
        return `
          <li class="sc-timeline-item">
            <span class="sc-timeline-node" aria-hidden="true"></span>
            <h3 class="sc-timeline-role">${escapeHtml(step.roleTitle)}</h3>
            <span class="sc-timeline-period">${escapeHtml(period)}</span>
            ${step.description ? `<p class="sc-timeline-desc">${escapeHtml(step.description)}</p>` : ''}
          </li>
        `;
      })
      .join('');
  }

  // 3. Group Child Activities into Tab 2 (Work Samples) & Tab 3 (Events, Courses & Achievements)
  const orgActivities = state.activities.filter((item) => item.organizationId === org.id);
  const { workSamples, eventsAndMore } = groupOrgActivitiesByTab(orgActivities);

  const countSamplesEl = document.getElementById('count-samples');
  if (countSamplesEl) countSamplesEl.textContent = String(workSamples.length);

  const countEventsEl = document.getElementById('count-events');
  if (countEventsEl) countEventsEl.textContent = String(eventsAndMore.length);

  const activityById = new Map(orgActivities.map((a) => [a.id, a]));

  // Tab 2: Masonry Photo Grid
  const samplesGrid = document.getElementById('sc-samples-grid');
  const samplesEmpty = document.getElementById('sc-samples-empty');
  if (samplesGrid && samplesEmpty) {
    if (workSamples.length === 0) {
      samplesGrid.innerHTML = '';
      samplesEmpty.hidden = false;
    } else {
      samplesEmpty.hidden = true;
      samplesGrid.innerHTML = workSamples
        .map((item) => {
          const images = Array.isArray(item.images) ? item.images : [];
          const primaryImg = images[0];
          const safeImgUrl = primaryImg ? sanitizeHref(primaryImg.url) : '';
          const safeLiveUrl = sanitizeHref(item.liveLink);
          const tools = Array.isArray(item.toolsAndSkills) ? item.toolsAndSkills : [];

          const mediaHtml = safeImgUrl
            ? `
              <button
                type="button"
                class="sc-sample-media-btn"
                data-open-lightbox="${escapeHtml(item.id)}"
                data-img-index="0"
                aria-label="Open full-screen preview for ${escapeHtml(item.title)}"
              >
                ${item.isFeatured ? '<span class="sc-featured-corner"><i class="fas fa-thumbtack" aria-hidden="true"></i> Featured</span>' : ''}
                <img src="${escapeHtml(safeImgUrl)}" alt="${escapeHtml(primaryImg.caption || item.title)}" referrerpolicy="no-referrer" loading="lazy" />
                ${images.length > 1 ? `<span class="sc-media-count-tag">${images.length} photos</span>` : ''}
              </button>
            `
            : '';

          return `
            <article class="sc-sample-card">
              ${mediaHtml}
              <div class="sc-sample-body">
                <div class="sc-sample-top">
                  <span>${escapeHtml(item.itemType)}</span>
                  <span>${escapeHtml(item.date)}</span>
                </div>
                <h3 class="sc-sample-title">${escapeHtml(item.title)}</h3>
                <p class="sc-sample-desc">${escapeHtml(item.description)}</p>
                ${
                  tools.length > 0
                    ? `<div class="sc-tools-list">${tools.map((t) => `<span class="sc-tool-tag">${escapeHtml(t)}</span>`).join('')}</div>`
                    : ''
                }
                <div class="sc-sample-actions">
                  ${
                    safeImgUrl
                      ? `<button type="button" class="sc-zoom-link" data-open-lightbox="${escapeHtml(item.id)}" data-img-index="0"><i class="fas fa-expand" aria-hidden="true"></i> Full View</button>`
                      : ''
                  }
                  ${
                    safeLiveUrl
                      ? `<a href="${escapeHtml(safeLiveUrl)}" target="_blank" rel="noopener noreferrer" class="sc-live-link">View Live Post <i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i></a>`
                      : ''
                  }
                </div>
              </div>
            </article>
          `;
        })
        .join('');
    }
  }

  // Tab 3: Events, Courses & Achievements
  const eventsList = document.getElementById('sc-events-list');
  const eventsEmpty = document.getElementById('sc-events-empty');
  if (eventsList && eventsEmpty) {
    if (eventsAndMore.length === 0) {
      eventsList.innerHTML = '';
      eventsEmpty.hidden = false;
    } else {
      eventsEmpty.hidden = true;
      eventsList.innerHTML = eventsAndMore
        .map((item) => {
          const images = Array.isArray(item.images) ? item.images : [];
          const tools = Array.isArray(item.toolsAndSkills) ? item.toolsAndSkills : [];
          const safeLiveUrl = sanitizeHref(item.liveLink);
          const typeClass =
            item.itemType === 'Course / Training'
              ? 'type-course'
              : item.itemType === 'Achievement / Award'
                ? 'type-award'
                : 'type-event';

          const galleryHtml =
            images.length > 0
              ? `
                <div class="sc-event-gallery">
                  ${images
                    .map(
                      (img, idx) => `
                      <button
                        type="button"
                        class="sc-event-photo-btn"
                        data-open-lightbox="${escapeHtml(item.id)}"
                        data-img-index="${idx}"
                        aria-label="Inspect photo ${idx + 1} for ${escapeHtml(item.title)}"
                      >
                        <img src="${escapeHtml(sanitizeHref(img.url))}" alt="${escapeHtml(img.caption || item.title)}" referrerpolicy="no-referrer" loading="lazy" />
                      </button>
                    `
                    )
                    .join('')}
                </div>
              `
              : '';

          return `
            <article class="sc-event-card">
              <div class="sc-event-header">
                <span class="sc-type-badge ${typeClass}">${escapeHtml(item.itemType)}</span>
                <span class="sc-event-date">${escapeHtml(item.date)}</span>
              </div>
              <h3 class="sc-event-title">${escapeHtml(item.title)}</h3>
              <p class="sc-event-desc">${escapeHtml(item.description)}</p>
              ${galleryHtml}
              ${
                tools.length > 0
                  ? `<div class="sc-tools-list">${tools.map((t) => `<span class="sc-tool-tag">${escapeHtml(t)}</span>`).join('')}</div>`
                  : ''
              }
              ${
                safeLiveUrl
                  ? `<div class="sc-sample-actions"><a href="${escapeHtml(safeLiveUrl)}" target="_blank" rel="noopener noreferrer" class="sc-live-link">View Live Post <i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i></a></div>`
                  : ''
              }
            </article>
          `;
        })
        .join('');
    }
  }

  // Bind Lightbox triggers inside Tab 2 & Tab 3
  document.querySelectorAll('[data-open-lightbox]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-open-lightbox');
      const imgIndex = Number(btn.getAttribute('data-img-index') || 0);
      const record = activityById.get(id);
      if (record && Array.isArray(record.images) && record.images.length > 0) {
        openLightbox(record.images, record.title, imgIndex);
      }
    });
  });

  // 4. Other Organizations Switcher
  const moreWrap = document.getElementById('sc-more-orgs');
  const moreGrid = document.getElementById('sc-more-grid');
  const others = state.organizations.filter((o) => o.id !== org.id);
  if (moreWrap && moreGrid) {
    moreWrap.hidden = others.length === 0;
    moreGrid.innerHTML = others
      .map(
        (other) => `
        <a href="/experience/${encodeURIComponent(other.slug)}" class="sc-more-card">
          <strong>${escapeHtml(other.name)}</strong>
          <span>${escapeHtml(other.currentRole)}</span>
        </a>
      `
      )
      .join('');
  }
}

async function bootstrap() {
  state.slug = extractSlugFromLocation();
  initThemeToggle();
  initTabs();
  initLightboxControls();

  const initial = await loadPublicExperienceShowcase();
  state.locations = initial.locations;
  state.organizations = initial.organizations;
  state.activities = initial.activities;
  renderShowcase();

  // Keep page synced in real time when changes are published from /admin
  subscribePublicPortfolio((live) => {
    if (!live || !live.synced) return;
    let changed = false;
    if (Array.isArray(live.experienceLocations) && live.experienceLocations.length > 0) {
      state.locations = live.experienceLocations;
      changed = true;
    }
    if (Array.isArray(live.organizations) && live.organizations.length > 0) {
      state.organizations = live.organizations;
      changed = true;
    }
    if (Array.isArray(live.orgActivities)) {
      state.activities = live.orgActivities;
      changed = true;
    }
    if (changed) renderShowcase();
  }).catch(() => {
    // Offline/static fallback already rendered
  });
}

bootstrap();
