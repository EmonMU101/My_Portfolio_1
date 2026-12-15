import {
  ACTIVITY_ITEM_TYPES,
  formatOrganizationDateRange,
  getOrganizationsByLocation,
  slugify,
  sortOrgActivities,
  validateSegmentPayload,
} from '/shared/default-portfolio-data.js';
import {
  createCollectionItem,
  saveSingletonSegment,
  toggleActivityFeatured,
  toggleItemVisibility,
  updateCollectionItem,
  uploadPortfolioImage,
} from '/shared/firebase-client.js';

function sanitizeImageHref(url) {
  const raw = String(url || '').trim();
  if (!raw) return '';
  if (/^(https?:\/\/|\/)/i.test(raw)) return raw;
  return '';
}

function renderOrgLogoPreview(logo, name, esc) {
  const safeImg = sanitizeImageHref(logo);
  if (safeImg) {
    return `<img src="${esc(safeImg)}" alt="${esc(name)}" referrerpolicy="no-referrer" />`;
  }
  const safeIcon = String(logo || 'fas fa-building')
    .trim()
    .replace(/[^a-zA-Z0-9\s_-]/g, '');
  return `<i class="${esc(safeIcon || 'fas fa-building')}" aria-hidden="true"></i>`;
}

function clearBuiltInFlags(state, segmentKey) {
  const keysToClear = [segmentKey];
  if (segmentKey === 'organizations') keysToClear.push('experienceLocations');
  if (segmentKey === 'orgActivities') keysToClear.push('experienceLocations', 'organizations');

  keysToClear.forEach((key) => {
    if (Array.isArray(state.data[key])) {
      state.data[key] = state.data[key].map((item) => {
        const next = { ...item };
        delete next._builtIn;
        return next;
      });
    }
    state.data.unsyncedCollections = (state.data.unsyncedCollections || []).filter((k) => k !== key);
  });
}

function ensureHubState(state) {
  if (!state.expHub) {
    state.expHub = {
      tab: 'orgs',
      locationFilter: 'all',
      search: '',
      itemTypeFilter: 'all',
      statusFilter: 'all',
    };
  }
  return state.expHub;
}

function setModalLarge(els, isLarge) {
  const panel = els.itemModal?.querySelector('.modal-panel');
  if (panel) panel.classList.toggle('modal-panel-lg', Boolean(isLarge));
}

export function openLocationModal(ctx, existingItem = null) {
  const { state, els, esc, showToast, closeItemModal, renderWorkspace } = ctx;
  setModalLarge(els, false);
  const defaultOrder = (state.data.experienceLocations?.length || 0) + 1;

  els.itemModalTitle.textContent = existingItem ? 'Edit Place / Location' : 'Add Place / Location';
  els.itemModalSubmit.textContent = existingItem ? 'Save Location' : 'Create Location';
  els.itemModalErrors.hidden = true;

  els.itemModalFields.innerHTML = `
    <div class="field-group">
      <label class="field-label" for="loc-name">Location Name</label>
      <input class="field-input" id="loc-name" name="name" maxlength="80" required placeholder="e.g., Metropolitan University" value="${esc(existingItem?.name || '')}" />
    </div>
    <div class="field-group">
      <label class="field-label" for="loc-slug">URL / Filter Slug</label>
      <input class="field-input mono" id="loc-slug" name="slug" maxlength="80" required placeholder="e.g., metropolitan-university" value="${esc(existingItem?.slug || '')}" />
      <span class="field-hint">Lowercase letters, numbers, and hyphens only.</span>
    </div>
    <div class="field-group full-span">
      <label class="field-label" for="loc-subtitle">Subtitle / Area Description (optional)</label>
      <input class="field-input" id="loc-subtitle" name="subtitle" maxlength="160" placeholder="e.g., Bateshwar Campus, Sylhet" value="${esc(existingItem?.subtitle || '')}" />
    </div>
    <div class="field-group">
      <label class="field-label" for="loc-order">Display Order</label>
      <input class="field-input" id="loc-order" name="order" type="number" min="0" max="10000" value="${esc(existingItem?.order ?? defaultOrder)}" />
    </div>
    <div class="field-group" style="justify-content:center;">
      <label class="switch-wrap">
        <input type="checkbox" class="switch-input" name="isActive" ${existingItem?.isActive !== false ? 'checked' : ''} />
        <span class="switch-track"></span>
        <span class="field-label">Visible on Live Site</span>
      </label>
    </div>
  `;

  if (!existingItem) {
    const nameInput = document.getElementById('loc-name');
    const slugInput = document.getElementById('loc-slug');
    let slugTouched = false;
    slugInput.addEventListener('input', () => {
      slugTouched = slugInput.value.trim().length > 0;
    });
    nameInput.addEventListener('input', () => {
      if (!slugTouched) slugInput.value = slugify(nameInput.value, 80);
    });
  }

  state.modalContext = {
    segmentKey: 'experienceLocations',
    existingItem,
    customSubmit: async () => {
      const fd = new FormData(els.itemModalForm);
      const raw = {
        name: fd.get('name') ?? '',
        slug: fd.get('slug') ?? '',
        subtitle: fd.get('subtitle') ?? '',
        order: Number(fd.get('order') || 0),
        isActive: els.itemModalForm.elements.isActive.checked,
      };
      const check = validateSegmentPayload('experienceLocations', raw);
      if (!check.valid) {
        els.itemModalErrors.textContent = check.errors.join(' ');
        els.itemModalErrors.hidden = false;
        return;
      }

      els.itemModalErrors.hidden = true;
      els.itemModalSubmit.disabled = true;
      const prevText = els.itemModalSubmit.textContent;
      els.itemModalSubmit.textContent = 'Saving...';
      try {
        if (existingItem) {
          const updated = await updateCollectionItem(
            'experienceLocations',
            existingItem.id,
            raw,
            state.data.experienceLocations,
            state.data
          );
          clearBuiltInFlags(state, 'experienceLocations');
          state.data.experienceLocations = state.data.experienceLocations.map((x) =>
            x.id === existingItem.id ? { ...x, ...updated } : x
          );
          showToast('Location updated.');
        } else {
          const created = await createCollectionItem(
            'experienceLocations',
            raw,
            state.data.experienceLocations,
            state.data
          );
          clearBuiltInFlags(state, 'experienceLocations');
          state.data.experienceLocations.push(created);
          showToast('Location added.');
        }
        closeItemModal();
        renderWorkspace();
      } catch (err) {
        els.itemModalErrors.textContent = err.message || 'Could not save location.';
        els.itemModalErrors.hidden = false;
        showToast('Failed to save location.', 'error');
      } finally {
        els.itemModalSubmit.disabled = false;
        els.itemModalSubmit.textContent = prevText;
      }
    },
  };

  els.itemModal.hidden = false;
  document.getElementById('loc-name')?.focus();
}

export function openOrganizationModal(ctx, existingItem = null) {
  const { state, els, esc, showToast, closeItemModal, renderWorkspace } = ctx;
  const locations = state.data.experienceLocations || [];
  if (locations.length === 0) {
    showToast('Please add at least one Place / Location first.', 'error');
    openLocationModal(ctx, null);
    return;
  }

  setModalLarge(els, true);
  const defaultOrder = (state.data.organizations?.length || 0) + 1;
  const isCurrent = existingItem ? Boolean(existingItem.isCurrentlyActive) : true;
  const selectedLocId = existingItem?.locationId || locations[0]?.id || '';
  const respText = Array.isArray(existingItem?.responsibilities)
    ? existingItem.responsibilities.join('\n')
    : '';
  const metrics = Array.isArray(existingItem?.impactMetrics) ? existingItem.impactMetrics : [];
  const timeline = Array.isArray(existingItem?.roleTimeline) ? existingItem.roleTimeline : [];

  els.itemModalTitle.textContent = existingItem ? 'Edit Organization' : 'Add Organization';
  els.itemModalSubmit.textContent = existingItem ? 'Save Organization' : 'Create Organization';
  els.itemModalErrors.hidden = true;

  els.itemModalFields.innerHTML = `
    <div class="field-group">
      <label class="field-label" for="org-name">Organization Name</label>
      <input class="field-input" id="org-name" name="name" maxlength="140" required placeholder="e.g., Metropolitan University Debating Club" value="${esc(existingItem?.name || '')}" />
    </div>
    <div class="field-group">
      <label class="field-label" for="org-slug">Showcase URL Slug</label>
      <input class="field-input mono" id="org-slug" name="slug" maxlength="100" required placeholder="e.g., mu-debating-club" value="${esc(existingItem?.slug || '')}" />
      <span class="field-hint">Public URL: <code>/experience/<span id="org-slug-preview">${esc(existingItem?.slug || 'your-slug')}</span></code></span>
    </div>
    <div class="field-group">
      <label class="field-label" for="org-location">Place / Location</label>
      <select class="field-select" id="org-location" name="locationId" required>
        ${locations
          .map(
            (loc) =>
              `<option value="${esc(loc.id)}" ${loc.id === selectedLocId ? 'selected' : ''}>${esc(loc.name)}</option>`
          )
          .join('')}
      </select>
    </div>
    <div class="field-group">
      <label class="field-label" for="org-role">Current / Primary Role</label>
      <input class="field-input" id="org-role" name="currentRole" maxlength="140" required placeholder="e.g., Office Secretary & IT Secretary" value="${esc(existingItem?.currentRole || '')}" />
    </div>
    <div class="field-group full-span">
      <label class="field-label" for="org-logo">Logo (FontAwesome Icon Class or Image URL)</label>
      <div class="logo-input-row">
        <input class="field-input" id="org-logo" name="logo" maxlength="500" placeholder="fas fa-comments or https://... or /assets/..." value="${esc(existingItem?.logo || 'fas fa-building')}" />
        <label class="btn btn-secondary btn-sm upload-inline-btn">
          <i class="fa-solid fa-upload" aria-hidden="true"></i>
          <span id="org-logo-upload-label">Upload Logo</span>
          <input type="file" id="org-logo-file" accept="image/png,image/jpeg,image/webp,image/gif" hidden />
        </label>
      </div>
    </div>
    <div class="field-group">
      <label class="field-label" for="org-start">Start Date</label>
      <input class="field-input" id="org-start" name="startDate" maxlength="60" required placeholder="e.g., Jan 2025" value="${esc(existingItem?.startDate || '')}" />
    </div>
    <div class="field-group" style="justify-content:center;">
      <label class="switch-wrap">
        <input type="checkbox" class="switch-input" id="org-active-toggle" name="isCurrentlyActive" ${isCurrent ? 'checked' : ''} />
        <span class="switch-track"></span>
        <span class="field-label">Currently Active (Present)</span>
      </label>
      <span class="field-hint" id="org-active-hint">${isCurrent ? 'Shows live green "Active · Present" badge and hides End Date.' : 'Shows Start – End date range.'}</span>
    </div>
    <div class="field-group full-span" id="org-end-wrap" ${isCurrent ? 'hidden' : ''}>
      <label class="field-label" for="org-end">End Date</label>
      <input class="field-input" id="org-end" name="endDate" maxlength="60" placeholder="e.g., Aug 2026" value="${esc(existingItem?.endDate || '')}" />
    </div>
    <div class="field-group full-span">
      <label class="field-label" for="org-summary">Organization Summary</label>
      <textarea class="field-textarea" id="org-summary" name="summary" maxlength="600" required placeholder="Concise overview of your leadership, scope, and contributions...">${esc(existingItem?.summary || '')}</textarea>
    </div>
    <div class="field-group full-span">
      <label class="field-label" for="org-responsibilities">Core Responsibilities (one per line, up to 12)</label>
      <textarea class="field-textarea" id="org-responsibilities" name="responsibilities" placeholder="Direct official social media identity and event visual templates.&#10;Coordinate technical logistics and online tournament operations.">${esc(respText)}</textarea>
    </div>

    <!-- Impact Metrics Editor -->
    <div class="field-group full-span">
      <div class="repeater-header">
        <div>
          <span class="field-label">Impact Metrics (3–4 stat pairs shown on Showcase Header)</span>
          <span class="field-hint">e.g., Label: "Design Templates", Value: "50+"</span>
        </div>
        <button type="button" id="add-metric-btn" class="btn btn-secondary btn-sm">
          <i class="fa-solid fa-plus" aria-hidden="true"></i> Add Metric
        </button>
      </div>
      <div id="org-metrics-rows" class="repeater-box"></div>
    </div>

    <!-- Role Progression Timeline Builder -->
    <div class="field-group full-span">
      <div class="repeater-header">
        <div>
          <span class="field-label">Role Progression Timeline (chronological promotions inside this org)</span>
          <span class="field-hint">Add each role held within this organization, newest first.</span>
        </div>
        <button type="button" id="add-role-btn" class="btn btn-secondary btn-sm">
          <i class="fa-solid fa-plus" aria-hidden="true"></i> Add Role Step
        </button>
      </div>
      <div id="org-timeline-rows" class="repeater-box"></div>
    </div>

    <div class="field-group">
      <label class="field-label" for="org-order">Display Order</label>
      <input class="field-input" id="org-order" name="order" type="number" min="0" max="10000" value="${esc(existingItem?.order ?? defaultOrder)}" />
    </div>
    <div class="field-group" style="justify-content:center;">
      <label class="switch-wrap">
        <input type="checkbox" class="switch-input" name="isActive" ${existingItem?.isActive !== false ? 'checked' : ''} />
        <span class="switch-track"></span>
        <span class="field-label">Visible on Live Site</span>
      </label>
    </div>
  `;

  // Slug auto-sync
  const nameInput = document.getElementById('org-name');
  const slugInput = document.getElementById('org-slug');
  const slugPreview = document.getElementById('org-slug-preview');
  let slugEdited = Boolean(existingItem);
  slugInput.addEventListener('input', () => {
    slugEdited = slugInput.value.trim().length > 0;
    slugPreview.textContent = slugify(slugInput.value, 100) || 'your-slug';
  });
  nameInput.addEventListener('input', () => {
    if (!slugEdited) {
      const next = slugify(nameInput.value, 100);
      slugInput.value = next;
      slugPreview.textContent = next || 'your-slug';
    }
  });

  // Currently Active toggle dynamically hides End Date
  const activeToggle = document.getElementById('org-active-toggle');
  const endWrap = document.getElementById('org-end-wrap');
  const activeHint = document.getElementById('org-active-hint');
  activeToggle.addEventListener('change', () => {
    const active = activeToggle.checked;
    endWrap.hidden = active;
    activeHint.textContent = active
      ? 'Shows live green "Active · Present" badge and hides End Date.'
      : 'Shows Start – End date range.';
  });

  // Optional logo image upload
  const logoFile = document.getElementById('org-logo-file');
  const logoInput = document.getElementById('org-logo');
  const logoUploadLabel = document.getElementById('org-logo-upload-label');
  logoFile?.addEventListener('change', async () => {
    const file = logoFile.files?.[0];
    if (!file) return;
    logoUploadLabel.textContent = 'Uploading...';
    try {
      const url = await uploadPortfolioImage(file);
      logoInput.value = url;
      showToast('Organization logo uploaded.');
    } catch (err) {
      showToast(err.message || 'Logo upload failed.', 'error');
    } finally {
      logoUploadLabel.textContent = 'Upload Logo';
      logoFile.value = '';
    }
  });

  // Impact Metrics Repeater (max 4)
  const metricsWrap = document.getElementById('org-metrics-rows');
  const addMetricRow = (label = '', value = '') => {
    if (metricsWrap.children.length >= 4) {
      showToast('Up to 4 impact metrics are supported per organization.', 'error');
      return;
    }
    const row = document.createElement('div');
    row.className = 'badge-editor-row';
    row.innerHTML = `
      <input type="text" class="field-input metric-value-input" maxlength="40" placeholder="Value (e.g., 50+)" value="${esc(value)}" />
      <input type="text" class="field-input metric-label-input" maxlength="60" placeholder="Label (e.g., Design Templates)" value="${esc(label)}" />
      <button type="button" class="btn btn-ghost btn-sm remove-row-btn" aria-label="Remove metric"><i class="fa-solid fa-trash"></i></button>
    `;
    row.querySelector('.remove-row-btn').addEventListener('click', () => row.remove());
    metricsWrap.appendChild(row);
  };
  (metrics.length > 0 ? metrics : [{ label: '', value: '' }]).forEach((m) => addMetricRow(m.label, m.value));
  document.getElementById('add-metric-btn').addEventListener('click', () => addMetricRow());

  // Role Progression Timeline Builder (max 12)
  const timelineWrap = document.getElementById('org-timeline-rows');
  const addTimelineRow = (entry = {}) => {
    if (timelineWrap.children.length >= 12) {
      showToast('Maximum of 12 role progression entries reached.', 'error');
      return;
    }
    const card = document.createElement('div');
    card.className = 'repeater-card';
    card.innerHTML = `
      <div class="repeater-card-grid">
        <input type="text" class="field-input role-title-input" maxlength="120" placeholder="Role Title (e.g., Office Secretary)" value="${esc(entry.roleTitle || '')}" />
        <input type="text" class="field-input role-start-input" maxlength="60" placeholder="Start (e.g., Oct 2026)" value="${esc(entry.startDate || '')}" />
        <input type="text" class="field-input role-end-input" maxlength="60" placeholder="End (e.g., Present)" value="${esc(entry.endDate || '')}" />
      </div>
      <div class="repeater-card-bottom">
        <input type="text" class="field-input role-desc-input" maxlength="400" placeholder="Brief summary of responsibilities or milestones in this role..." value="${esc(entry.description || '')}" />
        <button type="button" class="btn btn-ghost btn-sm danger-link remove-row-btn" aria-label="Remove role step"><i class="fa-solid fa-trash"></i></button>
      </div>
    `;
    card.querySelector('.remove-row-btn').addEventListener('click', () => card.remove());
    timelineWrap.appendChild(card);
  };
  (timeline.length > 0 ? timeline : [{ roleTitle: '', startDate: '', endDate: '', description: '' }]).forEach((step) =>
    addTimelineRow(step)
  );
  document.getElementById('add-role-btn').addEventListener('click', () => addTimelineRow());

  state.modalContext = {
    segmentKey: 'organizations',
    existingItem,
    customSubmit: async () => {
      const fd = new FormData(els.itemModalForm);
      const impactMetrics = [...metricsWrap.querySelectorAll('.badge-editor-row')]
        .map((row) => ({
          value: row.querySelector('.metric-value-input').value.trim(),
          label: row.querySelector('.metric-label-input').value.trim(),
        }))
        .filter((m) => m.label && m.value);

      const roleTimeline = [...timelineWrap.querySelectorAll('.repeater-card')]
        .map((card) => ({
          roleTitle: card.querySelector('.role-title-input').value.trim(),
          startDate: card.querySelector('.role-start-input').value.trim(),
          endDate: card.querySelector('.role-end-input').value.trim(),
          description: card.querySelector('.role-desc-input').value.trim(),
        }))
        .filter((r) => r.roleTitle && r.startDate);

      const raw = {
        locationId: fd.get('locationId') ?? '',
        name: fd.get('name') ?? '',
        slug: fd.get('slug') ?? '',
        logo: fd.get('logo') ?? '',
        currentRole: fd.get('currentRole') ?? '',
        startDate: fd.get('startDate') ?? '',
        endDate: activeToggle.checked ? '' : fd.get('endDate') ?? '',
        isCurrentlyActive: activeToggle.checked,
        summary: fd.get('summary') ?? '',
        responsibilities: String(fd.get('responsibilities') || ''),
        impactMetrics,
        roleTimeline,
        order: Number(fd.get('order') || 0),
        isActive: els.itemModalForm.elements.isActive.checked,
      };

      const check = validateSegmentPayload('organizations', raw);
      if (!check.valid) {
        els.itemModalErrors.textContent = check.errors.join(' ');
        els.itemModalErrors.hidden = false;
        return;
      }

      // Check duplicate slug among other organizations
      const dupSlug = (state.data.organizations || []).find(
        (o) => o.slug === check.data.slug && o.id !== existingItem?.id
      );
      if (dupSlug) {
        els.itemModalErrors.textContent = `Another organization already uses the URL slug "${check.data.slug}".`;
        els.itemModalErrors.hidden = false;
        return;
      }

      els.itemModalErrors.hidden = true;
      els.itemModalSubmit.disabled = true;
      const prevText = els.itemModalSubmit.textContent;
      els.itemModalSubmit.textContent = 'Saving...';

      try {
        if (existingItem) {
          const updated = await updateCollectionItem(
            'organizations',
            existingItem.id,
            raw,
            state.data.organizations,
            state.data
          );
          clearBuiltInFlags(state, 'organizations');
          state.data.organizations = state.data.organizations.map((x) =>
            x.id === existingItem.id ? { ...x, ...updated } : x
          );
          showToast('Organization updated and published.');
        } else {
          const created = await createCollectionItem(
            'organizations',
            raw,
            state.data.organizations,
            state.data
          );
          clearBuiltInFlags(state, 'organizations');
          state.data.organizations.push(created);
          showToast('Organization created and published.');
        }
        closeItemModal();
        renderWorkspace();
      } catch (err) {
        els.itemModalErrors.textContent = err.message || 'Could not save organization.';
        els.itemModalErrors.hidden = false;
        showToast('Failed to save organization.', 'error');
      } finally {
        els.itemModalSubmit.disabled = false;
        els.itemModalSubmit.textContent = prevText;
      }
    },
  };

  els.itemModal.hidden = false;
  document.getElementById('org-name')?.focus();
}

export function openActivityModal(ctx, defaultOrgId = '', existingItem = null) {
  const { state, els, esc, showToast, closeItemModal, renderWorkspace } = ctx;
  const organizations = state.data.organizations || [];
  if (organizations.length === 0) {
    showToast('Please add at least one Organization first.', 'error');
    openOrganizationModal(ctx, null);
    return;
  }

  setModalLarge(els, true);
  const selectedOrgId = existingItem?.organizationId || defaultOrgId || organizations[0]?.id || '';
  const selectedType = existingItem?.itemType || ACTIVITY_ITEM_TYPES[0];
  const orgSiblingCount = (state.data.orgActivities || []).filter(
    (a) => a.organizationId === selectedOrgId
  ).length;
  const defaultOrder = existingItem?.order ?? orgSiblingCount + 1;
  const toolsText = Array.isArray(existingItem?.toolsAndSkills)
    ? existingItem.toolsAndSkills.join(', ')
    : '';
  let imagesDraft = Array.isArray(existingItem?.images)
    ? existingItem.images.map((img) => ({ url: img.url || '', caption: img.caption || '' }))
    : [];

  els.itemModalTitle.textContent = existingItem
    ? 'Edit Portfolio / Activity Item'
    : 'Add Portfolio / Activity Item';
  els.itemModalSubmit.textContent = existingItem ? 'Save Item' : 'Publish Item';
  els.itemModalErrors.hidden = true;

  const getTabHint = (type) =>
    type === 'Design Sample'
      ? 'Auto-routes to Tab 2: Work Samples / Portfolio (Masonry Photo Grid + Lightbox).'
      : 'Auto-routes to Tab 3: Events, Courses & Achievements.';

  els.itemModalFields.innerHTML = `
    <div class="field-group">
      <label class="field-label" for="act-org">Parent Organization</label>
      <select class="field-select" id="act-org" name="organizationId" required>
        ${organizations
          .map(
            (org) =>
              `<option value="${esc(org.id)}" ${org.id === selectedOrgId ? 'selected' : ''}>${esc(org.name)}</option>`
          )
          .join('')}
      </select>
    </div>
    <div class="field-group">
      <label class="field-label" for="act-type">Item Type</label>
      <select class="field-select" id="act-type" name="itemType" required>
        ${ACTIVITY_ITEM_TYPES.map(
          (t) => `<option value="${esc(t)}" ${t === selectedType ? 'selected' : ''}>${esc(t)}</option>`
        ).join('')}
      </select>
      <span class="field-hint" id="act-type-hint">${esc(getTabHint(selectedType))}</span>
    </div>
    <div class="field-group full-span">
      <label class="field-label" for="act-title">Title</label>
      <input class="field-input" id="act-title" name="title" maxlength="160" required placeholder="e.g., Inter-Departmental Debate Championship Poster" value="${esc(existingItem?.title || '')}" />
    </div>
    <div class="field-group">
      <label class="field-label" for="act-date">Date / Period</label>
      <input class="field-input" id="act-date" name="date" maxlength="60" required placeholder="e.g., Oct 2025" value="${esc(existingItem?.date || '')}" />
    </div>
    <div class="field-group">
      <label class="field-label" for="act-livelink">Live Proof URL (optional)</label>
      <input class="field-input" id="act-livelink" name="liveLink" maxlength="500" placeholder="https://facebook.com/... or https://behance.net/..." value="${esc(existingItem?.liveLink || '')}" />
    </div>
    <div class="field-group full-span">
      <label class="field-label" for="act-desc">Description</label>
      <textarea class="field-textarea" id="act-desc" name="description" maxlength="1000" required placeholder="Context, design decisions, event impact, or takeaways...">${esc(existingItem?.description || '')}</textarea>
    </div>
    <div class="field-group full-span">
      <label class="field-label" for="act-tools">Tools &amp; Skills (comma-separated, up to 15)</label>
      <input class="field-input" id="act-tools" name="toolsAndSkills" placeholder="Canva, Photoshop, Social Media Design, Leadership" value="${esc(toolsText)}" />
    </div>

    <!-- Multi-Image Uploader & Caption Manager -->
    <div class="field-group full-span">
      <div class="repeater-header">
        <div>
          <span class="field-label">Images &amp; Gallery (up to 8 — supports vertical, square &amp; wide uncropped formats)</span>
          <span class="field-hint">Upload PNG/JPG/WebP/GIF files directly (max 3 MB each) or paste an external image URL.</span>
        </div>
        <div class="upload-actions-inline">
          <label class="btn btn-primary btn-sm upload-inline-btn">
            <i class="fa-solid fa-cloud-arrow-up" aria-hidden="true"></i>
            <span id="act-upload-label">Upload Photos</span>
            <input type="file" id="act-file-input" accept="image/png,image/jpeg,image/webp,image/gif" multiple hidden />
          </label>
          <button type="button" id="act-add-url-btn" class="btn btn-secondary btn-sm">
            <i class="fa-solid fa-link" aria-hidden="true"></i> Add Image URL
          </button>
        </div>
      </div>
      <div id="act-images-grid" class="image-manager-grid"></div>
    </div>

    <div class="field-group">
      <label class="field-label" for="act-order">Display Order</label>
      <input class="field-input" id="act-order" name="order" type="number" min="0" max="10000" value="${esc(defaultOrder)}" />
    </div>
    <div class="field-group" style="justify-content:center;gap:10px;">
      <label class="switch-wrap">
        <input type="checkbox" class="switch-input" name="isFeatured" ${existingItem?.isFeatured ? 'checked' : ''} />
        <span class="switch-track"></span>
        <span class="field-label">Pin to Top (Featured)</span>
      </label>
      <label class="switch-wrap">
        <input type="checkbox" class="switch-input" name="isActive" ${existingItem?.isActive !== false ? 'checked' : ''} />
        <span class="switch-track"></span>
        <span class="field-label">Visible on Live Site</span>
      </label>
    </div>
  `;

  // Item Type routing hint
  const typeSelect = document.getElementById('act-type');
  const typeHint = document.getElementById('act-type-hint');
  typeSelect.addEventListener('change', () => {
    typeHint.textContent = getTabHint(typeSelect.value);
  });

  // Render image cards
  const imagesGrid = document.getElementById('act-images-grid');
  const renderImageCards = () => {
    if (imagesDraft.length === 0) {
      imagesGrid.innerHTML = `<div class="image-empty-drop">No images attached yet. Upload files above or add an image URL.</div>`;
      return;
    }
    imagesGrid.innerHTML = imagesDraft
      .map((img, idx) => {
        const safePreview = sanitizeImageHref(img.url);
        return `
          <div class="image-manager-item" data-idx="${idx}">
            <div class="image-thumb-box">
              ${
                safePreview
                  ? `<img src="${esc(safePreview)}" alt="Preview ${idx + 1}" referrerpolicy="no-referrer" />`
                  : `<span class="image-thumb-placeholder"><i class="fa-regular fa-image"></i></span>`
              }
            </div>
            <div class="image-meta-inputs">
              <input type="text" class="field-input img-url-input mono" data-idx="${idx}" maxlength="500" placeholder="Image URL (/assets/... or https://...)" value="${esc(img.url)}" />
              <input type="text" class="field-input img-caption-input" data-idx="${idx}" maxlength="200" placeholder="Optional caption for Lightbox viewer..." value="${esc(img.caption)}" />
            </div>
            <button type="button" class="btn btn-ghost btn-sm danger-link remove-img-btn" data-idx="${idx}" aria-label="Remove image">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        `;
      })
      .join('');

    imagesGrid.querySelectorAll('.img-url-input').forEach((input) => {
      input.addEventListener('change', () => {
        const idx = Number(input.dataset.idx);
        imagesDraft[idx].url = input.value.trim();
        renderImageCards();
      });
    });
    imagesGrid.querySelectorAll('.img-caption-input').forEach((input) => {
      input.addEventListener('input', () => {
        const idx = Number(input.dataset.idx);
        imagesDraft[idx].caption = input.value;
      });
    });
    imagesGrid.querySelectorAll('.remove-img-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.idx);
        imagesDraft.splice(idx, 1);
        renderImageCards();
      });
    });
  };
  renderImageCards();

  // Multi-file upload handler
  const fileInput = document.getElementById('act-file-input');
  const uploadLabel = document.getElementById('act-upload-label');
  fileInput?.addEventListener('change', async () => {
    const files = Array.from(fileInput.files || []);
    if (files.length === 0) return;
    const remaining = 8 - imagesDraft.length;
    if (remaining <= 0) {
      showToast('Maximum of 8 images per item reached.', 'error');
      fileInput.value = '';
      return;
    }

    const toUpload = files.slice(0, remaining);
    uploadLabel.textContent = `Uploading 1/${toUpload.length}...`;
    let uploadedCount = 0;

    for (let i = 0; i < toUpload.length; i++) {
      uploadLabel.textContent = `Uploading ${i + 1}/${toUpload.length}...`;
      try {
        const url = await uploadPortfolioImage(toUpload[i]);
        const cleanTitle = toUpload[i].name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
        imagesDraft.push({ url, caption: cleanTitle.slice(0, 120) });
        uploadedCount++;
        renderImageCards();
      } catch (err) {
        showToast(`${toUpload[i].name}: ${err.message || 'Upload failed'}`, 'error');
      }
    }

    uploadLabel.textContent = 'Upload Photos';
    fileInput.value = '';
    if (uploadedCount > 0) {
      showToast(`${uploadedCount} ${uploadedCount === 1 ? 'image' : 'images'} uploaded.`);
    }
  });

  // Manual URL row
  document.getElementById('act-add-url-btn')?.addEventListener('click', () => {
    if (imagesDraft.length >= 8) {
      showToast('Maximum of 8 images per item reached.', 'error');
      return;
    }
    imagesDraft.push({ url: '', caption: '' });
    renderImageCards();
  });

  state.modalContext = {
    segmentKey: 'orgActivities',
    existingItem,
    customSubmit: async () => {
      // Sync latest DOM values for URL/caption before submitting
      imagesGrid.querySelectorAll('.image-manager-item').forEach((itemEl) => {
        const idx = Number(itemEl.dataset.idx);
        if (imagesDraft[idx]) {
          imagesDraft[idx].url = itemEl.querySelector('.img-url-input').value.trim();
          imagesDraft[idx].caption = itemEl.querySelector('.img-caption-input').value.trim();
        }
      });

      const fd = new FormData(els.itemModalForm);
      const raw = {
        organizationId: fd.get('organizationId') ?? '',
        title: fd.get('title') ?? '',
        itemType: fd.get('itemType') ?? ACTIVITY_ITEM_TYPES[0],
        date: fd.get('date') ?? '',
        description: fd.get('description') ?? '',
        images: imagesDraft.filter((img) => img.url.length > 0),
        toolsAndSkills: String(fd.get('toolsAndSkills') || ''),
        liveLink: fd.get('liveLink') ?? '',
        isFeatured: els.itemModalForm.elements.isFeatured.checked,
        order: Number(fd.get('order') || 0),
        isActive: els.itemModalForm.elements.isActive.checked,
      };

      const check = validateSegmentPayload('orgActivities', raw);
      if (!check.valid) {
        els.itemModalErrors.textContent = check.errors.join(' ');
        els.itemModalErrors.hidden = false;
        return;
      }

      els.itemModalErrors.hidden = true;
      els.itemModalSubmit.disabled = true;
      const prevText = els.itemModalSubmit.textContent;
      els.itemModalSubmit.textContent = 'Saving...';

      try {
        if (existingItem) {
          const updated = await updateCollectionItem(
            'orgActivities',
            existingItem.id,
            raw,
            state.data.orgActivities,
            state.data
          );
          clearBuiltInFlags(state, 'orgActivities');
          state.data.orgActivities = sortOrgActivities(
            state.data.orgActivities.map((x) => (x.id === existingItem.id ? { ...x, ...updated } : x))
          );
          showToast('Portfolio / Activity item updated.');
        } else {
          const created = await createCollectionItem(
            'orgActivities',
            raw,
            state.data.orgActivities,
            state.data
          );
          clearBuiltInFlags(state, 'orgActivities');
          state.data.orgActivities = sortOrgActivities([...state.data.orgActivities, created]);
          showToast('Portfolio / Activity item published.');
        }
        closeItemModal();
        renderWorkspace();
      } catch (err) {
        els.itemModalErrors.textContent = err.message || 'Could not save activity item.';
        els.itemModalErrors.hidden = false;
        showToast('Failed to save item.', 'error');
      } finally {
        els.itemModalSubmit.disabled = false;
        els.itemModalSubmit.textContent = prevText;
      }
    },
  };

  els.itemModal.hidden = false;
  document.getElementById('act-title')?.focus();
}

export function renderExperienceHub(ctx) {
  const { state, els, esc, showToast, openDeleteModal, renderWorkspace } = ctx;
  const hub = ensureHubState(state);
  const locations = state.data.experienceLocations || [];
  const organizations = state.data.organizations || [];
  const activities = state.data.orgActivities || [];
  const locationMap = new Map(locations.map((l) => [l.id, l]));
  const orgMap = new Map(organizations.map((o) => [o.id, o]));
  const sectionVisible = state.data.settings?.showExperience !== false;

  const orgCountByLoc = new Map();
  organizations.forEach((o) => {
    orgCountByLoc.set(o.locationId, (orgCountByLoc.get(o.locationId) || 0) + 1);
  });

  const activitiesByOrg = new Map();
  activities.forEach((act) => {
    const list = activitiesByOrg.get(act.organizationId) || [];
    list.push(act);
    activitiesByOrg.set(act.organizationId, list);
  });

  let bodyHtml = '';

  if (hub.tab === 'orgs') {
    const q = hub.search.trim().toLowerCase();
    const filteredOrgs = getOrganizationsByLocation(organizations, hub.locationFilter).filter((org) => {
      if (!q) return true;
      const locName = locationMap.get(org.locationId)?.name || '';
      return `${org.name} ${org.currentRole} ${org.summary} ${locName}`.toLowerCase().includes(q);
    });

    bodyHtml = `
      <div class="surface-panel" style="margin-bottom:18px;">
        <div class="table-toolbar">
          <div class="search-box">
            <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
            <input type="search" id="hub-org-search" class="search-input" placeholder="Search organizations or roles..." value="${esc(hub.search)}" />
          </div>
          <div class="segmented-filter" role="tablist" aria-label="Filter by place">
            <button type="button" class="filter-tab hub-loc-pill ${hub.locationFilter === 'all' ? 'active' : ''}" data-loc="all">All (${organizations.length})</button>
            ${locations
              .map(
                (loc) => `
              <button type="button" class="filter-tab hub-loc-pill ${hub.locationFilter === loc.id ? 'active' : ''}" data-loc="${esc(loc.id)}">
                ${esc(loc.name)} (${orgCountByLoc.get(loc.id) || 0})
              </button>
            `
              )
              .join('')}
          </div>
        </div>
      </div>

      ${
        filteredOrgs.length === 0
          ? `
        <div class="surface-panel empty-state">
          <h3 class="empty-title">No organizations match this filter</h3>
          <p class="empty-desc">Add a new organization or switch to another location filter.</p>
          <button type="button" class="btn btn-primary hub-add-org-btn">Add Organization</button>
        </div>
      `
          : `
        <div class="exp-org-admin-list">
          ${filteredOrgs
            .map((org) => {
              const locName = locationMap.get(org.locationId)?.name || 'Unassigned';
              const dateRange = formatOrganizationDateRange(org);
              const children = sortOrgActivities(activitiesByOrg.get(org.id) || []);
              const designCount = children.filter((c) => c.itemType === 'Design Sample').length;
              const eventCount = children.length - designCount;

              return `
                <section class="exp-org-admin-card">
                  <div class="exp-org-admin-header">
                    <div class="exp-org-admin-id">
                      <div class="exp-admin-logo">${renderOrgLogoPreview(org.logo, org.name, esc)}</div>
                      <div>
                        <div class="exp-org-title-line">
                          <h2 class="exp-org-admin-name">${esc(org.name)}</h2>
                          ${
                            org.isCurrentlyActive
                              ? '<span class="status-badge-live">Active · Present</span>'
                              : `<span class="status-badge-past">${esc(dateRange)}</span>`
                          }
                        </div>
                        <div class="exp-org-admin-sub">
                          <span>${esc(org.currentRole)}</span>
                          <span>•</span>
                          <span><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${esc(locName)}</span>
                          <span>•</span>
                          <a href="/experience/${encodeURIComponent(org.slug)}" target="_blank" rel="noopener noreferrer" class="text-link mono">/experience/${esc(org.slug)} <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>
                        </div>
                      </div>
                    </div>

                    <div class="exp-org-admin-actions">
                      <label class="switch-wrap" title="Show or hide this organization on live site">
                        <input type="checkbox" class="switch-input org-vis-toggle" data-id="${esc(org.id)}" ${org.isActive !== false ? 'checked' : ''} />
                        <span class="switch-track"></span>
                        <span class="status-text ${org.isActive !== false ? 'active' : 'hidden-state'}">${org.isActive !== false ? 'Active' : 'Hidden'}</span>
                      </label>
                      <button type="button" class="btn btn-secondary btn-sm edit-org-btn" data-id="${esc(org.id)}">Edit Org</button>
                      <button type="button" class="btn btn-ghost btn-sm danger-link delete-org-btn" data-id="${esc(org.id)}">Delete</button>
                    </div>
                  </div>

                  <div class="exp-org-admin-meta-strip">
                    <span><strong class="tabular">${(org.roleTimeline || []).length}</strong> role timeline steps</span>
                    <span><strong class="tabular">${(org.impactMetrics || []).length}</strong> impact metrics</span>
                    <span><strong class="tabular">${designCount}</strong> design samples</span>
                    <span><strong class="tabular">${eventCount}</strong> events / trainings / awards</span>
                  </div>

                  <div class="exp-nested-header">
                    <span class="exp-nested-title">Linked Works, Events &amp; Activities (${children.length})</span>
                    <button type="button" class="btn btn-primary btn-sm add-nested-activity-btn" data-org-id="${esc(org.id)}">
                      <i class="fa-solid fa-plus" aria-hidden="true"></i>
                      <span>Add Portfolio / Activity Item</span>
                    </button>
                  </div>

                  ${
                    children.length === 0
                      ? `<div class="exp-nested-empty">No works or activities linked yet. Click "+ Add Portfolio / Activity Item" above to add Design Samples, Events, Courses, or Awards.</div>`
                      : `
                    <div class="exp-nested-list">
                      ${children
                        .map((item) => {
                          const thumb = sanitizeImageHref(item.images?.[0]?.url);
                          return `
                            <div class="exp-nested-row">
                              <div class="exp-nested-left">
                                <div class="exp-nested-thumb">
                                  ${
                                    thumb
                                      ? `<img src="${esc(thumb)}" alt="${esc(item.title)}" referrerpolicy="no-referrer" />`
                                      : `<i class="fa-regular fa-file-lines" aria-hidden="true"></i>`
                                  }
                                </div>
                                <div class="exp-nested-info">
                                  <div class="exp-nested-item-title">
                                    <span>${esc(item.title)}</span>
                                    <span class="type-pill ${item.itemType === 'Design Sample' ? 'pill-design' : 'pill-event'}">${esc(item.itemType)}</span>
                                    ${item.isFeatured ? '<span class="type-pill pill-featured"><i class="fa-solid fa-thumbtack" aria-hidden="true"></i> Pinned</span>' : ''}
                                  </div>
                                  <div class="exp-nested-sub">
                                    <span>${esc(item.date)}</span>
                                    ${item.images?.length ? `<span>• ${item.images.length} photo${item.images.length > 1 ? 's' : ''}</span>` : ''}
                                    ${item.toolsAndSkills?.length ? `<span>• ${esc(item.toolsAndSkills.slice(0, 3).join(', '))}</span>` : ''}
                                  </div>
                                </div>
                              </div>
                              <div class="exp-nested-controls">
                                <button type="button" class="btn btn-ghost btn-sm pin-activity-btn ${item.isFeatured ? 'is-pinned' : ''}" data-id="${esc(item.id)}" data-featured="${item.isFeatured ? '1' : '0'}" title="${item.isFeatured ? 'Unpin from top' : 'Pin to top (Featured)'}">
                                  <i class="fa-solid fa-thumbtack" aria-hidden="true"></i>
                                </button>
                                <label class="switch-wrap" title="Toggle visibility">
                                  <input type="checkbox" class="switch-input act-vis-toggle" data-id="${esc(item.id)}" ${item.isActive !== false ? 'checked' : ''} />
                                  <span class="switch-track"></span>
                                </label>
                                <button type="button" class="btn btn-secondary btn-sm edit-act-btn" data-id="${esc(item.id)}">Edit</button>
                                <button type="button" class="btn btn-ghost btn-sm danger-link delete-act-btn" data-id="${esc(item.id)}">Delete</button>
                              </div>
                            </div>
                          `;
                        })
                        .join('')}
                    </div>
                  `
                  }
                </section>
              `;
            })
            .join('')}
        </div>
      `
      }
    `;
  } else if (hub.tab === 'locations') {
    bodyHtml = `
      <div class="surface-panel">
        <div class="panel-header">
          <h2 class="panel-title">Places / Locations (${locations.length})</h2>
          <button type="button" class="btn btn-primary btn-sm hub-add-loc-btn">
            <i class="fa-solid fa-plus" aria-hidden="true"></i> Add Location
          </button>
        </div>
        ${
          locations.length === 0
            ? `<div class="empty-state"><h3 class="empty-title">No locations yet</h3><p class="empty-desc">Add your first location tab (e.g., Metropolitan University, Sylhet, Lalabazar).</p><button type="button" class="btn btn-primary hub-add-loc-btn">Add Location</button></div>`
            : `
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Place / Location</th>
                  <th>Slug</th>
                  <th class="num-col">Organizations</th>
                  <th class="num-col">Order</th>
                  <th>Visibility</th>
                  <th class="num-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${locations
                  .map((loc) => {
                    const linkedOrgs = orgCountByLoc.get(loc.id) || 0;
                    return `
                      <tr>
                        <td>
                          <span class="cell-primary">${esc(loc.name)}</span>
                          ${loc.subtitle ? `<span class="cell-secondary">${esc(loc.subtitle)}</span>` : ''}
                        </td>
                        <td><span class="mono cell-meta">${esc(loc.slug)}</span></td>
                        <td class="num-col">${linkedOrgs}</td>
                        <td class="num-col">${Number(loc.order) || 0}</td>
                        <td>
                          <label class="switch-wrap">
                            <input type="checkbox" class="switch-input loc-vis-toggle" data-id="${esc(loc.id)}" ${loc.isActive !== false ? 'checked' : ''} />
                            <span class="switch-track"></span>
                            <span class="status-text ${loc.isActive !== false ? 'active' : 'hidden-state'}">${loc.isActive !== false ? 'Active' : 'Hidden'}</span>
                          </label>
                        </td>
                        <td class="num-col">
                          <div class="actions-cell">
                            <button type="button" class="btn btn-secondary btn-sm edit-loc-btn" data-id="${esc(loc.id)}">Edit</button>
                            <button type="button" class="btn btn-ghost btn-sm danger-link delete-loc-btn" data-id="${esc(loc.id)}">Delete</button>
                          </div>
                        </td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        `
        }
      </div>
    `;
  } else {
    // Sub-tab 3: All Works & Activities
    const q = hub.search.trim().toLowerCase();
    const filteredActs = sortOrgActivities(activities).filter((item) => {
      if (hub.itemTypeFilter !== 'all' && item.itemType !== hub.itemTypeFilter) return false;
      if (hub.statusFilter === 'active' && item.isActive === false) return false;
      if (hub.statusFilter === 'hidden' && item.isActive !== false) return false;
      if (!q) return true;
      const orgName = orgMap.get(item.organizationId)?.name || '';
      const tools = (item.toolsAndSkills || []).join(' ');
      return `${item.title} ${item.description} ${item.itemType} ${orgName} ${tools}`.toLowerCase().includes(q);
    });

    bodyHtml = `
      <div class="surface-panel">
        <div class="table-toolbar">
          <div class="search-box">
            <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
            <input type="search" id="hub-act-search" class="search-input" placeholder="Search works, events, or tools..." value="${esc(hub.search)}" />
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <select id="hub-type-filter" class="field-select" style="width:auto;min-width:170px;">
              <option value="all" ${hub.itemTypeFilter === 'all' ? 'selected' : ''}>All Item Types</option>
              ${ACTIVITY_ITEM_TYPES.map(
                (t) => `<option value="${esc(t)}" ${hub.itemTypeFilter === t ? 'selected' : ''}>${esc(t)}</option>`
              ).join('')}
            </select>
            <div class="segmented-filter">
              ${['all', 'active', 'hidden']
                .map(
                  (st) => `
                <button type="button" class="filter-tab hub-status-tab ${hub.statusFilter === st ? 'active' : ''}" data-status="${st}">
                  ${st === 'all' ? 'All' : st === 'active' ? 'Active' : 'Hidden'}
                </button>
              `
                )
                .join('')}
            </div>
          </div>
        </div>

        ${
          filteredActs.length === 0
            ? `<div class="empty-state"><h3 class="empty-title">No works or activities found</h3><p class="empty-desc">Try another filter or publish a new item.</p><button type="button" class="btn btn-primary hub-add-act-btn">Add Portfolio / Activity Item</button></div>`
            : `
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Title &amp; Organization</th>
                  <th>Type</th>
                  <th>Date</th>
                  <th class="num-col">Photos</th>
                  <th>Featured</th>
                  <th>Visibility</th>
                  <th class="num-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${filteredActs
                  .map((item) => {
                    const orgName = orgMap.get(item.organizationId)?.name || 'Unknown Org';
                    return `
                      <tr>
                        <td>
                          <span class="cell-primary">${esc(item.title)}</span>
                          <span class="cell-secondary">${esc(orgName)}</span>
                        </td>
                        <td><span class="type-pill ${item.itemType === 'Design Sample' ? 'pill-design' : 'pill-event'}">${esc(item.itemType)}</span></td>
                        <td><span class="cell-meta">${esc(item.date)}</span></td>
                        <td class="num-col">${item.images?.length || 0}</td>
                        <td>
                          <button type="button" class="btn btn-ghost btn-sm pin-activity-btn ${item.isFeatured ? 'is-pinned' : ''}" data-id="${esc(item.id)}" data-featured="${item.isFeatured ? '1' : '0'}">
                            <i class="fa-solid fa-thumbtack" aria-hidden="true"></i>
                            <span>${item.isFeatured ? 'Pinned' : 'Pin'}</span>
                          </button>
                        </td>
                        <td>
                          <label class="switch-wrap">
                            <input type="checkbox" class="switch-input act-vis-toggle" data-id="${esc(item.id)}" ${item.isActive !== false ? 'checked' : ''} />
                            <span class="switch-track"></span>
                          </label>
                        </td>
                        <td class="num-col">
                          <div class="actions-cell">
                            <button type="button" class="btn btn-secondary btn-sm edit-act-btn" data-id="${esc(item.id)}">Edit</button>
                            <button type="button" class="btn btn-ghost btn-sm danger-link delete-act-btn" data-id="${esc(item.id)}">Delete</button>
                          </div>
                        </td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        `
        }
      </div>
    `;
  }

  els.main.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Experience &amp; Organization Showcase</h1>
        <p class="page-description">Manage Places, Organizations (with Role Progression &amp; Impact Metrics), and nested Design Samples, Events, Courses &amp; Awards.</p>
      </div>
      <div class="page-actions">
        <label class="switch-wrap" title="Show or hide the Experience section on the live homepage">
          <input type="checkbox" class="switch-input" id="exp-section-vis-toggle" ${sectionVisible ? 'checked' : ''} />
          <span class="switch-track"></span>
          <span class="status-text ${sectionVisible ? 'active' : 'hidden-state'}">${sectionVisible ? 'Section Visible' : 'Section Hidden'}</span>
        </label>
        <button type="button" class="btn btn-secondary btn-sm hub-add-loc-btn">
          <i class="fa-solid fa-location-dot" aria-hidden="true"></i> Add Place
        </button>
        <button type="button" class="btn btn-primary btn-sm hub-add-org-btn">
          <i class="fa-solid fa-plus" aria-hidden="true"></i> Add Organization
        </button>
      </div>
    </div>

    <div class="exp-hub-tabs" role="tablist">
      <button type="button" class="exp-hub-tab ${hub.tab === 'orgs' ? 'active' : ''}" data-hub-tab="orgs">
        <i class="fa-solid fa-building-columns" aria-hidden="true"></i>
        <span>Organizations &amp; Works</span>
        <span class="mono">${organizations.length}</span>
      </button>
      <button type="button" class="exp-hub-tab ${hub.tab === 'locations' ? 'active' : ''}" data-hub-tab="locations">
        <i class="fa-solid fa-location-dot" aria-hidden="true"></i>
        <span>Locations Manager</span>
        <span class="mono">${locations.length}</span>
      </button>
      <button type="button" class="exp-hub-tab ${hub.tab === 'activities' ? 'active' : ''}" data-hub-tab="activities">
        <i class="fa-solid fa-images" aria-hidden="true"></i>
        <span>All Works &amp; Activities</span>
        <span class="mono">${activities.length}</span>
      </button>
    </div>

    ${bodyHtml}
  `;

  // Wire section visibility toggle
  const secToggle = document.getElementById('exp-section-vis-toggle');
  secToggle?.addEventListener('change', async () => {
    const nextVal = secToggle.checked;
    try {
      const updated = await saveSingletonSegment('settings', {
        ...state.data.settings,
        showExperience: nextVal,
      });
      state.data.settings = { ...state.data.settings, ...updated };
      renderExperienceHub(ctx);
      showToast(`Experience section ${nextVal ? 'shown' : 'hidden'} on live site.`);
    } catch (err) {
      secToggle.checked = !nextVal;
      showToast(err.message || 'Could not update section visibility.', 'error');
    }
  });

  // Wire sub-tabs
  els.main.querySelectorAll('.exp-hub-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      hub.tab = btn.dataset.hubTab;
      hub.search = '';
      renderExperienceHub(ctx);
    });
  });

  // Wire Add buttons
  els.main.querySelectorAll('.hub-add-loc-btn').forEach((b) =>
    b.addEventListener('click', () => openLocationModal(ctx, null))
  );
  els.main.querySelectorAll('.hub-add-org-btn').forEach((b) =>
    b.addEventListener('click', () => openOrganizationModal(ctx, null))
  );
  els.main.querySelectorAll('.hub-add-act-btn').forEach((b) =>
    b.addEventListener('click', () => openActivityModal(ctx, '', null))
  );
  els.main.querySelectorAll('.add-nested-activity-btn').forEach((b) =>
    b.addEventListener('click', () => openActivityModal(ctx, b.dataset.orgId, null))
  );

  // Wire search & filters
  const orgSearch = document.getElementById('hub-org-search');
  orgSearch?.addEventListener('input', (e) => {
    hub.search = e.target.value;
    renderExperienceHub(ctx);
    const next = document.getElementById('hub-org-search');
    next?.focus();
    next?.setSelectionRange(next.value.length, next.value.length);
  });

  els.main.querySelectorAll('.hub-loc-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      hub.locationFilter = pill.dataset.loc;
      renderExperienceHub(ctx);
    });
  });

  const actSearch = document.getElementById('hub-act-search');
  actSearch?.addEventListener('input', (e) => {
    hub.search = e.target.value;
    renderExperienceHub(ctx);
    const next = document.getElementById('hub-act-search');
    next?.focus();
    next?.setSelectionRange(next.value.length, next.value.length);
  });

  document.getElementById('hub-type-filter')?.addEventListener('change', (e) => {
    hub.itemTypeFilter = e.target.value;
    renderExperienceHub(ctx);
  });

  els.main.querySelectorAll('.hub-status-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      hub.statusFilter = btn.dataset.status;
      renderExperienceHub(ctx);
    });
  });

  // Wire Location edit / toggle / delete
  els.main.querySelectorAll('.edit-loc-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = locations.find((l) => l.id === btn.dataset.id);
      if (item) openLocationModal(ctx, item);
    });
  });
  els.main.querySelectorAll('.delete-loc-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = locations.find((l) => l.id === btn.dataset.id);
      if (!item) return;
      const linked = orgCountByLoc.get(item.id) || 0;
      if (linked > 0) {
        showToast(
          `Reassign or delete the ${linked} organization${linked > 1 ? 's' : ''} under "${item.name}" first.`,
          'error'
        );
        return;
      }
      openDeleteModal('experienceLocations', item);
    });
  });
  els.main.querySelectorAll('.loc-vis-toggle').forEach((input) => {
    input.addEventListener('change', async () => {
      const id = input.dataset.id;
      const nextVal = input.checked;
      input.disabled = true;
      try {
        await toggleItemVisibility('experienceLocations', id, nextVal, state.data.experienceLocations, state.data);
        clearBuiltInFlags(state, 'experienceLocations');
        state.data.experienceLocations = state.data.experienceLocations.map((x) =>
          x.id === id ? { ...x, isActive: nextVal } : x
        );
        renderExperienceHub(ctx);
        showToast(`Location marked as ${nextVal ? 'Active' : 'Hidden'}.`);
      } catch (err) {
        input.checked = !nextVal;
        input.disabled = false;
        showToast(err.message || 'Could not toggle location visibility.', 'error');
      }
    });
  });

  // Wire Organization edit / toggle / delete
  els.main.querySelectorAll('.edit-org-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = organizations.find((o) => o.id === btn.dataset.id);
      if (item) openOrganizationModal(ctx, item);
    });
  });
  els.main.querySelectorAll('.delete-org-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = organizations.find((o) => o.id === btn.dataset.id);
      if (!item) return;
      const linkedActs = (activitiesByOrg.get(item.id) || []).length;
      if (linkedActs > 0) {
        showToast(
          `Delete or move the ${linkedActs} linked work/activity item${linkedActs > 1 ? 's' : ''} before deleting "${item.name}".`,
          'error'
        );
        return;
      }
      openDeleteModal('organizations', item);
    });
  });
  els.main.querySelectorAll('.org-vis-toggle').forEach((input) => {
    input.addEventListener('change', async () => {
      const id = input.dataset.id;
      const nextVal = input.checked;
      input.disabled = true;
      try {
        await toggleItemVisibility('organizations', id, nextVal, state.data.organizations, state.data);
        clearBuiltInFlags(state, 'organizations');
        state.data.organizations = state.data.organizations.map((x) =>
          x.id === id ? { ...x, isActive: nextVal } : x
        );
        renderExperienceHub(ctx);
        showToast(`Organization marked as ${nextVal ? 'Active' : 'Hidden'}.`);
      } catch (err) {
        input.checked = !nextVal;
        input.disabled = false;
        showToast(err.message || 'Could not toggle organization visibility.', 'error');
      }
    });
  });

  // Wire Activity edit / toggle / feature pin / delete
  els.main.querySelectorAll('.edit-act-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = activities.find((a) => a.id === btn.dataset.id);
      if (item) openActivityModal(ctx, item.organizationId, item);
    });
  });
  els.main.querySelectorAll('.delete-act-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = activities.find((a) => a.id === btn.dataset.id);
      if (item) openDeleteModal('orgActivities', item);
    });
  });
  els.main.querySelectorAll('.act-vis-toggle').forEach((input) => {
    input.addEventListener('change', async () => {
      const id = input.dataset.id;
      const nextVal = input.checked;
      input.disabled = true;
      try {
        await toggleItemVisibility('orgActivities', id, nextVal, state.data.orgActivities, state.data);
        clearBuiltInFlags(state, 'orgActivities');
        state.data.orgActivities = state.data.orgActivities.map((x) =>
          x.id === id ? { ...x, isActive: nextVal } : x
        );
        renderExperienceHub(ctx);
        showToast(`Item marked as ${nextVal ? 'Active' : 'Hidden'}.`);
      } catch (err) {
        input.checked = !nextVal;
        input.disabled = false;
        showToast(err.message || 'Could not toggle item visibility.', 'error');
      }
    });
  });
  els.main.querySelectorAll('.pin-activity-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.id;
      const nextFeatured = btn.dataset.featured !== '1';
      btn.disabled = true;
      try {
        await toggleActivityFeatured(id, nextFeatured, state.data.orgActivities, state.data);
        clearBuiltInFlags(state, 'orgActivities');
        state.data.orgActivities = sortOrgActivities(
          state.data.orgActivities.map((x) => (x.id === id ? { ...x, isFeatured: nextFeatured } : x))
        );
        renderExperienceHub(ctx);
        showToast(nextFeatured ? 'Pinned to top of showcase.' : 'Unpinned from top.');
      } catch (err) {
        btn.disabled = false;
        showToast(err.message || 'Could not update featured state.', 'error');
      }
    });
  });
}
