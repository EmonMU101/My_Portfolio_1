import { subscribePublicPortfolio } from './firebase-client.js';
import {
  DEFAULT_PORTFOLIO_DATA,
  formatOrganizationDateRange,
  getOrganizationsByLocation,
} from './default-portfolio-data.js';

const showcaseState = {
  activeLocationId: 'all',
  locations: DEFAULT_PORTFOLIO_DATA.experienceLocations.filter((l) => l.isActive !== false),
  organizations: DEFAULT_PORTFOLIO_DATA.organizations.filter((o) => o.isActive !== false),
  activities: DEFAULT_PORTFOLIO_DATA.orgActivities.filter((a) => a.isActive !== false),
};

const FEATURED_PROJECT_CLASSES = [
  'featured-yellow',
  'featured-cyan',
  'featured-pink',
  'featured-green',
];

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeIconClass(icon, fallback = 'fas fa-star') {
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

function setVisible(selectorOrEl, visible) {
  const nodes =
    typeof selectorOrEl === 'string'
      ? Array.from(document.querySelectorAll(selectorOrEl))
      : selectorOrEl
        ? [selectorOrEl]
        : [];
  nodes.forEach((el) => {
    el.style.display = visible ? '' : 'none';
  });
}

function estimateLanguageStars(proficiency) {
  const text = String(proficiency || '').toLowerCase();
  if (text.includes('native') || text.includes('bilingual') || text.includes('strong') || text.includes('proficient')) {
    return 3;
  }
  if (text.includes('fluent') || text.includes('conversational') || text.includes('intermediate')) {
    return 2;
  }
  return 1;
}

function applySettings(settings) {
  if (!settings) return;

  if (settings.siteTitle) {
    document.title = settings.siteTitle;
  }

  const safeLogo = sanitizeHref(settings.logoUrl);
  if (safeLogo) {
    document.querySelectorAll('.nav-brand-logo, .footer-brand-logo, .loader-logo-img').forEach((img) => {
      img.setAttribute('src', safeLogo);
    });
    const favicon = document.querySelector('link[rel="icon"]');
    if (favicon) favicon.setAttribute('href', safeLogo);
  }

  const safeCvUrl = sanitizeHref(settings.cvPdfUrl);
  if (safeCvUrl) {
    document
      .querySelectorAll(
        '.hero-social a[title="Download CV PDF"], .btn-coffee, .footer-social-compact a[title="Download CV PDF"]'
      )
      .forEach((link) => {
        link.setAttribute('href', safeCvUrl);
      });
    const contactCv = document.querySelector('#contact .contact-grid a[href$=".pdf"], #contact .contact-grid a[target="_blank"]');
    if (contactCv) contactCv.setAttribute('href', safeCvUrl);
  }

  const footerSubtitle = document.querySelector('.footer-brand-text span');
  if (footerSubtitle && settings.footerSubtitle) {
    footerSubtitle.textContent = settings.footerSubtitle;
  }

  const footerCopyright = document.querySelector('.footer-bottom-compact > span');
  if (footerCopyright && settings.footerCopyright) {
    footerCopyright.textContent = settings.footerCopyright;
  }

  // Section visibility toggles
  const showHero = settings.showHero !== false;
  const showAbout = settings.showAbout !== false;
  const showExperience = settings.showExperience !== false;
  const showSkills = settings.showSkills !== false;
  const showProjects = settings.showProjects !== false;
  const showEducation = settings.showEducation !== false;
  const showLanguages = settings.showLanguages !== false;
  const showInterests = settings.showInterests !== false;
  const showContact = settings.showContact !== false;
  const showTerminal = settings.showTerminalLink !== false;

  setVisible('#hero', showHero);
  setVisible('.nav-link[href="#hero"], .footer-nav-compact a[href="#hero"], .checkpoint[data-section="hero"]', showHero);

  setVisible('#about', showAbout);
  setVisible('.nav-link[href="#about"], .footer-nav-compact a[href="#about"], .checkpoint[data-section="about"]', showAbout);

  setVisible('#experience', showExperience);
  setVisible(
    '.nav-link[href="#experience"], .footer-nav-compact a[href="#experience"], .checkpoint[data-section="experience"]',
    showExperience
  );

  setVisible('#skills', showSkills);
  setVisible('.nav-link[href="#skills"], .footer-nav-compact a[href="#skills"], .checkpoint[data-section="skills"]', showSkills);

  setVisible('#projects', showProjects);
  setVisible(
    '.nav-link[href="#projects"], .footer-nav-compact a[href="#projects"], .checkpoint[data-section="projects"]',
    showProjects
  );

  setVisible('.education-column', showEducation);
  setVisible('.languages-card', showLanguages);
  const langHeading = document.querySelector('.languages-column > .section-title');
  if (langHeading) langHeading.style.display = showLanguages ? '' : 'none';
  setVisible('.interests-card', showInterests);
  setVisible('.languages-column', showLanguages || showInterests);
  setVisible('.education-languages-section', showEducation || showLanguages || showInterests);

  setVisible('#contact', showContact);
  setVisible('.nav-cta[href="#contact"], .checkpoint[data-section="contact"]', showContact);

  setVisible(
    '.nav-lazyfire, .hero-social a[href="terminal.html"], .footer-terminal-link-compact[href="terminal.html"]',
    showTerminal
  );
}

function applyHero(hero) {
  if (!hero) return;
  if (hero.isActive === false) {
    setVisible('#hero', false);
    return;
  }

  const greetingEl = document.getElementById('hero-greeting');
  if (greetingEl && hero.greeting) greetingEl.textContent = hero.greeting;

  const nameEl = document.querySelector('.hero-name');
  if (nameEl && hero.headline) nameEl.textContent = hero.headline;

  const descEl = document.querySelector('.hero-description');
  if (descEl && hero.description) descEl.textContent = hero.description;

  const photoEl = document.querySelector('.hero-photo');
  const resolvedPhotoUrl =
    hero.photoUrl === 'image/rahad-photo.png'
      ? '/assets/aistudio/image_29c9d50c.png'
      : hero.photoUrl;
  const safePhoto =
    sanitizeHref(resolvedPhotoUrl) ||
    (resolvedPhotoUrl && !/^(javascript|data):/i.test(resolvedPhotoUrl) ? resolvedPhotoUrl : '');
  if (photoEl && safePhoto) photoEl.setAttribute('src', safePhoto);

  const badgeEl = document.querySelector('.deco-label');
  if (badgeEl && hero.photoBadge) badgeEl.textContent = hero.photoBadge;

  const ctaEl = document.querySelector('.btn-cta');
  if (ctaEl && hero.ctaText) ctaEl.textContent = hero.ctaText;

  const navCta = document.querySelector('.nav-cta');
  if (navCta && hero.ctaText) navCta.textContent = hero.ctaText;

  const cvLabelEl = document.querySelector('.coffee-arrow-text');
  if (cvLabelEl && hero.cvLabel) cvLabelEl.textContent = hero.cvLabel;

  const badgesWrap = document.querySelector('.tech-badges');
  if (badgesWrap && Array.isArray(hero.techBadges) && hero.techBadges.length > 0) {
    badgesWrap.innerHTML = hero.techBadges
      .map(
        (badge) =>
          `<span class="tech-badge"><i class="${sanitizeIconClass(badge.icon, 'fas fa-code')}"></i> ${escapeHtml(badge.label)}</span>`
      )
      .join('');
  }
}

function applyAbout(about) {
  if (!about) return;
  if (about.isActive === false) {
    setVisible('#about', false);
    return;
  }

  const titleEl = document.querySelector('#about .section-title');
  if (titleEl && about.sectionTitle) titleEl.textContent = about.sectionTitle;

  const cardEl = document.querySelector('#about .card');
  if (cardEl && Array.isArray(about.paragraphs) && about.paragraphs.length > 0) {
    cardEl.innerHTML = about.paragraphs
      .map((para) => `<p class="text">${escapeHtml(para)}</p>`)
      .join('');
  }
}

function renderOrgLogoMarkup(logo, orgName) {
  const raw = String(logo || '').trim();
  const safeImg = sanitizeHref(raw);
  if (safeImg && (/^https?:\/\//i.test(safeImg) || safeImg.startsWith('/'))) {
    return `<img src="${escapeHtml(safeImg)}" alt="${escapeHtml(orgName)} logo" referrerpolicy="no-referrer" loading="lazy" />`;
  }
  return `<i class="${sanitizeIconClass(raw, 'fas fa-building')}" aria-hidden="true"></i>`;
}

function renderExperienceShowcase() {
  const tabsEl = document.getElementById('exp-location-tabs');
  const gridEl = document.getElementById('exp-org-grid');
  const emptyEl = document.getElementById('exp-empty-state');
  if (!tabsEl || !gridEl) return;

  const locations = showcaseState.locations || [];
  const organizations = showcaseState.organizations || [];
  const activities = showcaseState.activities || [];

  const locationMap = new Map(locations.map((loc) => [loc.id, loc]));
  if (
    showcaseState.activeLocationId !== 'all' &&
    !locationMap.has(showcaseState.activeLocationId)
  ) {
    showcaseState.activeLocationId = 'all';
  }

  const orgCountByLocation = new Map();
  organizations.forEach((org) => {
    orgCountByLocation.set(org.locationId, (orgCountByLocation.get(org.locationId) || 0) + 1);
  });

  const activityCountByOrg = new Map();
  activities.forEach((act) => {
    activityCountByOrg.set(act.organizationId, (activityCountByOrg.get(act.organizationId) || 0) + 1);
  });

  const tabItems = [
    { id: 'all', name: 'All', count: organizations.length },
    ...locations.map((loc) => ({
      id: loc.id,
      name: loc.name,
      count: orgCountByLocation.get(loc.id) || 0,
    })),
  ];

  tabsEl.innerHTML = tabItems
    .map((tab) => {
      const isSelected = showcaseState.activeLocationId === tab.id;
      return `
        <button
          type="button"
          class="exp-location-tab${isSelected ? ' active' : ''}"
          role="tab"
          aria-selected="${isSelected ? 'true' : 'false'}"
          data-location-id="${escapeHtml(tab.id)}"
        >
          <span>${escapeHtml(tab.name)}</span>
          <span class="exp-loc-count">${tab.count}</span>
        </button>
      `;
    })
    .join('');

  const filteredOrgs = getOrganizationsByLocation(organizations, showcaseState.activeLocationId);

  if (filteredOrgs.length === 0) {
    gridEl.innerHTML = '';
    if (emptyEl) emptyEl.hidden = false;
    return;
  }

  if (emptyEl) emptyEl.hidden = true;

  gridEl.innerHTML = filteredOrgs
    .map((org) => {
      const locName = locationMap.get(org.locationId)?.name || 'Sylhet';
      const dateRange = formatOrganizationDateRange(org);
      const count = activityCountByOrg.get(org.id) || 0;
      const ctaLabel =
        count > 0
          ? `View ${count} ${count === 1 ? 'Work & Activity' : 'Works & Activities'}`
          : 'Open Organization Profile';
      const statusBadge = org.isCurrentlyActive
        ? '<span class="exp-status-active">Active · Present</span>'
        : `<span class="exp-status-past">${escapeHtml(dateRange || 'Completed')}</span>`;
      const metrics = Array.isArray(org.impactMetrics) ? org.impactMetrics.slice(0, 3) : [];
      const metricsHtml =
        metrics.length > 0
          ? `
            <div class="exp-org-metrics-mini">
              ${metrics
                .map(
                  (m) => `
                  <div class="exp-mini-stat">
                    <strong>${escapeHtml(m.value)}</strong>
                    <span>${escapeHtml(m.label)}</span>
                  </div>
                `
                )
                .join('')}
            </div>
          `
          : '';

      return `
        <a href="/experience/${encodeURIComponent(org.slug)}" class="exp-org-card" data-org-slug="${escapeHtml(org.slug)}">
          <div class="exp-org-card-top">
            <div class="exp-org-logo">${renderOrgLogoMarkup(org.logo, org.name)}</div>
            ${statusBadge}
          </div>
          <div class="exp-org-heading">
            <h3 class="exp-org-name">${escapeHtml(org.name)}</h3>
            <p class="exp-org-role">${escapeHtml(org.currentRole)}</p>
          </div>
          <div class="exp-org-meta-row">
            <span><i class="fas fa-map-marker-alt" aria-hidden="true"></i> ${escapeHtml(locName)}</span>
            <span><i class="far fa-calendar" aria-hidden="true"></i> ${escapeHtml(dateRange)}</span>
          </div>
          <p class="exp-org-summary">${escapeHtml(org.summary)}</p>
          ${metricsHtml}
          <div class="exp-org-footer">
            <span class="exp-org-cta-text">${escapeHtml(ctaLabel)}</span>
            <span class="exp-org-arrow" aria-hidden="true"><i class="fas fa-arrow-right"></i></span>
          </div>
        </a>
      `;
    })
    .join('');
}

function initExperienceLocationTabs() {
  const tabsEl = document.getElementById('exp-location-tabs');
  if (!tabsEl || tabsEl.dataset.bound === 'true') return;
  tabsEl.dataset.bound = 'true';
  tabsEl.addEventListener('click', (event) => {
    const btn = event.target.closest('.exp-location-tab');
    if (!btn) return;
    const nextLoc = btn.getAttribute('data-location-id') || 'all';
    if (nextLoc !== showcaseState.activeLocationId) {
      showcaseState.activeLocationId = nextLoc;
      renderExperienceShowcase();
    }
  });
}

function applySkills(skills) {
  const gridEl = document.querySelector('.skills-grid-modern');
  if (!gridEl || !Array.isArray(skills)) return;

  gridEl.innerHTML = skills
    .map((cat, idx) => {
      const isHighlight = idx >= Math.max(0, skills.length - 2) && skills.length >= 4;
      const tags = Array.isArray(cat.skills)
        ? cat.skills.map((skill) => `<span class="tag">${escapeHtml(skill)}</span>`).join('')
        : '';
      return `
        <div class="skill-box${isHighlight ? ' highlight-box' : ''}">
          <div class="skill-box-header">
            <i class="${sanitizeIconClass(cat.icon, 'fas fa-code')} skill-icon-large"></i>
            <h3 class="skill-box-title">${escapeHtml(cat.title)}</h3>
          </div>
          <div class="tech-tags">${tags}</div>
        </div>
      `;
    })
    .join('');
}

function applyProjects(projects) {
  const gridEl = document.querySelector('.projects-grid-cv');
  if (!gridEl || !Array.isArray(projects)) return;

  gridEl.innerHTML = projects
    .map((project, idx) => {
      const featuredClass = FEATURED_PROJECT_CLASSES[idx] ? ` ${FEATURED_PROJECT_CLASSES[idx]}` : '';
      const safeUrl = sanitizeHref(project.url);
      const tags = Array.isArray(project.tags)
        ? project.tags.map((tag) => `<span class="project-mini-tag">${escapeHtml(tag)}</span>`).join('')
        : '';
      const linkHtml = safeUrl
        ? `<a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" class="project-card-link">Open Project <i class="fas fa-arrow-up-right-from-square"></i></a>`
        : '';

      return `
        <article class="project-card-cv${featuredClass}">
          <div class="project-card-header">
            <h3 class="project-card-title">${escapeHtml(project.title)}</h3>
            <span class="project-card-badge">${escapeHtml(project.category)}</span>
          </div>
          <p class="project-card-desc">${escapeHtml(project.description)}</p>
          <div class="project-card-tags">${tags}</div>
          ${linkHtml}
        </article>
      `;
    })
    .join('');
}

function applyEducation(education) {
  const stackEl = document.querySelector('.education-stack');
  if (!stackEl || !Array.isArray(education)) return;

  stackEl.innerHTML = education
    .map(
      (edu) => `
      <div class="card education-card">
        <div class="education-header">
          <div>
            <h3 class="education-title">${escapeHtml(edu.degree)}</h3>
            <p class="education-school">${escapeHtml(edu.institution)}</p>
            <p class="education-meta">${escapeHtml(edu.details)}</p>
          </div>
          <span class="badge">${escapeHtml(edu.year)}</span>
        </div>
        <p class="education-location"><i class="fas fa-map-marker-alt"></i> ${escapeHtml(edu.location)}</p>
      </div>
    `
    )
    .join('');
}

function applyLanguages(languages) {
  const cardEl = document.querySelector('.languages-card');
  if (!cardEl || !Array.isArray(languages)) return;

  cardEl.innerHTML = languages
    .map((lang) => {
      const filledCount = estimateLanguageStars(lang.proficiency);
      const starsHtml = [1, 2, 3]
        .map((n) => `<span class="star${n <= filledCount ? ' filled' : ''}"></span>`)
        .join('');
      return `
        <div class="language-item">
          <div class="language-info">
            <span class="language-name-inline">${escapeHtml(lang.name)}</span>
            <span class="language-level-note">${escapeHtml(lang.proficiency)}</span>
          </div>
          <div class="language-stars">${starsHtml}</div>
        </div>
      `;
    })
    .join('');
}

function applyInterests(interests) {
  const tagsEl = document.querySelector('.interests-card .tech-tags');
  if (!tagsEl || !Array.isArray(interests)) return;

  tagsEl.innerHTML = interests
    .map(
      (item) =>
        `<span class="tag"><i class="${sanitizeIconClass(item.icon, 'fas fa-star')}"></i> ${escapeHtml(item.label)}</span>`
    )
    .join('');
}

function applyContact(contact, settings) {
  if (!contact) return;
  if (contact.isActive === false) {
    setVisible('#contact', false);
    return;
  }

  const titleEl = document.querySelector('#contact .section-title');
  if (titleEl && contact.sectionTitle) titleEl.textContent = contact.sectionTitle;

  const introEl = document.querySelector('#contact .contact-intro');
  if (introEl && contact.subtitle) introEl.textContent = contact.subtitle;

  const safeEmail = String(contact.email || '').trim();
  const safePhone = String(contact.phone || '').trim();
  const telDigits = safePhone.replace(/[^+\d]/g, '');
  const telHref = telDigits.startsWith('+') ? `tel:${telDigits}` : telDigits.startsWith('0') ? `tel:+88${telDigits}` : `tel:${telDigits}`;
  const safeCvUrl = sanitizeHref(settings?.cvPdfUrl) || '/assets/aistudio/Rahad_Ahmed_Emon_Refined_CV_615e769a.pdf';

  const contactGrid = document.querySelector('#contact .contact-grid');
  if (contactGrid) {
    contactGrid.innerHTML = `
      <a href="mailto:${escapeHtml(safeEmail)}" class="contact-card">
        <i class="fas fa-envelope"></i>
        <span>${escapeHtml(safeEmail)}</span>
      </a>
      <a href="${escapeHtml(telHref)}" class="contact-card">
        <i class="fas fa-phone"></i>
        <span>${escapeHtml(safePhone)}</span>
      </a>
      <a href="${escapeHtml(safeCvUrl)}" target="_blank" rel="noopener noreferrer" class="contact-card">
        <i class="fas fa-file-pdf"></i>
        <span>${escapeHtml(contact.cvButtonLabel || 'Download CV (PDF)')}</span>
      </a>
    `;
  }

  document.querySelectorAll('.hero-social a[href^="mailto:"], .footer-social-compact a[href^="mailto:"]').forEach((el) => {
    if (safeEmail) {
      el.setAttribute('href', `mailto:${safeEmail}`);
      el.setAttribute('title', safeEmail);
    }
  });

  document.querySelectorAll('.hero-social a[href^="tel:"], .footer-social-compact a[href^="tel:"]').forEach((el) => {
    if (safePhone) {
      el.setAttribute('href', telHref);
      el.setAttribute('title', safePhone);
    }
  });

  const metaNote = document.querySelector('#contact .contact-meta-note');
  if (metaNote && contact.locationNote) {
    metaNote.innerHTML = `<i class="fas fa-map-marker-alt"></i> ${escapeHtml(contact.locationNote)}`;
  }
}

function applySocialLinks(socialLinks, settings) {
  const showSocials = settings?.showSocialLinks !== false;
  const activeLinks = showSocials && Array.isArray(socialLinks)
    ? socialLinks.filter((link) => link && link.isActive !== false && sanitizeHref(link.url))
    : [];

  // 1. Hero social icon row (preserve Email, Phone, CV, Terminal buttons and update dynamic social links)
  const heroSocial = document.querySelector('.hero-social');
  if (heroSocial) {
    heroSocial.querySelectorAll('.social-btn-dynamic').forEach((el) => el.remove());
    const heroLinks = activeLinks.filter((l) => l.placement === 'all' || l.placement === 'hero-footer');
    heroLinks.forEach((link) => {
      const a = document.createElement('a');
      a.href = sanitizeHref(link.url);
      if (/^https?:\/\//i.test(a.href)) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      a.className = 'social-btn social-btn-dynamic';
      a.setAttribute('aria-label', `${link.platform}: ${link.label}`);
      a.title = `${link.platform}${link.label && link.label !== link.platform ? ` (${link.label})` : ''}`;
      a.innerHTML = `<i class="${sanitizeIconClass(link.icon, 'fas fa-link')}" aria-hidden="true"></i>`;
      heroSocial.appendChild(a);
    });
  }

  // 2. Contact section social strip (below .contact-grid)
  const contactWrap = document.querySelector('#contact .contact-container-compact');
  if (contactWrap) {
    let strip = contactWrap.querySelector('.contact-social-strip');
    const contactLinks = activeLinks.filter((l) => l.placement === 'all' || l.placement === 'contact');
    if (contactLinks.length === 0) {
      if (strip) strip.remove();
    } else {
      if (!strip) {
        strip = document.createElement('div');
        strip.className = 'contact-social-strip';
        const grid = contactWrap.querySelector('.contact-grid');
        if (grid && grid.nextSibling) {
          contactWrap.insertBefore(strip, grid.nextSibling);
        } else {
          contactWrap.appendChild(strip);
        }
      }
      strip.innerHTML = contactLinks
        .map((link) => {
          const safeUrl = sanitizeHref(link.url);
          const extAttrs = /^https?:\/\//i.test(safeUrl) ? ' target="_blank" rel="noopener noreferrer"' : '';
          return `
            <a href="${escapeHtml(safeUrl)}"${extAttrs} class="contact-social-chip" title="${escapeHtml(link.platform)}">
              <i class="${sanitizeIconClass(link.icon, 'fas fa-link')}" aria-hidden="true"></i>
              <span>${escapeHtml(link.label || link.platform)}</span>
            </a>
          `;
        })
        .join('');
    }
  }

  // 3. Footer social icon row
  const footerSocial = document.querySelector('.footer-social-compact');
  if (footerSocial) {
    footerSocial.querySelectorAll('.footer-social-dynamic').forEach((el) => el.remove());
    const footerLinks = activeLinks.filter((l) => l.placement === 'all' || l.placement === 'hero-footer');
    footerLinks.forEach((link) => {
      const a = document.createElement('a');
      a.href = sanitizeHref(link.url);
      if (/^https?:\/\//i.test(a.href)) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      a.className = 'footer-social-dynamic';
      a.title = link.platform;
      a.setAttribute('aria-label', `${link.platform}: ${link.label}`);
      a.innerHTML = `<i class="${sanitizeIconClass(link.icon, 'fas fa-link')}" aria-hidden="true"></i>`;
      footerSocial.appendChild(a);
    });
  }
}

function applyLivePortfolioState(state) {
  if (!state || !state.synced) return;
  applySettings(state.settings);
  applyHero(state.hero);
  applyAbout(state.about);

  let expChanged = false;
  if (Array.isArray(state.experienceLocations) && state.experienceLocations.length > 0) {
    showcaseState.locations = state.experienceLocations;
    expChanged = true;
  }
  if (Array.isArray(state.organizations) && state.organizations.length > 0) {
    showcaseState.organizations = state.organizations;
    expChanged = true;
  }
  if (Array.isArray(state.orgActivities)) {
    showcaseState.activities = state.orgActivities;
    expChanged = true;
  }
  if (expChanged) {
    renderExperienceShowcase();
  }

  if (Array.isArray(state.skills)) applySkills(state.skills);
  if (Array.isArray(state.projects)) applyProjects(state.projects);
  if (Array.isArray(state.education)) applyEducation(state.education);
  if (Array.isArray(state.languages)) applyLanguages(state.languages);
  if (Array.isArray(state.interests)) applyInterests(state.interests);
  applyContact(state.contact, state.settings);
  applySocialLinks(state.socialLinks, state.settings);
}

// Render default 3-level Experience Showcase immediately on load
initExperienceLocationTabs();
renderExperienceShowcase();

subscribePublicPortfolio(applyLivePortfolioState).catch((err) => {
  console.warn('Portfolio live sync inactive; using static fallback.', err?.message || err);
});
