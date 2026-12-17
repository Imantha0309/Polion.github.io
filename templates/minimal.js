/* ===========================================
   Template: Minimal
   A clean, light portfolio with generous whitespace.
   Exposes: window.PortfolioTemplates.minimal
   =========================================== */
(function () {
  'use strict';

  window.PortfolioTemplates = window.PortfolioTemplates || {};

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
    if (!parts.length) return 'Y';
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

  function displayUrl(url) {
    return String(url || '').trim().replace(/^https?:\/\//i, '').replace(/\/$/, '');
  }

  function safeHref(url) {
    const n = normalizeUrl(url);
    return /^(https?:\/\/|mailto:|tel:)/i.test(n) ? n : '';
  }

  function joinParts(parts, sep) {
    return parts.filter(has).join(sep);
  }

  function sectionVisible(data, key, contentCheck) {
    if (data.skipped && data.skipped[key]) return false;
    return contentCheck();
  }

  function render(data) {
    const d = data || {};
    const N = window.PortfolioData ? window.PortfolioData(d) : d;
    const name = N.name || 'Your Name';
    const position = N.position || '';
    const headline = N.headline || position;
    const intro = N.intro || '';
    const availability = N.availability || '';
    const age = N.age || '';
    const about = N.about || '';
    const photo = N.photo || '';
    const skills = (N.skills || []).map(s => s.name).filter(has);
    const experience = N.experience || [];
    const education = N.education || [];
    const certifications = N.certifications || [];
    const languages = N.languages || [];
    const projects = N.projects || [];
    const services = N.services || [];
    const stats = N.stats || [];
    const logos = N.logos || [];
    const socials = N.socials || [];
    const heroButtons = N.heroButtons || [];
    const cvHref = N.cvHref || '';
    const cvName = N.cvName || 'cv';
    const contact = {
      email: N.email, phone: N.phone, location: N.location, website: N.website, address: N.address
    };

    const hasContact = has(contact.email) || has(contact.phone) || has(contact.location) || has(contact.website) || has(contact.address);
    const showPhoto = true; // always show avatar area (photo or initials fallback)
    const showBasics = sectionVisible(d, 'basics', () => has(name) || has(position));
    const showAge = sectionVisible(d, 'age', () => has(age));
    const showAbout = sectionVisible(d, 'about', () => has(about) || has(N.clientsText) || logos.length > 0);
    const showSkills = sectionVisible(d, 'skills', () => skills.length > 0);
    const showExperience = sectionVisible(d, 'experience', () => experience.length > 0);
    const showEducation = sectionVisible(d, 'education', () => education.length > 0 || certifications.length > 0 || languages.length > 0);
    const showProjects = sectionVisible(d, 'projects', () => projects.length > 0);
    const showServices = services.length > 0;
    const showStats = stats.length > 0;
    const showContact = sectionVisible(d, 'contact', () => hasContact) || sectionVisible(d, 'socials', () => socials.length > 0);
    const showSocials = sectionVisible(d, 'socials', () => socials.length > 0);

    const contactItems = [];
    if (has(contact.email)) {
      const email = String(contact.email).trim();
      contactItems.push(`<li><span class="contact-label">Email</span><a class="contact-value" href="mailto:${esc(email)}">${esc(email)}</a></li>`);
    }
    if (has(contact.phone)) {
      const phone = String(contact.phone).trim();
      const tel = phone.replace(/[^\d+]/g, '');
      contactItems.push(`<li><span class="contact-label">Phone</span><a class="contact-value" href="tel:${esc(tel)}">${esc(phone)}</a></li>`);
    }
    if (has(contact.location)) {
      contactItems.push(`<li><span class="contact-label">Location</span><span class="contact-value">${esc(contact.location)}</span></li>`);
    }
    if (has(contact.website)) {
      const href = safeHref(contact.website);
      const label = esc(displayUrl(contact.website));
      contactItems.push(`<li><span class="contact-label">Website</span>${href ? `<a class="contact-value" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label}</a>` : `<span class="contact-value">${label}</span>`}</li>`);
    }
    if (has(contact.address) && contact.address !== contact.location) {
      contactItems.push(`<li><span class="contact-label">Address</span><span class="contact-value">${esc(contact.address)}</span></li>`);
    }

    const socialItems = socials.map(s => {
      const href = safeHref(s.url);
      const label = esc(s.label || displayUrl(s.url) || 'Link');
      return href
        ? `<a class="social-pill" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label}</a>`
        : `<span class="social-pill">${label}</span>`;
    }).join('');
    const heroActions = [];
    heroButtons.forEach(b => heroActions.push(`<a class="social-pill" href="${esc(b.url)}" target="_blank" rel="noopener noreferrer">${esc(b.label)}</a>`));
    if (cvHref) heroActions.push(`<a class="social-pill" href="${esc(cvHref)}" download="${esc(cvName)}">Download CV</a>`);
    if (N.email) heroActions.push(`<a class="social-pill" href="mailto:${esc(N.email)}">Contact</a>`);
    const heroActionsHtml = heroActions.length ? `<div class="socials" style="margin-top:20px">${heroActions.join('')}</div>` : '';

    const skillsHtml = skills.map(s => `<span class="skill-tag">${esc(s)}</span>`).join('');

    const experienceHtml = experience.map(item => {
      const date = joinParts([item.start, item.end], ' – ');
      return `
        <article class="entry">
          <div class="entry-top">
            <div class="entry-main">
              <h3 class="entry-title">${esc(item.role || 'Role')}</h3>
              ${has(item.company) ? `<p class="entry-org">${esc(item.company)}</p>` : ''}
            </div>
            ${date ? `<p class="entry-date">${esc(date)}</p>` : ''}
          </div>
          ${item.points.length ? `<ul class="entry-points">${item.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
        </article>
      `;
    }).join('');

    const educationHtml = education.map(item => {
      const date = joinParts([item.start, item.end], ' – ');
      return `
        <article class="entry">
          <div class="entry-top">
            <div class="entry-main">
              <h3 class="entry-title">${esc(item.degree || 'Education')}</h3>
              ${has(item.school) ? `<p class="entry-org">${esc(item.school)}</p>` : ''}
              ${has(item.grade) ? `<p class="entry-org">Grade: ${esc(item.grade)}</p>` : ''}
            </div>
            ${date ? `<p class="entry-date">${esc(date)}</p>` : ''}
          </div>
          ${has(item.description) ? `<p class="entry-desc">${esc(item.description)}</p>` : ''}
        </article>
      `;
    }).join('') + (certifications.length ? `<div class="entry-subblock"><h4 class="entry-subtitle">Certifications</h4>${certifications.map(c => `<article class="entry"><div class="entry-main"><h3 class="entry-title">${esc(c.title || 'Certificate')}</h3>${has(c.issuer) ? `<p class="entry-org">${esc(c.issuer)}</p>` : ''}${has(c.description) ? `<p class="entry-desc">${esc(c.description)}</p>` : ''}</div>${has(c.year) ? `<p class="entry-date">${esc(c.year)}</p>` : ''}</article>`).join('')}</div>` : '') + (languages.length ? `<div class="entry-subblock"><h4 class="entry-subtitle">Languages</h4>${languages.map(l => `<article class="entry"><div class="entry-main"><h3 class="entry-title">${esc(l.name)}</h3>${has(l.level) ? `<p class="entry-org">${esc(l.level)}</p>` : ''}</div></article>`).join('')}</div>` : '');

    const projectsHtml = projects.map(item => {
      const href = item.demo;
      const linkLabel = displayUrl(item.demo);
      return `
        <article class="project-card">
          ${item.image ? `<img class="project-image" src="${esc(item.image)}" alt="${esc(item.name || 'Project')}">` : ''}
          <div class="project-top">
            <h3 class="project-name">${esc(item.name || 'Project')}</h3>
            ${href ? `<a class="project-link" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(linkLabel)} <span aria-hidden="true">↗</span></a>` : ''}
          </div>
          ${(has(item.category) || has(item.year)) ? `<p class="entry-date" style="margin-bottom:8px">${esc(joinParts([item.category, item.year], ' · '))}</p>` : ''}
          ${has(item.description) ? `<p class="project-desc">${esc(item.description)}</p>` : ''}
          ${item.points.length ? `<ul class="entry-points">${item.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
          ${item.tags.length ? `<div class="skills-list" style="margin-top:12px">${item.tags.map(t => `<span class="skill-tag" style="padding:4px 10px;font-size:12px">${esc(t)}</span>`).join('')}</div>` : ''}
          ${item.code ? `<p style="margin-top:10px"><a class="project-link" href="${esc(item.code)}" target="_blank" rel="noopener noreferrer">View code ↗</a></p>` : ''}
        </article>
      `;
    }).join('');

    const servicesHtml = showServices ? `
    <section class="section" id="services">
      <div class="section-label"><span>Services</span></div>
      <div class="section-body">
        ${services.map(s => `<article class="entry"><div class="entry-top"><div class="entry-main"><h3 class="entry-title">${esc(s.title || 'Service')}</h3>${has(s.subtitle) ? `<p class="entry-org">${esc(s.subtitle)}</p>` : ''}${has(s.description) ? `<p class="entry-desc">${esc(s.description)}</p>` : ''}${s.items.length ? `<div class="skills-list" style="margin-top:10px">${s.items.map(it => `<span class="skill-tag" style="padding:4px 10px;font-size:12px">${esc(it)}</span>`).join('')}</div>` : ''}</div>${has(s.price) ? `<p class="entry-date">${esc(s.price)}</p>` : ''}</div></article>`).join('')}
      </div>
    </section>` : '';

    const statsHtml = showStats ? `
    <section class="section" id="stats">
      <div class="section-label"><span>Numbers</span></div>
      <div class="section-body">
        <div class="about-text" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:16px">
          ${stats.map(st => `<div><b style="font-size:28px;display:block">${esc(st.value)}</b><span class="entry-date">${esc(st.label)}</span></div>`).join('')}
        </div>
      </div>
    </section>` : '';

    const clientsHtml = (has(N.clientsText) || logos.length) ? `
    <section class="section" id="clients">
      <div class="section-label"><span>Clients</span></div>
      <div class="section-body">
        ${has(N.clientsText) ? `<p class="about-text" style="font-size:16px">${esc(N.clientsText)}</p>` : ''}
        ${logos.length ? `<div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:12px;align-items:center">${logos.map(l => l.image ? `<img src="${esc(l.image)}" alt="${esc(l.name)}" style="max-height:44px;max-width:130px;object-fit:contain">` : `<span class="skill-tag">${esc(l.name)}</span>`).join('')}</div>` : ''}
      </div>
    </section>` : '';

    const navItems = [];
    if (showAbout) navItems.push('<a href="#about">About</a>');
    if (showSkills) navItems.push('<a href="#skills">Skills</a>');
    if (showExperience) navItems.push('<a href="#experience">Experience</a>');
    if (showEducation) navItems.push('<a href="#education">Education</a>');
    if (showProjects) navItems.push('<a href="#projects">Projects</a>');
    if (showServices) navItems.push('<a href="#services">Services</a>');
    if (showContact || showSocials) navItems.push('<a href="#contact">Contact</a>');
    const mobileMenuHtml = navItems.length ? `<details class="mobile-menu"><summary class="menu-btn" aria-label="Open menu"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></summary><nav class="mobile-nav" aria-label="Sections">${navItems.join('')}</nav></details>` : '';

    const avatarHtml = photo
      ? `<img class="avatar-img" src="${photo}" alt="Photo of ${esc(name)}">`
      : `<span class="avatar-initials" aria-hidden="true">${esc(initials(name))}</span>`;

    const safeTitle = esc(name) + (position ? ' – ' + esc(position) : '');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${safeTitle}</title>
  <style>
    :root {
      --bg: #FAFAF7;
      --paper: #FFFFFF;
      --ink: #1F1F1D;
      --muted: #666560;
      --soft: #8A8883;
      --line: #E6E3DC;
      --accent: #6E8A7A;
      --accent-pale: #EDF3EF;
      --max: 1060px;
    }
    *, *::before, *::after { box-sizing: border-box; }
    html { scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, "Noto Sans", "Liberation Sans", sans-serif;
      font-size: 16px;
      line-height: 1.7;
      color: var(--ink);
      background: var(--bg);
      -webkit-font-smoothing: antialiased;
    }
    img { display: block; max-width: 100%; }
    a { color: inherit; }
    p, h1, h2, h3, h4 { margin: 0; }
    ul { margin: 0; padding: 0; list-style: none; }

    .page {
      max-width: var(--max);
      margin: 0 auto;
      padding: 40px 28px 72px;
    }

    /* Header */
    .masthead {
      padding: 28px 0 36px;
      border-bottom: 1px solid var(--line);
      margin-bottom: 0;
    }
    .masthead-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 24px;
      margin-bottom: 40px;
      flex-wrap: wrap;
    }
    .brand-mark {
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--muted);
    }
    .nav {
      display: flex;
      flex-wrap: wrap;
      gap: 10px 22px;
    }
    .nav a {
      font-size: 14px;
      color: var(--muted);
      text-decoration: none;
      transition: color 0.2s ease;
    }
    .nav a:hover { color: var(--ink); }
    .mobile-menu { display: none; position: relative; }
    .menu-btn { list-style: none; width: 40px; height: 40px; display: grid; place-items: center; border-radius: 8px; border: 1px solid var(--line); background: var(--paper); cursor: pointer; color: var(--ink); }
    .menu-btn::-webkit-details-marker { display: none; }
    .mobile-nav { position: absolute; right: 0; top: calc(100% + 8px); min-width: 190px; padding: 10px; display: flex; flex-direction: column; gap: 2px; background: var(--paper); border: 1px solid var(--line); border-radius: 10px; box-shadow: 0 10px 24px rgba(31,31,29,.1); z-index: 60; }
    .mobile-nav a { padding: 8px 10px; border-radius: 6px; color: var(--ink); text-decoration: none; font-size: 14px; font-weight: 600; }
    .mobile-nav a:hover { background: #F3F2EE; }
    .entry-points { margin-top: 8px; display: grid; gap: 4px; font-size: 15px; color: #555451; padding-left: 18px; list-style: disc; }
    .entry-subblock { margin-top: 26px; }
    .entry-subtitle { font-size: 13px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: var(--soft); margin: 0 0 8px; }
    .project-image { width: 100%; aspect-ratio: 16/9; object-fit: cover; border-radius: 6px; margin-bottom: 14px; }
    .hero-extra { margin-top: 16px; font-size: 16px; color: var(--muted); max-width: 640px; white-space: pre-line; }

    .hero {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 40px;
      align-items: end;
    }
    .hero-kicker {
      font-size: 13px;
      font-weight: 600;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--accent);
      margin-bottom: 18px;
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .hero-kicker::before {
      content: "";
      width: 28px;
      height: 1px;
      background: var(--accent);
      flex-shrink: 0;
    }
    .hero-name {
      font-size: clamp(38px, 6.2vw, 76px);
      line-height: 1.04;
      letter-spacing: -0.03em;
      font-weight: 700;
      color: var(--ink);
      margin-bottom: 16px;
      word-wrap: break-word;
    }
    .hero-title {
      font-size: clamp(18px, 2.2vw, 24px);
      line-height: 1.5;
      color: var(--muted);
      font-weight: 400;
      max-width: 640px;
    }
    .hero-meta {
      margin-top: 20px;
      font-size: 14px;
      color: var(--soft);
    }
    .avatar {
      width: 148px;
      height: 148px;
      border-radius: 50%;
      background: #EFEEEA;
      border: 1px solid var(--line);
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .avatar-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .avatar-initials {
      font-size: 42px;
      font-weight: 600;
      letter-spacing: 0.02em;
      color: #8A8882;
      text-transform: uppercase;
    }

    /* Sections */
    .section {
      padding: 38px 0;
      border-bottom: 1px solid var(--line);
      display: grid;
      grid-template-columns: 220px minmax(0, 1fr);
      gap: 32px;
      align-items: start;
    }
    .section:last-of-type {
      border-bottom: none;
      padding-bottom: 0;
    }
    .section-label {
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--soft);
      padding-top: 6px;
      position: sticky;
      top: 20px;
    }
    .section-label span {
      display: inline-flex;
      align-items: center;
      gap: 14px;
    }
    .section-label span::before {
      content: "";
      width: 18px;
      height: 1px;
      background: #CFCBC4;
    }
    .section-body { min-width: 0; }

    .about-text {
      font-size: 18px;
      line-height: 1.9;
      color: #3D3D3A;
      white-space: pre-line;
      max-width: 760px;
    }

    /* Skills */
    .skills-list {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .skill-tag {
      display: inline-flex;
      padding: 9px 16px;
      font-size: 14px;
      line-height: 1.4;
      color: #3E3E3B;
      background: #F3F2EE;
      border: 1px solid #E7E5DF;
      border-radius: 4px;
    }

    /* Entries */
    .entry {
      padding: 24px 0;
      border-bottom: 1px solid #ECEAE5;
    }
    .entry:first-child { padding-top: 2px; }
    .entry:last-child { border-bottom: none; padding-bottom: 0; }
    .entry-top {
      display: flex;
      justify-content: space-between;
      gap: 24px;
      align-items: flex-start;
      margin-bottom: 10px;
    }
    .entry-main { min-width: 0; }
    .entry-title {
      font-size: 20px;
      line-height: 1.35;
      font-weight: 600;
      color: var(--ink);
      margin-bottom: 4px;
    }
    .entry-org {
      font-size: 15px;
      color: var(--muted);
    }
    .entry-date {
      font-size: 14px;
      color: var(--soft);
      white-space: nowrap;
      padding-top: 4px;
      flex-shrink: 0;
    }
    .entry-desc {
      font-size: 15px;
      line-height: 1.85;
      color: #555451;
      white-space: pre-line;
      max-width: 720px;
    }

    /* Projects */
    .projects-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
    }
    .project-card {
      padding: 24px 24px 22px;
      border: 1px solid var(--line);
      background: var(--paper);
      border-radius: 6px;
      min-width: 0;
    }
    .project-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 10px;
    }
    .project-name {
      font-size: 18px;
      line-height: 1.35;
      font-weight: 600;
      color: var(--ink);
    }
    .project-link {
      font-size: 13px;
      color: var(--accent);
      text-decoration: none;
      white-space: nowrap;
      flex-shrink: 0;
      padding-top: 3px;
    }
    .project-link:hover { text-decoration: underline; text-underline-offset: 3px; }
    .project-desc {
      font-size: 15px;
      line-height: 1.8;
      color: #5A5956;
      white-space: pre-line;
    }

    /* Contact */
    .contact-list {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 18px 32px;
    }
    .contact-label {
      display: block;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--soft);
      margin-bottom: 6px;
    }
    .contact-value {
      font-size: 16px;
      color: var(--ink);
      text-decoration: none;
      word-break: break-word;
    }
    a.contact-value:hover {
      color: var(--accent);
      text-decoration: underline;
      text-underline-offset: 3px;
    }
    .socials {
      margin-top: 28px;
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .social-pill {
      display: inline-flex;
      padding: 10px 18px;
      font-size: 14px;
      color: var(--ink);
      text-decoration: none;
      border: 1px solid #D9D6CF;
      border-radius: 4px;
      background: transparent;
      transition: background-color 0.2s ease, border-color 0.2s ease;
    }
    a.social-pill:hover {
      background: #F3F2EE;
      border-color: #CFCBC4;
    }

    .footer {
      margin-top: 44px;
      padding-top: 24px;
      border-top: 1px solid var(--line);
      font-size: 13px;
      color: #9A9893;
      display: flex;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }

    /* Responsive */
    @media (max-width: 900px) {
      .section {
        grid-template-columns: 1fr;
        gap: 18px;
      }
      .section-label { position: static; padding-top: 0; }
    }
    @media (max-width: 700px) {
      .page { padding: 28px 20px 56px; }
      .hero { grid-template-columns: 1fr; gap: 28px; }
      .avatar { width: 112px; height: 112px; order: -1; }
      .avatar-initials { font-size: 34px; }
      .masthead-top { margin-bottom: 32px; }
      .entry-top { flex-direction: column; gap: 4px; }
      .projects-grid { grid-template-columns: 1fr; }
      .contact-list { grid-template-columns: 1fr; gap: 16px; }
      .about-text { font-size: 17px; }
    }
    @media (max-width: 420px) {
      .page { padding: 24px 16px 48px; }
      .hero-name { font-size: 40px; }
      .project-top { flex-direction: column; gap: 6px; }
    }
    @media print {
      body { background: #fff; }
      .page { padding: 0; max-width: none; }
      .nav { display: none; }
      .mobile-menu { display: block; }
      .section { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="page">
    <header class="masthead">
      <div class="masthead-top">
        <p class="brand-mark">Portfolio</p>
        ${navItems.length ? `<nav class="nav" aria-label="Sections">${navItems.join('')}</nav>` : ''}
        ${mobileMenuHtml}
      </div>
      <div class="hero">
        <div class="hero-text">
          ${showBasics || showAge ? `<p class="hero-kicker">Hello, I'm</p>` : ''}
          <h1 class="hero-name">${esc(name)}</h1>
          ${showBasics && position ? `<p class="hero-title">${esc(position)}</p>` : ''}
          ${has(availability) ? `<p class="hero-meta"><span class="skill-tag">${esc(availability)}</span></p>` : ''}
          ${has(intro) ? `<p class="hero-extra">${esc(intro)}</p>` : ''}
          ${showAge && age ? `<p class="hero-meta">Age: ${esc(age)}</p>` : ''}
          ${heroActionsHtml}
        </div>
        ${showPhoto ? `<div class="avatar">${avatarHtml}</div>` : ''}
      </div>
    </header>

    ${showAbout ? `
    <section class="section" id="about">
      <div class="section-label"><span>About</span></div>
      <div class="section-body">
        ${has(about) ? `<p class="about-text">${esc(about)}</p>` : ''}
      </div>
    </section>` : ''}

    ${showSkills ? `
    <section class="section" id="skills">
      <div class="section-label"><span>Skills</span></div>
      <div class="section-body">
        <div class="skills-list">${skillsHtml}</div>
      </div>
    </section>` : ''}

    ${showExperience ? `
    <section class="section" id="experience">
      <div class="section-label"><span>Experience</span></div>
      <div class="section-body">
        ${experienceHtml}
      </div>
    </section>` : ''}

    ${showEducation ? `
    <section class="section" id="education">
      <div class="section-label"><span>Education</span></div>
      <div class="section-body">
        ${educationHtml}
      </div>
    </section>` : ''}

    ${showProjects ? `
    <section class="section" id="projects">
      <div class="section-label"><span>Projects</span></div>
      <div class="section-body">
        <div class="projects-grid">${projectsHtml}</div>
      </div>
    </section>` : ''}

    ${(showContact && hasContact) || showSocials ? `
    <section class="section" id="contact">
      <div class="section-label"><span>Contact</span></div>
      <div class="section-body">
        ${(showContact && contactItems.length) ? `<ul class="contact-list">${contactItems.join('')}</ul>` : ''}
        ${(showSocials && socialItems) ? `<div class="socials">${socialItems}</div>` : ''}
      </div>
    </section>` : ''}

    ${statsHtml}
    ${clientsHtml}
    ${servicesHtml}

    <footer class="footer">
      <span>${esc(name)}</span>
      <span>${position ? esc(position) : 'Portfolio'}</span>
    </footer>
  </div>
  <script>(function(){document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.mobile-nav a');if(!a)return;var d=a.closest('details');if(d)d.open=false;});})();<\/script>
</body>
</html>`;
  }

  window.PortfolioTemplates.minimal = {
    name: 'Minimal',
    description: 'Clean, light, and spacious. A timeless layout that puts your work front and center.',
    render: render
  };

})();
