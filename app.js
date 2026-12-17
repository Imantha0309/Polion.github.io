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
  const DB_NAME = 'portfolio-maker';
  const DB_STORE = 'drafts';
  const DB_KEY = 'current';
  let saveSeq = 0;
  const PHOTO_MAX_DIM = 1024;      // px (stored resized)
  const PHOTO_MAX_BYTES = 2 * 1024 * 1024; // 2MB source limit before resize
  const IMAGE_MAX_DIM = 1200;      // px (project screenshots)
  const IMAGE_MAX_BYTES = 5 * 1024 * 1024; // 5MB source limit before resize
  const LOGO_MAX_DIM = 600;        // px (client logos)
  const CV_MAX_BYTES = 2 * 1024 * 1024; // keep embedded CVs storage-safe

  const STEPS = [
    { id: 'basics',     label: 'Basics',      eyebrow: 'Step 1',  title: 'Your basics',                subtitle: 'Start with the essentials. Only your name is needed.' },
    { id: 'photo',      label: 'Photo',       eyebrow: 'Step 2',  title: 'Add a photo',                 subtitle: 'Optional. If you skip it, templates will show your initials.' },
    { id: 'about',      label: 'About',       eyebrow: 'Step 3',  title: 'A little about you',          subtitle: 'Write a short summary people can scan quickly.' },
    { id: 'skills',     label: 'Skills',      eyebrow: 'Step 4',  title: 'Your skills',                 subtitle: 'Add tools, strengths, or technologies.' },
    { id: 'experience', label: 'Experience',  eyebrow: 'Step 5',  title: 'Work experience',             subtitle: 'Add roles you want people to see.' },
    { id: 'education',  label: 'Education',   eyebrow: 'Step 6',  title: 'Education',                   subtitle: 'Add schools, degrees, or training.' },
    { id: 'projects',   label: 'Projects',    eyebrow: 'Step 7',  title: 'Projects',                    subtitle: 'Show work you have built or contributed to.' },
    { id: 'extras',     label: 'Extras',      eyebrow: 'Step 8',  title: 'Optional extras',             subtitle: 'Certificates, languages, services, stats, or logos. Add only what you want.' },
    { id: 'contact',    label: 'Contact',     eyebrow: 'Step 9',  title: 'Contact details',             subtitle: 'Share only what you are comfortable making public.' },
    { id: 'socials',    label: 'Social links',eyebrow: 'Step 10', title: 'Links & social profiles',     subtitle: 'Add links like LinkedIn, GitHub, or a personal website.' }
  ];

  function defaultData() {
    return {
      name: '',
      handle: '',
      pronouns: '',
      age: '',
      ageVisible: false,
      position: '',
      roles: [],
      headline: '',
      intro: '',
      about: '',
      location: '',
      available: false,
      photo: '',
      cv: { data: '', name: '', type: '', included: false },
      contact: { email: '', phone: '', address: '', addressVisible: false },
      socials: { linkedin: '', github: '', instagram: '', telegram: '', website: '' },
      skills: [],
      experience: [],
      education: [],
      projects: [],
      certifications: [],
      languages: [],
      services: [],
      stats: [],
      clientsText: '',
      logos: [],
      // legacy/compat fields kept for existing templates/UI
      availability: '',
      heroButtons: [{ label: '', url: '' }, { label: '', url: '' }],
      clientLogos: [],
      meta: {
        skipped: {},
        selectedTemplate: 'sunny',
        lastStep: 0,
        motion: true,
        motionToggled: false
      }
    };
  }

  let state = defaultData();
  let currentStep = 0;
  let saveTimer = null;
  let storageReady = false;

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

  function safeDataUrl(value, allowedTypes) {
    const raw = String(value || '').trim();
    if (!/^data:/i.test(raw)) return '';
    const match = raw.match(/^data:([^;,]+)(?:;[^,]*)?,/i);
    if (!match) return '';
    const type = match[1].toLowerCase();
    const allowed = Array.isArray(allowedTypes) ? allowedTypes.map(t => String(t).toLowerCase()) : [];
    return allowed.includes(type) ? raw : '';
  }

  function cleanStringList(value) {
    if (!Array.isArray(value)) return [];
    const seen = new Set();
    return value
      .map(v => str(v).trim())
      .filter(v => {
        if (!v) return false;
        const key = v.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
  }

  function parseTagInput(value) {
    return cleanStringList(String(value || '').split(/[\n,]+/));
  }

  function parsePointInput(value) {
    const seen = new Set();
    return String(value || '')
      .split(/\r?\n/)
      .map(line => line.replace(/^\s*(?:[-*•●▪◦]+)\s*/, '').trim())
      .filter(line => {
        if (!line) return false;
        const key = line.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
  }

  function displayUrl(url) {
    return String(url || '').trim().replace(/^https?:\/\//i, '').replace(/\/$/, '');
  }

  function isDataEmpty(d) {
    if (!d || typeof d !== 'object') return true;
    const hasSocial = d.socials && typeof d.socials === 'object' && Object.values(d.socials).some(hasValue);
    const hasList = (arr) => Array.isArray(arr) && arr.some(item => {
      if (!item) return false;
      if (typeof item === 'string') return hasValue(item);
      if (typeof item === 'object') return Object.values(item).some(v => {
        if (Array.isArray(v)) return v.some(hasValue);
        if (typeof v === 'object' && v) return Object.values(v).some(hasValue);
        return hasValue(v);
      });
      return false;
    });
    return !hasValue(d.photo) &&
      !hasValue(d.name) && !hasValue(d.handle) && !hasValue(d.pronouns) && !hasValue(d.age) &&
      !hasValue(d.position) && !hasList(d.roles) && !hasValue(d.headline) && !hasValue(d.intro) &&
      !hasValue(d.about) && !hasValue(d.location) && !d.available &&
      !(d.cv && hasValue(d.cv.data)) &&
      !(d.contact && (hasValue(d.contact.email) || hasValue(d.contact.phone) || hasValue(d.contact.address))) &&
      !hasSocial &&
      !hasList(d.skills) && !hasList(d.experience) && !hasList(d.education) && !hasList(d.projects) &&
      !hasList(d.certifications) && !hasList(d.languages) && !hasList(d.services) && !hasList(d.stats) && !hasList(d.logos) &&
      !hasValue(d.clientsText);
  }

  function debounceSave() {
    if (!storageReady) return;
    showSaveState('saving');
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(async () => {
      await persistState();
      showSaveState('saved');
      refreshLivePreview();
    }, 350);
  }

  let savedLabelTimer = null;
  function showSaveState(mode) {
    const el = document.getElementById('saveIndicator');
    if (!el) return;
    el.classList.remove('is-saving', 'is-saved', 'is-error');
    const text = el.querySelector('.save-text');
    window.clearTimeout(savedLabelTimer);
    if (mode === 'saving') {
      el.classList.add('is-saving');
      if (text) text.textContent = 'Saving...';
      return;
    }
    if (mode === 'error') {
      el.classList.add('is-error');
      if (text) text.textContent = 'Could not save';
      return;
    }
    el.classList.add('is-saved');
    if (text) text.textContent = 'Saved';
  }

  // --------------------------------------------------
  // STORAGE
  // --------------------------------------------------
  function loadStateLegacy() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function openDb() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) { reject(new Error('IndexedDB unavailable')); return; }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
    });
  }

  async function idbGetDraft() {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readonly');
      const store = tx.objectStore(DB_STORE);
      const req = store.get(DB_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error || new Error('IndexedDB read failed'));
      tx.oncomplete = () => db.close();
      tx.onerror = () => { try { db.close(); } catch (e) {} };
    });
  }

  async function idbSetDraft(value) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).put(value, DB_KEY);
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onerror = () => { const err = tx.error || new Error('IndexedDB write failed'); db.close(); reject(err); };
    });
  }

  async function idbClearDraft() {
    try {
      const db = await openDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, 'readwrite');
        tx.objectStore(DB_STORE).delete(DB_KEY);
        tx.oncomplete = () => { db.close(); resolve(); };
        tx.onerror = () => { const err = tx.error; db.close(); reject(err); };
      });
    } catch (e) { /* ignore */ }
  }

  async function loadState() {
    // Prefer IndexedDB draft; fall back to legacy localStorage.
    try {
      const fromDb = await idbGetDraft();
      if (fromDb && typeof fromDb === 'object') return mergeState(defaultData(), fromDb);
    } catch (e) {
      // ignore and fall back
    }
    const legacy = loadStateLegacy();
    if (legacy && typeof legacy === 'object') return mergeState(defaultData(), legacy);
    return defaultData();
  }

  function mergeState(base, incoming) {
    if (!incoming || typeof incoming !== 'object') return base;
    const out = base;
    const src = incoming;

    // primitives / identity
    ['name','handle','pronouns','age','position','headline','intro','about','location','photo','availability','clientsText'].forEach(k => {
      if (typeof src[k] === 'string') out[k] = src[k];
    });
    if (typeof src.available === 'boolean') out.available = src.available;
    if (typeof src.ageVisible === 'boolean') out.ageVisible = src.ageVisible;

    // roles (new) or legacy position fallback
    if (Array.isArray(src.roles)) out.roles = cleanStringList(src.roles);
    else if (typeof src.roles === 'string') out.roles = cleanStringList(src.roles);

    // hero buttons (legacy UI)
    if (Array.isArray(src.heroButtons)) {
      const buttons = src.heroButtons
        .filter(x => x && typeof x === 'object')
        .map(x => ({ label: str(x.label), url: str(x.url) }))
        .slice(0, 2);
      out.heroButtons = [0, 1].map(i => buttons[i] || { label: '', url: '' });
    }

    // CV
    if (src.cv && typeof src.cv === 'object') {
      out.cv = {
        data: safeDataUrl(src.cv.data, ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
        name: str(src.cv.name),
        type: str(src.cv.type),
        included: !!src.cv.included
      };
    } else if (typeof src.cv === 'string') {
      // canonical string form fallback
      out.cv = { data: '', name: '', type: '', included: false };
    }

    // contact
    if (src.contact && typeof src.contact === 'object') {
      out.contact.email = str(src.contact.email);
      out.contact.phone = str(src.contact.phone);
      out.contact.address = str(src.contact.address || src.contact.location || '');
      out.contact.addressVisible = !!src.contact.addressVisible;
      // legacy compatibility
      out.location = out.location || str(src.contact.location);
    }
    // top-level location fallback
    if (!out.location && src.contact && typeof src.contact === 'object') out.location = str(src.contact.location);

    // socials: support canonical object and legacy array
    if (src.socials && typeof src.socials === 'object' && !Array.isArray(src.socials)) {
      out.socials = {
        linkedin: str(src.socials.linkedin),
        github: str(src.socials.github),
        instagram: str(src.socials.instagram),
        telegram: str(src.socials.telegram),
        website: str(src.socials.website)
      };
    } else if (Array.isArray(src.socials)) {
      const mapped = { linkedin:'', github:'', instagram:'', telegram:'', website:'' };
      src.socials.forEach(item => {
        if (!item || typeof item !== 'object') return;
        const label = str(item.label).toLowerCase();
        const url = str(item.url);
        if (!url) return;
        if (/linkedin/.test(label)) mapped.linkedin = mapped.linkedin || url;
        else if (/github/.test(label)) mapped.github = mapped.github || url;
        else if (/instagram/.test(label)) mapped.instagram = mapped.instagram || url;
        else if (/telegram|t\.me/.test(label)) mapped.telegram = mapped.telegram || url;
        else if (/web|site|portfolio/.test(label)) mapped.website = mapped.website || url;
        else if (!mapped.website) mapped.website = url;
      });
      out.socials = mapped;
    }

    // skills: support strings or {name,level}
    if (Array.isArray(src.skills)) {
      out.skills = src.skills.map(s => {
        if (typeof s === 'string') return { name: str(s).trim(), level: null };
        if (s && typeof s === 'object') {
          const name = str(s.name).trim();
          const levelNum = Number(s.level);
          return { name, level: Number.isFinite(levelNum) ? Math.max(0, Math.min(100, levelNum)) : null };
        }
        return null;
      }).filter(x => x && x.name);
    }

    // experience
    if (Array.isArray(src.experience)) {
      out.experience = src.experience.filter(x => x && typeof x === 'object').map(x => {
        const details = cleanStringList(x.details);
        const desc = str(x.description).trim();
        return {
          id: typeof x.id === 'string' ? x.id : uid(),
          role: str(x.role),
          company: str(x.company),
          start: str(x.start),
          end: str(x.end),
          details: details.length ? details : (desc ? desc.split(/\n+/).map(s=>s.trim()).filter(Boolean) : [])
        };
      });
    }

    // education
    if (Array.isArray(src.education)) {
      out.education = src.education.filter(x => x && typeof x === 'object').map(x => ({
        id: typeof x.id === 'string' ? x.id : uid(),
        school: str(x.school),
        degree: str(x.degree),
        start: str(x.start),
        end: str(x.end),
        grade: str(x.grade || x.gpa)
      }));
    }

    // projects
    if (Array.isArray(src.projects)) {
      out.projects = src.projects.filter(x => x && typeof x === 'object').map(x => ({
        id: typeof x.id === 'string' ? x.id : uid(),
        title: str(x.title || x.name),
        description: str(x.description),
        image: safeDataUrl(x.image, ['image/jpeg', 'image/png', 'image/webp']),
        tags: cleanStringList(x.tags),
        category: str(x.category),
        year: str(x.year),
        points: cleanStringList(x.points),
        demo: str(x.demo || x.link),
        code: str(x.code || x.codeLink)
      }));
    }

    // certifications
    if (Array.isArray(src.certifications)) {
      out.certifications = src.certifications.filter(x => x && typeof x === 'object').map(x => ({
        id: typeof x.id === 'string' ? x.id : uid(),
        title: str(x.title || x.degree || x.name),
        issuer: str(x.issuer || x.school),
        year: str(x.year || x.end || x.start),
        description: str(x.description)
      }));
    } else if (Array.isArray(src.education)) {
      // legacy: certificates mixed into education
      out.certifications = src.education.filter(x => x && typeof x === 'object' && str(x.kind).toLowerCase() === 'certificate').map(x => ({
        id: typeof x.id === 'string' ? x.id : uid(),
        title: str(x.degree || x.title),
        issuer: str(x.school || x.issuer),
        year: str(x.end || x.start || x.year),
        description: str(x.description)
      }));
      // keep only real education entries
      out.education = out.education.filter(x => x.school || x.degree || x.start || x.end || x.grade);
    }

    // languages
    if (Array.isArray(src.languages)) {
      out.languages = src.languages.filter(x => x && typeof x === 'object').map(x => ({
        id: typeof x.id === 'string' ? x.id : uid(),
        name: str(x.name),
        level: str(x.level)
      }));
    }

    // services
    if (Array.isArray(src.services)) {
      out.services = src.services.filter(x => x && typeof x === 'object').map(x => ({
        id: typeof x.id === 'string' ? x.id : uid(),
        title: str(x.title),
        subtitle: str(x.subtitle),
        items: cleanStringList(x.items || (str(x.description) ? str(x.description).split(/\n+/) : [])),
        price: str(x.price)
      }));
    }

    // stats
    if (Array.isArray(src.stats)) {
      out.stats = src.stats.filter(x => x && typeof x === 'object').map(x => ({
        id: typeof x.id === 'string' ? x.id : uid(),
        value: str(x.value),
        label: str(x.label)
      }));
    }

    // logos
    if (Array.isArray(src.logos)) {
      out.logos = src.logos.filter(x => x && typeof x === 'object').map(x => ({
        id: typeof x.id === 'string' ? x.id : uid(),
        name: str(x.name),
        image: safeDataUrl(x.image, ['image/jpeg', 'image/png', 'image/webp'])
      }));
    } else if (Array.isArray(src.clientLogos)) {
      out.logos = src.clientLogos.filter(x => x && typeof x === 'object').map(x => ({
        id: typeof x.id === 'string' ? x.id : uid(),
        name: str(x.name),
        image: safeDataUrl(x.image, ['image/jpeg', 'image/png', 'image/webp'])
      }));
    }
    out.clientLogos = out.logos; // compat

    // meta
    if (src.meta && typeof src.meta === 'object') {
      if (src.meta.skipped && typeof src.meta.skipped === 'object') out.meta.skipped = { ...src.meta.skipped };
      if (typeof src.meta.selectedTemplate === 'string') out.meta.selectedTemplate = src.meta.selectedTemplate;
      if (typeof src.meta.lastStep === 'number') out.meta.lastStep = clampStep(src.meta.lastStep);
      if (typeof src.meta.motion === 'boolean') out.meta.motion = src.meta.motion;
      if (typeof src.meta.motionToggled === 'boolean') out.meta.motionToggled = src.meta.motionToggled;
    }

    // legacy import migration helpers
    if (!out.location && typeof src.location === 'string') out.location = src.location;
    if (!out.roles.length && out.position) out.roles = [out.position];
    return out;
  }

  function str(v) { return typeof v === 'string' ? v : ''; }

  async function persistState() {
    const seq = ++saveSeq;
    try {
      await idbSetDraft(state);
      // keep a small localStorage marker/meta (no heavy media) for quick checks/fallback
      try {
        const meta = { v: 2, savedAt: Date.now(), hasDraft: !isDataEmpty(state), selectedTemplate: state.meta.selectedTemplate, lastStep: state.meta.lastStep };
        localStorage.setItem(STORAGE_KEY + '.meta', JSON.stringify(meta));
      } catch (e) {}
      return true;
    } catch (e) {
      // Fallback: localStorage (may fail for large images)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        return true;
      } catch (e2) {
        try {
          const copy = JSON.parse(JSON.stringify(state));
          copy.photo = '';
          if (copy.cv) copy.cv.data = '';
          if (Array.isArray(copy.projects)) copy.projects.forEach(p => { p.image = ''; });
          if (Array.isArray(copy.logos)) copy.logos.forEach(l => { l.image = ''; });
          localStorage.setItem(STORAGE_KEY, JSON.stringify(copy));
          showToastMessage('Some files were too large to save in this browser. They still work for this session.');
          return true;
        } catch (e3) {
          if (seq === saveSeq) showSaveState('error');
          return false;
        }
      }
    }
  }

  async function clearAllData() {
    state = defaultData();
    currentStep = 0;
    try { localStorage.removeItem(STORAGE_KEY); localStorage.removeItem(STORAGE_KEY + '.meta'); } catch (e) { /* ignore */ }
    await idbClearDraft();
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
      about: renderAboutStep,
      skills: renderSkillsStep,
      experience: renderExperienceStep,
      education: renderEducationStep,
      projects: renderProjectsStep,
      extras: renderExtrasStep,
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
    animateStepChange(() => { renderStep(); updateWizardChrome(); });
    const top = document.querySelector('.wizard-body');
    if (top) {
      const y = top.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
  }

  let stepAnimDir = 'forward';
  function animateStepChange(renderFn) {
    const panel = document.getElementById('stepPanel');
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!panel || reduce) { renderFn(); return; }
    panel.classList.remove('anim-in-left','anim-in-right','anim-in-active');
    panel.classList.add(stepAnimDir === 'forward' ? 'anim-out-left' : 'anim-out-right');
    window.setTimeout(() => {
      renderFn();
      panel.classList.remove('anim-out-left','anim-out-right');
      panel.classList.add(stepAnimDir === 'forward' ? 'anim-in-right' : 'anim-in-left');
      requestAnimationFrame(() => {
        panel.classList.add('anim-in-active');
        panel.classList.remove('anim-in-left','anim-in-right');
      });
    }, 140);
  }

  function nextStep() {
    markStepSkippedIfEmpty(STEPS[currentStep].id, false);
    stepAnimDir = 'forward';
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
    if (currentStep > 0) { stepAnimDir = 'back'; goToStep(currentStep - 1); }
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
    const hasSocial = state.socials && typeof state.socials === 'object' && !Array.isArray(state.socials)
      ? Object.values(state.socials).some(hasValue)
      : Array.isArray(state.socials) && state.socials.some(s => hasValue(s && (s.url || s.label)));
    switch (stepId) {
      case 'photo': return !state.photo;
      case 'basics': return !hasValue(state.name) && !hasValue(state.handle) && !hasValue(state.position) &&
        !hasValue(state.headline) && !hasValue(state.intro) && !hasValue(state.availability) &&
        !hasValue(state.pronouns) && !hasValue(state.age) && !hasValue(state.location) && !state.available &&
        !(Array.isArray(state.roles) && state.roles.some(hasValue)) &&
        !(state.heroButtons || []).some(b => hasValue(b && b.label) || hasValue(b && b.url)) &&
        !(state.cv && hasValue(state.cv.data));
      case 'about': return !hasValue(state.about);
      case 'extras': return (state.stats || []).every(s => !hasValue(s && s.label) && !hasValue(s && s.value)) &&
        (state.services || []).every(s => !hasValue(s && s.title) && !hasValue(s && s.subtitle) && !hasValue(s && s.price) && !(Array.isArray(s && s.items) && s.items.some(hasValue)) && !hasValue(s && s.description)) &&
        (state.logos || state.clientLogos || []).every(c => !hasValue(c && c.name) && !hasValue(c && c.image)) &&
        (state.certifications || []).every(c => !hasValue(c && c.title) && !hasValue(c && c.issuer) && !hasValue(c && c.year) && !hasValue(c && c.description)) &&
        (state.languages || []).every(l => !hasValue(l && l.name) && !hasValue(l && l.level)) &&
        !hasValue(state.clientsText);
      case 'skills': return (state.skills || []).every(s => !(typeof s === 'string' ? hasValue(s) : hasValue(s && s.name)));
      case 'experience': return (state.experience || []).every(e => !hasValue(e.role) && !hasValue(e.company) && !hasValue(e.start) && !hasValue(e.end) && !(Array.isArray(e.details) && e.details.some(hasValue)) && !hasValue(e.description));
      case 'education': return (state.education || []).every(e => !hasValue(e.degree) && !hasValue(e.school) && !hasValue(e.start) && !hasValue(e.end) && !hasValue(e.grade) && !hasValue(e.description));
      case 'projects': return (state.projects || []).every(p =>
        !hasValue(p.title) && !hasValue(p.name) && !hasValue(p.description) && !hasValue(p.link) && !hasValue(p.demo) && !hasValue(p.code) && !hasValue(p.codeLink) && !hasValue(p.image) &&
        !hasValue(p.year) && !hasValue(p.category) && !(Array.isArray(p.tags) && p.tags.some(hasValue)) && !(Array.isArray(p.points) && p.points.some(hasValue))
      );
      case 'contact': return !hasValue(state.contact && state.contact.email) && !hasValue(state.contact.phone) && !hasValue(state.contact.address) && !hasValue(state.location) && !hasValue(state.contact.website);
      case 'socials': return !hasSocial;
      default: return true;
    }
  }

  function clearStepData(stepId) {
    switch (stepId) {
      case 'photo': state.photo = ''; break;
      case 'basics':
        state.name = ''; state.handle=''; state.pronouns=''; state.age=''; state.ageVisible=false;
        state.position=''; state.roles=[]; state.headline=''; state.intro=''; state.location=''; state.available=false;
        state.availability=''; state.heroButtons = [{ label: '', url: '' }, { label: '', url: '' }];
        state.cv = { data: '', name: '', type: '', included: false };
        break;
      case 'about': state.about = ''; break;
      case 'skills': state.skills = []; break;
      case 'experience': state.experience = []; break;
      case 'education': state.education = []; break;
      case 'projects': state.projects = []; break;
      case 'extras':
        state.stats = []; state.services = []; state.clientLogos = []; state.logos = [];
        state.certifications = []; state.languages = []; state.clientsText = '';
        break;
      case 'contact':
        state.contact = { email: '', phone: '', address: '', addressVisible: false };
        state.location = '';
        break;
      case 'socials':
        state.socials = { linkedin:'', github:'', instagram:'', telegram:'', website:'' };
        break;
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
    const cv = state.cv || { data: '', name: '', type: '', included: false };
    const rolesText = Array.isArray(state.roles) ? state.roles.join(', ') : '';
    return `
      <div class="field-row">
        <div class="field">
          <label class="field-label" for="fieldName">Full name <span class="optional">(required for best result)</span></label>
          <input class="input" id="fieldName" type="text" placeholder="e.g. Alex Morgan" value="${escapeHTML(state.name)}" autocomplete="name">
        </div>
        <div class="field">
          <label class="field-label" for="fieldHandle">Handle / username <span class="optional">(optional)</span></label>
          <input class="input" id="fieldHandle" type="text" placeholder="e.g. alexmorgan" value="${escapeHTML(state.handle)}">
        </div>
      </div>

      <div class="field-row">
        <div class="field">
          <label class="field-label" for="fieldPosition">Professional title / position</label>
          <input class="input" id="fieldPosition" type="text" placeholder="e.g. Frontend Developer" value="${escapeHTML(state.position)}" autocomplete="organization-title">
        </div>
        <div class="field">
          <label class="field-label" for="fieldRoles">Roles <span class="optional">(optional, comma separated)</span></label>
          <input class="input" id="fieldRoles" type="text" placeholder="e.g. Designer, Developer" value="${escapeHTML(rolesText)}">
        </div>
      </div>

      <div class="field-row">
        <div class="field">
          <label class="field-label" for="fieldHeadline">Headline <span class="optional">(optional)</span></label>
          <input class="input" id="fieldHeadline" type="text" placeholder="e.g. I build calm, useful products" value="${escapeHTML(state.headline)}">
        </div>
        <div class="field">
          <label class="field-label" for="fieldLocation">Location <span class="optional">(optional)</span></label>
          <input class="input" id="fieldLocation" type="text" placeholder="e.g. Berlin, Germany" value="${escapeHTML(state.location)}">
        </div>
      </div>

      <div class="field">
        <label class="field-label" for="fieldIntro">Short intro <span class="optional">(optional)</span></label>
        <textarea class="textarea" id="fieldIntro" placeholder="One or two sentences for the top of your portfolio.">${escapeHTML(state.intro)}</textarea>
      </div>

      <div class="field-row">
        <div class="field">
          <label class="field-label" for="fieldPronouns">Pronouns <span class="optional">(optional)</span></label>
          <input class="input" id="fieldPronouns" type="text" placeholder="e.g. she/her, they/them" value="${escapeHTML(state.pronouns)}">
        </div>
        <div class="field">
          <label class="field-label" for="fieldAge">Age <span class="optional">(optional, private by default)</span></label>
          <input class="input" id="fieldAge" type="number" min="10" max="99" placeholder="e.g. 24" value="${escapeHTML(state.age)}" inputmode="numeric">
          <label style="display:flex;gap:8px;align-items:center;margin-top:8px;font-size:13px;color:var(--ink-muted);">
            <input type="checkbox" id="fieldAgeVisible" ${state.ageVisible ? 'checked' : ''}> Show age on portfolio
          </label>
        </div>
      </div>

      <div class="field" style="max-width:420px;">
        <label style="display:flex;gap:8px;align-items:center;font-size:14px;color:var(--ink);">
          <input type="checkbox" id="fieldAvailable" ${state.available ? 'checked' : ''}> Show an "Available for work" badge
        </label>
      </div>

      <div class="field" style="margin-bottom:0;">
        <label class="field-label">CV file <span class="optional">(optional)</span></label>
        <label class="dropzone dropzone-inline" id="cvUploadDropzone" for="cvUploadInput" tabindex="0">
          <input type="file" id="cvUploadInput" class="sr-only" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document">
          <div class="dropzone-icon" aria-hidden="true" style="width:46px;height:46px;margin-bottom:4px;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><polyline points="9 15 12 12 15 15"/></svg>
          </div>
          <p class="dropzone-main"><span class="dropzone-link">Choose a CV</span> or drag and drop</p>
          <p class="dropzone-sub">PDF or DOCX, up to 2 MB</p>
        </label>
        <p class="dropzone-file" id="cvUploadFileName">${cv.name ? escapeHTML(cv.name) : ''}</p>
        <div class="photo-btns" style="margin-top:10px;align-items:center;">
          ${cv.data ? `<label style="display:flex;gap:8px;align-items:center;font-size:13px;color:var(--ink-muted);"><input type="checkbox" id="fieldCvIncluded" ${cv.included ? 'checked' : ''}> Include a Download CV button</label>` : ''}
          ${cv.data ? `<button type="button" class="btn btn-ghost btn-small" id="removeCvBtn">Remove CV</button>` : ''}
        </div>
        <p class="field-error hidden" id="cvUploadError" aria-live="polite"></p>
        <span class="field-hint">Your CV stays on your device. It is only embedded in the download if you choose to include it.</span>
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

  function statItemHTML(item, i) {
    return `
      <div class="repeatable-item" data-stat-index="${i}">
        <div class="repeatable-item-header">
          <span class="repeatable-item-title">Stat ${i + 1}</span>
          <button type="button" class="remove-item-btn" data-remove-stat="${i}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            Remove
          </button>
        </div>
        <div class="field-row">
          <div class="field">
            <label class="field-label" for="statValue${i}">Value</label>
            <input class="input" id="statValue${i}" type="text" data-stat-field="value" data-index="${i}" value="${escapeHTML(item.value)}" placeholder="e.g. 8+">
          </div>
          <div class="field" style="margin-bottom:0;">
            <label class="field-label" for="statLabel${i}">Label</label>
            <input class="input" id="statLabel${i}" type="text" data-stat-field="label" data-index="${i}" value="${escapeHTML(item.label)}" placeholder="e.g. Years of experience">
          </div>
        </div>
        <span class="field-hint">Both fields are needed for the stat to appear.</span>
      </div>
    `;
  }

  function serviceItemHTML(item, i) {
    return `
      <div class="repeatable-item" data-service-index="${i}">
        <div class="repeatable-item-header">
          <span class="repeatable-item-title">Service ${i + 1}</span>
          <button type="button" class="remove-item-btn" data-remove-service="${i}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            Remove
          </button>
        </div>
        <div class="field">
          <label class="field-label" for="serviceTitle${i}">Service name</label>
          <input class="input" id="serviceTitle${i}" type="text" data-service-field="title" data-index="${i}" value="${escapeHTML(item.title)}" placeholder="e.g. Product design">
        </div>
        <div class="field" style="margin-bottom:0;">
          <label class="field-label" for="serviceDesc${i}">Short description <span class="optional">(optional)</span></label>
          <textarea class="textarea" id="serviceDesc${i}" data-service-field="description" data-index="${i}" placeholder="What does this service include?">${escapeHTML(item.description)}</textarea>
        </div>
      </div>
    `;
  }

  function clientLogoItemHTML(item, i) {
    const image = safeDataUrl(item.image, ['image/jpeg', 'image/png', 'image/webp']);
    return `
      <div class="repeatable-item" data-client-index="${i}">
        <div class="repeatable-item-header">
          <span class="repeatable-item-title">Client ${i + 1}</span>
          <button type="button" class="remove-item-btn" data-remove-client="${i}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            Remove
          </button>
        </div>
        <div class="field">
          <label class="field-label" for="clientName${i}">Client name <span class="optional">(optional)</span></label>
          <input class="input" id="clientName${i}" type="text" data-client-field="name" data-index="${i}" value="${escapeHTML(item.name)}" placeholder="e.g. Studio Name">
          <span class="field-hint">Used as text when there is no logo image, and as image alt text when there is one.</span>
        </div>
        <div class="field" style="margin-bottom:0;">
          <label class="field-label">Logo image <span class="optional">(optional)</span></label>
          ${image ? `<div style="margin-bottom:12px;"><img src="${image}" alt="Client logo preview" style="width:100%;max-height:120px;object-fit:contain;border-radius:10px;border:1px solid var(--line);padding:8px;background:#fff;"></div>` : ''}
          <label class="dropzone dropzone-inline" for="clientImage${i}" data-client-dropzone="${i}" style="margin-bottom:0;">
            <input type="file" id="clientImage${i}" class="sr-only" accept="image/png,image/jpeg,image/webp" data-client-image="${i}">
            <div class="dropzone-icon" aria-hidden="true" style="width:42px;height:42px;margin-bottom:2px;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
            </div>
            <p class="dropzone-main"><span class="dropzone-link">Choose logo</span> or drag and drop</p>
            <p class="dropzone-sub">JPG, PNG or WEBP, up to 5 MB</p>
          </label>
          ${image ? `<button type="button" class="btn btn-ghost btn-small" data-remove-client-image="${i}" style="margin-top:10px;">Remove logo</button>` : ''}
        </div>
      </div>
    `;
  }

  function renderExtrasStep() {
    const certs = Array.isArray(state.certifications) ? state.certifications : (state.certifications=[]);
    const langs = Array.isArray(state.languages) ? state.languages : (state.languages=[]);
    const services = Array.isArray(state.services) ? state.services : (state.services=[]);
    const stats = Array.isArray(state.stats) ? state.stats : (state.stats=[]);
    const logos = Array.isArray(state.logos) ? state.logos : (state.logos = Array.isArray(state.clientLogos) ? state.clientLogos : []);
    return `
      <div id="extrasWrap">
        <div class="field" style="margin-bottom:18px;">
          <label class="field-label">Certifications <span class="optional">(optional)</span></label>
          <div class="repeatable-list" id="certsList">
            ${certs.length === 0 ? `<div class="empty-repeatable">No certifications added.</div>` : certs.map((item,i)=>`
              <div class="repeatable-item">
                <div class="repeatable-item-header">
                  <span class="repeatable-item-title">Certification ${i+1}</span>
                  <button type="button" class="remove-item-btn" data-remove-cert="${i}">Remove</button>
                </div>
                <div class="field-row">
                  <div class="field"><label class="field-label" for="certTitle${i}">Title</label><input class="input" id="certTitle${i}" data-cert-field="title" data-index="${i}" value="${escapeHTML(item.title||'')}"></div>
                  <div class="field"><label class="field-label" for="certIssuer${i}">Issuer</label><input class="input" id="certIssuer${i}" data-cert-field="issuer" data-index="${i}" value="${escapeHTML(item.issuer||'')}"></div>
                </div>
                <div class="field-row">
                  <div class="field"><label class="field-label" for="certYear${i}">Year</label><input class="input" id="certYear${i}" data-cert-field="year" data-index="${i}" value="${escapeHTML(item.year||'')}" placeholder="2024"></div>
                  <div class="field"><label class="field-label" for="certDesc${i}">Description <span class="optional">(optional)</span></label><input class="input" id="certDesc${i}" data-cert-field="description" data-index="${i}" value="${escapeHTML(item.description||'')}"></div>
                </div>
              </div>`).join('')}
          </div>
          <button type="button" class="add-item-btn" id="addCertBtn">+ Add certification</button>
        </div>

        <div class="field" style="margin-bottom:18px;">
          <label class="field-label">Languages <span class="optional">(optional)</span></label>
          <div class="repeatable-list" id="langsList">
            ${langs.length === 0 ? `<div class="empty-repeatable">No languages added.</div>` : langs.map((item,i)=>`
              <div class="repeatable-item">
                <div class="repeatable-item-header">
                  <span class="repeatable-item-title">Language ${i+1}</span>
                  <button type="button" class="remove-item-btn" data-remove-lang="${i}">Remove</button>
                </div>
                <div class="field-row">
                  <div class="field"><label class="field-label" for="langName${i}">Language</label><input class="input" id="langName${i}" data-lang-field="name" data-index="${i}" value="${escapeHTML(item.name||'')}" placeholder="English"></div>
                  <div class="field"><label class="field-label" for="langLevel${i}">Level</label><input class="input" id="langLevel${i}" data-lang-field="level" data-index="${i}" value="${escapeHTML(item.level||'')}" placeholder="Native / B2"></div>
                </div>
              </div>`).join('')}
          </div>
          <button type="button" class="add-item-btn" id="addLangBtn">+ Add language</button>
        </div>

        <div class="field" style="margin-bottom:18px;">
          <label class="field-label">Services <span class="optional">(optional)</span></label>
          <div class="repeatable-list" id="servicesList">
            ${services.length === 0 ? `<div class="empty-repeatable">No services added.</div>` : services.map((item,i)=>`
              <div class="repeatable-item">
                <div class="repeatable-item-header">
                  <span class="repeatable-item-title">Service ${i+1}</span>
                  <button type="button" class="remove-item-btn" data-remove-service="${i}">Remove</button>
                </div>
                <div class="field-row">
                  <div class="field"><label class="field-label" for="svcTitle${i}">Title</label><input class="input" id="svcTitle${i}" data-service-field="title" data-index="${i}" value="${escapeHTML(item.title||'')}" placeholder="Web design"></div>
                  <div class="field"><label class="field-label" for="svcPrice${i}">Price <span class="optional">(optional)</span></label><input class="input" id="svcPrice${i}" data-service-field="price" data-index="${i}" value="${escapeHTML(item.price||'')}" placeholder="From $500"></div>
                </div>
                <div class="field"><label class="field-label" for="svcSub${i}">Subtitle <span class="optional">(optional)</span></label><input class="input" id="svcSub${i}" data-service-field="subtitle" data-index="${i}" value="${escapeHTML(item.subtitle||'')}"></div>
                <div class="field" style="margin-bottom:0;"><label class="field-label" for="svcItems${i}">Items <span class="optional">(one per line)</span></label><textarea class="textarea" id="svcItems${i}" data-service-items="${i}" placeholder="Landing page&#10;Responsive layout">${escapeHTML((Array.isArray(item.items)?item.items:[]).join('\n'))}</textarea></div>
              </div>`).join('')}
          </div>
          <button type="button" class="add-item-btn" id="addServiceBtn">+ Add service</button>
        </div>

        <div class="field" style="margin-bottom:18px;">
          <label class="field-label">Stats <span class="optional">(optional)</span></label>
          <div class="repeatable-list" id="statsList">
            ${stats.length === 0 ? `<div class="empty-repeatable">No stats added. Add only real numbers.</div>` : stats.map((item,i)=>`
              <div class="repeatable-item">
                <div class="repeatable-item-header"><span class="repeatable-item-title">Stat ${i+1}</span><button type="button" class="remove-item-btn" data-remove-stat="${i}">Remove</button></div>
                <div class="field-row">
                  <div class="field"><label class="field-label" for="statValue${i}">Value</label><input class="input" id="statValue${i}" data-stat-field="value" data-index="${i}" value="${escapeHTML(item.value||'')}" placeholder="10+"></div>
                  <div class="field"><label class="field-label" for="statLabel${i}">Label</label><input class="input" id="statLabel${i}" data-stat-field="label" data-index="${i}" value="${escapeHTML(item.label||'')}" placeholder="Projects"></div>
                </div>
              </div>`).join('')}
          </div>
          <button type="button" class="add-item-btn" id="addStatBtn">+ Add stat</button>
        </div>

        <div class="field" style="margin-bottom:18px;">
          <label class="field-label" for="clientsText">Clients / social proof text <span class="optional">(optional)</span></label>
          <input class="input" id="clientsText" value="${escapeHTML(state.clientsText||'')}" placeholder="Worked with startups and small teams">
          <span class="field-hint">Leave empty if you don't want a clients section.</span>
        </div>

        <div class="field" style="margin-bottom:0;">
          <label class="field-label">Logos <span class="optional">(optional)</span></label>
          <div class="repeatable-list" id="logosList">
            ${logos.length === 0 ? `<div class="empty-repeatable">No logos added.</div>` : logos.map((item,i)=>{
              const image = safeDataUrl(item.image, ['image/jpeg','image/png','image/webp']) || '';
              return `
              <div class="repeatable-item">
                <div class="repeatable-item-header"><span class="repeatable-item-title">Logo ${i+1}</span><button type="button" class="remove-item-btn" data-remove-logo="${i}">Remove</button></div>
                <div class="field"><label class="field-label" for="logoName${i}">Name <span class="optional">(optional)</span></label><input class="input" id="logoName${i}" data-logo-field="name" data-index="${i}" value="${escapeHTML(item.name||'')}" placeholder="Client name"></div>
                <label class="dropzone dropzone-inline" for="logoImage${i}" data-logo-dropzone="${i}" style="margin-bottom:0;">
                  <input type="file" id="logoImage${i}" class="sr-only" accept="image/png,image/jpeg,image/webp" data-logo-image="${i}">
                  <p class="dropzone-main"><span class="dropzone-link">Choose logo</span> or drag and drop</p>
                  <p class="dropzone-sub">PNG, JPG or WEBP</p>
                </label>
                ${image ? `<div style="margin-top:10px;"><img src="${image}" alt="Logo preview" style="max-height:64px;object-fit:contain;"></div><button type="button" class="btn btn-ghost btn-small" data-remove-logo-image="${i}" style="margin-top:8px;">Remove image</button>` : ''}
              </div>`;
            }).join('')}
          </div>
          <button type="button" class="add-item-btn" id="addLogoBtn">+ Add logo</button>
        </div>
      </div>
    `;
  }

  function renderSkillsStep() {
    const tags = (state.skills || []).map((skill, i) => {
      const obj = (skill && typeof skill === 'object') ? skill : { name: String(skill || ''), level: null };
      return { i, name: str(obj.name), level: obj.level };
    }).filter(x => hasValue(x.name));
    return `
      <div id="skillsWrap">
        <div class="skills-tags-area" id="skillsTags">
          ${tags.map(({ name, i }) => `
            <span class="skill-tag">
              <span>${escapeHTML(name)}</span>
              <button type="button" class="skill-tag-remove" data-remove-skill="${i}" aria-label="Remove ${escapeHTML(name)}">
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
    const items = Array.isArray(state.experience) ? state.experience : (state.experience = []);
    return `
      <div id="experienceWrap">
        <div class="repeatable-list" id="experienceList">
          ${items.length === 0
            ? `<div class="empty-repeatable">No experience added yet. You can skip this if you don't have work experience to show.</div>`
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
    const details = Array.isArray(item.details) ? item.details.join('\n') : str(item.description || '');
    return `
      <div class="repeatable-item" data-exp-index="${i}">
        <div class="repeatable-item-header">
          <span class="repeatable-item-title">Experience ${i + 1}</span>
          <div style="display:flex;gap:8px;align-items:center;">
            <button type="button" class="btn btn-ghost btn-small" data-move-exp="${i}" data-dir="-1" aria-label="Move up">Up</button>
            <button type="button" class="btn btn-ghost btn-small" data-move-exp="${i}" data-dir="1" aria-label="Move down">Down</button>
            <button type="button" class="remove-item-btn" data-remove-exp="${i}">Remove</button>
          </div>
        </div>
        <div class="field-row">
          <div class="field"><label class="field-label" for="expRole${i}">Job title / role</label><input class="input" id="expRole${i}" type="text" data-exp-field="role" data-index="${i}" value="${escapeHTML(item.role)}" placeholder="e.g. Frontend Developer"></div>
          <div class="field"><label class="field-label" for="expCompany${i}">Company / organization</label><input class="input" id="expCompany${i}" type="text" data-exp-field="company" data-index="${i}" value="${escapeHTML(item.company)}" placeholder="e.g. Acme Inc."></div>
        </div>
        <div class="field-row">
          <div class="field"><label class="field-label" for="expStart${i}">Start</label><input class="input" id="expStart${i}" type="text" data-exp-field="start" data-index="${i}" value="${escapeHTML(item.start)}" placeholder="e.g. Jan 2022"></div>
          <div class="field"><label class="field-label" for="expEnd${i}">End</label><input class="input" id="expEnd${i}" type="text" data-exp-field="end" data-index="${i}" value="${escapeHTML(item.end)}" placeholder="e.g. Present"></div>
        </div>
        <div class="field" style="margin-bottom:0;"><label class="field-label" for="expDesc${i}">Details <span class="optional">(one per line)</span></label><textarea class="textarea" id="expDesc${i}" data-exp-details="${i}" placeholder="What did you do?">${escapeHTML(details)}</textarea></div>
      </div>
    `;
  }

  function renderEducationStep() {
    const items = Array.isArray(state.education) ? state.education : (state.education = []);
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
          <div style="display:flex;gap:8px;align-items:center;">
            <button type="button" class="btn btn-ghost btn-small" data-move-edu="${i}" data-dir="-1" aria-label="Move up">Up</button>
            <button type="button" class="btn btn-ghost btn-small" data-move-edu="${i}" data-dir="1" aria-label="Move down">Down</button>
            <button type="button" class="remove-item-btn" data-remove-edu="${i}">Remove</button>
          </div>
        </div>
        <div class="field-row">
          <div class="field"><label class="field-label" for="eduSchool${i}">School / institution</label><input class="input" id="eduSchool${i}" type="text" data-edu-field="school" data-index="${i}" value="${escapeHTML(item.school)}" placeholder="e.g. University Name"></div>
          <div class="field"><label class="field-label" for="eduDegree${i}">Degree / program</label><input class="input" id="eduDegree${i}" type="text" data-edu-field="degree" data-index="${i}" value="${escapeHTML(item.degree)}" placeholder="e.g. BSc Computer Science"></div>
        </div>
        <div class="field-row">
          <div class="field"><label class="field-label" for="eduStart${i}">Start</label><input class="input" id="eduStart${i}" type="text" data-edu-field="start" data-index="${i}" value="${escapeHTML(item.start)}" placeholder="e.g. 2019"></div>
          <div class="field"><label class="field-label" for="eduEnd${i}">End</label><input class="input" id="eduEnd${i}" type="text" data-edu-field="end" data-index="${i}" value="${escapeHTML(item.end)}" placeholder="e.g. 2023"></div>
        </div>
        <div class="field" style="margin-bottom:0;"><label class="field-label" for="eduGrade${i}">Grade <span class="optional">(optional)</span></label><input class="input" id="eduGrade${i}" type="text" data-edu-field="grade" data-index="${i}" value="${escapeHTML(item.grade || item.gpa || '')}" placeholder="e.g. 3.8 / 4.0"></div>
      </div>
    `;
  }

  function renderProjectsStep() {
    const items = Array.isArray(state.projects) ? state.projects : (state.projects = []);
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
    const image = safeDataUrl(item.image, ['image/jpeg', 'image/png', 'image/webp']);
    const tags = Array.isArray(item.tags) ? item.tags.join(', ') : '';
    const points = Array.isArray(item.points) ? item.points.join('\n') : '';
    const title = str(item.title || item.name);
    const demo = str(item.demo || item.link);
    const code = str(item.code || item.codeLink);
    return `
      <div class="repeatable-item" data-proj-index="${i}">
        <div class="repeatable-item-header">
          <span class="repeatable-item-title">Project ${i + 1}</span>
          <div style="display:flex;gap:8px;align-items:center;">
            <button type="button" class="btn btn-ghost btn-small" data-move-proj="${i}" data-dir="-1" aria-label="Move up">Up</button>
            <button type="button" class="btn btn-ghost btn-small" data-move-proj="${i}" data-dir="1" aria-label="Move down">Down</button>
            <button type="button" class="remove-item-btn" data-remove-proj="${i}">Remove</button>
          </div>
        </div>
        <div class="field">
          <label class="field-label" for="projName${i}">Project title</label>
          <input class="input" id="projName${i}" type="text" data-proj-field="title" data-index="${i}" value="${escapeHTML(title)}" placeholder="e.g. My Portfolio Website">
        </div>
        <div class="field">
          <label class="field-label" for="projDesc${i}">Description</label>
          <textarea class="textarea" id="projDesc${i}" data-proj-field="description" data-index="${i}" placeholder="What is it and what did you do?">${escapeHTML(item.description)}</textarea>
        </div>
        <div class="field">
          <label class="field-label">Image <span class="optional">(optional)</span></label>
          ${image ? `<div style="margin-bottom:12px;"><img src="${image}" alt="Project image preview" style="width:100%;max-height:170px;object-fit:cover;border-radius:10px;border:1px solid var(--line);"></div>` : ''}
          <label class="dropzone dropzone-inline" for="projImage${i}" data-proj-dropzone="${i}" style="margin-bottom:0;">
            <input type="file" id="projImage${i}" class="sr-only" accept="image/png,image/jpeg,image/webp" data-proj-image="${i}">
            <div class="dropzone-icon" aria-hidden="true" style="width:42px;height:42px;margin-bottom:2px;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
            </div>
            <p class="dropzone-main"><span class="dropzone-link">Choose image</span> or drag and drop</p>
            <p class="dropzone-sub">JPG, PNG or WEBP, up to 5 MB</p>
          </label>
          ${image ? `<button type="button" class="btn btn-ghost btn-small" data-remove-proj-image="${i}" style="margin-top:10px;">Remove image</button>` : ''}
        </div>
        <div class="field-row">
          <div class="field">
            <label class="field-label" for="projTags${i}">Tags <span class="optional">(comma separated)</span></label>
            <input class="input" id="projTags${i}" type="text" data-proj-tags="${i}" value="${escapeHTML(tags)}" placeholder="e.g. React, Node, Design">
          </div>
          <div class="field">
            <label class="field-label" for="projCategory${i}">Category <span class="optional">(optional)</span></label>
            <input class="input" id="projCategory${i}" type="text" data-proj-field="category" data-index="${i}" value="${escapeHTML(item.category)}" placeholder="e.g. Web app">
          </div>
        </div>
        <div class="field-row">
          <div class="field">
            <label class="field-label" for="projYear${i}">Year <span class="optional">(optional)</span></label>
            <input class="input" id="projYear${i}" type="text" data-proj-field="year" data-index="${i}" value="${escapeHTML(item.year)}" placeholder="e.g. 2024">
          </div>
          <div class="field">
            <label class="field-label" for="projLink${i}">Demo URL <span class="optional">(optional)</span></label>
            <input class="input" id="projLink${i}" type="url" data-proj-field="demo" data-index="${i}" value="${escapeHTML(demo)}" placeholder="https://...">
          </div>
        </div>
        <div class="field">
          <label class="field-label" for="projCode${i}">Code URL <span class="optional">(optional)</span></label>
          <input class="input" id="projCode${i}" type="url" data-proj-field="code" data-index="${i}" value="${escapeHTML(code)}" placeholder="https://...">
        </div>
        <div class="field" style="margin-bottom:0;">
          <label class="field-label" for="projPoints${i}">Highlights <span class="optional">(one per line)</span></label>
          <textarea class="textarea" id="projPoints${i}" data-proj-points="${i}" placeholder="One highlight per line">${escapeHTML(points)}</textarea>
        </div>
      </div>
    `;
  }

  function renderContactStep() {
    const c = state.contact || { email:'', phone:'', address:'', addressVisible:false };
    return `
      <div class="field-row">
        <div class="field">
          <label class="field-label" for="contactEmail">Email <span class="optional">(optional)</span></label>
          <input class="input" id="contactEmail" type="email" placeholder="you@example.com" value="${escapeHTML(c.email)}" autocomplete="email">
        </div>
        <div class="field">
          <label class="field-label" for="contactPhone">Phone <span class="optional">(optional)</span></label>
          <input class="input" id="contactPhone" type="tel" placeholder="+1 555 000 0000" value="${escapeHTML(c.phone)}" autocomplete="tel">
        </div>
      </div>
      <div class="field">
        <label class="field-label" for="contactAddress">Address <span class="optional">(optional, private by default)</span></label>
        <input class="input" id="contactAddress" type="text" placeholder="e.g. Street, City (only if you want it public)" value="${escapeHTML(c.address)}" autocomplete="street-address">
        <label style="display:flex;gap:8px;align-items:center;margin-top:8px;font-size:13px;color:var(--ink-muted);">
          <input type="checkbox" id="contactAddressVisible" ${c.addressVisible ? 'checked' : ''}> Show address on portfolio
        </label>
        <span class="field-hint">Your location is set in Basics. Use this only if you want a full address shown.</span>
      </div>
    `;
  }

  function renderSocialsStep() {
    const s = (state.socials && typeof state.socials === 'object' && !Array.isArray(state.socials))
      ? state.socials
      : { linkedin:'', github:'', instagram:'', telegram:'', website:'' };
    state.socials = { linkedin:str(s.linkedin), github:str(s.github), instagram:str(s.instagram), telegram:str(s.telegram), website:str(s.website) };
    const fields = [
      ['linkedin','LinkedIn','https://linkedin.com/in/...'],
      ['github','GitHub','https://github.com/...'],
      ['instagram','Instagram','https://instagram.com/...'],
      ['telegram','Telegram','https://t.me/...'],
      ['website','Website','https://your-site.com']
    ];
    return `
      <div id="socialsWrap">
        ${fields.map(([k,label,ph]) => `
          <div class="field">
            <label class="field-label" for="social_${k}">${label} <span class="optional">(optional)</span></label>
            <input class="input" id="social_${k}" type="url" data-social-key="${k}" value="${escapeHTML(state.socials[k])}" placeholder="${ph}">
          </div>
        `).join('')}
        <span class="field-hint">Only links you add will appear in your portfolio.</span>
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
      case 'about': bindAboutEvents(); break;
      case 'extras': bindExtrasEvents(); break;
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

  function resizeImageToDataURL(img, maxDim, mime, quality) {
    const outputType = mime || 'image/jpeg';
    const outputQuality = typeof quality === 'number' ? quality : 0.88;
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
    // Images are flattened on white and compressed to keep exports self-contained.
    let dataUrl = canvas.toDataURL(outputType, outputQuality);
    // If still very large, reduce quality
    if (dataUrl.length > 1.8 * 1024 * 1024 && /^image\/jpeg/i.test(outputType)) {
      dataUrl = canvas.toDataURL(outputType, 0.72);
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

    const bindField = (id, key) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', (e) => {
        state[key] = e.target.value;
        state.meta.skipped.basics = false;
        debounceSave();
      });
    };
    bindField('fieldHandle', 'handle');
    bindField('fieldHeadline', 'headline');
    bindField('fieldLocation', 'location');
    bindField('fieldPronouns', 'pronouns');
    bindField('fieldIntro', 'intro');
    bindField('fieldAge', 'age');

    const roles = document.getElementById('fieldRoles');
    if (roles) roles.addEventListener('input', (e) => { state.roles = parseTagInput(e.target.value); state.meta.skipped.basics = false; debounceSave(); });
    const ageVisible = document.getElementById('fieldAgeVisible');
    if (ageVisible) ageVisible.addEventListener('change', (e) => { state.ageVisible = !!e.target.checked; debounceSave(); });
    const available = document.getElementById('fieldAvailable');
    if (available) available.addEventListener('change', (e) => { state.available = !!e.target.checked; state.availability = e.target.checked ? (state.availability || 'Available for work') : state.availability; debounceSave(); });

    const cvIncluded = document.getElementById('fieldCvIncluded');
    if (cvIncluded) cvIncluded.addEventListener('change', (e) => { if (!state.cv || typeof state.cv !== 'object') state.cv = { data:'',name:'',type:'',included:false }; state.cv.included = !!e.target.checked; debounceSave(); refreshLivePreview(); });

    const cvInput = document.getElementById('cvUploadInput');
    const cvDropzone = document.getElementById('cvUploadDropzone');
    const removeCvBtn = document.getElementById('removeCvBtn');

    if (cvInput) {
      cvInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) processBasicsCvFile(file);
        e.target.value = '';
      });
    }
    if (removeCvBtn) {
      removeCvBtn.addEventListener('click', () => {
        state.cv = { data: '', name: '', type: '', included: false };
        state.meta.skipped.basics = false;
        debounceSave();
        renderStep();
        refreshLivePreview();
      });
    }
    if (cvDropzone) {
      ['dragenter', 'dragover'].forEach(evt => {
        cvDropzone.addEventListener(evt, (e) => { e.preventDefault(); cvDropzone.classList.add('dragover'); });
      });
      ['dragleave', 'drop'].forEach(evt => {
        cvDropzone.addEventListener(evt, (e) => { e.preventDefault(); cvDropzone.classList.remove('dragover'); });
      });
      cvDropzone.addEventListener('drop', (e) => {
        const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) processBasicsCvFile(file);
      });
      cvDropzone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (cvInput) cvInput.click();
        }
      });
    }
  }

  function cvMimeFromName(name) {
    const ext = String(name || '').split('.').pop().toLowerCase();
    if (ext === 'pdf') return 'application/pdf';
    if (ext === 'docx') return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    return '';
  }

  function validateCvFile(file) {
    if (!file) return 'Please choose a CV file.';
    const ext = String(file.name || '').split('.').pop().toLowerCase();
    if (!['pdf', 'docx'].includes(ext)) return 'Please choose a PDF or DOCX file.';
    if (file.size > CV_MAX_BYTES) return 'This CV is too large to embed. Please choose a file under 2 MB.';
    return '';
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error || new Error('Could not read file'));
      reader.readAsDataURL(file);
    });
  }

  function storeCvFile(file) {
    if (validateCvFile(file)) return Promise.resolve(false);
    return readFileAsDataUrl(file)
      .then(data => {
        state.cv = {
          data,
          name: String(file.name || 'cv').trim(),
          type: String(file.type || cvMimeFromName(file.name))
        };
        state.meta.skipped.basics = false;
        return true;
      })
      .catch(() => false);
  }

  function showCvUploadError(msg) {
    const errEl = document.getElementById('cvUploadError');
    if (!errEl) return;
    errEl.textContent = msg || '';
    errEl.classList.toggle('hidden', !msg);
  }

  function processBasicsCvFile(file) {
    showCvUploadError('');
    const error = validateCvFile(file);
    if (error) { showCvUploadError(error); return; }
    storeCvFile(file).then(ok => {
      if (!ok) {
        showCvUploadError('Sorry, that CV could not be read. Please try another file.');
        return;
      }
      state.meta.skipped.basics = false;
      persistState();
      showSaveState('saved');
      renderStep();
      refreshLivePreview();
    });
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

  // ---- Extras (stats, services, client logos) ----
  function bindExtrasEvents() {
    if (!Array.isArray(state.certifications)) state.certifications = [];
    if (!Array.isArray(state.languages)) state.languages = [];
    if (!Array.isArray(state.services)) state.services = [];
    if (!Array.isArray(state.stats)) state.stats = [];
    if (!Array.isArray(state.logos)) state.logos = Array.isArray(state.clientLogos) ? state.clientLogos : [];

    const add = (id, arr, item, focusSel) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', () => { arr.push(item); state.meta.skipped.extras = false; debounceSave(); renderStep(); focusLastOf(focusSel); });
    };
    add('addCertBtn', state.certifications, { id: uid(), title:'', issuer:'', year:'', description:'' }, '#certsList input');
    add('addLangBtn', state.languages, { id: uid(), name:'', level:'' }, '#langsList input');
    add('addServiceBtn', state.services, { id: uid(), title:'', subtitle:'', items:[], price:'' }, '#servicesList input');
    add('addStatBtn', state.stats, { id: uid(), value:'', label:'' }, '#statsList input');
    add('addLogoBtn', state.logos, { id: uid(), name:'', image:'' }, '#logosList input');

    bindRepeatableInputs('[data-cert-field]', state.certifications, 'extras');
    bindRemoveButtons('[data-remove-cert]', state.certifications);
    bindRepeatableInputs('[data-lang-field]', state.languages, 'extras');
    bindRemoveButtons('[data-remove-lang]', state.languages);
    bindRepeatableInputs('[data-service-field]', state.services, 'extras');
    bindRemoveButtons('[data-remove-service]', state.services);
    bindRepeatableInputs('[data-stat-field]', state.stats, 'extras');
    bindRemoveButtons('[data-remove-stat]', state.stats);
    bindRepeatableInputs('[data-logo-field]', state.logos, 'extras');
    bindRemoveButtons('[data-remove-logo]', state.logos);

    document.querySelectorAll('[data-service-items]').forEach(el => {
      el.addEventListener('input', (e) => {
        const i = Number(e.currentTarget.getAttribute('data-service-items'));
        if (!Number.isFinite(i) || !state.services[i]) return;
        state.services[i].items = parsePointInput(e.target.value);
        state.meta.skipped.extras = false;
        debounceSave();
      });
    });

    const clientsText = document.getElementById('clientsText');
    if (clientsText) clientsText.addEventListener('input', (e) => { state.clientsText = e.target.value; state.meta.skipped.extras = false; debounceSave(); });

    document.querySelectorAll('[data-logo-image]').forEach(el => {
      el.addEventListener('change', async (e) => {
        const i = Number(e.currentTarget.getAttribute('data-logo-image'));
        const file = e.target.files && e.target.files[0];
        if (!Number.isFinite(i) || !file) return;
        if (!file.type.match(/^image\/(jpeg|png|webp)$/)) { showToastMessage('Use a JPG, PNG, or WEBP image.'); return; }
        if (file.size > 5 * 1024 * 1024) { showToastMessage('Please use an image under 5 MB.'); return; }
        const data = await readFileAsDataURL(file);
        if (!state.logos[i]) return;
        state.logos[i].image = data;
        state.meta.skipped.extras = false;
        debounceSave();
        renderStep();
      });
    });
    document.querySelectorAll('[data-remove-logo-image]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const i = Number(e.currentTarget.getAttribute('data-remove-logo-image'));
        if (!Number.isFinite(i) || !state.logos[i]) return;
        state.logos[i].image = '';
        debounceSave(); renderStep();
      });
    });
    document.querySelectorAll('[data-logo-dropzone]').forEach(zone => {
      const idx = Number(zone.getAttribute('data-logo-dropzone'));
      ['dragenter','dragover'].forEach(evt => zone.addEventListener(evt, (e)=>{ e.preventDefault(); zone.classList.add('dragover'); }));
      ['dragleave','drop'].forEach(evt => zone.addEventListener(evt, (e)=>{ e.preventDefault(); zone.classList.remove('dragover'); }));
      zone.addEventListener('drop', async (e) => {
        const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (!file || !Number.isFinite(idx) || !state.logos[idx]) return;
        if (!file.type.match(/^image\/(jpeg|png|webp)$/)) { showToastMessage('Use a JPG, PNG, or WEBP image.'); return; }
        if (file.size > 5 * 1024 * 1024) { showToastMessage('Please use an image under 5 MB.'); return; }
        state.logos[idx].image = await readFileAsDataURL(file);
        debounceSave(); renderStep();
      });
    });
  }

  function bindSkillsEvents() {
    const input = document.getElementById('skillInput');
    const addBtn = document.getElementById('addSkillBtn');
    if (!Array.isArray(state.skills)) state.skills = [];
    // Normalize skill entries: accept legacy strings or canonical {name, level} objects.
    // Filter out entries with an empty name and dedupe by lowercase name (keep first).
    const seenSkillNames = new Set();
    const normalizedSkills = [];
    for (const s of state.skills) {
      let name;
      let level = null;
      if (s && typeof s === 'object') {
        name = String(s.name != null ? s.name : '').trim();
        if (s.level != null) level = Number(s.level) || null;
      } else {
        name = String(s == null ? '' : s).trim();
      }
      if (!name) continue;
      const key = name.toLowerCase();
      if (seenSkillNames.has(key)) continue;
      seenSkillNames.add(key);
      normalizedSkills.push({ name, level });
    }
    state.skills = normalizedSkills;
    const errorEl = document.getElementById('skillError');

    const showSkillError = (msg) => {
      if (!errorEl) return;
      errorEl.textContent = msg;
      errorEl.classList.toggle('hidden', !msg);
    };

    // Parse comma/newline separated text into skill names (deduped).
    const parseSkillNames = (value) => {
      const names = [];
      const seen = new Set();
      String(value || '').split(/[\n,]+/).forEach(part => {
        const n = String(part || '').trim();
        if (!n) return;
        const key = n.toLowerCase();
        if (seen.has(key)) return;
        seen.add(key);
        names.push(n);
      });
      return names;
    };

    const skillExists = (name) => state.skills.some(s => s.name.toLowerCase() === String(name).toLowerCase());

    const addSkillNames = (names) => {
      let added = false;
      for (const n of names) {
        if (skillExists(n)) continue;
        state.skills.push({ name: n, level: null });
        state.meta.skipped.skills = false;
        added = true;
      }
      return added;
    };

    const addSkill = () => {
      if (!input) return;
      const val = input.value.trim();
      if (!val) { showSkillError('Type a skill before adding.'); input.focus(); return; }
      const names = parseSkillNames(val);
      if (!names.length) { showSkillError('Type a skill before adding.'); input.focus(); return; }
      if (!addSkillNames(names)) { showSkillError('That skill is already in your list.'); input.focus(); return; }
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
      input.addEventListener('input', () => {
        const val = input.value;
        if (!val || !val.trim()) { showSkillError(''); return; }
        // The skills input parses comma/newline separated text into skill objects
        // and updates state.skills (deduped; existing skills are kept).
        const names = parseSkillNames(val);
        if (!names.length) { showSkillError(''); return; }
        addSkillNames(names);
        showSkillError('');
      });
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

    // Level selects (if any are rendered): data-skill-level="index"
    document.querySelectorAll('[data-skill-level]').forEach(el => {
      el.addEventListener('change', (e) => {
        const i = Number(e.currentTarget.getAttribute('data-skill-level'));
        if (!Number.isFinite(i) || !state.skills[i]) return;
        state.skills[i].level = (e.target.value == null || e.target.value === '') ? null : (Number(e.target.value) || null);
        state.meta.skipped.skills = false;
        debounceSave();
      });
    });
  }

  // ---- Experience ----
  function bindExperienceEvents() {
    const addBtn = document.getElementById('addExperienceBtn');
    if (addBtn) addBtn.addEventListener('click', () => {
      if (!Array.isArray(state.experience)) state.experience = [];
      state.experience.push({ id: uid(), role: '', company: '', start: '', end: '', details: [] });
      state.meta.skipped.experience = false;
      debounceSave();
      renderStep();
      focusLastOf('#experienceList input');
    });
    bindRepeatableInputs('[data-exp-field]', state.experience, 'experience');
    bindRemoveButtons('[data-remove-exp]', state.experience);
    document.querySelectorAll('[data-exp-details]').forEach(el => {
      el.addEventListener('input', (e) => {
        const i = Number(e.currentTarget.getAttribute('data-exp-details'));
        if (!Number.isFinite(i) || !state.experience[i]) return;
        state.experience[i].details = parsePointInput(e.target.value);
        state.meta.skipped.experience = false;
        debounceSave();
      });
    });
    document.querySelectorAll('[data-move-exp]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const i = Number(e.currentTarget.getAttribute('data-move-exp'));
        const dir = Number(e.currentTarget.getAttribute('data-dir'));
        const j = i + dir;
        if (!Number.isFinite(i)||!Number.isFinite(j)||j<0||j>=state.experience.length) return;
        const [it] = state.experience.splice(i,1); state.experience.splice(j,0,it);
        debounceSave(); renderStep();
      });
    });
  }

  // ---- Education ----
  function bindEducationEvents() {
    const addBtn = document.getElementById('addEducationBtn');
    if (addBtn) addBtn.addEventListener('click', () => {
      if (!Array.isArray(state.education)) state.education = [];
      state.education.push({ id: uid(), school: '', degree: '', start: '', end: '', grade: '' });
      state.meta.skipped.education = false;
      debounceSave();
      renderStep();
      focusLastOf('#educationList input');
    });
    bindRepeatableInputs('[data-edu-field]', state.education, 'education');
    bindRemoveButtons('[data-remove-edu]', state.education);
    document.querySelectorAll('[data-move-edu]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const i = Number(e.currentTarget.getAttribute('data-move-edu'));
        const dir = Number(e.currentTarget.getAttribute('data-dir'));
        const j = i + dir;
        if (!Number.isFinite(i)||!Number.isFinite(j)||j<0||j>=state.education.length) return;
        const [it] = state.education.splice(i,1); state.education.splice(j,0,it);
        debounceSave(); renderStep();
      });
    });
  }

  // ---- Projects ----
  function bindProjectsEvents() {
    const addBtn = document.getElementById('addProjectBtn');
    if (addBtn) addBtn.addEventListener('click', () => {
      if (!Array.isArray(state.projects)) state.projects = [];
      state.projects.push({ id: uid(), title: '', description: '', image: '', tags: [], category: '', year: '', points: [], demo: '', code: '' });
      state.meta.skipped.projects = false;
      debounceSave();
      renderStep();
      focusLastOf('#projectsList input');
    });
    bindRepeatableInputs('[data-proj-field]', state.projects, 'projects');
    bindRemoveButtons('[data-remove-proj]', state.projects);
    document.querySelectorAll('[data-move-proj]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const i = Number(e.currentTarget.getAttribute('data-move-proj'));
        const dir = Number(e.currentTarget.getAttribute('data-dir'));
        const j = i + dir;
        if (!Number.isFinite(i)||!Number.isFinite(j)||j<0||j>=state.projects.length) return;
        const [it] = state.projects.splice(i,1); state.projects.splice(j,0,it);
        debounceSave(); renderStep();
      });
    });
    bindProjectExtraEvents();
  }

  function bindProjectExtraEvents() {
    document.querySelectorAll('[data-proj-tags]').forEach(el => {
      el.addEventListener('input', (e) => {
        const i = Number(e.currentTarget.getAttribute('data-proj-tags'));
        if (!Number.isFinite(i) || !state.projects[i]) return;
        state.projects[i].tags = parseTagInput(e.target.value);
        state.meta.skipped.projects = false;
        debounceSave();
      });
    });

    document.querySelectorAll('[data-proj-points]').forEach(el => {
      el.addEventListener('input', (e) => {
        const i = Number(e.currentTarget.getAttribute('data-proj-points'));
        if (!Number.isFinite(i) || !state.projects[i]) return;
        state.projects[i].points = parsePointInput(e.target.value);
        state.meta.skipped.projects = false;
        debounceSave();
      });
    });

    document.querySelectorAll('[data-proj-image]').forEach(el => {
      el.addEventListener('change', (e) => {
        const i = Number(e.currentTarget.getAttribute('data-proj-image'));
        const file = e.target.files && e.target.files[0];
        if (Number.isFinite(i) && file) processProjectImage(i, file);
        e.target.value = '';
      });
    });

    document.querySelectorAll('[data-proj-dropzone]').forEach(zone => {
      const i = Number(zone.getAttribute('data-proj-dropzone'));
      ['dragenter', 'dragover'].forEach(evt => {
        zone.addEventListener(evt, (e) => { e.preventDefault(); zone.classList.add('dragover'); });
      });
      ['dragleave', 'drop'].forEach(evt => {
        zone.addEventListener(evt, (e) => { e.preventDefault(); zone.classList.remove('dragover'); });
      });
      zone.addEventListener('drop', (e) => {
        const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (Number.isFinite(i) && file) processProjectImage(i, file);
      });
    });

    document.querySelectorAll('[data-remove-proj-image]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const i = Number(e.currentTarget.getAttribute('data-remove-proj-image'));
        if (!Number.isFinite(i) || !state.projects[i]) return;
        state.projects[i].image = '';
        debounceSave();
        renderStep();
      });
    });
  }

  function processProjectImage(index, file) {
    if (!state.projects[index]) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      showToastMessage('Please use a JPG, PNG, or WEBP screenshot.');
      return;
    }
    if (file.size > IMAGE_MAX_BYTES) {
      showToastMessage('This screenshot is too large. Please choose one under 5 MB.');
      return;
    }

    readFileAsDataUrl(file)
      .then(data => new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('Image could not load'));
        img.src = data;
      }))
      .then(img => {
        state.projects[index].image = resizeImageToDataURL(img, IMAGE_MAX_DIM, 'image/jpeg', 0.82);
        state.meta.skipped.projects = false;
        debounceSave();
        renderStep();
      })
      .catch(() => showToastMessage('Sorry, that screenshot could not be read.'));
  }

  // ---- Contact ----
  function bindContactEvents() {
    const map = {
      contactEmail: 'email',
      contactPhone: 'phone',
      contactAddress: 'address'
    };
    Object.keys(map).forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', (e) => {
        if (!state.contact || typeof state.contact !== 'object') state.contact = { email:'', phone:'', address:'', addressVisible:false };
        state.contact[map[id]] = e.target.value;
        state.meta.skipped.contact = false;
        debounceSave();
      });
    });
    const vis = document.getElementById('contactAddressVisible');
    if (vis) vis.addEventListener('change', (e) => {
      if (!state.contact || typeof state.contact !== 'object') state.contact = { email:'', phone:'', address:'', addressVisible:false };
      state.contact.addressVisible = !!e.target.checked;
      state.meta.skipped.contact = false;
      debounceSave();
    });
  }

  // ---- Socials ----
  function bindSocialsEvents() {
    document.querySelectorAll('[data-social-key]').forEach(el => {
      el.addEventListener('input', (e) => {
        const key = e.currentTarget.getAttribute('data-social-key');
        if (!state.socials || typeof state.socials !== 'object' || Array.isArray(state.socials)) {
          state.socials = { linkedin:'', github:'', instagram:'', telegram:'', website:'' };
        }
        if (key && Object.prototype.hasOwnProperty.call(state.socials, key)) {
          state.socials[key] = e.target.value;
          state.meta.skipped.socials = false;
          debounceSave();
        }
      });
    });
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
      if (el.tagName === 'SELECT') el.addEventListener('change', handler);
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
    // Fixed order for display. Only show the intended portfolio templates.
    const order = ['sunny', 'editorial', 'playful', 'blossom', 'neon', 'minimal', 'creative', 'dark-developer', 'terminal', 'aurora', 'paper', 'magazine'];
    const list = [];
    order.forEach(id => { if (reg[id]) list.push({ id, ...reg[id] }); });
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
    return getTemplateById(state.meta.selectedTemplate) || getTemplateById('sunny');
  }

  function renderGallery() {
    const grid = document.getElementById('templateGrid');
    if (!grid) return;
    const templates = getTemplates();
    const selectedId = (getSelectedTemplate() || {}).id;

    grid.innerHTML = templates.map((t, i) => {
      const isSelected = t.id === selectedId;
      const desc = escapeHTML(t.description || '');
      const name = escapeHTML(t.name || t.id);
      const badge = isSelected
        ? '<span class="template-card-badge">Selected</span>'
        : '<span class="template-card-badge muted">Template</span>';
      return `
        <div class="template-card ${isSelected ? 'is-selected' : ''}" data-template-id="${escapeHTML(t.id)}" tabindex="0" role="button" aria-label="Select ${name} template" aria-pressed="${isSelected ? 'true' : 'false'}" style="--stagger:${i};">
          <div class="template-thumb">
            <iframe title="${name} preview" loading="lazy" sandbox="allow-scripts" data-thumb-iframe="${escapeHTML(t.id)}"></iframe>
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

  function motionOptions(forExport) {
    return {
      motion: state.meta.motion !== false,
      showToggle: !!forExport && !!state.meta.motionToggled,
      embedMotion: true
    };
  }

  function syncMotionToggle() {
    const btn = document.getElementById('btnMotionToggle');
    if (!btn) return;
    const on = state.meta.motion !== false;
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-checked', String(on));
    btn.title = on ? 'Animations on' : 'Animations off';
  }

  function setMotionEnabled(on) {
    state.meta.motion = !!on;
    state.meta.motionToggled = true;
    debounceSave();
    syncMotionToggle();
    refreshLivePreview();
  }

  function refreshLivePreview() {
    const iframe = document.getElementById('livePreviewIframe');
    const mobileIframe = document.getElementById('mobilePreviewIframe');
    const t = getSelectedTemplate();
    if (!t) return;
    let html = '';
    try {
      html = t.render(buildTemplateData(), motionOptions(false));
    } catch (e) {
      console.error('Live preview render error', e);
      return;
    }
    setIframeHtml(iframe, html);
    setIframeHtml(mobileIframe, html);

    const nameEl = document.getElementById('livePreviewTemplateName');
    if (nameEl) nameEl.textContent = (t.name || 'Template') + ' template';
  }

  function setIframeHtml(iframe, html) {
    if (!iframe) return;
    // Cross-fade on template switches/refreshes.
    iframe.classList.add('is-swapping');
    window.setTimeout(() => {
      iframe.srcdoc = html;
      // allow load to settle
      window.setTimeout(() => iframe.classList.remove('is-swapping'), 120);
    }, 80);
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
    let html = '';
    try {
      html = t.render(buildTemplateData(), motionOptions(false));
    } catch (e) {
      console.error('Preview render error', e);
      html = '<!DOCTYPE html><html><body><p>Preview could not be rendered.</p></body></html>';
    }
    setIframeHtml(iframe, html);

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

  // Build a clean data object for templates (canonical + compatibility aliases)
  function buildTemplateData() {
    const d = state;
    const contact = d.contact || {};
    const cv = d.cv || {};
    const socialsObj = (d.socials && typeof d.socials === 'object' && !Array.isArray(d.socials)) ? d.socials : {};
    const socialArr = [
      { label: 'LinkedIn', url: str(socialsObj.linkedin).trim() },
      { label: 'GitHub', url: str(socialsObj.github).trim() },
      { label: 'Instagram', url: str(socialsObj.instagram).trim() },
      { label: 'Telegram', url: str(socialsObj.telegram).trim() },
      { label: 'Website', url: str(socialsObj.website).trim() }
    ].filter(x => safeHref(x.url));
    const skills = (Array.isArray(d.skills) ? d.skills : []).map(s => {
      if (typeof s === 'string') return { name: str(s).trim(), level: null };
      if (s && typeof s === 'object') return { name: str(s.name).trim(), level: (Number.isFinite(Number(s.level)) ? Math.max(0, Math.min(100, Number(s.level))) : null) };
      return { name: '', level: null };
    }).filter(s => s.name);
    const skillNames = skills.map(s => s.name);
    const projects = (Array.isArray(d.projects) ? d.projects : []).map(p => ({
      title: str(p.title || p.name).trim(),
      description: str(p.description).trim(),
      image: safeDataUrl(p.image, ['image/jpeg', 'image/png', 'image/webp']),
      tags: cleanStringList(p.tags),
      category: str(p.category).trim(),
      year: str(p.year).trim(),
      points: cleanStringList(p.points),
      demo: safeHref(p.demo || p.link) ? str(p.demo || p.link).trim() : str(p.demo || p.link).trim(),
      code: safeHref(p.code || p.codeLink) ? str(p.code || p.codeLink).trim() : str(p.code || p.codeLink).trim(),
      // compat
      name: str(p.title || p.name).trim(),
      link: str(p.demo || p.link).trim(),
      codeLink: str(p.code || p.codeLink).trim()
    })).filter(p => p.title || p.description || p.image || p.demo || p.code || p.tags.length || p.points.length || p.category || p.year);
    const experience = (Array.isArray(d.experience) ? d.experience : []).map(x => {
      const details = cleanStringList(x.details);
      const desc = details.join('\n');
      return {
        role: str(x.role).trim(),
        company: str(x.company).trim(),
        start: str(x.start).trim(),
        end: str(x.end).trim(),
        details,
        description: desc
      };
    }).filter(x => x.role || x.company || x.details.length || x.start || x.end);
    const education = (Array.isArray(d.education) ? d.education : []).map(x => ({
      school: str(x.school).trim(),
      degree: str(x.degree).trim(),
      start: str(x.start).trim(),
      end: str(x.end).trim(),
      grade: str(x.grade || x.gpa).trim(),
      // compat
      gpa: str(x.grade || x.gpa).trim(),
      description: '',
      kind: 'education'
    })).filter(x => x.school || x.degree || x.start || x.end || x.grade);
    const certifications = (Array.isArray(d.certifications) ? d.certifications : []).map(x => ({
      title: str(x.title || x.name).trim(),
      issuer: str(x.issuer || x.school).trim(),
      year: str(x.year || x.end || x.start).trim(),
      description: str(x.description).trim()
    })).filter(x => x.title || x.issuer || x.year || x.description);
    const languages = (Array.isArray(d.languages) ? d.languages : []).map(x => ({
      name: str(x.name).trim(),
      level: str(x.level).trim()
    })).filter(x => x.name || x.level);
    const services = (Array.isArray(d.services) ? d.services : []).map(x => {
      const items = cleanStringList(x.items);
      const desc = items.length ? items.join(', ') : str(x.description).trim();
      return {
        title: str(x.title).trim(),
        subtitle: str(x.subtitle).trim(),
        items,
        price: str(x.price).trim(),
        description: desc
      };
    }).filter(x => x.title || x.subtitle || x.items.length || x.price || x.description);
    const stats = (Array.isArray(d.stats) ? d.stats : []).map(x => ({
      value: str(x.value).trim(),
      label: str(x.label).trim()
    })).filter(x => x.value && x.label);
    const logos = (Array.isArray(d.logos) ? d.logos : (Array.isArray(d.clientLogos) ? d.clientLogos : [])).map(x => ({
      name: str(x.name).trim(),
      image: safeDataUrl(x.image, ['image/jpeg', 'image/png', 'image/webp'])
    })).filter(x => x.name || x.image);
    const roles = cleanStringList(d.roles);
    const position = str(d.position).trim() || roles[0] || '';
    const address = str(contact.address).trim();
    const showAddress = !!contact.addressVisible && !!address;
    const age = str(d.age).trim();
    const showAge = !!d.ageVisible && !!age;

    return {
      // canonical
      name: str(d.name).trim(),
      handle: str(d.handle).trim(),
      pronouns: str(d.pronouns).trim(),
      age: showAge ? age : '',
      position,
      roles,
      headline: str(d.headline).trim() || position,
      intro: str(d.intro).trim(),
      about: str(d.about).trim(),
      location: str(d.location).trim(),
      available: !!d.available,
      photo: safeDataUrl(d.photo, ['image/jpeg', 'image/png', 'image/webp']) || str(d.photo || ''),
      // canonical: cv string is the downloadable CV reference when included; cvFile keeps metadata
      cv: (function(){ const data = safeDataUrl(cv.data, ['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document']); return (cv.included && data) ? data : ''; })(),
      cvFile: {
        data: safeDataUrl(cv.data, ['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
        name: str(cv.name).trim(),
        type: str(cv.type).trim(),
        included: !!cv.included
      },
      // legacy object shape used by existing templates
      cvObject: {
        data: (cv.included ? safeDataUrl(cv.data, ['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document']) : ''),
        name: str(cv.name).trim(),
        type: str(cv.type).trim()
      },
      contact: {
        email: str(contact.email).trim(),
        phone: str(contact.phone).trim(),
        address: showAddress ? address : '',
        // compat
        location: str(d.location).trim(),
        website: str(socialsObj.website).trim()
      },
      socials: {
        linkedin: str(socialsObj.linkedin).trim(),
        github: str(socialsObj.github).trim(),
        instagram: str(socialsObj.instagram).trim(),
        telegram: str(socialsObj.telegram).trim(),
        website: str(socialsObj.website).trim()
      },
      socialsList: socialArr,
      // legacy: many existing templates expect socials as array
      socialLinksCompat: socialArr,
      skills,
      experience,
      education,
      projects,
      certifications,
      languages,
      services,
      stats,
      clientsText: str(d.clientsText).trim(),
      logos,

      // compatibility for existing templates
      availability: str(d.availability).trim() || (d.available ? 'Available for work' : ''),
      heroButtons: (Array.isArray(d.heroButtons) ? d.heroButtons : [])
        .map(b => ({ label: str(b && b.label).trim(), url: str(b && b.url).trim() }))
        .filter(b => b.label && safeHref(b.url))
        .slice(0, 2),
      clientLogos: logos,
      socialLinks: socialArr,
      socialsList: socialArr,
      social: socialsObj,
      // expose both: skill objects canonical + names for legacy templates
      skillItems: skills,
      skillsList: skillNames,
      skillsText: skillNames,
      // skill names array in the same `skills` slot would break canonical templates, so keep canonical as objects
      // and also provide plain strings for old templates that expect strings.
      skillNames: skillNames,
      contactLegacy: {
        email: str(contact.email).trim(),
        phone: str(contact.phone).trim(),
        location: str(d.location).trim(),
        website: str(socialsObj.website).trim(),
        address: showAddress ? address : ''
      },
      contactInfo: {
        email: str(contact.email).trim(),
        phone: str(contact.phone).trim(),
        location: str(d.location).trim(),
        website: str(socialsObj.website).trim()
      }
    };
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
    const html = t.render(buildTemplateData(), motionOptions(true));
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
          return storeCvFile(file).then(embedded => {
            status.textContent = embedded
              ? 'Done! Your form has been pre-filled and your CV is ready for the Download CV button.'
              : 'Done! Your form has been pre-filled. To add a Download CV button, upload a PDF or DOCX under 2 MB in Basics.';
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
          });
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
        start: str(x.start), end: str(x.end), description: str(x.description),
        kind: str(x.kind).toLowerCase() === 'certificate' ? 'certificate' : 'education',
        gpa: str(x.gpa)
      }));
    }
    if (Array.isArray(result.projects) && result.projects.length && state.projects.length === 0) {
      state.projects = result.projects.map(x => ({
        id: uid(),
        name: str(x.name), description: str(x.description), link: str(x.link),
        image: '', tags: [], points: [], codeLink: '', year: '', category: ''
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

    // Data actions
    const sampleBtn = document.getElementById('sampleDataBtn');
    if (sampleBtn) sampleBtn.addEventListener('click', fillSampleData);
    const exportBtn = document.getElementById('exportJsonBtn');
    if (exportBtn) exportBtn.addEventListener('click', exportJson);
    const importBtn = document.getElementById('importJsonBtn');
    const importInput = document.getElementById('importJsonInput');
    if (importBtn && importInput) {
      importBtn.addEventListener('click', () => importInput.click());
      importInput.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try { await importJsonFile(file); }
        catch (err) { showToastMessage(err && err.message ? err.message : 'Could not import that JSON file.'); }
        finally { importInput.value = ''; }
      });
    }

    // Clear data
    document.getElementById('clearDataBtn').addEventListener('click', openConfirmModal);
    document.getElementById('confirmCancel').addEventListener('click', closeConfirmModal);

    // Theme toggle
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    if (themeToggleBtn) {
      themeToggleBtn.addEventListener('click', () => {
        const html = document.documentElement;
        const isDark = html.hasAttribute('data-theme');
        const newTheme = isDark ? 'light' : 'dark';
        setTheme(newTheme);
        // re-run the icon swap
        const icons = themeToggleBtn.querySelectorAll('svg');
        icons.forEach(icon => icon.style.display = 'none');
        const sun = themeToggleBtn.querySelector('.icon-sun');
        const moon = themeToggleBtn.querySelector('.icon-moon');
        if (sun) sun.style.display = newTheme === 'light' ? 'block' : 'none';
        if (moon) moon.style.display = newTheme === 'dark' ? 'block' : 'none';
      });
    }
    document.getElementById('confirmOk').addEventListener('click', async () => {
      closeConfirmModal();
      await clearAllData();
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
    const btnMotionToggle = document.getElementById('btnMotionToggle');
    if (btnMotionToggle) btnMotionToggle.addEventListener('click', () => setMotionEnabled(!(state.meta.motion !== false)));
    syncMotionToggle();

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
  // EXPORT / IMPORT / SAMPLE
  // --------------------------------------------------
  function downloadJson(filename, obj) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportJson() {
    const payload = { version: 2, exportedAt: new Date().toISOString(), data: state };
    downloadJson((slugify(state.name) || 'portfolio') + '-data.json', payload);
    showToastMessage('JSON exported.');
  }

  async function importJsonFile(file) {
    const text = await file.text();
    let parsed;
    try { parsed = JSON.parse(text); } catch (e) { throw new Error('That file is not valid JSON.'); }
    const data = parsed && typeof parsed === 'object' && parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
    state = mergeState(defaultData(), data);
    currentStep = clampStep(state.meta.lastStep || 0);
    storageReady = true;
    await persistState();
    renderStep();
    updateWizardChrome();
    updateResumeBanner();
    refreshLivePreview();
    showSaveState('saved');
    showToastMessage('JSON imported. Review your details before downloading.');
  }

  function fillSampleData() {
    state = mergeState(defaultData(), {
      name: 'Alex Morgan',
      handle: 'alexmorgan',
      pronouns: 'they/them',
      age: '24',
      ageVisible: false,
      position: 'Frontend Developer',
      roles: ['Frontend Developer', 'UI Engineer'],
      headline: 'I build clean, friendly web experiences.',
      intro: 'I turn ideas into simple, responsive websites that feel good to use.',
      about: 'I am a frontend developer who enjoys building thoughtful interfaces. I like clear structure, accessible design, and polishing the small details that make a product feel easy.',
      location: 'Berlin, Germany',
      available: true,
      photo: '',
      contact: { email: 'alex@example.com', phone: '+49 555 0100', address: 'Berlin, Germany', addressVisible: false },
      socials: { linkedin: 'https://linkedin.com/in/alexmorgan', github: 'https://github.com/alexmorgan', instagram: '', telegram: '', website: 'https://alexmorgan.dev' },
      skills: [{name:'HTML',level:90},{name:'CSS',level:90},{name:'JavaScript',level:85},{name:'Accessibility',level:80},{name:'Figma',level:70}],
      experience: [{ id: uid(), role:'Frontend Developer', company:'Studio North', start:'2024', end:'Present', details:['Built responsive landing pages and portfolio sites.','Collaborated with designers to improve UI clarity.'] }],
      education: [{ id: uid(), school:'Berlin Tech College', degree:'BSc Web Development', start:'2021', end:'2024', grade:'Distinction' }],
      projects: [{ id: uid(), title:'Portfolio Maker', description:'A browser-based portfolio builder with live preview and export.', image:'', tags:['HTML','CSS','JavaScript'], category:'Web app', year:'2026', points:['Built form-to-template rendering.','Added one-click HTML download.'], demo:'https://example.com', code:'https://github.com/alexmorgan/portfolio-maker' }],
      certifications: [{ id: uid(), title:'Responsive Web Design', issuer:'freeCodeCamp', year:'2024', description:'' }],
      languages: [{ id: uid(), name:'English', level:'Native' }, { id: uid(), name:'German', level:'B2' }],
      services: [{ id: uid(), title:'Portfolio websites', subtitle:'For students and freelancers', items:['One-page portfolio','Mobile responsive layout','Contact links'], price:'From EUR300' }],
      stats: [{ id: uid(), value:'10+', label:'Projects' }, { id: uid(), value:'2', label:'Years learning' }],
      clientsText: 'Startups, students, and small creative teams.',
      logos: [],
      meta: { skipped: {}, selectedTemplate: 'sunny', lastStep: 0, motion: true, motionToggled: false }
    });
    storageReady = true;
    persistState().catch(()=>{});
    renderStep(); updateWizardChrome(); updateResumeBanner(); refreshLivePreview(); showSaveState('saved');
    showToastMessage('Sample data added. You can edit or clear it anytime.');
  }

  // --------------------------------------------------
  // THEME TOGGLE
  // --------------------------------------------------
  function setTheme(theme) {
    const html = document.documentElement;
    if (theme === 'dark') {
      html.setAttribute('data-theme', 'dark');
      localStorage.setItem('portfolioMakerTheme', 'dark');
    } else {
      html.removeAttribute('data-theme');
      localStorage.setItem('portfolioMakerTheme', 'light');
    }
    // update button ARIA
    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) {
      themeBtn.setAttribute('data-theme', theme);
      const isDark = theme === 'dark';
      themeBtn.setAttribute('aria-pressed', String(isDark));
    }
  }

  function loadPersistedTheme() {
    let theme = 'light'; // default
    try {
      const saved = localStorage.getItem('portfolioMakerTheme');
      if (saved === 'dark') theme = 'dark';
    } catch (e) {}
    return theme;
  }

  // Apply theme before bindGlobalEvents so focus rings use the right vars
  const persistedTheme = loadPersistedTheme();
  setTheme(persistedTheme);

  // Also sync the moon/sun icons on load
  (() => {
    const html = document.documentElement;
    const isDark = html.hasAttribute('data-theme');
    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) {
      themeBtn.setAttribute('data-theme', isDark ? 'dark' : 'light');
      const icons = themeBtn.querySelectorAll('svg');
      icons.forEach(icon => icon.style.display = isDark ? 'none' : 'block');
      // show moon, hide sun when dark; opposite when light
      const sun = themeBtn.querySelector('.icon-sun');
      const moon = themeBtn.querySelector('.icon-moon');
      if (sun) sun.style.display = isDark ? 'none' : 'block';
      if (moon) moon.style.display = isDark ? 'block' : 'none';
    }
  })();

  // --------------------------------------------------
  // INIT
  // --------------------------------------------------
  async function init() {
    try { state = await loadState(); } catch (e) { state = defaultData(); }
    currentStep = clampStep(state.meta.lastStep || 0);
    storageReady = true;
    persistState().catch(() => {}); // migrate legacy draft to IndexedDB

    updateResumeBanner();
    showSaveState('saved');
    renderStep();
    updateWizardChrome();
    applyLivePreviewMode('desktop');
    refreshLivePreview();
    syncMotionToggle();
    showScreen('home');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();

function initPreviewStack() {
  'use strict';

  var stack = document.getElementById('previewStack');
  if (!stack || stack.dataset.ready === 'true') return;
  stack.dataset.ready = 'true';

  var reduceMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var prefersReduced = function () { return !!(reduceMotionQuery && reduceMotionQuery.matches); };

  var cardsData = [
    {
      name: 'Alex Morgan',
      role: 'Frontend Developer',
      accent: '#6D5EF6',
      accentSoft: 'rgba(109,94,246,0.12)',
      location: 'Berlin, Germany',
      projects: ['Portfolio site', 'Landing page', 'Dashboard UI'],
      stats: [['8+', 'Projects'], ['2 yrs', 'Experience']]
    },
    {
      name: 'Riley Chen',
      role: 'Product Designer',
      accent: '#D5B0B0',
      accentSoft: 'rgba(213,176,176,0.20)',
      location: 'Singapore',
      projects: ['Brand system', 'Mobile app', 'Case study'],
      stats: [['15', 'Projects'], ['4 yrs', 'Experience']]
    },
    {
      name: 'Jordan Lee',
      role: 'Creative Developer',
      accent: '#15966B',
      accentSoft: 'rgba(21,150,107,0.12)',
      location: 'Toronto, Canada',
      projects: ['Agency site', '3D showcase', 'E-commerce'],
      stats: [['23', 'Projects'], ['5 yrs', 'Experience']]
    }
  ];

  function makeSvgPlaceholder(label, accent, bg) {
    var safeLabel = String(label).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">'
      + '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="'+bg+'"/><stop offset="100%" stop-color="#FFFFFF"/></linearGradient></defs>'
      + '<rect width="800" height="450" fill="url(#g)"/>'
      + '<circle cx="650" cy="110" r="120" fill="'+accent+'" fill-opacity="0.10"/>'
      + '<circle cx="120" cy="360" r="140" fill="'+accent+'" fill-opacity="0.08"/>'
      + '<rect x="70" y="70" rx="18" ry="18" width="260" height="150" fill="#FFFFFF" fill-opacity="0.72" stroke="'+accent+'" stroke-opacity="0.25"/>'
      + '<rect x="360" y="95" rx="10" ry="10" width="320" height="22" fill="'+accent+'" fill-opacity="0.25"/>'
      + '<rect x="360" y="135" rx="10" ry="10" width="240" height="14" fill="#1A1D46" fill-opacity="0.12"/>'
      + '<rect x="360" y="165" rx="10" ry="10" width="280" height="14" fill="#1A1D46" fill-opacity="0.10"/>'
      + '<rect x="360" y="210" rx="18" ry="18" width="120" height="36" fill="'+accent+'" fill-opacity="0.18" stroke="'+accent+'" stroke-opacity="0.25"/>'
      + '<text x="400" y="340" font-family="Arial, Helvetica, sans-serif" font-size="28" fill="#777586">'+safeLabel+'</text>'
      + '</svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  function makeAvatar(accent) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">'
      + '<defs><linearGradient id="ag" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="'+accent+'" stop-opacity="0.25"/><stop offset="100%" stop-color="#FFFFFF"/></linearGradient></defs>'
      + '<rect width="120" height="120" rx="60" fill="url(#ag)"/>'
      + '<circle cx="60" cy="48" r="18" fill="'+accent+'" fill-opacity="0.35"/>'
      + '<ellipse cx="60" cy="98" rx="30" ry="22" fill="'+accent+'" fill-opacity="0.22"/>'
      + '<circle cx="60" cy="60" r="58" fill="none" stroke="'+accent+'" stroke-opacity="0.25" stroke-width="2"/>'
      + '</svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  function makeThumb(label, accent, bg) {
    var safe = String(label).replace(/&/g,'&amp;').replace(/</g,'&lt;');
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">'
      + '<rect width="400" height="300" rx="24" fill="'+bg+'"/>'
      + '<rect x="28" y="28" width="344" height="170" rx="16" fill="#FFFFFF" fill-opacity="0.72" stroke="'+accent+'" stroke-opacity="0.18"/>'
      + '<rect x="52" y="58" width="120" height="10" rx="5" fill="'+accent+'" fill-opacity="0.30"/>'
      + '<rect x="52" y="82" width="180" height="8" rx="4" fill="#1A1D46" fill-opacity="0.10"/>'
      + '<rect x="52" y="102" width="150" height="8" rx="4" fill="#1A1D46" fill-opacity="0.08"/>'
      + '<circle cx="310" cy="112" r="34" fill="'+accent+'" fill-opacity="0.12"/>'
      + '<text x="28" y="255" font-family="Arial, Helvetica, sans-serif" font-size="22" fill="#3B3B5E">'+safe+'</text>'
      + '</svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  function buildCard(data, index) {
    var card = document.createElement('article');
    card.className = 'preview-card';
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', data.name + ' portfolio preview. Click to bring to front.');
    card.dataset.index = String(index);

    var cover = makeSvgPlaceholder('Portfolio cover image', data.accent, data.accentSoft);
    var avatar = makeAvatar(data.accent);
    var t1 = makeThumb(data.projects[0], data.accent, data.accentSoft);
    var t2 = makeThumb(data.projects[1], data.accent, '#F4F0EB');
    var t3 = makeThumb(data.projects[2], data.accent, '#F0EEFF');

    card.innerHTML = ''
      + '<div class="pc-browser">'
      +   '<span class="pc-dot"></span><span class="pc-dot"></span><span class="pc-dot"></span>'
      +   '<span class="pc-url">polion.app/' + data.name.toLowerCase().replace(/[^a-z0-9]+/g,'-') + '</span>'
      + '</div>'
      + '<div class="pc-cover" style="background-image:url(\'' + cover + '\');">'
      +   '<div class="pc-cover-overlay"></div>'
      +   '<div class="pc-cover-content">'
      +     '<p class="pc-kicker">PORTFOLIO</p>'
      +     '<h3 class="pc-name">' + data.name + '</h3>'
      +     '<p class="pc-role">' + data.role + '</p>'
      +   '</div>'
      + '</div>'
      + '<div class="pc-body">'
      +   '<div class="pc-profile">'
      +     '<div class="pc-avatar" style="background-image:url(\'' + avatar + '\');"></div>'
      +     '<div class="pc-profile-meta">'
      +       '<p class="pc-profile-name">' + data.name + '</p>'
      +       '<p class="pc-profile-loc">' + data.location + '</p>'
      +     '</div>'
      +     '<div class="pc-stats">'
      +       '<div class="pc-stat"><span class="pc-stat-v">' + data.stats[0][0] + '</span><span class="pc-stat-l">' + data.stats[0][1] + '</span></div>'
      +       '<div class="pc-stat"><span class="pc-stat-v">' + data.stats[1][0] + '</span><span class="pc-stat-l">' + data.stats[1][1] + '</span></div>'
      +     '</div>'
      +   '</div>'
      +   '<div class="pc-projects">'
      +     '<div class="pc-project"><div class="pc-thumb" style="background-image:url(\'' + t1 + '\');"></div><span>' + data.projects[0] + '</span></div>'
      +     '<div class="pc-project"><div class="pc-thumb" style="background-image:url(\'' + t2 + '\');"></div><span>' + data.projects[1] + '</span></div>'
      +     '<div class="pc-project"><div class="pc-thumb" style="background-image:url(\'' + t3 + '\');"></div><span>' + data.projects[2] + '</span></div>'
      +   '</div>'
      + '</div>';

    return card;
  }

  var order = [0, 1, 2]; // indices into cards array; order[0] is front
  var cards = cardsData.map(buildCard);
  cards.forEach(function (c) { stack.appendChild(c); });

  // position styles for 3 slots
  function applyPositions() {
    cards.forEach(function (card, i) {
      card.classList.remove('is-front', 'is-second', 'is-third');
      card.style.zIndex = '';
      card.style.transform = '';
      card.style.opacity = '';
      card.style.filter = '';
      card.setAttribute('aria-hidden', 'true');
      card.tabIndex = -1;
    });

    var front = cards[order[0]];
    var second = cards[order[1]];
    var third = cards[order[2]];

    front.classList.add('is-front');
    front.style.zIndex = '30';
    front.style.transform = 'translateX(0px) translateY(0px) scale(1) rotate(0deg)';
    front.style.opacity = '1';
    front.style.filter = 'none';
    front.setAttribute('aria-hidden', 'false');
    front.tabIndex = 0;

    second.classList.add('is-second');
    second.style.zIndex = '20';
    second.style.transform = 'translateX(46px) translateY(26px) scale(0.955) rotate(2.2deg)';
    second.style.opacity = '0.86';
    second.style.filter = 'saturate(0.72) brightness(0.98)';
    second.setAttribute('aria-hidden', 'false');
    second.tabIndex = 0;

    third.classList.add('is-third');
    third.style.zIndex = '10';
    third.style.transform = 'translateX(92px) translateY(52px) scale(0.91) rotate(-2.2deg)';
    third.style.opacity = '0.68';
    third.style.filter = 'saturate(0.55) brightness(0.96)';
    third.setAttribute('aria-hidden', 'false');
    third.tabIndex = 0;
  }

  var timer = null;
  var paused = false;
  var intervalMs = 3000;

  function clearTimer() {
    if (timer) { window.clearInterval(timer); timer = null; }
  }

  function startTimer() {
    clearTimer();
    if (prefersReduced() || paused) return;
    timer = window.setInterval(function () {
      rotateForward();
    }, intervalMs);
  }

  function rotateForward() {
    // front -> back, second -> front, third -> second
    order.push(order.shift());
    applyPositions();
  }

  function bringToFront(cardIndex) {
    var pos = order.indexOf(cardIndex);
    if (pos <= 0) return;
    // rotate until this card is front, preserving relative order
    while (order[0] !== cardIndex) {
      order.push(order.shift());
    }
    applyPositions();
    startTimer(); // reset timer
  }

  // Click/keyboard handlers
  cards.forEach(function (card, i) {
    card.addEventListener('click', function (e) {
      var pos = order.indexOf(i);
      if (pos === 0) return; // front card: no-op
      e.preventDefault();
      bringToFront(i);
    });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        var pos = order.indexOf(i);
        if (pos === 0) return;
        e.preventDefault();
        bringToFront(i);
      }
    });
  });

  // Pause on hover
  stack.addEventListener('mouseenter', function () {
    paused = true;
    clearTimer();
  });
  stack.addEventListener('mouseleave', function () {
    paused = false;
    startTimer();
  });
  // Focus within pause for accessibility
  stack.addEventListener('focusin', function () { paused = true; clearTimer(); });
  stack.addEventListener('focusout', function (e) {
    if (!stack.contains(e.relatedTarget)) { paused = false; startTimer(); }
  });

  // Reduced motion changes
  function handleMotionChange() {
    if (prefersReduced()) { clearTimer(); }
    else { startTimer(); }
  }
  if (reduceMotionQuery) {
    if (reduceMotionQuery.addEventListener) reduceMotionQuery.addEventListener('change', handleMotionChange);
    else if (reduceMotionQuery.addListener) reduceMotionQuery.addListener(handleMotionChange);
  }

  // Visibility pause (avoid stacking rotations when tab hidden)
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { clearTimer(); }
    else { startTimer(); }
  });

  applyPositions();
  // start after a small delay so initial paint is stable
  if (!prefersReduced()) {
    startTimer();
  }

  // expose for debugging/verification
  window.__polionPreviewStack = {
    getOrder: function () { return order.slice(); },
    rotate: function () { rotateForward(); startTimer(); },
    bringToFront: bringToFront,
    cards: cards
  };
}

/* Homepage Portfolio Carousel */
function initHomePortfolioCarousel() {
  'use strict';
  var scene = document.querySelector('.home-preview-scene');
  var stack = document.getElementById('homePreviewStack');
  if (!scene || !stack) return;

  var cardsData = [
    {
      name: 'Alex Morgan',
      role: 'Frontend Developer',
      accent: '#6D5EF6',
      location: 'Berlin, Germany',
      projects: ['Portfolio site', 'Landing page', 'Dashboard UI'],
      stats: [['8+', 'Projects'], ['2 yrs', 'Experience']]
    },
    {
      name: 'Riley Chen',
      role: 'Product Designer',
      accent: '#D5B0B0',
      location: 'Singapore',
      projects: ['Brand system', 'Mobile app', 'Case study'],
      stats: [['15', 'Projects'], ['4 yrs', 'Experience']]
    },
    {
      name: 'Jordan Lee',
      role: 'Creative Developer',
      accent: '#15966B',
      location: 'Toronto, Canada',
      projects: ['Agency site', '3D showcase', 'E-commerce'],
      stats: [['23', 'Projects'], ['5 yrs', 'Experience']]
    }
  ];

  var reduceMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
  var isReduced = function() { return reduceMedia.matches; };

  // Generate SVG data URL placeholders
  function makeSvgW(width, height, bg, fg, label) {
    label = String(label).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '"><rect width="' + width + '" height="' + height + '" fill="' + bg + '"/><circle cx=' + (width*0.81) + ' cy=' + (height*0.24) + ' r=' + (width*0.15) + ' fill="' + fg + '" fill-opacity="0.10"/><circle cx=' + (width*0.15) + ' cy=' + (height*0.9) + ' r=' + (width*0.175) + ' fill="' + fg + '" fill-opacity="0.08"/><rect x=' + (width*0.0875) + ' y=' + (height*0.156) + ' width=' + (width*0.325) + ' height=' + (height*0.333) + ' fill="#FFFFFF" fill-opacity="0.72" stroke="' + fg + '" stroke-opacity="0.25"/><rect x=' + (width*0.45) + ' y=' + (height*0.21) + ' width=' + (width*0.3) + ' height=' + (height*0.088) + ' fill="' + fg + '" fill-opacity="0.25"/><rect x=' + (width*0.45) + ' y=' + (height*0.27) + ' width=' + (width*0.24) + ' height=' + (height*0.088) + ' fill="' + fg + '" fill-opacity="0.10"/><rect x=' + (width*0.45) + ' y=' + (height*0.33) + ' width=' + (width*0.12) + ' height=' + (height*0.05) + ' fill="' + fg + '" fill-opacity="0.18" stroke="' + fg + '" stroke-opacity="0.25"/><text x=' + (width/2) + ' y=' + (height*0.82) + ' font-family="Arial, Helvetica, sans-serif" font-size=' + (width*0.035) + ' fill="#777586">' + label + '</text></svg>'
    );
  }

  function makeAvatar(accent) {
    return makeSvgW(120, 120, '#FFFFFF', accent, '');
  }

  function makeThumb(label, accent, bg) {
    var safe = String(label).replace(/&/g,'&amp;').replace(/</g,'&lt;');
    return makeSvgW(400, 300, bg, accent, safe);
  }

  function buildCard(data, i) {
    var card = document.createElement('article');
    card.className = 'home-preview-card';
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', data.name + ' portfolio preview. Click to bring to front.');
    card.dataset.index = i;

    card.innerHTML = '\
      <div class="pc-browser">\
        <span class="pc-dot"></span><span class="pc-dot"></span><span class="pc-dot"></span>\
        <span class="pc-url">polion.app/' + data.name.toLowerCase().replace(/[^a-z0-9]+/g,'-') + '</span>\
      </div>\
      <div class="pc-cover" style="background-image:url(' + makeThumb(data.projects[0], data.accent, '#F4F0EB') + ');">\
        <div class="pc-cover-overlay"></div>\
        <div class="pc-cover-content">\
          <p class="pc-kicker">PORTFOLIO</p>\
          <h3 class="pc-name">' + data.name + '</h3>\
          <p class="pc-role">' + data.role + '</p>\
        </div>\
      </div>\
      <div class="pc-body">\
        <div class="pc-profile">\
          <div class="pc-avatar" style="background-image:url(' + makeAvatar(data.accent) + ');"></div>\
          <div class="pc-profile-meta">\
            <p class="pc-profile-name">' + data.name + '</p>\
            <p class="pc-profile-loc">' + data.location + '</p>\
          </div>\
          <div class="pc-stats">\
            <div class="pc-stat"><span class="pc-stat-v">' + data.stats[0][0] + '</span><span class="pc-stat-l">' + data.stats[0][1] + '</span></div>\
            <div class="pc-stat"><span class="pc-stat-v">' + data.stats[1][0] + '</span><span class="pc-stat-l">' + data.stats[1][1] + '</span></div>\
          </div>\
        </div>\
        <div class="pc-projects">\
          <div class="pc-project"><div class="pc-thumb" style="background-image:url(' + makeThumb(data.projects[1], data.accent, '#F4F0EB') + '"></div><span>' + data.projects[1] + '</span></div>\
          <div class="pc-project"><div class="pc-thumb" style="background-image:url(' + makeThumb(data.projects[2], data.accent, '#F0EEFF') + '"></div><span>' + data.projects[2] + '</span></div>\
          <div class="pc-project"><div class="pc-thumb" style="background-image:url(' + makeThumb(data.projects[0], data.accent, '#F4F0EB') + '"></div><span>' + data.projects[0] + '</span></div>\
        </div>\
      </div>';

    return card;
  }

  var order = [0, 1, 2];
  var cards = cardsData.map(buildCard);
  stack.innerHTML = '';
  cards.forEach(function(c) { stack.appendChild(c); });

  var scene = document.querySelector('.home-preview-scene');
  var stackEl = document.getElementById('homePreviewStack');

  function applyPositions() {
    cards.forEach(function(card, i) {
      card.classList.remove('is-front', 'is-second', 'is-third');
      card.style.zIndex = '';
      card.style.transform = '';
      card.style.opacity = '';
      card.style.filter = '';
      card.setAttribute('aria-hidden', 'true');
      card.tabIndex = -1;
    });

    var front = cards[order[0]];
    var second = cards[order[1]];
    var third = cards[order[2]];

    front.classList.add('is-front');
    front.style.zIndex = '30';
    front.style.transform = 'translateX(0px) translateY(0px) scale(1) rotate(0deg)';
    front.style.opacity = '1';
    front.style.filter = 'none';
    front.setAttribute('aria-hidden', 'false');
    front.tabIndex = 0;

    second.classList.add('is-second');
    second.style.zIndex = '20';
    second.style.transform = 'translateX(28px) translateY(18px) scale(0.94) rotate(2deg)';
    second.style.opacity = '0.86';
    second.style.filter = 'saturate(0.74) brightness(0.98)';
    second.setAttribute('aria-hidden', 'false');
    second.tabIndex = 0;

    third.classList.add('is-third');
    third.style.zIndex = '10';
    third.style.transform = 'translateX(52px) translateY(36px) scale(0.88) rotate(-2deg)';
    third.style.opacity = '0.68';
    third.style.filter = 'saturate(0.55) brightness(0.96)';
    third.setAttribute('aria-hidden', 'false');
    third.tabIndex = 0;
  }

  var timer = null;
  var paused = false;
  var intervalMs = 3000;

  function clearTimer() {
    if (timer) { window.clearInterval(timer); timer = null; }
  }

  function startTimer() {
    clearTimer();
    if (isReduced() || paused) return;
    timer = window.setInterval(function() {
      rotateForward();
    }, intervalMs);
  }

  function rotateForward() {
    order.push(order.shift());
    applyPositions();
  }

  function bringToFront(idx) {
    var pos = order.indexOf(idx);
    if (pos <= 0) return;
    while (order[0] !== idx) {
      order.push(order.shift());
    }
    applyPositions();
    startTimer();
  }

  // click/keyboard handlers
  cards.forEach(function(card, i) {
    card.addEventListener('click', function(e) {
      var pos = order.indexOf(i);
      if (pos === 0) return;
      e.preventDefault();
      bringToFront(i);
    });
    card.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        var pos = order.indexOf(i);
        if (pos === 0) return;
        e.preventDefault();
        bringToFront(i);
      }
    });
  });

  // hover pause / resume
  stack.addEventListener('mouseenter', function() { paused = true; clearTimer(); });
  stack.addEventListener('mouseleave', function() { paused = false; startTimer(); });
  stack.addEventListener('focusin', function() { paused = true; clearTimer(); });
  stack.addEventListener('focusout', function(e) {
    if (!stack.contains(e.relatedTarget)) { paused = false; startTimer(); }
  });

  // reduced motion
  function onMotionChange() {
    if (isReduced()) { clearTimer(); }
    else { startTimer(); }
  }
  if (reduceMedia.addEventListener) reduceMedia.addEventListener('change', onMotionChange);
  else if (reduceMedia.addListener) reduceMedia.addListener(onMotionChange);

  // visibility change
  document.addEventListener('visibilitychange', function() {
    if (document.hidden) { clearTimer(); }
    else { startTimer(); }
  });

  applyPositions();
  if (!isReduced()) { startTimer(); }

  // expose for verification
  window.__homePreviewStack = {
    getOrder: function() { return order.slice(); },
    rotate: function() { rotateForward(); startTimer(); },
    bringToFront: bringToFront,
    cards: cards
  };
}

// run after DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHomePortfolioCarousel);
} else {
  initHomePortfolioCarousel();
}
