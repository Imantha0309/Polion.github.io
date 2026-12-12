/* ===========================================
   Portfolio Maker - App Logic
   Plain JavaScript, no dependencies.
   =========================================== */
(() => {
  'use strict';

  // --------------------------------------------------
  // CONSTANTS & STATE
  // --------------------------------------------------
  const STORAGE_KEY = 'portfolioMakerDraft.v1';
  const PHOTO_MAX_DIM = 1024;      // px (stored resized)
  const PHOTO_MAX_BYTES = 2 * 1024 * 1024; // 2MB source limit before resize

  const STEPS = [
    { id: 'photo',      label: 'Photo',       eyebrow: 'Step 1',  title: 'Add a photo',                 subtitle: 'A friendly face helps people remember you. You can skip this if you prefer.' },
    { id: 'basics',     label: 'Basics',      eyebrow: 'Step 2',  title: 'Your name and role',          subtitle: 'Tell people who you are and what you do.' },
    { id: 'age',        label: 'Age',         eyebrow: 'Step 3',  title: 'Your age',                    subtitle: 'This is optional. Only include it if you want it on your portfolio.' },
    { id: 'about',      label: 'About',       eyebrow: 'Step 4',  title: 'A little about you',          subtitle: 'Write a short summary about yourself, your focus, or what you enjoy working on.' },
    { id: 'skills',     label: 'Skills',      eyebrow: 'Step 5',  title: 'Your skills',                 subtitle: 'List the tools, technologies, or strengths you want to highlight.' },
    { id: 'experience', label: 'Experience',  eyebrow: 'Step 6',  title: 'Work experience',             subtitle: 'Add the roles you want people to see. You can include as many as you like.' },
    { id: 'education',  label: 'Education',   eyebrow: 'Step 7',  title: 'Education',                   subtitle: 'Add your education, certifications, or training.' },
    { id: 'projects',   label: 'Projects',    eyebrow: 'Step 8',  title: 'Projects',                    subtitle: 'Show a few things you have built or worked on.' },
    { id: 'contact',    label: 'Contact',     eyebrow: 'Step 9',  title: 'Contact details',             subtitle: 'How should people reach you? Add only what you are comfortable sharing.' },
    { id: 'socials',    label: 'Social links',eyebrow: 'Step 10', title: 'Links & social profiles',     subtitle: 'Add links like LinkedIn, GitHub, or a personal website.' }
  ];

  function defaultData() {
    return {
      photo: '',
      name: '',
      position: '',
      age: '',
      about: '',
      skills: [],
      experience: [],
      education: [],
      projects: [],
      contact: { email: '', phone: '', location: '', website: '' },
      socials: [],
      meta: {
        skipped: {},
        selectedTemplate: 'minimal',
        lastStep: 0
      }
    };
  }

  let state = loadState();
  let currentStep = clampStep(state.meta.lastStep || 0);
  let saveTimer = null;

  // --------------------------------------------------
  // UTILITIES
  // --------------------------------------------------
  function clampStep(n) {
    const num = Number(n);
    if (!Number.isFinite(num)) return 0;
    return Math.max(0, Math.min(STEPS.length - 1, Math.round(num)));
  }

  function escapeHTML(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function uid() {
    return 'id_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }

  function getInitials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'Y'; // "You"
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function hasValue(v) {
    return String(v ?? '').trim().length > 0;
  }

  function normalizeUrl(url) {
    const raw = String(url || '').trim();
    if (!raw) return '';
    if (/^(https?:\/\/|mailto:|tel:)/i.test(raw)) return raw;
    if (/^[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(raw)) return 'https://' + raw;
    return raw;
  }

  function safeHref(url) {
    const n = normalizeUrl(url);
    if (/^(https?:\/\/|mailto:|tel:)/i.test(n)) return n;
    return '';
  }

  function displayUrl(url) {
    return String(url || '').trim().replace(/^https?:\/\//i, '').replace(/\/$/, '');
  }

  function isDataEmpty(d) {
    return !d.photo &&
      !hasValue(d.name) && !hasValue(d.position) && !hasValue(d.age) && !hasValue(d.about) &&
      d.skills.length === 0 && d.experience.length === 0 && d.education.length === 0 &&
      d.projects.length === 0 && d.socials.length === 0 &&
      !hasValue(d.contact.email) && !hasValue(d.contact.phone) &&
      !hasValue(d.contact.location) && !hasValue(d.contact.website);
  }

  function debounceSave() {
    showSaveState('saving');
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
      persistState();
      showSaveState('saved');
      refreshLivePreview();
    }, 350);
  }

  let savedLabelTimer = null;
  function showSaveState(mode) {
    const el = document.getElementById('saveIndicator');
    if (!el) return;
    el.classList.remove('is-saving', 'is-saved');
    const text = el.querySelector('.save-text');
    window.clearTimeout(savedLabelTimer);
    if (mode === 'saving') {
      el.classList.add('is-saving');
      if (text) text.textContent = 'Saving...';
    } else {
      el.classList.add('is-saved');
      if (text) text.textContent = 'Saved';
      savedLabelTimer = window.setTimeout(() => {
        if (text) text.textContent = 'Saved';
        el.classList.add('is-saved');
      }, 1200);
    }
  }

  // --------------------------------------------------
  // STORAGE
  // --------------------------------------------------
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultData();
      const parsed = JSON.parse(raw);
      return mergeState(defaultData(), parsed);
    } catch (e) {
      return defaultData();
    }
  }

  function mergeState(base, incoming) {
    if (!incoming || typeof incoming !== 'object') return base;
    const out = base;
    // primitives
    ['photo','name','position','age','about'].forEach(k => {
      if (typeof incoming[k] === 'string') out[k] = incoming[k];
    });
    // skills
    if (Array.isArray(incoming.skills)) {
      out.skills = incoming.skills
        .filter(s => typeof s === 'string')
        .map(s => s);
    }
    // experience
    if (Array.isArray(incoming.experience)) {
      out.experience = incoming.experience.filter(x => x && typeof x === 'object').map(x => ({
        id: typeof x.id === 'string' ? x.id : uid(),
        role: str(x.role), company: str(x.company),
        start: str(x.start), end: str(x.end), description: str(x.description)
      }));
    }
    // education
    if (Array.isArray(incoming.education)) {
      out.education = incoming.education.filter(x => x && typeof x === 'object').map(x => ({
        id: typeof x.id === 'string' ? x.id : uid(),
        degree: str(x.degree), school: str(x.school),
        start: str(x.start), end: str(x.end), description: str(x.description)
      }));
    }
    // projects
    if (Array.isArray(incoming.projects)) {
      out.projects = incoming.projects.filter(x => x && typeof x === 'object').map(x => ({
        id: typeof x.id === 'string' ? x.id : uid(),
        name: str(x.name), description: str(x.description), link: str(x.link)
      }));
    }
    // contact
    if (incoming.contact && typeof incoming.contact === 'object') {
      out.contact.email = str(incoming.contact.email);
      out.contact.phone = str(incoming.contact.phone);
      out.contact.location = str(incoming.contact.location);
      out.contact.website = str(incoming.contact.website);
    }
    // socials
    if (Array.isArray(incoming.socials)) {
      out.socials = incoming.socials.filter(x => x && typeof x === 'object').map(x => ({
        id: typeof x.id === 'string' ? x.id : uid(),
        label: str(x.label), url: str(x.url)
      }));
    }
    // meta
    if (incoming.meta && typeof incoming.meta === 'object') {
      if (incoming.meta.skipped && typeof incoming.meta.skipped === 'object') {
        out.meta.skipped = { ...incoming.meta.skipped };
      }
      if (typeof incoming.meta.selectedTemplate === 'string') {
        out.meta.selectedTemplate = incoming.meta.selectedTemplate;
      }
      if (typeof incoming.meta.lastStep === 'number') {
        out.meta.lastStep = clampStep(incoming.meta.lastStep);
      }
    }
    return out;
  }

  function str(v) { return typeof v === 'string' ? v : ''; }

  function persistState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // If storage is full (e.g. large photo), try without photo
      try {
        const copy = JSON.parse(JSON.stringify(state));
        copy.photo = '';
        localStorage.setItem(STORAGE_KEY, JSON.stringify(copy));
        showToastMessage('Your photo was too large to save in the draft. It will still work for this session.');
      } catch (e2) {
        // give up silently
      }
    }
  }

  function clearAllData() {
    state = defaultData();
    currentStep = 0;
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
    renderStep();
    updateWizardChrome();
    showScreen('home');
    updateResumeBanner();
    showSaveState('saved');
  }

  // --------------------------------------------------
  // SCREEN NAVIGATION
  // --------------------------------------------------
  const screens = ['home', 'wizard', 'gallery', 'preview'];

  function showScreen(name) {
    screens.forEach(s => {
      const el = document.getElementById('screen-' + s);
      if (!el) return;
      el.classList.toggle('screen-active', s === name);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (name === 'gallery') renderGallery();
    if (name === 'preview') renderPreview();
    if (name === 'wizard') {
      renderStep();
      updateWizardChrome();
      refreshLivePreview();
    }
  }

  function updateResumeBanner() {
    const banner = document.getElementById('resumeBanner');
    if (!banner) return;
    banner.classList.toggle('hidden', isDataEmpty(state));
  }

  // --------------------------------------------------
  // WIZARD
  // --------------------------------------------------
  function updateWizardChrome() {
    const total = STEPS.length;
    const idx = currentStep;
    const step = STEPS[idx];
    const pct = ((idx + 1) / total) * 100;

    const stepCount = document.getElementById('stepCount');
    if (stepCount) stepCount.textContent = `Step ${idx + 1} of ${total}`;

    const stepCurrent = document.getElementById('stepCurrent');
    const stepTotal = document.getElementById('stepTotal');
    if (stepCurrent) stepCurrent.textContent = String(idx + 1);
    if (stepTotal) stepTotal.textContent = String(total);

    const progressFill = document.getElementById('progressFill');
    if (progressFill) progressFill.style.width = pct + '%';
    const progressLabel = document.getElementById('progressLabel');
    if (progressLabel) progressLabel.textContent = step.label;
    const progressPercent = document.getElementById('progressPercent');
    if (progressPercent) progressPercent.textContent = Math.round(pct) + '%';

    const stepEyebrow = document.getElementById('stepEyebrow');
    if (stepEyebrow) stepEyebrow.textContent = `Step ${idx + 1} of ${total}`;
    document.getElementById('stepTitle').textContent = step.title;
    document.getElementById('stepSubtitle').textContent = step.subtitle;

    document.getElementById('btnBack').disabled = idx === 0;
    document.getElementById('btnBack').style.visibility = idx === 0 ? 'hidden' : 'visible';

    const nextBtn = document.getElementById('btnNext');
    if (idx === total - 1) {
      nextBtn.textContent = 'Choose template';
    } else {
      nextBtn.textContent = 'Next';
    }
  }

  function renderStep() {
    const panel = document.getElementById('stepPanel');
    const step = STEPS[currentStep];
    if (!panel || !step) return;

    const renderers = {
      photo: renderPhotoStep,
      basics: renderBasicsStep,
      age: renderAgeStep,
      about: renderAboutStep,
      skills: renderSkillsStep,
      experience: renderExperienceStep,
      education: renderEducationStep,
      projects: renderProjectsStep,
      contact: renderContactStep,
      socials: renderSocialsStep
    };

    const fn = renderers[step.id];
    panel.innerHTML = fn ? fn() : '';
    bindStepEvents(step.id);
  }

  function goToStep(index) {
    currentStep = clampStep(index);
    state.meta.lastStep = currentStep;
    debounceSave();
    renderStep();
    updateWizardChrome();
    const top = document.querySelector('.wizard-body');
    if (top) {
      const y = top.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
  }

  function nextStep() {
    markStepSkippedIfEmpty(STEPS[currentStep].id, false);
    if (currentStep < STEPS.length - 1) {
      goToStep(currentStep + 1);
    } else {
      // go to gallery
      state.meta.lastStep = currentStep;
      persistState();
      showScreen('gallery');
    }
  }

  function prevStep() {
    if (currentStep > 0) goToStep(currentStep - 1);
  }

  function skipStep() {
    markStepSkippedIfEmpty(STEPS[currentStep].id, true);
    // Also clear the data for this step when skipping? Better to keep data but mark skipped.
    // But spec says "Hide any section the user skipped". We'll mark skipped.
    // If they skip, we treat the section as skipped even if it has data? That would be confusing.
    // Better: skipping means "I don't want this section" -> mark skipped and clear that section's data.
    clearStepData(STEPS[currentStep].id);
    state.meta.skipped[STEPS[currentStep].id] = true;
    debounceSave();
    if (currentStep < STEPS.length - 1) {
      goToStep(currentStep + 1);
    } else {
      showScreen('gallery');
    }
  }

  function markStepSkippedIfEmpty(stepId, skipped) {
    if (skipped) {
      state.meta.skipped[stepId] = true;
      return;
    }
    // When user clicks Next, unmark skipped (they're choosing to include it, even if empty)
    // but if it's empty we can still mark as skipped so it hides
    const empty = isStepEmpty(stepId);
    state.meta.skipped[stepId] = empty;
  }

  function isStepEmpty(stepId) {
    switch (stepId) {
      case 'photo': return !state.photo;
      case 'basics': return !hasValue(state.name) && !hasValue(state.position);
      case 'age': return !hasValue(state.age);
      case 'about': return !hasValue(state.about);
      case 'skills': return state.skills.filter(hasValue).length === 0;
      case 'experience': return state.experience.filter(e => hasValue(e.role) || hasValue(e.company) || hasValue(e.description)).length === 0;
      case 'education': return state.education.filter(e => hasValue(e.degree) || hasValue(e.school) || hasValue(e.description)).length === 0;
      case 'projects': return state.projects.filter(p => hasValue(p.name) || hasValue(p.description) || hasValue(p.link)).length === 0;
      case 'contact': return !hasValue(state.contact.email) && !hasValue(state.contact.phone) && !hasValue(state.contact.location) && !hasValue(state.contact.website);
      case 'socials': return state.socials.filter(s => hasValue(s.label) || hasValue(s.url)).length === 0;
      default: return true;
    }
  }

  function clearStepData(stepId) {
    switch (stepId) {
      case 'photo': state.photo = ''; break;
      case 'basics': state.name = ''; state.position = ''; break;
      case 'age': state.age = ''; break;
      case 'about': state.about = ''; break;
      case 'skills': state.skills = []; break;
      case 'experience': state.experience = []; break;
      case 'education': state.education = []; break;
      case 'projects': state.projects = []; break;
      case 'contact': state.contact = { email: '', phone: '', location: '', website: '' }; break;
      case 'socials': state.socials = []; break;
    }
  }

  // --------------------------------------------------
  // STEP RENDERERS
  // --------------------------------------------------
  function renderPhotoStep() {
    const hasPhoto = !!state.photo;
    const initials = escapeHTML(getInitials(state.name));
    return `
      <div class="photo-step">
        <div class="photo-preview-wrap">
          <div class="photo-preview" id="photoPreview" aria-label="Photo preview">
            ${hasPhoto
              ? `<img src="${state.photo}" alt="Your photo">`
              : `<span class="photo-initials" id="photoInitials">${initials}</span>`
            }
          </div>
        </div>
        <div class="photo-controls">
          <p class="photo-controls-title">Profile photo</p>
          <p class="photo-controls-desc">Upload a clear photo of yourself. If you skip this, we'll show your initials instead.</p>

          <label class="dropzone dropzone-inline" id="photoDropzone" for="photoInput" tabindex="0">
            <input type="file" id="photoInput" class="sr-only" accept="image/png,image/jpeg,image/webp">
            <div class="dropzone-icon" aria-hidden="true" style="width:46px;height:46px;margin-bottom:4px;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
            </div>
            <p class="dropzone-main"><span class="dropzone-link">Choose a photo</span> or drag and drop</p>
            <p class="dropzone-sub">JPG, PNG or WEBP</p>
          </label>

          <div class="photo-btns" style="margin-top:14px;">
            ${hasPhoto ? `<button type="button" class="btn btn-secondary btn-small" id="cropPhotoBtn">Crop photo</button>` : ''}
            ${hasPhoto ? `<button type="button" class="btn btn-ghost btn-small" id="removePhotoBtn">Remove</button>` : ''}
          </div>
          <p class="field-error hidden" id="photoError" aria-live="polite"></p>
        </div>
      </div>
    `;
  }

  function renderBasicsStep() {
    return `
      <div class="field-row">
        <div class="field">
          <label class="field-label" for="fieldName">Full name</label>
          <input class="input" id="fieldName" type="text" placeholder="e.g. Alex Morgan" value="${escapeHTML(state.name)}" autocomplete="name">
        </div>
        <div class="field">
          <label class="field-label" for="fieldPosition">Professional title / position</label>
          <input class="input" id="fieldPosition" type="text" placeholder="e.g. Frontend Developer" value="${escapeHTML(state.position)}" autocomplete="organization-title">
        </div>
      </div>
    `;
  }

  function renderAgeStep() {
    return `
      <div class="field" style="max-width:260px;">
        <label class="field-label" for="fieldAge">Age <span class="optional">(optional)</span></label>
        <input class="input" id="fieldAge" type="number" min="10" max="99" placeholder="e.g. 24" value="${escapeHTML(state.age)}" inputmode="numeric">
        <span class="field-hint">You can leave this blank.</span>
      </div>
    `;
  }

  function renderAboutStep() {
    return `
      <div class="field">
        <label class="field-label" for="fieldAbout">About you</label>
        <textarea class="textarea textarea-large" id="fieldAbout" placeholder="Write a short introduction...">${escapeHTML(state.about)}</textarea>
        <span class="field-hint">A few sentences is enough. Mention what you do, what you care about, or what you're looking for.</span>
      </div>
    `;
  }

  function renderSkillsStep() {
    const items = state.skills.filter(s => hasValue(s));
    // keep state normalized for rendering but don't destroy empty drafts mid-edit
    const tags = (state.skills || []).map((skill, i) => ({ skill, i })).filter(x => hasValue(x.skill));
    return `
      <div id="skillsWrap">
        <div class="skills-tags-area" id="skillsTags">
          ${tags.map(({ skill, i }) => `
            <span class="skill-tag">
              <span>${escapeHTML(skill)}</span>
              <button type="button" class="skill-tag-remove" data-remove-skill="${i}" aria-label="Remove ${escapeHTML(skill)}">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </span>
          `).join('')}
        </div>
        <div class="skill-input-row">
          <input class="input" id="skillInput" type="text" placeholder="e.g. JavaScript" aria-label="Add a skill">
          <button type="button" class="btn btn-secondary" id="addSkillBtn">Add</button>
        </div>
        <span class="field-hint">Type a skill and press Enter. You can add as many as you like.</span>
        <p class="field-error hidden" id="skillError" aria-live="polite"></p>
      </div>
    `;
  }

  function renderExperienceStep() {
    const items = state.experience;
    return `
      <div id="experienceWrap">
        <div class="repeatable-list" id="experienceList">
          ${items.length === 0
            ? `<div class="empty-repeatable">No experience added yet. If you have work history to show, add it here.</div>`
            : items.map((item, i) => experienceItemHTML(item, i)).join('')
          }
        </div>
        <button type="button" class="add-item-btn" id="addExperienceBtn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add experience
        </button>
      </div>
    `;
  }

  function experienceItemHTML(item, i) {
    return `
      <div class="repeatable-item" data-exp-index="${i}">
        <div class="repeatable-item-header">
          <span class="repeatable-item-title">Role ${i + 1}</span>
          <button type="button" class="remove-item-btn" data-remove-exp="${i}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            Remove
          </button>
        </div>
        <div class="field-row">
          <div class="field">
            <label class="field-label" for="expRole${i}">Job title / role</label>
            <input class="input" id="expRole${i}" type="text" data-exp-field="role" data-index="${i}" value="${escapeHTML(item.role)}" placeholder="e.g. Frontend Developer">
          </div>
          <div class="field">
            <label class="field-label" for="expCompany${i}">Company</label>
            <input class="input" id="expCompany${i}" type="text" data-exp-field="company" data-index="${i}" value="${escapeHTML(item.company)}" placeholder="e.g. Studio Name">
          </div>
        </div>
        <div class="field-row">
          <div class="field">
            <label class="field-label" for="expStart${i}">Start date</label>
            <input class="input" id="expStart${i}" type="text" data-exp-field="start" data-index="${i}" value="${escapeHTML(item.start)}" placeholder="e.g. 2022">
          </div>
          <div class="field">
            <label class="field-label" for="expEnd${i}">End date</label>
            <input class="input" id="expEnd${i}" type="text" data-exp-field="end" data-index="${i}" value="${escapeHTML(item.end)}" placeholder="e.g. Present">
          </div>
        </div>
        <div class="field" style="margin-bottom:0;">
          <label class="field-label" for="expDesc${i}">Description <span class="optional">(optional)</span></label>
          <textarea class="textarea" id="expDesc${i}" data-exp-field="description" data-index="${i}" placeholder="What did you do or achieve in this role?">${escapeHTML(item.description)}</textarea>
        </div>
      </div>
    `;
  }

  function renderEducationStep() {
    const items = state.education;
    return `
      <div id="educationWrap">
        <div class="repeatable-list" id="educationList">
          ${items.length === 0
            ? `<div class="empty-repeatable">No education added yet. Add a degree, course, or certification.</div>`
            : items.map((item, i) => educationItemHTML(item, i)).join('')
          }
        </div>
        <button type="button" class="add-item-btn" id="addEducationBtn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add education
        </button>
      </div>
    `;
  }

  function educationItemHTML(item, i) {
    return `
      <div class="repeatable-item" data-edu-index="${i}">
        <div class="repeatable-item-header">
          <span class="repeatable-item-title">Education ${i + 1}</span>
          <button type="button" class="remove-item-btn" data-remove-edu="${i}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            Remove
          </button>
        </div>
        <div class="field-row">
          <div class="field">
            <label class="field-label" for="eduDegree${i}">Degree / certificate</label>
            <input class="input" id="eduDegree${i}" type="text" data-edu-field="degree" data-index="${i}" value="${escapeHTML(item.degree)}" placeholder="e.g. BSc Computer Science">
          </div>
          <div class="field">
            <label class="field-label" for="eduSchool${i}">School / institution</label>
            <input class="input" id="eduSchool${i}" type="text" data-edu-field="school" data-index="${i}" value="${escapeHTML(item.school)}" placeholder="e.g. University Name">
          </div>
        </div>
        <div class="field-row">
          <div class="field">
            <label class="field-label" for="eduStart${i}">Start date</label>
            <input class="input" id="eduStart${i}" type="text" data-edu-field="start" data-index="${i}" value="${escapeHTML(item.start)}" placeholder="e.g. 2019">
          </div>
          <div class="field">
            <label class="field-label" for="eduEnd${i}">End date</label>
            <input class="input" id="eduEnd${i}" type="text" data-edu-field="end" data-index="${i}" value="${escapeHTML(item.end)}" placeholder="e.g. 2023">
          </div>
        </div>
        <div class="field" style="margin-bottom:0;">
          <label class="field-label" for="eduDesc${i}">Description <span class="optional">(optional)</span></label>
          <textarea class="textarea" id="eduDesc${i}" data-edu-field="description" data-index="${i}" placeholder="Notes, honors, or relevant details...">${escapeHTML(item.description)}</textarea>
        </div>
      </div>
    `;
  }

  function renderProjectsStep() {
    const items = state.projects;
    return `
      <div id="projectsWrap">
        <div class="repeatable-list" id="projectsList">
          ${items.length === 0
            ? `<div class="empty-repeatable">No projects added yet. Show something you've built, designed, or contributed to.</div>`
            : items.map((item, i) => projectItemHTML(item, i)).join('')
          }
        </div>
        <button type="button" class="add-item-btn" id="addProjectBtn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add a project
        </button>
      </div>
    `;
  }

  function projectItemHTML(item, i) {
    return `
      <div class="repeatable-item" data-proj-index="${i}">
        <div class="repeatable-item-header">
          <span class="repeatable-item-title">Project ${i + 1}</span>
          <button type="button" class="remove-item-btn" data-remove-proj="${i}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            Remove
          </button>
        </div>
        <div class="field">
          <label class="field-label" for="projName${i}">Project name</label>
          <input class="input" id="projName${i}" type="text" data-proj-field="name" data-index="${i}" value="${escapeHTML(item.name)}" placeholder="e.g. My Portfolio Website">
        </div>
        <div class="field">
          <label class="field-label" for="projDesc${i}">Description</label>
          <textarea class="textarea" id="projDesc${i}" data-proj-field="description" data-index="${i}" placeholder="What is it and what did you do?">${escapeHTML(item.description)}</textarea>
        </div>
        <div class="field" style="margin-bottom:0;">
          <label class="field-label" for="projLink${i}">Link <span class="optional">(optional)</span></label>
          <input class="input" id="projLink${i}" type="url" data-proj-field="link" data-index="${i}" value="${escapeHTML(item.link)}" placeholder="https://...">
        </div>
      </div>
    `;
  }

  function renderContactStep() {
    const c = state.contact;
    return `
      <div class="field-row">
        <div class="field">
          <label class="field-label" for="contactEmail">Email</label>
          <input class="input" id="contactEmail" type="email" placeholder="you@example.com" value="${escapeHTML(c.email)}" autocomplete="email">
        </div>
        <div class="field">
          <label class="field-label" for="contactPhone">Phone <span class="optional">(optional)</span></label>
          <input class="input" id="contactPhone" type="tel" placeholder="+1 555 000 0000" value="${escapeHTML(c.phone)}" autocomplete="tel">
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label class="field-label" for="contactLocation">Location <span class="optional">(optional)</span></label>
          <input class="input" id="contactLocation" type="text" placeholder="e.g. London, UK" value="${escapeHTML(c.location)}" autocomplete="address-level2">
        </div>
        <div class="field">
          <label class="field-label" for="contactWebsite">Website <span class="optional">(optional)</span></label>
          <input class="input" id="contactWebsite" type="url" placeholder="https://yourwebsite.com" value="${escapeHTML(c.website)}" autocomplete="url">
        </div>
      </div>
    `;
  }

  function renderSocialsStep() {
    const items = state.socials;
    return `
      <div id="socialsWrap">
        <div class="repeatable-list" id="socialsList">
          ${items.length === 0
            ? `<div class="empty-repeatable">No links added yet. Add LinkedIn, GitHub, Behance, or any other profile.</div>`
            : items.map((item, i) => socialItemHTML(item, i)).join('')
          }
        </div>
        <button type="button" class="add-item-btn" id="addSocialBtn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add a link
        </button>
      </div>
    `;
  }

  function socialItemHTML(item, i) {
    return `
      <div class="repeatable-item" data-social-index="${i}">
        <div class="repeatable-item-header">
          <span class="repeatable-item-title">Link ${i + 1}</span>
          <button type="button" class="remove-item-btn" data-remove-social="${i}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            Remove
          </button>
        </div>
        <div class="field-row">
          <div class="field">
            <label class="field-label" for="socialLabel${i}">Label</label>
            <input class="input" id="socialLabel${i}" type="text" data-social-field="label" data-index="${i}" value="${escapeHTML(item.label)}" placeholder="e.g. LinkedIn">
          </div>
          <div class="field">
            <label class="field-label" for="socialUrl${i}">URL</label>
            <input class="input" id="socialUrl${i}" type="url" data-social-field="url" data-index="${i}" value="${escapeHTML(item.url)}" placeholder="https://...">
          </div>
        </div>
      </div>
    `;
  }

  // --------------------------------------------------
  // STEP EVENT BINDING
  // --------------------------------------------------
  function bindStepEvents(stepId) {
    switch (stepId) {
      case 'photo': bindPhotoEvents(); break;
      case 'basics': bindBasicsEvents(); break;
      case 'age': bindAgeEvents(); break;
      case 'about': bindAboutEvents(); break;
      case 'skills': bindSkillsEvents(); break;
      case 'experience': bindExperienceEvents(); break;
      case 'education': bindEducationEvents(); break;
      case 'projects': bindProjectsEvents(); break;
      case 'contact': bindContactEvents(); break;
      case 'socials': bindSocialsEvents(); break;
    }
  }

  function bindPhotoEvents() {
    const input = document.getElementById('photoInput');
    const removeBtn = document.getElementById('removePhotoBtn');
    const cropBtn = document.getElementById('cropPhotoBtn');
    const dropzone = document.getElementById('photoDropzone');

    if (input) input.addEventListener('change', handlePhotoUpload);
    if (removeBtn) {
      removeBtn.addEventListener('click', () => {
        state.photo = '';
        state.meta.skipped.photo = false;
        debounceSave();
        renderStep();
        refreshLivePreview();
      });
    }
    if (cropBtn) {
      cropBtn.addEventListener('click', () => {
        if (state.photo) openCropModal(state.photo);
      });
    }
    if (dropzone) {
      ['dragenter', 'dragover'].forEach(evt => {
        dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.add('dragover'); });
      });
      ['dragleave', 'drop'].forEach(evt => {
        dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.remove('dragover'); });
      });
      dropzone.addEventListener('drop', (e) => {
        const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) processPhotoFile(file);
      });
      // keyboard activation
      dropzone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          input && input.click();
        }
      });
    }
  }

  function handlePhotoUpload(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    processPhotoFile(file);
    // reset input so same file can be re-selected
    e.target.value = '';
  }

  function showPhotoError(msg) {
    const errEl = document.getElementById('photoError');
    if (!errEl) return;
    errEl.textContent = msg || '';
    errEl.classList.toggle('hidden', !msg);
  }

  function processPhotoFile(file) {
    showPhotoError('');
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      showPhotoError('Unsupported file type. Please upload a JPG, PNG, or WEBP image.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showPhotoError('This image is too large. Please choose one under 10 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => showPhotoError('Sorry, we could not read that file. Please try another image.');
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => showPhotoError('Sorry, that image could not be loaded. Please try another file.');
      img.onload = () => {
        try {
          // Open cropper with the loaded image
          openCropModal(String(reader.result), img);
        } catch (err) {
          showPhotoError('Sorry, something went wrong while processing the image.');
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function resizeImageToDataURL(img, maxDim) {
    let w = img.naturalWidth || img.width;
    let h = img.naturalHeight || img.height;
    if (!w || !h) throw new Error('Invalid image');
    const scale = Math.min(1, maxDim / Math.max(w, h));
    w = Math.round(w * scale);
    h = Math.round(h * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    // Use JPEG for smaller size; if PNG transparency mattered we'd detect, but profile photos are fine as JPEG.
    let dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    // If still very large, reduce quality
    if (dataUrl.length > 1.8 * 1024 * 1024) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.72);
    }
    return dataUrl;
  }

  // --------------------------------------------------
  // PHOTO CROP
  // --------------------------------------------------
  let cropState = null;

  function openCropModal(src, preloadedImg) {
    const modal = document.getElementById('cropModal');
    const canvas = document.getElementById('cropCanvas');
    const zoom = document.getElementById('cropZoom');
    if (!modal || !canvas) return;

    const start = (img) => {
      const size = 320;
      const baseScale = Math.max(size / img.naturalWidth, size / img.naturalHeight);
      cropState = {
        img,
        baseScale,
        zoom: 1,
        offsetX: (size - img.naturalWidth * baseScale) / 2,
        offsetY: (size - img.naturalHeight * baseScale) / 2,
        dragging: false,
        dragStartX: 0,
        dragStartY: 0,
        startOffsetX: 0,
        startOffsetY: 0,
        size
      };
      if (zoom) zoom.value = '100';
      drawCrop();
      modal.classList.remove('hidden');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
    };

    if (preloadedImg && preloadedImg.naturalWidth) {
      start(preloadedImg);
    } else {
      const img = new Image();
      img.onload = () => start(img);
      img.src = src;
    }
  }

  function closeCropModal() {
    const modal = document.getElementById('cropModal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
    cropState = null;
    if (document.getElementById('cvModal').classList.contains('hidden') && document.getElementById('confirmModal').classList.contains('hidden') && document.getElementById('mobilePreviewModal').classList.contains('hidden')) {
      document.body.classList.remove('modal-open');
    }
  }

  function drawCrop() {
    if (!cropState) return;
    const canvas = document.getElementById('cropCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { img, baseScale, zoom, offsetX, offsetY, size } = cropState;
    const scale = baseScale * zoom;
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = '#f3f4f6';
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(img, offsetX, offsetY, img.naturalWidth * scale, img.naturalHeight * scale);
  }

  function clampCropOffsets() {
    if (!cropState) return;
    const { img, baseScale, zoom, size } = cropState;
    const scale = baseScale * zoom;
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    const minX = Math.min(0, size - drawW);
    const minY = Math.min(0, size - drawH);
    cropState.offsetX = Math.max(minX, Math.min(0, cropState.offsetX));
    cropState.offsetY = Math.max(minY, Math.min(0, cropState.offsetY));
  }

  function bindCropEvents() {
    const canvas = document.getElementById('cropCanvas');
    const zoom = document.getElementById('cropZoom');
    const closeBtn = document.getElementById('cropModalClose');
    const cancelBtn = document.getElementById('cropCancelBtn');
    const applyBtn = document.getElementById('cropApplyBtn');
    const modal = document.getElementById('cropModal');

    if (closeBtn) closeBtn.addEventListener('click', closeCropModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeCropModal);
    if (modal) modal.addEventListener('click', (e) => { if (e.target === e.currentTarget) closeCropModal(); });

    if (zoom) {
      zoom.addEventListener('input', (e) => {
        if (!cropState) return;
        const newZoom = Number(e.target.value) / 100;
        // zoom toward center
        const size = cropState.size;
        const center = size / 2;
        const oldScale = cropState.baseScale * cropState.zoom;
        const newScale = cropState.baseScale * newZoom;
        const imgX = (center - cropState.offsetX) / oldScale;
        const imgY = (center - cropState.offsetY) / oldScale;
        cropState.offsetX = center - imgX * newScale;
        cropState.offsetY = center - imgY * newScale;
        cropState.zoom = newZoom;
        clampCropOffsets();
        drawCrop();
      });
    }

    if (canvas) {
      const getPoint = (e) => {
        if (e.touches && e.touches[0]) return { x: e.touches[0].clientX, y: e.touches[0].clientY };
        return { x: e.clientX, y: e.clientY };
      };
      const onDown = (e) => {
        if (!cropState) return;
        cropState.dragging = true;
        const p = getPoint(e);
        cropState.dragStartX = p.x;
        cropState.dragStartY = p.y;
        cropState.startOffsetX = cropState.offsetX;
        cropState.startOffsetY = cropState.offsetY;
        canvas.setPointerCapture && e.pointerId !== undefined && canvas.setPointerCapture(e.pointerId);
        e.preventDefault();
      };
      const onMove = (e) => {
        if (!cropState || !cropState.dragging) return;
        const p = getPoint(e);
        cropState.offsetX = cropState.startOffsetX + (p.x - cropState.dragStartX);
        cropState.offsetY = cropState.startOffsetY + (p.y - cropState.dragStartY);
        clampCropOffsets();
        drawCrop();
      };
      const onUp = () => { if (cropState) cropState.dragging = false; };

      canvas.addEventListener('pointerdown', onDown);
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerup', onUp);
      canvas.addEventListener('pointerleave', onUp);
    }

    if (applyBtn) {
      applyBtn.addEventListener('click', () => {
        if (!cropState) return;
        const out = document.createElement('canvas');
        out.width = 512;
        out.height = 512;
        const ctx = out.getContext('2d');
        const { img, baseScale, zoom, offsetX, offsetY, size } = cropState;
        const scale = baseScale * zoom;
        // Map from preview canvas coords (320) to output (512)
        const ratio = out.width / size;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, out.width, out.height);
        ctx.drawImage(img, offsetX * ratio, offsetY * ratio, img.naturalWidth * scale * ratio, img.naturalHeight * scale * ratio);
        state.photo = out.toDataURL('image/jpeg', 0.9);
        state.meta.skipped.photo = false;
        persistState();
        showSaveState('saved');
        closeCropModal();
        renderStep();
        refreshLivePreview();
      });
    }
  }

  function bindBasicsEvents() {
    const name = document.getElementById('fieldName');
    const pos = document.getElementById('fieldPosition');
    if (name) name.addEventListener('input', (e) => { state.name = e.target.value; state.meta.skipped.basics = false; debounceSave(); syncPhotoInitials(); });
    if (pos) pos.addEventListener('input', (e) => { state.position = e.target.value; state.meta.skipped.basics = false; debounceSave(); });
  }

  function syncPhotoInitials() {
    // Update initials on photo step if visible (not the case on basics step, but safe)
    const el = document.getElementById('photoInitials');
    if (el) el.textContent = getInitials(state.name);
  }

  function bindAgeEvents() {
    const age = document.getElementById('fieldAge');
    if (age) age.addEventListener('input', (e) => { state.age = e.target.value; state.meta.skipped.age = false; debounceSave(); });
  }

  function bindAboutEvents() {
    const about = document.getElementById('fieldAbout');
    if (about) about.addEventListener('input', (e) => { state.about = e.target.value; state.meta.skipped.about = false; debounceSave(); });
  }

  // ---- Skills (tags) ----
  function bindSkillsEvents() {
    const input = document.getElementById('skillInput');
    const addBtn = document.getElementById('addSkillBtn');
    const errorEl = document.getElementById('skillError');

    const showSkillError = (msg) => {
      if (!errorEl) return;
      errorEl.textContent = msg;
      errorEl.classList.toggle('hidden', !msg);
    };

    const addSkill = () => {
      if (!input) return;
      const val = input.value.trim();
      if (!val) { showSkillError('Type a skill before adding.'); input.focus(); return; }
      const exists = state.skills.some(s => s.toLowerCase() === val.toLowerCase());
      if (exists) { showSkillError('That skill is already in your list.'); input.focus(); return; }
      state.skills.push(val);
      state.meta.skipped.skills = false;
      input.value = '';
      showSkillError('');
      debounceSave();
      renderStep();
      const next = document.getElementById('skillInput');
      if (next) next.focus();
    };

    if (addBtn) addBtn.addEventListener('click', addSkill);
    if (input) {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          addSkill();
        }
        // Backspace on empty removes last tag
        if (e.key === 'Backspace' && !input.value && state.skills.length > 0) {
          state.skills.pop();
          state.meta.skipped.skills = false;
          debounceSave();
          renderStep();
          const next = document.getElementById('skillInput');
          if (next) next.focus();
        }
      });
      input.addEventListener('input', () => showSkillError(''));
    }

    document.querySelectorAll('[data-remove-skill]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const i = Number(e.currentTarget.getAttribute('data-remove-skill'));
        if (!Number.isFinite(i)) return;
        state.skills.splice(i, 1);
        debounceSave();
        renderStep();
        const next = document.getElementById('skillInput');
        if (next) next.focus();
      });
    });
  }

  // ---- Experience ----
  function bindExperienceEvents() {
    const addBtn = document.getElementById('addExperienceBtn');
    if (addBtn) addBtn.addEventListener('click', () => {
      state.experience.push({ id: uid(), role: '', company: '', start: '', end: '', description: '' });
      state.meta.skipped.experience = false;
      debounceSave();
      renderStep();
      focusLastOf('#experienceList input');
    });
    bindRepeatableInputs('[data-exp-field]', state.experience, 'experience');
    bindRemoveButtons('[data-remove-exp]', state.experience);
  }

  // ---- Education ----
  function bindEducationEvents() {
    const addBtn = document.getElementById('addEducationBtn');
    if (addBtn) addBtn.addEventListener('click', () => {
      state.education.push({ id: uid(), degree: '', school: '', start: '', end: '', description: '' });
      state.meta.skipped.education = false;
      debounceSave();
      renderStep();
      focusLastOf('#educationList input');
    });
    bindRepeatableInputs('[data-edu-field]', state.education, 'education');
    bindRemoveButtons('[data-remove-edu]', state.education);
  }

  // ---- Projects ----
  function bindProjectsEvents() {
    const addBtn = document.getElementById('addProjectBtn');
    if (addBtn) addBtn.addEventListener('click', () => {
      state.projects.push({ id: uid(), name: '', description: '', link: '' });
      state.meta.skipped.projects = false;
      debounceSave();
      renderStep();
      focusLastOf('#projectsList input');
    });
    bindRepeatableInputs('[data-proj-field]', state.projects, 'projects');
    bindRemoveButtons('[data-remove-proj]', state.projects);
  }

  // ---- Contact ----
  function bindContactEvents() {
    const map = {
      contactEmail: 'email',
      contactPhone: 'phone',
      contactLocation: 'location',
      contactWebsite: 'website'
    };
    Object.keys(map).forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', (e) => {
        state.contact[map[id]] = e.target.value;
        state.meta.skipped.contact = false;
        debounceSave();
      });
    });
  }

  // ---- Socials ----
  function bindSocialsEvents() {
    const addBtn = document.getElementById('addSocialBtn');
    if (addBtn) addBtn.addEventListener('click', () => {
      state.socials.push({ id: uid(), label: '', url: '' });
      state.meta.skipped.socials = false;
      debounceSave();
      renderStep();
      focusLastOf('#socialsList input');
    });
    bindRepeatableInputs('[data-social-field]', state.socials, 'socials');
    bindRemoveButtons('[data-remove-social]', state.socials);
  }

  // Generic helpers for repeatable items
  function bindRepeatableInputs(selector, arr, stepKey) {
    document.querySelectorAll(selector).forEach(el => {
      const handler = (e) => {
        const i = Number(e.target.getAttribute('data-index'));
        const field = e.target.getAttribute(selector.replace('[','').replace(']','')); // not used
        // get field name from the specific attribute
        const attrName = selector.slice(1, -1); // e.g. data-exp-field
        const fieldName = e.target.getAttribute(attrName);
        if (!Number.isFinite(i) || !arr[i] || !fieldName) return;
        arr[i][fieldName] = e.target.value;
        state.meta.skipped[stepKey] = false;
        debounceSave();
      };
      el.addEventListener('input', handler);
    });
  }

  function bindRemoveButtons(selector, arr) {
    document.querySelectorAll(selector).forEach(btn => {
      btn.addEventListener('click', (e) => {
        const attr = selector.slice(1, -1); // data-remove-exp
        const i = Number(e.currentTarget.getAttribute(attr));
        if (!Number.isFinite(i)) return;
        arr.splice(i, 1);
        debounceSave();
        renderStep();
      });
    });
  }

  function focusLastOf(selector) {
    const items = document.querySelectorAll(selector);
    if (items.length) items[items.length - 1].focus();
  }

  // --------------------------------------------------
  // TEMPLATES / GALLERY
  // --------------------------------------------------
  function getTemplates() {
    const reg = window.PortfolioTemplates || {};
    // Fixed order for display
    const order = ['minimal', 'dark-developer', 'creative'];
    const list = [];
    order.forEach(id => { if (reg[id]) list.push({ id, ...reg[id] }); });
    // Include any other registered templates
    Object.keys(reg).forEach(id => {
      if (!order.includes(id)) list.push({ id, ...reg[id] });
    });
    return list;
  }

  function getTemplateById(id) {
    const reg = window.PortfolioTemplates || {};
    if (reg[id]) return { id, ...reg[id] };
    // fallback to first available
    const all = getTemplates();
    return all[0] || null;
  }

  function getSelectedTemplate() {
    return getTemplateById(state.meta.selectedTemplate) || getTemplateById('minimal');
  }

  function renderGallery() {
    const grid = document.getElementById('templateGrid');
    if (!grid) return;
    const templates = getTemplates();
    const selectedId = (getSelectedTemplate() || {}).id;

    grid.innerHTML = templates.map(t => {
      const isSelected = t.id === selectedId;
      const desc = escapeHTML(t.description || '');
      const name = escapeHTML(t.name || t.id);
      const badge = isSelected
        ? '<span class="template-card-badge">Selected</span>'
        : '<span class="template-card-badge muted">Template</span>';
      return `
        <div class="template-card ${isSelected ? 'is-selected' : ''}" data-template-id="${escapeHTML(t.id)}" tabindex="0" role="button" aria-label="Select ${name} template" aria-pressed="${isSelected ? 'true' : 'false'}">
          <div class="template-thumb">
            <iframe title="${name} preview" loading="lazy" sandbox="allow-same-origin" data-thumb-iframe="${escapeHTML(t.id)}"></iframe>
          </div>
          <div class="template-card-body">
            <div>
              <p class="template-card-name">${name}</p>
              <p class="template-card-desc">${desc}</p>
            </div>
            ${badge}
          </div>
          <div class="template-card-actions">
            <button type="button" class="btn ${isSelected ? 'btn-primary' : 'btn-secondary'}" data-use-template="${escapeHTML(t.id)}">
              ${isSelected ? 'Preview this design' : 'Use this design'}
            </button>
          </div>
        </div>
      `;
    }).join('');

    // Render thumbnails
    templates.forEach(t => {
      const iframe = grid.querySelector(`[data-thumb-iframe="${CSS.escape(t.id)}"]`);
      if (!iframe) return;
      try {
        const html = t.render(buildTemplateData());
        iframe.srcdoc = html;
      } catch (err) {
        console.error('Template render error:', t.id, err);
      }
    });

    // Bind events
    grid.querySelectorAll('[data-use-template]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = e.currentTarget.getAttribute('data-use-template');
        selectTemplate(id);
      });
    });
    grid.querySelectorAll('.template-card[data-template-id]').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-use-template]')) return;
        const id = card.getAttribute('data-template-id');
        selectTemplate(id);
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectTemplate(card.getAttribute('data-template-id'));
        }
      });
    });
  }

  function selectTemplate(id) {
    const t = getTemplateById(id);
    if (!t) return;
    state.meta.selectedTemplate = t.id;
    persistState();
    refreshLivePreview();
    showScreen('preview');
  }

  // --------------------------------------------------
  // LIVE PREVIEW (editor split view)
  // --------------------------------------------------
  let livePreviewMode = 'desktop';

  function refreshLivePreview() {
    const iframe = document.getElementById('livePreviewIframe');
    const mobileIframe = document.getElementById('mobilePreviewIframe');
    const t = getSelectedTemplate();
    if (!t) return;
    let html = '';
    try {
      html = t.render(buildTemplateData());
    } catch (e) {
      console.error('Live preview render error', e);
      return;
    }
    if (iframe) iframe.srcdoc = html;
    if (mobileIframe) mobileIframe.srcdoc = html;

    const nameEl = document.getElementById('livePreviewTemplateName');
    if (nameEl) nameEl.textContent = (t.name || 'Template') + ' template';
  }

  function applyLivePreviewMode(mode) {
    livePreviewMode = mode;
    const wrap = document.getElementById('livePreviewFrameWrap');
    const btnD = document.getElementById('btnLiveDesktop');
    const btnM = document.getElementById('btnLiveMobile');
    if (wrap) {
      wrap.classList.toggle('preview-mobile', mode === 'mobile');
      wrap.classList.toggle('preview-desktop', mode !== 'mobile');
    }
    if (btnD) { btnD.classList.toggle('active', mode !== 'mobile'); btnD.setAttribute('aria-pressed', String(mode !== 'mobile')); }
    if (btnM) { btnM.classList.toggle('active', mode === 'mobile'); btnM.setAttribute('aria-pressed', String(mode === 'mobile')); }
  }

  function openMobilePreview() {
    refreshLivePreview();
    const modal = document.getElementById('mobilePreviewModal');
    if (!modal) return;
    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  }
  function closeMobilePreview() {
    const modal = document.getElementById('mobilePreviewModal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
    if (document.getElementById('cvModal').classList.contains('hidden') && document.getElementById('confirmModal').classList.contains('hidden') && document.getElementById('cropModal').classList.contains('hidden')) {
      document.body.classList.remove('modal-open');
    }
  }

  // --------------------------------------------------
  // PREVIEW
  // --------------------------------------------------
  function renderPreview() {
    const t = getSelectedTemplate();
    if (!t) return;

    document.getElementById('previewTemplateName').textContent = t.name || 'Template';
    document.getElementById('chromeTitle').textContent = (slugify(state.name) || 'portfolio') + '.html';

    const iframe = document.getElementById('previewIframe');
    const html = t.render(buildTemplateData());
    iframe.srcdoc = html;

    applyPreviewMode(state._previewMode || 'desktop');
  }

  function applyPreviewMode(mode) {
    state._previewMode = mode; // transient, not persisted
    const wrap = document.getElementById('previewFrameWrap');
    const btnDesktop = document.getElementById('btnDesktop');
    const btnMobile = document.getElementById('btnMobile');
    if (!wrap) return;

    const isMobile = mode === 'mobile';
    wrap.classList.toggle('preview-mobile', isMobile);
    wrap.classList.toggle('preview-desktop', !isMobile);

    btnDesktop.classList.toggle('active', !isMobile);
    btnMobile.classList.toggle('active', isMobile);
    btnDesktop.setAttribute('aria-pressed', String(!isMobile));
    btnMobile.setAttribute('aria-pressed', String(isMobile));
  }

  // Build a clean data object for templates (no meta, trimmed, filtered empties where appropriate)
  function buildTemplateData() {
    const d = state;
    const clean = {
      photo: d.photo || '',
      name: str(d.name).trim(),
      position: str(d.position).trim(),
      age: str(d.age).trim(),
      about: str(d.about).trim(),
      skills: (d.skills || []).map(s => str(s).trim()).filter(Boolean),
      experience: (d.experience || []).map(x => ({
        role: str(x.role).trim(),
        company: str(x.company).trim(),
        start: str(x.start).trim(),
        end: str(x.end).trim(),
        description: str(x.description).trim()
      })).filter(x => x.role || x.company || x.description || x.start || x.end),
      education: (d.education || []).map(x => ({
        degree: str(x.degree).trim(),
        school: str(x.school).trim(),
        start: str(x.start).trim(),
        end: str(x.end).trim(),
        description: str(x.description).trim()
      })).filter(x => x.degree || x.school || x.description || x.start || x.end),
      projects: (d.projects || []).map(x => ({
        name: str(x.name).trim(),
        description: str(x.description).trim(),
        link: str(x.link).trim()
      })).filter(x => x.name || x.description || x.link),
      contact: {
        email: str(d.contact.email).trim(),
        phone: str(d.contact.phone).trim(),
        location: str(d.contact.location).trim(),
        website: str(d.contact.website).trim()
      },
      socials: (d.socials || []).map(x => ({
        label: str(x.label).trim(),
        url: str(x.url).trim()
      })).filter(x => x.label || x.url),
      // Flags for skipped sections (template can also check emptiness)
      skipped: { ...(d.meta.skipped || {}) }
    };
    return clean;
  }

  function slugify(name) {
    return String(name || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40);
  }

  // --------------------------------------------------
  // DOWNLOAD
  // --------------------------------------------------
  function downloadPortfolio() {
    const t = getSelectedTemplate();
    if (!t) return;
    const html = t.render(buildTemplateData());
    const filename = (slugify(state.name) || 'my-portfolio') + '-portfolio.html';

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // --------------------------------------------------
  // CV MODAL (Stage 3 placeholder - wired in Stage 3)
  // --------------------------------------------------
  function openCvModal() {
    const modal = document.getElementById('cvModal');
    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    resetCvModal();
  }

  function closeCvModal() {
    const modal = document.getElementById('cvModal');
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  function resetCvModal() {
    const input = document.getElementById('cvFileInput');
    const name = document.getElementById('uploadFileName');
    const status = document.getElementById('uploadStatus');
    const parseBtn = document.getElementById('cvParseBtn');
    if (input) input.value = '';
    if (name) name.textContent = '';
    if (status) { status.textContent = ''; status.className = 'status-msg'; }
    if (parseBtn) { parseBtn.disabled = true; parseBtn.textContent = 'Read my CV'; }
  }

  function handleCvFileSelected() {
    const input = document.getElementById('cvFileInput');
    const name = document.getElementById('uploadFileName');
    const parseBtn = document.getElementById('cvParseBtn');
    const status = document.getElementById('uploadStatus');
    const file = input.files && input.files[0];
    if (!file) {
      name.textContent = '';
      parseBtn.disabled = true;
      return;
    }
    const ext = file.name.split('.').pop().toLowerCase();
    const allowed = ['pdf', 'docx'];
    if (!allowed.includes(ext)) {
      name.textContent = file.name;
      parseBtn.disabled = true;
      status.textContent = 'Unsupported file type. Please upload a PDF or DOCX file.';
      status.className = 'status-msg error';
      input.value = '';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      name.textContent = file.name;
      parseBtn.disabled = true;
      status.textContent = 'This file is too large. Please upload a file under 10 MB.';
      status.className = 'status-msg error';
      input.value = '';
      return;
    }
    name.textContent = file.name;
    parseBtn.disabled = false;
    status.textContent = '';
    status.className = 'status-msg';
  }

  function handleCvParse() {
    // Stage 1: CV parsing is implemented in Stage 3.
    // We keep the UI ready and give a clear, friendly message.
    const status = document.getElementById('uploadStatus');
    const parseBtn = document.getElementById('cvParseBtn');
    const input = document.getElementById('cvFileInput');
    const file = input.files && input.files[0];

    if (!file) {
      status.textContent = 'Please choose a PDF or DOCX file first.';
      status.className = 'status-msg error';
      return;
    }

    // If cv-parser.js (Stage 3) is loaded, use it.
    if (window.PortfolioCVParser && typeof window.PortfolioCVParser.parseFile === 'function') {
      parseBtn.disabled = true;
      parseBtn.textContent = 'Reading...';
      status.textContent = 'Reading your CV. This happens in your browser.';
      status.className = 'status-msg';

      window.PortfolioCVParser.parseFile(file)
        .then(result => {
          applyCvResult(result);
          status.textContent = 'Done! Your form has been pre-filled. Review and adjust anything you like.';
          status.className = 'status-msg success';
          parseBtn.textContent = 'Read my CV';
          parseBtn.disabled = false;
          setTimeout(() => {
            closeCvModal();
            currentStep = 0;
            showScreen('wizard');
            renderStep();
            updateWizardChrome();
            refreshLivePreview();
          }, 900);
        })
        .catch(err => {
          console.error('CV parse error:', err);
          status.textContent = (err && err.message) ? err.message : 'Sorry, we could not read this file. You can still fill in the form manually.';
          status.className = 'status-msg error';
          parseBtn.textContent = 'Read my CV';
          parseBtn.disabled = false;
        });
      return;
    }

    // Stage 1 fallback message
    status.textContent = 'CV import will be added in Stage 3. For now, please choose "Fill in manually" â€” it only takes a few minutes.';
    status.className = 'status-msg';
  }

  function applyCvResult(result) {
    if (!result || typeof result !== 'object') return;
    // Only fill empty fields so we don't overwrite user input
    const fill = (key, val) => {
      if (!hasValue(state[key]) && hasValue(val)) state[key] = String(val);
    };
    fill('name', result.name);
    fill('position', result.position);
    fill('age', result.age);
    fill('about', result.about);

    if (Array.isArray(result.skills) && result.skills.length && state.skills.length === 0) {
      state.skills = result.skills.filter(hasValue).map(s => String(s));
    }
    if (Array.isArray(result.experience) && result.experience.length && state.experience.length === 0) {
      state.experience = result.experience.map(x => ({
        id: uid(),
        role: str(x.role), company: str(x.company),
        start: str(x.start), end: str(x.end), description: str(x.description)
      }));
    }
    if (Array.isArray(result.education) && result.education.length && state.education.length === 0) {
      state.education = result.education.map(x => ({
        id: uid(),
        degree: str(x.degree), school: str(x.school),
        start: str(x.start), end: str(x.end), description: str(x.description)
      }));
    }
    if (Array.isArray(result.projects) && result.projects.length && state.projects.length === 0) {
      state.projects = result.projects.map(x => ({
        id: uid(),
        name: str(x.name), description: str(x.description), link: str(x.link)
      }));
    }
    if (result.contact && typeof result.contact === 'object') {
      if (!hasValue(state.contact.email) && hasValue(result.contact.email)) state.contact.email = str(result.contact.email);
      if (!hasValue(state.contact.phone) && hasValue(result.contact.phone)) state.contact.phone = str(result.contact.phone);
      if (!hasValue(state.contact.location) && hasValue(result.contact.location)) state.contact.location = str(result.contact.location);
      if (!hasValue(state.contact.website) && hasValue(result.contact.website)) state.contact.website = str(result.contact.website);
    }
    if (Array.isArray(result.socials) && result.socials.length && state.socials.length === 0) {
      state.socials = result.socials.map(x => ({ id: uid(), label: str(x.label), url: str(x.url) }));
    }

    // Un-skip sections that now have content (so preview shows them)
    if (state.photo) state.meta.skipped.photo = false;
    if (hasValue(state.name) || hasValue(state.position)) state.meta.skipped.basics = false;
    if (hasValue(state.age)) state.meta.skipped.age = false;
    if (hasValue(state.about)) state.meta.skipped.about = false;
    if (state.skills.length) state.meta.skipped.skills = false;
    if (state.experience.length) state.meta.skipped.experience = false;
    if (state.education.length) state.meta.skipped.education = false;
    if (state.projects.length) state.meta.skipped.projects = false;
    if (hasValue(state.contact.email) || hasValue(state.contact.phone) || hasValue(state.contact.location) || hasValue(state.contact.website)) state.meta.skipped.contact = false;
    if (state.socials.length) state.meta.skipped.socials = false;

    persistState();
  }

  // --------------------------------------------------
  // CONFIRM MODAL (Clear data)
  // --------------------------------------------------
  function openConfirmModal() {
    const modal = document.getElementById('confirmModal');
    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  }
  function closeConfirmModal() {
    const modal = document.getElementById('confirmModal');
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
    // only remove modal-open if cv modal is also hidden
    const cvOpen = !document.getElementById('cvModal').classList.contains('hidden');
    if (!cvOpen) document.body.classList.remove('modal-open');
  }

  // --------------------------------------------------
  // SMALL TOAST MESSAGE (inline, non-blocking)
  // --------------------------------------------------
  function showToastMessage(msg) {
    // Simple non-blocking notice using the save indicator area
    const el = document.getElementById('saveIndicator');
    if (!el) return;
    const text = el.querySelector('.save-text');
    if (!text) return;
    const prev = text.textContent;
    text.textContent = msg;
    setTimeout(() => { text.textContent = prev; }, 4000);
  }

  // --------------------------------------------------
  // GLOBAL EVENT WIRING
  // --------------------------------------------------
  function bindGlobalEvents() {
    // Brand/home
    document.getElementById('brandHome').addEventListener('click', () => {
      showScreen('home');
      updateResumeBanner();
    });

    // Home actions
    document.getElementById('btnManual').addEventListener('click', () => {
      showScreen('wizard');
      renderStep();
      updateWizardChrome();
    });
    document.getElementById('btnUploadCv').addEventListener('click', openCvModal);

    document.getElementById('resumeDraftBtn').addEventListener('click', () => {
      showScreen('wizard');
      renderStep();
      updateWizardChrome();
    });

    // Clear data
    document.getElementById('clearDataBtn').addEventListener('click', openConfirmModal);
    document.getElementById('confirmCancel').addEventListener('click', closeConfirmModal);
    document.getElementById('confirmOk').addEventListener('click', () => {
      closeConfirmModal();
      clearAllData();
    });

    // Wizard nav
    document.getElementById('wizardBackHome').addEventListener('click', () => {
      showScreen('home');
      updateResumeBanner();
    });
    document.getElementById('btnBack').addEventListener('click', prevStep);
    document.getElementById('btnNext').addEventListener('click', nextStep);
    document.getElementById('btnSkip').addEventListener('click', skipStep);

    // Gallery
    document.getElementById('galleryBack').addEventListener('click', () => {
      showScreen('wizard');
      renderStep();
      updateWizardChrome();
      refreshLivePreview();
    });

    // Live preview (editor)
    const btnLiveDesktop = document.getElementById('btnLiveDesktop');
    const btnLiveMobile = document.getElementById('btnLiveMobile');
    if (btnLiveDesktop) btnLiveDesktop.addEventListener('click', () => applyLivePreviewMode('desktop'));
    if (btnLiveMobile) btnLiveMobile.addEventListener('click', () => applyLivePreviewMode('mobile'));

    const mobilePreviewFab = document.getElementById('mobilePreviewFab');
    if (mobilePreviewFab) mobilePreviewFab.addEventListener('click', openMobilePreview);
    const mobilePreviewClose = document.getElementById('mobilePreviewClose');
    if (mobilePreviewClose) mobilePreviewClose.addEventListener('click', closeMobilePreview);
    const mobilePreviewModal = document.getElementById('mobilePreviewModal');
    if (mobilePreviewModal) mobilePreviewModal.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeMobilePreview();
    });

    // Preview
    const previewEditBtn = document.getElementById('previewEditBtn');
    if (previewEditBtn) previewEditBtn.addEventListener('click', () => {
      showScreen('wizard');
      renderStep();
      updateWizardChrome();
    });
    const previewChangeTemplateBtn = document.getElementById('previewChangeTemplateBtn');
    if (previewChangeTemplateBtn) previewChangeTemplateBtn.addEventListener('click', () => {
      showScreen('gallery');
    });
    document.getElementById('btnDesktop').addEventListener('click', () => applyPreviewMode('desktop'));
    document.getElementById('btnMobile').addEventListener('click', () => applyPreviewMode('mobile'));
    document.getElementById('btnDownload').addEventListener('click', downloadPortfolio);

    // CV modal
    document.getElementById('cvModalClose').addEventListener('click', closeCvModal);
    document.getElementById('cvCancelBtn').addEventListener('click', closeCvModal);
    document.getElementById('cvFileInput').addEventListener('change', handleCvFileSelected);
    document.getElementById('cvParseBtn').addEventListener('click', handleCvParse);

    // Click outside modal to close
    document.getElementById('cvModal').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeCvModal();
    });
    document.getElementById('confirmModal').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeConfirmModal();
    });

    // Escape closes modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!document.getElementById('confirmModal').classList.contains('hidden')) { closeConfirmModal(); return; }
        if (!document.getElementById('cropModal').classList.contains('hidden')) { closeCropModal(); return; }
        const mobilePrev = document.getElementById('mobilePreviewModal');
        if (mobilePrev && !mobilePrev.classList.contains('hidden')) { closeMobilePreview(); return; }
        if (!document.getElementById('cvModal').classList.contains('hidden')) { closeCvModal(); return; }
      }
    });

    // Crop modal
    bindCropEvents();

    // Drag and drop for CV upload
    const drop = document.getElementById('uploadDrop');
    if (drop) {
      ['dragenter', 'dragover'].forEach(evt => {
        drop.addEventListener(evt, (e) => { e.preventDefault(); drop.classList.add('dragover'); });
      });
      ['dragleave', 'drop'].forEach(evt => {
        drop.addEventListener(evt, (e) => { e.preventDefault(); drop.classList.remove('dragover'); });
      });
      drop.addEventListener('drop', (e) => {
        const files = e.dataTransfer && e.dataTransfer.files;
        if (files && files[0]) {
          const input = document.getElementById('cvFileInput');
          input.files = files;
          handleCvFileSelected();
        }
      });
    }
  }

  // --------------------------------------------------
  // INIT
  // --------------------------------------------------
  function init() {
    bindGlobalEvents();
    updateResumeBanner();
    showSaveState('saved');

    // If there's saved data, show resume banner (already done). Stay on home.
    // Render wizard so it's ready when user navigates.
    renderStep();
    updateWizardChrome();
    applyLivePreviewMode('desktop');
    refreshLivePreview();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();


