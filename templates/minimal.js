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
    const name = has(data.name) ? data.name : 'Your Name';
    const position = has(data.position) ? data.position : '';
    const age = has(data.age) ? data.age : '';
    const about = has(data.about) ? data.about : '';
    const photo = has(data.photo) ? data.photo : '';
    const skills = Array.isArray(data.skills) ? data.skills.filter(has) : [];
    const experience = Array.isArray(data.experience) ? data.experience.filter(x => has(x.role) || has(x.company) || has(x.description)) : [];
    const education = Array.isArray(data.education) ? data.education.filter(x => has(x.degree) || has(x.school) || has(x.description)) : [];
    const projects = Array.isArray(data.projects) ? data.projects.filter(x => has(x.name) || has(x.description) || has(x.link)) : [];
    const contact = data.contact || {};
    const socials = Array.isArray(data.socials) ? data.socials.filter(x => has(x.label) || has(x.url)) : [];

    const hasContact = has(contact.email) || has(contact.phone) || has(contact.location) || has(contact.website);
    const showPhoto = true; // always show avatar area (photo or initials fallback)
    const showBasics = sectionVisible(data, 'basics', () => has(data.name) || has(data.position));
    const showAge = sectionVisible(data, 'age', () => has(data.age));
    const showAbout = sectionVisible(data, 'about', () => has(data.about));
    const showSkills = sectionVisible(data, 'skills', () => skills.length > 0);
    const showExperience = sectionVisible(data, 'experience', () => experience.length > 0);
    const showEducation = sectionVisible(data, 'education', () => education.length > 0);
    const showProjects = sectionVisible(data, 'projects', () => projects.length > 0);
    const showContact = sectionVisible(data, 'contact', () => hasContact);
    const showSocials = sectionVisible(data, 'socials', () => socials.length > 0);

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

    const socialItems = socials.map(s => {
      const href = safeHref(s.url);
      const label = esc(s.label || displayUrl(s.url) || 'Link');
      return href
        ? `<a class="social-pill" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label}</a>`
        : `<span class="social-pill">${label}</span>`;
    }).join('');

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
          ${has(item.description) ? `<p class="entry-desc">${esc(item.description)}</p>` : ''}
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
            </div>
            ${date ? `<p class="entry-date">${esc(date)}</p>` : ''}
          </div>
          ${has(item.description) ? `<p class="entry-desc">${esc(item.description)}</p>` : ''}
        </article>
      `;
    }).join('');

    const projectsHtml = projects.map(item => {
      const href = safeHref(item.link);
      const linkLabel = displayUrl(item.link);
      return `
        <article class="project-card">
          <div class="project-top">
            <h3 class="project-name">${esc(item.name || 'Project')}</h3>
            ${href ? `<a class="project-link" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(linkLabel)} <span aria-hidden="true">↗</span></a>` : ''}
          </div>
          ${has(item.description) ? `<p class="project-desc">${esc(item.description)}</p>` : ''}
        </article>
      `;
    }).join('');

    const navItems = [];
    if (showAbout) navItems.push('<a href="#about">About</a>');
    if (showSkills) navItems.push('<a href="#skills">Skills</a>');
    if (showExperience) navItems.push('<a href="#experience">Experience</a>');
    if (showEducation) navItems.push('<a href="#education">Education</a>');
    if (showProjects) navItems.push('<a href="#projects">Projects</a>');
    if (showContact || showSocials) navItems.push('<a href="#contact">Contact</a>');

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
      </div>
      <div class="hero">
        <div class="hero-text">
          ${showBasics || showAge ? `<p class="hero-kicker">Hello, I'm</p>` : ''}
          <h1 class="hero-name">${esc(name)}</h1>
          ${showBasics && position ? `<p class="hero-title">${esc(position)}</p>` : ''}
          ${showAge && age ? `<p class="hero-meta">Age: ${esc(age)}</p>` : ''}
        </div>
        ${showPhoto ? `<div class="avatar">${avatarHtml}</div>` : ''}
      </div>
    </header>

    ${showAbout ? `
    <section class="section" id="about">
      <div class="section-label"><span>About</span></div>
      <div class="section-body">
        <p class="about-text">${esc(about)}</p>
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

    <footer class="footer">
      <span>${esc(name)}</span>
      <span>${position ? esc(position) : 'Portfolio'}</span>
    </footer>
  </div>
</body>
</html>`;
  }

  window.PortfolioTemplates.minimal = {
    name: 'Minimal',
    description: 'Clean, light, and spacious. A timeless layout that puts your work front and center.',
    render: render
  };

})();
