/* ===========================================
   Template: Editorial
   A spacious sage-and-ink portfolio with tall type.
   Exposes: window.PortfolioTemplates.editorial
   =========================================== */
(function () {
  'use strict';

  window.PortfolioTemplates = window.PortfolioTemplates || {};

  const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
  const CV_TYPES = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

  function esc(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function has(v) { return String(v ?? '').trim().length > 0; }

  function initials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function normalizeUrl(url) {
    const raw = String(url || '').trim();
    if (!raw) return '';
    if (/^(https?:\/\/|mailto:|tel:)/i.test(raw)) return raw;
    if (/^[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(raw)) return 'https://' + raw;
    return '';
  }

  function safeHref(url) {
    const n = normalizeUrl(url);
    return /^(https?:\/\/|mailto:|tel:)/i.test(n) ? n : '';
  }

  function safeDataUrl(value, allowedTypes) {
    const raw = String(value || '').trim();
    if (!/^data:/i.test(raw)) return '';
    const match = raw.match(/^data:([^;,]+)(?:;[^,]*)?,/i);
    if (!match) return '';
    const type = match[1].toLowerCase();
    return allowedTypes.map(t => String(t).toLowerCase()).includes(type) ? raw : '';
  }

  function displayUrl(url) {
    return String(url || '').trim().replace(/^https?:\/\//i, '').replace(/\/$/, '');
  }

  function sectionVisible(data, key, contentCheck) {
    if (data.skipped && data.skipped[key]) return false;
    return contentCheck();
  }

  function svg(paths) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
  }

  function mailIcon() {
    return svg('<rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="m4 7 8 6 8-6"></path>');
  }

  function arrowIcon() {
    return svg('<path d="M5 12h14"></path><polyline points="13 6 19 12 13 18"></polyline>');
  }

  function sectionHead(kicker, title, italic) {
    return `<div class="section-head">
      <p class="section-kicker">${esc(kicker)}</p>
      <h2 class="section-title">${esc(title)}${has(italic) ? ` <em>${esc(italic)}</em>` : ''}</h2>
    </div>`;
  }

  function heroButtonHtml(button, index) {
    const external = /^https?:\/\//i.test(button.href);
    const attrs = [`href="${esc(button.href)}"`];
    if (button.download) attrs.push(`download="${esc(button.download)}"`);
    if (external) attrs.push('target="_blank"', 'rel="noopener noreferrer"');
    return `<a class="btn ${index === 0 ? 'btn-solid' : 'btn-line'}" ${attrs.join(' ')}>${esc(button.label)}</a>`;
  }

  function statHtml(stat, index) {
    return `<div class="stat">
      <span class="stat-num">${esc(stat.value)}</span>
      <span class="stat-label">${esc(stat.label)}</span>
      <span class="stat-index">${String(index + 1).padStart(2, '0')}</span>
    </div>`;
  }

  function serviceHtml(service, index) {
    return `<article class="service">
      <span class="service-index">${String(index + 1).padStart(2, '0')}</span>
      <span class="service-mark" aria-hidden="true"><i></i><i></i></span>
      <h3 class="service-title">${esc(service.title)}</h3>
      ${has(service.description) ? `<p class="service-desc">${esc(service.description)}</p>` : ''}
    </article>`;
  }

  function clientHtml(client) {
    if (has(client.image)) {
      return `<div class="client-card is-image">
        <img src="${esc(client.image)}" alt="${has(client.name) ? 'Logo of ' + esc(client.name) : 'Client logo'}">
      </div>`;
    }
    return `<div class="client-card is-text"><span>${esc(client.name)}</span></div>`;
  }

  function projectHtml(project, index) {
    const demoHref = safeHref(project.link);
    const codeHref = safeHref(project.codeLink);
    const category = has(project.category) ? project.category : (project.tags[0] || '');
    const extraTags = project.tags.filter(t => t !== category).slice(0, 3);
    const actions = [];
    if (demoHref) actions.push(`<a class="btn btn-line btn-small" href="${esc(demoHref)}" target="_blank" rel="noopener noreferrer">View project ${arrowIcon()}</a>`);
    if (codeHref) actions.push(`<a class="text-link" href="${esc(codeHref)}" target="_blank" rel="noopener noreferrer">Source</a>`);

    return `<article class="work-item">
      ${has(project.image) ? `<div class="work-media"><img src="${esc(project.image)}" alt="${has(project.name) ? 'Screenshot of ' + esc(project.name) : 'Project screenshot'}"></div>` : ''}
      <div class="work-info">
        <div class="work-meta">
          <span class="work-number">${String(index + 1).padStart(2, '0')}</span>
          ${has(project.year) ? `<span class="work-year">${esc(project.year)}</span>` : ''}
          ${has(category) ? `<span class="work-tag">${esc(category)}</span>` : ''}
          ${extraTags.map(t => `<span class="work-tag is-quiet">${esc(t)}</span>`).join('')}
        </div>
        ${has(project.name) ? `<h3 class="work-title">${esc(project.name)}</h3>` : ''}
        ${has(project.description) ? `<p class="work-desc">${esc(project.description)}</p>` : ''}
        ${project.points.length ? `<ul class="work-points">${project.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
        ${actions.length ? `<div class="work-actions">${actions.join('')}</div>` : ''}
      </div>
    </article>`;
  }

  function experienceHtml(item) {
    const dates = [item.start, item.end].filter(has).join(' — ');
    return `<article class="entry">
      <div class="entry-head">
        <h3 class="entry-title">${esc(item.role)}</h3>
        ${has(dates) ? `<span class="entry-date">${esc(dates)}</span>` : ''}
      </div>
      ${has(item.company) ? `<p class="entry-sub">${esc(item.company)}</p>` : ''}
      ${item.points && item.points.length ? `<ul class="work-points">${item.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
      ${has(item.description) ? `<p class="entry-desc">${esc(item.description)}</p>` : ''}
    </article>`;
  }

  function educationHtml(item) {
    const dates = [item.start, item.end].filter(has).join(' — ');
    const isCertificate = item.kind === 'certificate';
    return `<article class="entry">
      <div class="entry-head">
        <h3 class="entry-title">${esc(item.degree)}</h3>
        ${has(dates) ? `<span class="entry-date">${esc(dates)}</span>` : ''}
      </div>
      ${has(item.school) ? `<p class="entry-sub">${esc(item.school)}</p>` : ''}
      <div class="entry-badges">
        ${isCertificate ? '<span class="entry-badge">Certificate</span>' : ''}
        ${!isCertificate && has(item.gpa) ? `<span class="entry-badge">GPA ${esc(item.gpa)}</span>` : ''}
      </div>
      ${has(item.description) ? `<p class="entry-desc">${esc(item.description)}</p>` : ''}
    </article>`;
  }

  function render(data) {
    const d = data || {};
    const N = window.PortfolioData ? window.PortfolioData(d) : null;
    const skipped = d.skipped || {};
    const name = has(d.name) ? String(d.name).trim() : '';
    const position = has(d.position) ? String(d.position).trim() : '';
    const headline = has(d.headline) ? String(d.headline).trim() : '';
    const intro = has(d.intro) ? String(d.intro).trim() : '';
    const pronouns = has(d.pronouns) ? String(d.pronouns).trim() : '';
    const about = has(d.about) ? String(d.about).trim() : '';
    const photo = safeDataUrl(d.photo, IMAGE_TYPES);
    const contact = d.contact || {};
    const email = has(contact.email) ? String(contact.email).trim() : '';
    const phone = has(contact.phone) ? String(contact.phone).trim() : '';
    const location = has(contact.location || d.location) ? String(contact.location || d.location).trim() : '';
    const websiteRaw = has(contact.website) ? contact.website : ((d.socials && !Array.isArray(d.socials) && d.socials.website) || (d.social && d.social.website) || (d.socialsObj && d.socialsObj.website) || '');
    const website = has(websiteRaw) ? String(websiteRaw).trim() : '';
    const websiteHref = safeHref(website);
    const cvObj = (d.cv && typeof d.cv === 'object') ? d.cv : ((d.cvFile && typeof d.cvFile==='object') ? d.cvFile : (d.cvObject || {}));
    const cvString = typeof d.cv === 'string' ? d.cv : '';
    const cvHref = safeDataUrl(cvObj.data || cvString, CV_TYPES);
    const cvName = has(cvObj.name) ? String(cvObj.name).trim() : 'cv';

    const stats = Array.isArray(d.stats)
      ? d.stats.filter(x => has(x && x.label) && has(x && x.value)).map(x => ({
          label: String(x.label).trim(), value: String(x.value).trim()
        }))
      : [];
    const services = Array.isArray(d.services)
      ? d.services.filter(x => has(x && x.title) || has(x && x.description)).map(x => ({
          title: String(x.title || '').trim(), description: String(x.description || '').trim()
        }))
      : [];
    const clientLogos = Array.isArray(d.clientLogos)
      ? d.clientLogos.filter(x => has(x && x.name) || has(x && x.image)).map(x => ({
          name: String(x.name || '').trim(), image: safeDataUrl(x.image, IMAGE_TYPES)
        }))
      : [];
    const skills = (Array.isArray(d.skillNames) ? d.skillNames : (Array.isArray(d.skillsList) ? d.skillsList : (Array.isArray(d.skills) ? d.skills : [])))
      .map(s => (s && typeof s === 'object') ? String(s.name || '').trim() : String(s || '').trim()).filter(has);
    const experience = Array.isArray(d.experience)
      ? d.experience.filter(x => has(x && x.role) || has(x && x.company) || has(x && x.description) || has(x && x.start) || has(x && x.end)).map(x => ({
          role: String(x.role || '').trim(), company: String(x.company || '').trim(),
          start: String(x.start || '').trim(), end: String(x.end || '').trim(),
          description: String(x.description || '').trim(),
          points: Array.isArray(x.points) ? x.points.filter(has).map(p => String(p).trim()) : []
        }))
      : [];
    const education = Array.isArray(d.education)
      ? d.education.filter(x => has(x && x.degree) || has(x && x.school) || has(x && x.description) || has(x && x.gpa) || has(x && x.start) || has(x && x.end)).map(x => ({
          degree: String(x.degree || '').trim(), school: String(x.school || '').trim(),
          start: String(x.start || '').trim(), end: String(x.end || '').trim(),
          description: String(x.description || '').trim(),
          kind: String(x.kind).toLowerCase() === 'certificate' ? 'certificate' : 'education',
          gpa: String(x.gpa || '').trim()
        }))
      : [];
    const projects = Array.isArray(d.projects)
      ? d.projects.filter(x => has(x && (x.name||x.title)) || has(x && x.description) || has(x && (x.link||x.demo)) || has(x && x.image) || has(x && (x.codeLink||x.code)) || has(x && x.year) || has(x && x.category) || (Array.isArray(x.tags) && x.tags.some(has)) || (Array.isArray(x.points) && x.points.some(has))).map(x => ({
          name: String(x.name || x.title || '').trim(), description: String(x.description || '').trim(),
          link: String(x.link || x.demo || '').trim(), image: safeDataUrl(x.image, IMAGE_TYPES),
          tags: Array.isArray(x.tags) ? x.tags.filter(has).map(t => String(t).trim()) : [],
          points: Array.isArray(x.points) ? x.points.filter(has).map(p => String(p).trim()) : [],
          codeLink: String(x.codeLink || x.code || '').trim(), year: String(x.year || '').trim(),
          category: String(x.category || '').trim()
        }))
      : [];
    const socialsRaw = Array.isArray(d.socialsList) ? d.socialsList : (Array.isArray(d.socialLinks) ? d.socialLinks : (Array.isArray(d.socials) ? d.socials : []));
    const socials = socialsRaw.filter(x => x && (has(x.label) || has(x.url))).map(x => ({ label: String((x.label || '')).trim(), url: String((x.url || '')).trim() }));

    const certifications = N ? N.certifications : [];
    const languages = N ? N.languages : [];
    const clientsText = N ? N.clientsText : '';
    const age = N ? N.age : '';
    const availability = N ? N.availability : '';

    const heroButtons = (Array.isArray(d.heroButtons) ? d.heroButtons : [])
      .map(b => ({ label: String((b && b.label) || '').trim(), url: safeHref(b && b.url) }))
      .filter(b => b.label && b.url)
      .slice(0, 2);

    const firstSocialHref = !skipped.socials ? (socials.map(s => safeHref(s.url)).find(Boolean) || '') : '';
    const allowedEmail = !skipped.contact ? email : '';
    const allowedWebsiteHref = !skipped.contact ? websiteHref : '';
    const contactHref = allowedEmail ? 'mailto:' + allowedEmail : (allowedWebsiteHref || firstSocialHref);
    const contactButton = contactHref && !skipped.contact && !skipped.socials ? [{ label: 'Contact', href: contactHref }] : [];
    const actions = (!skipped.basics ? heroButtons : []).concat(contactButton).slice(0, 3);
    if (cvHref && !skipped.basics) actions.push({ label: 'Download CV', href: cvHref, download: cvName });

    const heroHasIdentity = !skipped.basics && (
      has(name) || has(position) || has(headline) || has(intro) || has(pronouns) ||
      (!skipped.photo && has(photo)) || heroButtons.length > 0 || (!skipped.contact && has(contactHref)) ||
      (!skipped.socials && socials.length > 0)
    );
    const heroHasStats = !skipped.extras && stats.length > 0;
    const showHero = heroHasIdentity || heroHasStats;
    const showPhoto = !skipped.photo && (has(photo) || has(name)) && showHero;

    const showAbout = sectionVisible(d, 'about', () => has(about));
    const showServices = sectionVisible(d, 'extras', () => services.length > 0);
    const showClients = sectionVisible(d, 'extras', () => clientLogos.length > 0 || has(clientsText));
    const showStatsBlock = sectionVisible(d, 'extras', () => stats.length > 0) && !showHero;
    const showProjects = sectionVisible(d, 'projects', () => projects.length > 0);
    const showExperience = sectionVisible(d, 'experience', () => experience.length > 0);
    const showSkills = sectionVisible(d, 'skills', () => skills.length > 0);
    const showEducation = sectionVisible(d, 'education', () => education.length > 0 || certifications.length > 0 || languages.length > 0);
    const showContact = sectionVisible(d, 'contact', () => has(email) || has(phone) || has(location) || has(websiteHref)) ||
      sectionVisible(d, 'socials', () => socials.length > 0);

    const nav = [];
    if (showAbout) nav.push('<a href="#about">About</a>');
    if (showServices) nav.push('<a href="#services">Services</a>');
    if (showClients) nav.push('<a href="#clients">Clients</a>');
    if (showProjects) nav.push('<a href="#projects">Work</a>');
    if (showExperience) nav.push('<a href="#experience">Experience</a>');
    if (showSkills) nav.push('<a href="#skills">Skills</a>');
    if (showEducation) nav.push('<a href="#education">Education</a>');
    if (showContact) nav.push('<a href="#contact">Contact</a>');

    const navHtml = nav.length ? `<nav class="nav-links" aria-label="Sections">${nav.join('')}</nav>` : '';
    const contactActionHtml = contactHref && showContact
      ? `<a class="btn btn-ink btn-small" href="${esc(contactHref)}">Contact</a>`
      : '';
    const mobileMenuHtml = nav.length
      ? `<details class="mobile-menu">
          <summary class="menu-button" aria-label="Open navigation menu">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"></path></svg>
          </summary>
          <nav class="mobile-nav" aria-label="Sections">${nav.join('')}</nav>
        </details>`
      : '';

    const aboutAside = [];
    if (has(pronouns) && !skipped.basics) aboutAside.push({ label: 'Pronouns', value: pronouns });
    if (has(age)) aboutAside.push({ label: 'Age', value: age });
    if (has(location) && !skipped.contact) aboutAside.push({ label: 'Based in', value: location });
    if (has(website) && !skipped.contact) aboutAside.push({ label: 'Website', value: website, href: websiteHref });

    const contactActions = [];
    if (email && !skipped.contact) contactActions.push(`<a class="btn btn-solid" href="mailto:${esc(email)}">Send email</a>`);
    if (websiteHref && !skipped.contact) contactActions.push(`<a class="btn btn-line" href="${esc(websiteHref)}" target="_blank" rel="noopener noreferrer">Website</a>`);
    if (!skipped.socials) {
      socials.filter(s => safeHref(s.url)).forEach(s => {
        contactActions.push(`<a class="text-link" href="${esc(safeHref(s.url))}" target="_blank" rel="noopener noreferrer">${esc(has(s.label) ? s.label : displayUrl(s.url))}${arrowIcon()}</a>`);
      });
    }

    const titleSize = position.length > 26 ? 'is-long' : position.length > 16 ? 'is-medium' : '';
    const safeTitle = (name || 'Portfolio') + (position ? ' — ' + position : '');
    const contactDetail = [
      !skipped.contact ? email : '',
      !skipped.contact ? phone : '',
      !skipped.contact ? location : ''
    ].filter(has).join(' · ');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(safeTitle)}</title>
  ${intro ? `<meta name="description" content="${esc(intro)}">` : ''}
  <style>
    :root {
      --sage: #AAB6A7;
      --sage-soft: #C8D1C4;
      --sage-pale: #E7EBE3;
      --ink: #111411;
      --muted: #586158;
      --paper: #F7F7F2;
      --line: #C9D1C5;
      --white: #FFFFFF;
      --max: 1180px;
    }
    *, *::before, *::after { box-sizing: border-box; }
    html { scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
    body {
      margin: 0;
      background: var(--sage);
      color: var(--ink);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      font-size: 16px;
      line-height: 1.7;
      -webkit-font-smoothing: antialiased;
    }
    img { display: block; max-width: 100%; }
    a { color: inherit; }
    p, h1, h2, h3 { margin: 0; }
    ul { margin: 0; padding: 0; list-style: none; }
    section { scroll-margin-top: 84px; }
    :focus-visible { outline: 3px solid var(--ink); outline-offset: 3px; }
    .condensed {
      font-family: "Arial Narrow", "Helvetica Neue", "Liberation Sans Narrow", "Nimbus Sans Narrow", sans-serif;
      font-stretch: condensed;
      letter-spacing: -0.055em;
      text-transform: uppercase;
    }
    .serif { font-family: Georgia, "Times New Roman", "Noto Serif", serif; }

    .topbar {
      position: sticky;
      top: 0;
      z-index: 50;
      background: rgba(170, 182, 167, 0.94);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-bottom: 1px solid rgba(17, 20, 17, 0.18);
    }
    .topbar-inner {
      max-width: var(--max);
      margin: 0 auto;
      padding: 12px 26px;
      display: flex;
      align-items: center;
      gap: 24px;
    }
    .brand {
      font-size: 13px;
      font-weight: 800;
      letter-spacing: 0.13em;
      text-transform: uppercase;
      text-decoration: none;
      max-width: 32vw;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .nav-links {
      margin-left: auto;
      display: flex;
      align-items: center;
      gap: 20px;
      flex-wrap: wrap;
    }
    .nav-links a {
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      text-decoration: none;
      border-bottom: 1px solid transparent;
      padding-bottom: 2px;
    }
    .nav-links a:hover { border-color: var(--ink); }
    .topbar-actions { display: flex; align-items: center; gap: 10px; }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 9px;
      min-height: 42px;
      padding: 9px 18px;
      border: 1px solid var(--ink);
      border-radius: 999px;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      text-decoration: none;
      transition: transform 0.18s ease, background 0.18s ease, color 0.18s ease;
    }
    .btn:hover { transform: translateY(-2px); }
    .btn svg { width: 15px; height: 15px; }
    .btn-ink { background: var(--ink); color: #FFFFFF; }
    .btn-solid { background: var(--ink); color: #FFFFFF; }
    .btn-line { background: transparent; color: var(--ink); }
    .btn-line:hover { background: var(--ink); color: #FFFFFF; }
    .btn-small { min-height: 36px; padding: 7px 15px; font-size: 11px; }
    .mobile-menu { display: none; position: relative; }
    .menu-button {
      list-style: none;
      width: 40px;
      height: 40px;
      display: grid;
      place-items: center;
      border: 1px solid rgba(17, 20, 17, 0.4);
      border-radius: 50%;
      cursor: pointer;
      background: rgba(255, 255, 255, 0.35);
    }
    .menu-button::-webkit-details-marker { display: none; }
    .menu-button svg { width: 19px; height: 19px; }
    .mobile-nav {
      position: absolute;
      right: 0;
      top: calc(100% + 10px);
      min-width: 200px;
      padding: 10px;
      display: flex;
      flex-direction: column;
      background: var(--paper);
      border: 1px solid var(--line);
      border-radius: 14px;
      box-shadow: 0 16px 36px rgba(17, 20, 17, 0.16);
    }
    .mobile-nav a {
      padding: 9px 11px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      text-decoration: none;
    }
    .mobile-nav a:hover { background: var(--sage-pale); }

    .page { max-width: var(--max); margin: 0 auto; padding: 0 26px 90px; }

    .hero {
      display: grid;
      grid-template-columns: minmax(0, 1.2fr) minmax(250px, 0.8fr);
      gap: 48px;
      align-items: end;
      padding: 78px 0 64px;
      border-bottom: 1px solid rgba(17, 20, 17, 0.3);
    }
    .hero-main { min-width: 0; }
    .hero-eyebrow {
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      margin-bottom: 20px;
      color: #394139;
    }
    .hero-title {
      font-size: clamp(52px, 9.4vw, 132px);
      line-height: 0.86;
      font-weight: 800;
      overflow-wrap: anywhere;
      hyphens: auto;
      text-wrap: balance;
    }
    .hero-title.is-medium { font-size: clamp(44px, 7.4vw, 104px); }
    .hero-title.is-long { font-size: clamp(36px, 5.8vw, 82px); }
    .hero-serif {
      margin-top: 14px;
      font-size: clamp(22px, 3.2vw, 40px);
      line-height: 1.2;
      font-style: italic;
      overflow-wrap: anywhere;
    }
    .hero-intro {
      margin-top: 22px;
      max-width: 620px;
      font-size: 16px;
      line-height: 1.85;
      color: #313931;
      white-space: pre-line;
    }
    .hero-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 30px; }
    .hero-side { display: flex; flex-direction: column; align-items: flex-end; gap: 30px; min-width: 0; }
    .portrait-wrap { position: relative; width: min(100%, 300px); }
    .portrait {
      width: 100%;
      aspect-ratio: 4 / 4.6;
      overflow: hidden;
      display: grid;
      place-items: center;
      background: var(--sage-pale);
      border: 12px solid rgba(17, 20, 17, 0.9);
      border-top: 0;
      border-radius: 0 0 170px 170px;
    }
    .portrait img { width: 100%; height: 100%; object-fit: cover; }
    .portrait-initials {
      font-size: clamp(44px, 7vw, 76px);
      font-weight: 800;
      letter-spacing: -0.05em;
    }
    .portrait-caption {
      position: absolute;
      bottom: -12px;
      right: 12px;
      padding: 5px 12px;
      background: var(--paper);
      border: 1px solid var(--ink);
      border-radius: 999px;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }
    .stats-rail {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
      gap: 14px;
    }
    .stat {
      position: relative;
      padding: 12px 10px 10px;
      border-top: 1px solid var(--ink);
      min-width: 0;
    }
    .stat-num {
      display: block;
      font-size: clamp(28px, 3.6vw, 46px);
      line-height: 1;
      font-weight: 800;
      letter-spacing: -0.05em;
      overflow-wrap: anywhere;
    }
    .stat-label {
      display: block;
      margin-top: 7px;
      font-size: 11px;
      font-weight: 700;
      line-height: 1.4;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #394139;
      overflow-wrap: anywhere;
    }
    .stat-index { display: none; }

    .sheet {
      margin-top: 28px;
      padding: 50px;
      background: var(--paper);
      border: 1px solid rgba(17, 20, 17, 0.14);
      box-shadow: 0 14px 34px rgba(17, 20, 17, 0.07);
    }
    .sheet.is-dark { background: var(--ink); color: var(--paper); border-color: var(--ink); }
    .section-head { margin-bottom: 32px; }
    .section-kicker {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: #5B675B;
      margin-bottom: 9px;
    }
    .sheet.is-dark .section-kicker { color: var(--sage-soft); }
    .section-title {
      font-size: clamp(30px, 4.2vw, 54px);
      line-height: 1;
      font-weight: 800;
    }
    .section-title em {
      display: block;
      margin-top: 6px;
      font-size: 0.68em;
      font-weight: 400;
      letter-spacing: -0.02em;
    }

    .about-grid { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(230px, 0.7fr); gap: 46px; }
    .about-grid.is-single { grid-template-columns: 1fr; }
    .about-text { font-size: 18px; line-height: 1.95; white-space: pre-line; overflow-wrap: anywhere; }
    .about-aside { display: flex; flex-direction: column; gap: 0; }
    .fact {
      padding: 13px 0;
      border-top: 1px solid var(--line);
    }
    .fact:last-child { border-bottom: 1px solid var(--line); }
    .fact-label {
      display: block;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: var(--muted);
    }
    .fact-value {
      display: block;
      margin-top: 3px;
      font-size: 15px;
      font-weight: 650;
      overflow-wrap: anywhere;
    }

    .services-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px; }
    .service {
      padding: 20px 16px 22px;
      border: 1px solid var(--line);
      background: #FFFFFF;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .service-index {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.12em;
      color: var(--muted);
    }
    .service-mark { display: flex; gap: 4px; height: 22px; align-items: flex-end; }
    .service-mark i { display: block; width: 8px; background: var(--ink); }
    .service-mark i:first-child { height: 12px; }
    .service-mark i:last-child { height: 22px; background: var(--sage); }
    .service-title { font-size: 18px; line-height: 1.25; font-weight: 800; overflow-wrap: anywhere; }
    .service-desc { font-size: 13px; line-height: 1.7; color: var(--muted); overflow-wrap: anywhere; }

    .clients-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; }
    .client-card {
      height: 110px;
      display: grid;
      place-items: center;
      padding: 16px;
      border: 1px solid var(--line);
      background: #FFFFFF;
      min-width: 0;
    }
    .client-card img {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
      filter: grayscale(1);
      opacity: 0.82;
    }
    .client-card.is-text span {
      font-size: 17px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      text-align: center;
      overflow-wrap: anywhere;
    }

    .work-list { display: flex; flex-direction: column; gap: 34px; }
    .work-item {
      display: grid;
      grid-template-columns: minmax(0, 1.25fr) minmax(250px, 0.75fr);
      gap: 28px;
      align-items: center;
      padding-bottom: 34px;
      border-bottom: 1px solid var(--line);
    }
    .work-item:last-child { border-bottom: 0; padding-bottom: 0; }
    .work-media {
      aspect-ratio: 16 / 10;
      overflow: hidden;
      background: var(--sage-pale);
      min-width: 0;
    }
    .work-media img { width: 100%; height: 100%; object-fit: cover; }
    .work-info { min-width: 0; }
    .work-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 14px; }
    .work-number {
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.14em;
      margin-right: 4px;
    }
    .work-year, .work-tag {
      padding: 4px 9px;
      border: 1px solid var(--line);
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      overflow-wrap: anywhere;
    }
    .work-year { background: var(--ink); color: #FFFFFF; border-color: var(--ink); }
    .work-tag.is-quiet { opacity: 0.65; }
    .work-title { font-size: clamp(24px, 3vw, 38px); line-height: 1.1; font-weight: 800; overflow-wrap: anywhere; }
    .work-desc { margin-top: 12px; font-size: 14px; line-height: 1.8; color: var(--muted); white-space: pre-line; }
    .work-points { margin-top: 14px; display: flex; flex-direction: column; gap: 7px; }
    .work-points li { position: relative; padding-left: 16px; font-size: 13px; line-height: 1.6; overflow-wrap: anywhere; }
    .work-points li::before { content: ""; position: absolute; left: 0; top: 8px; width: 6px; height: 1px; background: var(--ink); }
    .work-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 14px; margin-top: 20px; }
    .text-link {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      text-decoration: none;
      border-bottom: 1px solid currentColor;
      padding-bottom: 2px;
    }
    .text-link svg { width: 13px; height: 13px; }

    .entry-list { display: flex; flex-direction: column; }
    .entry {
      padding: 20px 0;
      border-top: 1px solid var(--line);
    }
    .entry:last-child { border-bottom: 1px solid var(--line); }
    .entry-head { display: flex; justify-content: space-between; align-items: baseline; gap: 18px; flex-wrap: wrap; }
    .entry-title { font-size: 20px; line-height: 1.3; font-weight: 800; overflow-wrap: anywhere; }
    .entry-date { font-size: 12px; font-weight: 700; letter-spacing: 0.05em; color: var(--muted); white-space: nowrap; }
    .entry-sub { margin-top: 3px; font-size: 14px; color: var(--muted); overflow-wrap: anywhere; }
    .entry-badges { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 9px; }
    .entry-badge {
      padding: 3px 9px;
      border-radius: 999px;
      background: var(--sage-pale);
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    .entry-desc { margin-top: 10px; font-size: 14px; line-height: 1.75; color: #3F483F; white-space: pre-line; overflow-wrap: anywhere; }

    .skills-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 30px; }
    .skill {
      padding: 14px 0;
      border-top: 1px solid var(--line);
      font-size: 17px;
      font-weight: 700;
      overflow-wrap: anywhere;
    }
    .skill::before { content: "—"; margin-right: 10px; color: #6F7B6E; }

    .contact-grid {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(240px, 0.7fr);
      gap: 36px;
      align-items: end;
    }
    .contact-title { font-size: clamp(40px, 6vw, 82px); line-height: 0.92; font-weight: 800; }
    .contact-detail { margin-top: 16px; font-size: 16px; color: var(--sage-pale); overflow-wrap: anywhere; }
    .contact-actions { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
    .sheet.is-dark .btn-line { color: var(--paper); border-color: var(--paper); }
    .sheet.is-dark .btn-line:hover { background: var(--paper); color: var(--ink); }
    .sheet.is-dark .btn-solid { background: var(--sage-pale); color: var(--ink); border-color: var(--sage-pale); }
    .sheet.is-dark .text-link { color: var(--sage-pale); }

    .footer {
      max-width: var(--max);
      margin: 0 auto;
      padding: 0 26px 36px;
      display: flex;
      justify-content: space-between;
      gap: 18px;
      flex-wrap: wrap;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #394139;
    }

    @media (max-width: 1000px) {
      .services-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .work-item { grid-template-columns: 1fr; }
      .work-media { aspect-ratio: 16 / 9; }
    }
    @media (max-width: 820px) {
      .nav-links { display: none; }
      .mobile-menu { display: block; margin-left: auto; }
      .topbar-inner { padding: 10px 18px; gap: 12px; }
      .topbar-actions .btn { display: none; }
      .page { padding: 0 18px 64px; }
      .hero { grid-template-columns: 1fr; gap: 34px; padding: 52px 0 44px; }
      .hero-side { align-items: stretch; }
      .portrait-wrap { width: min(100%, 280px); }
      .stats-rail { grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); }
      .sheet { padding: 32px 22px; }
      .about-grid, .contact-grid { grid-template-columns: 1fr; gap: 26px; }
      .footer { padding: 0 18px 28px; }
    }
    @media (max-width: 540px) {
      .brand { max-width: 48vw; font-size: 11px; }
      .hero-title { font-size: clamp(38px, 12vw, 62px); }
      .hero-title.is-medium { font-size: clamp(34px, 10vw, 52px); }
      .hero-title.is-long { font-size: clamp(30px, 8vw, 44px); }
      .services-grid { grid-template-columns: 1fr; }
      .skills-grid { grid-template-columns: 1fr; }
      .stats-rail { grid-template-columns: 1fr 1fr; }
      .portrait { border-width: 9px; border-radius: 0 0 130px 130px; }
      .sheet { padding: 26px 18px; }
      .work-actions .btn { flex: 1 1 100%; }
    }
    @media (prefers-reduced-motion: reduce) {
      html { scroll-behavior: auto; }
      .btn { transition: none; }
    }
  </style>
</head>
<body>
  <header class="topbar" id="top">
    <div class="topbar-inner">
      <a class="brand condensed" href="#top">${esc(name || 'Portfolio')}</a>
      ${navHtml}
      <div class="topbar-actions">
        ${contactActionHtml}
        ${mobileMenuHtml}
      </div>
    </div>
  </header>

  <main class="page">
    ${showHero ? `
    <section class="hero" id="hero">
      <div class="hero-main">
        ${has(name) && !skipped.basics ? `<p class="hero-eyebrow">${esc(name)}${has(pronouns) && !skipped.basics ? ' · ' + esc(pronouns) : ''}</p>` : ''}
        ${has(position) && !skipped.basics ? `<h1 class="hero-title condensed ${titleSize}">${esc(position)}</h1>` : ''}
        ${has(headline) && !skipped.basics ? `<p class="hero-serif serif">${esc(headline)}</p>` : ''}
        ${has(intro) && !skipped.basics ? `<p class="hero-intro">${esc(intro)}</p>` : ''}
        ${has(availability) ? `<p class="hero-intro" style="margin-top:10px"><span class="entry-badge">${esc(availability)}</span></p>` : ''}
        ${actions.length ? `<div class="hero-actions">${actions.map(heroButtonHtml).join('')}</div>` : ''}
      </div>
      <div class="hero-side">
        ${showPhoto ? `
        <div class="portrait-wrap">
          <div class="portrait">
            ${has(photo) ? `<img src="${esc(photo)}" alt="${has(name) ? 'Photo of ' + esc(name) : 'Profile photo'}">` : `<span class="portrait-initials condensed">${esc(initials(name))}</span>`}
          </div>
          ${has(name) && !skipped.basics ? '<span class="portrait-caption">' + esc(name) + '</span>' : ''}
        </div>` : ''}
        ${showStatsBlock || stats.length ? `<div class="stats-rail">${stats.map(statHtml).join('')}</div>` : ''}
      </div>
    </section>` : ''}

    ${showStatsBlock ? `
    <section class="sheet" id="stats">
      ${sectionHead('By the numbers', 'A few', 'details')}
      <div class="stats-rail">${stats.map(statHtml).join('')}</div>
    </section>` : ''}

    ${showServices ? `
    <section class="sheet" id="services">
      ${sectionHead('Services', 'What I', 'can do')}
      <div class="services-grid">${services.map(serviceHtml).join('')}</div>
    </section>` : ''}

    ${showClients ? `
    <section class="sheet" id="clients">
      ${sectionHead('Clients', 'Good', 'company')}
      ${has(clientsText) ? `<p class="about-text" style="margin-bottom:20px">${esc(clientsText)}</p>` : ''}
      <div class="clients-grid">${clientLogos.map(clientHtml).join('')}</div>
    </section>` : ''}

    ${showAbout ? `
    <section class="sheet" id="about">
      ${sectionHead('About', 'A little', 'context')}
      <div class="about-grid ${aboutAside.length ? '' : 'is-single'}">
        <p class="about-text">${esc(about)}</p>
        ${aboutAside.length ? `<div class="about-aside">${aboutAside.map(f => `
          <div class="fact">
            <span class="fact-label">${esc(f.label)}</span>
            ${f.href && has(f.href) ? `<a class="fact-value" href="${esc(f.href)}" target="_blank" rel="noopener noreferrer">${esc(f.value)}</a>` : `<span class="fact-value">${esc(f.value)}</span>`}
          </div>`).join('')}</div>` : ''}
      </div>
    </section>` : ''}

    ${showProjects ? `
    <section class="sheet" id="projects">
      ${sectionHead('Selected work', 'Recent', 'projects')}
      <div class="work-list">${projects.map(projectHtml).join('')}</div>
    </section>` : ''}

    ${showExperience ? `
    <section class="sheet" id="experience">
      ${sectionHead('Experience', 'Where I have', 'worked')}
      <div class="entry-list">${experience.map(experienceHtml).join('')}</div>
    </section>` : ''}

    ${showSkills ? `
    <section class="sheet" id="skills">
      ${sectionHead('Skills', 'Tools and', 'strengths')}
      <div class="skills-grid">${skills.map(s => `<div class="skill">${esc(s)}</div>`).join('')}</div>
    </section>` : ''}

    ${showEducation ? `
    <section class="sheet" id="education">
      ${sectionHead('Education', 'How I', 'learned')}
      <div class="entry-list">${education.map(educationHtml).join('')}</div>
      ${certifications.length ? `<h3 class="entry-title" style="margin:28px 0 12px">Certifications</h3><div class="entry-list">${certifications.map(c => `<article class="entry"><div class="entry-head"><h3 class="entry-title">${esc(c.title || 'Certificate')}</h3>${has(c.year) ? `<span class="entry-date">${esc(c.year)}</span>` : ''}</div>${has(c.issuer) ? `<p class="entry-sub">${esc(c.issuer)}</p>` : ''}${has(c.description) ? `<p class="entry-desc">${esc(c.description)}</p>` : ''}</article>`).join('')}</div>` : ''}
      ${languages.length ? `<h3 class="entry-title" style="margin:28px 0 12px">Languages</h3><div class="skills-grid">${languages.map(l => `<div class="skill">${esc(l.name)}${has(l.level) ? ' — ' + esc(l.level) : ''}</div>`).join('')}</div>` : ''}
    </section>` : ''}

    ${showContact ? `
    <section class="sheet is-dark" id="contact">
      <div class="contact-grid">
        <div>
          <p class="section-kicker">Contact</p>
          <h2 class="contact-title condensed">Let's make<br>something good</h2>
          ${has(contactDetail) ? `<p class="contact-detail">${esc(contactDetail)}</p>` : ''}
        </div>
        <div class="contact-actions">${contactActions.join('')}</div>
      </div>
    </section>` : ''}
  </main>

  <footer class="footer">
    <span>${esc(name || 'Portfolio')}</span>
    <span>${has(position) ? esc(position) : 'Portfolio'}</span>
  </footer>
  <script>(function(){document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.mobile-nav a');if(!a)return;var d=a.closest('details');if(d)d.open=false;});})();<\/script>
</body>
</html>`;
  }

  window.PortfolioTemplates.editorial = {
    name: 'Editorial',
    description: 'Sage grey, tall condensed type, and generous editorial space.',
    render: render
  };
})();
