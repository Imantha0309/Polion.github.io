/* ===========================================
   Template: Dark Developer
   A dark, code-inspired portfolio for developers.
   Exposes: window.PortfolioTemplates['dark-developer']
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
  function safeHref(url) {
    const n = normalizeUrl(url);
    return /^(https?:\/\/|mailto:|tel:)/i.test(n) ? n : '';
  }
  function displayUrl(url) {
    return String(url || '').trim().replace(/^https?:\/\//i, '').replace(/\/$/, '');
  }
  function joinParts(parts, sep) { return parts.filter(has).join(sep); }
  function sectionVisible(data, key, contentCheck) {
    if (data.skipped && data.skipped[key]) return false;
    return contentCheck();
  }

  function render(data) {
    const name = has(data.name) ? data.name : 'Your Name';
    const position = has(data.position) ? data.position : 'Developer';
    const age = has(data.age) ? data.age : '';
    const about = has(data.about) ? data.about : '';
    const photo = has(data.photo) ? data.photo : '';
    const skills = Array.isArray(data.skills) ? data.skills.filter(has) : [];
    const experience = Array.isArray(data.experience) ? data.experience.filter(x => has(x.role) || has(x.company) || has(x.description)) : [];
    const education = Array.isArray(data.education) ? data.education.filter(x => has(x.degree) || has(x.school) || has(x.description)) : [];
    const projects = Array.isArray(data.projects) ? data.projects.filter(x => has(x.name) || has(x.description) || has(x.link)) : [];
    const contact = data.contact || {};
    const socials = Array.isArray(data.socials) ? data.socials.filter(x => has(x.label) || has(x.url)) : [];

    const showBasics = sectionVisible(data, 'basics', () => has(data.name) || has(data.position));
    const showAge = sectionVisible(data, 'age', () => has(data.age));
    const showAbout = sectionVisible(data, 'about', () => has(data.about));
    const showSkills = sectionVisible(data, 'skills', () => skills.length > 0);
    const showExperience = sectionVisible(data, 'experience', () => experience.length > 0);
    const showEducation = sectionVisible(data, 'education', () => education.length > 0);
    const showProjects = sectionVisible(data, 'projects', () => projects.length > 0);
    const showContact = sectionVisible(data, 'contact', () => has(contact.email) || has(contact.phone) || has(contact.location) || has(contact.website));
    const showSocials = sectionVisible(data, 'socials', () => socials.length > 0);

    const avatar = photo
      ? `<img class="avatar-img" src="${photo}" alt="Photo of ${esc(name)}">`
      : `<div class="avatar-fallback" aria-hidden="true"><span>${esc(initials(name))}</span></div>`;

    const nav = [];
    if (showAbout) nav.push('<a href="#about">about</a>');
    if (showSkills) nav.push('<a href="#skills">skills</a>');
    if (showExperience) nav.push('<a href="#experience">experience</a>');
    if (showProjects) nav.push('<a href="#projects">projects</a>');
    if (showEducation) nav.push('<a href="#education">education</a>');
    if (showContact || showSocials) nav.push('<a href="#contact">contact</a>');

    const contactRows = [];
    if (has(contact.email)) contactRows.push(`<div class="contact-row"><span class="contact-key">email</span><a class="contact-val" href="mailto:${esc(contact.email.trim())}">${esc(contact.email.trim())}</a></div>`);
    if (has(contact.phone)) { const tel = contact.phone.trim().replace(/[^\d+]/g,''); contactRows.push(`<div class="contact-row"><span class="contact-key">phone</span><a class="contact-val" href="tel:${esc(tel)}">${esc(contact.phone.trim())}</a></div>`); }
    if (has(contact.location)) contactRows.push(`<div class="contact-row"><span class="contact-key">location</span><span class="contact-val">${esc(contact.location)}</span></div>`);
    if (has(contact.website)) { const href = safeHref(contact.website); const label = displayUrl(contact.website); contactRows.push(`<div class="contact-row"><span class="contact-key">website</span>${href ? `<a class="contact-val" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>` : `<span class="contact-val">${esc(label)}</span>`}</div>`); }

    const socialLinks = socials.map(s => {
      const href = safeHref(s.url);
      const label = esc(s.label || displayUrl(s.url) || 'link');
      return href ? `<a class="social-link" href="${esc(href)}" target="_blank" rel="noopener noreferrer"><span class="social-arrow">-&gt;</span> ${label}</a>` : `<span class="social-link"><span class="social-arrow">-&gt;</span> ${label}</span>`;
    }).join('');

    const skillsHtml = skills.map(s => `<span class="skill-pill">${esc(s)}</span>`).join('');

    const expHtml = experience.map(item => {
      const date = joinParts([item.start, item.end], ' — ');
      return `
        <article class="timeline-item">
          <div class="timeline-dot" aria-hidden="true"></div>
          <div class="timeline-content">
            <div class="entry-head">
              <div>
                <h3 class="entry-role">${esc(item.role || 'Role')}</h3>
                ${has(item.company) ? `<p class="entry-company">${esc(item.company)}</p>` : ''}
              </div>
              ${date ? `<p class="entry-date">${esc(date)}</p>` : ''}
            </div>
            ${has(item.description) ? `<p class="entry-desc">${esc(item.description)}</p>` : ''}
          </div>
        </article>`;
    }).join('');

    const eduHtml = education.map(item => {
      const date = joinParts([item.start, item.end], ' — ');
      return `
        <article class="timeline-item">
          <div class="timeline-dot" aria-hidden="true"></div>
          <div class="timeline-content">
            <div class="entry-head">
              <div>
                <h3 class="entry-role">${esc(item.degree || 'Education')}</h3>
                ${has(item.school) ? `<p class="entry-company">${esc(item.school)}</p>` : ''}
              </div>
              ${date ? `<p class="entry-date">${esc(date)}</p>` : ''}
            </div>
            ${has(item.description) ? `<p class="entry-desc">${esc(item.description)}</p>` : ''}
          </div>
        </article>`;
    }).join('');

    const projectsHtml = projects.map(item => {
      const href = safeHref(item.link);
      const linkLabel = displayUrl(item.link);
      return `
        <article class="project-card">
          <div class="project-top">
            <p class="project-label">project</p>
            ${href ? `<a class="project-link" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(linkLabel)} ↗</a>` : ''}
          </div>
          <h3 class="project-name">${esc(item.name || 'Untitled Project')}</h3>
          ${has(item.description) ? `<p class="project-desc">${esc(item.description)}</p>` : ''}
        </article>`;
    }).join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(name)}${has(data.position) ? ' — ' + esc(data.position) : ''}</title>
  <style>
    :root {
      --bg: #0F131A;
      --bg-elev: #161C25;
      --bg-elev-2: #1B2330;
      --ink: #E6EDF5;
      --muted: #9AA7B7;
      --soft: #708197;
      --line: #263142;
      --accent: #7EE787;
      --accent-dim: rgba(126, 231, 135, 0.12);
      --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
      --sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      --max: 1120px;
    }
    *, *::before, *::after { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      font-family: var(--sans);
      font-size: 16px;
      line-height: 1.7;
      color: var(--ink);
      background: var(--bg);
      -webkit-font-smoothing: antialiased;
    }
    a { color: inherit; }
    img { display: block; max-width: 100%; }
    p, h1, h2, h3 { margin: 0; }

    .page { max-width: var(--max); margin: 0 auto; padding: 28px 24px 64px; }

    .topbar {
      display: flex; align-items: center; justify-content: space-between;
      gap: 20px; padding: 18px 0 28px; border-bottom: 1px solid var(--line);
      margin-bottom: 40px; flex-wrap: wrap;
    }
    .brand {
      font-family: var(--mono); font-size: 14px; color: var(--accent);
    }
    .brand span { color: var(--soft); }
    .nav { display: flex; flex-wrap: wrap; gap: 8px 20px; }
    .nav a {
      font-family: var(--mono); font-size: 13px; color: var(--muted);
      text-decoration: none; transition: color 0.2s ease;
    }
    .nav a:hover { color: var(--accent); }
    .nav a::before { content: "./"; color: var(--soft); }

    .hero {
      display: grid;
      grid-template-columns: minmax(0, 1.4fr) minmax(0, 0.8fr);
      gap: 40px;
      align-items: end;
      padding: 20px 0 44px;
      border-bottom: 1px solid var(--line);
    }
    .eyebrow {
      font-family: var(--mono);
      font-size: 14px;
      color: var(--accent);
      margin-bottom: 18px;
    }
    .hero-name {
      font-size: clamp(40px, 6.5vw, 76px);
      line-height: 1.02;
      letter-spacing: -0.04em;
      font-weight: 700;
      margin-bottom: 16px;
      color: #F3F7FB;
    }
    .hero-role {
      font-size: clamp(18px, 2.4vw, 26px);
      color: var(--muted);
      line-height: 1.4;
      max-width: 700px;
    }
    .hero-role .prompt { color: var(--accent); font-family: var(--mono); margin-right: 8px; }
    .hero-meta {
      margin-top: 22px;
      font-family: var(--mono);
      font-size: 13px;
      color: var(--soft);
    }
    .hero-aside {
      display: flex;
      justify-content: flex-end;
      align-items: flex-end;
    }
    .avatar-wrap {
      width: 220px; height: 220px;
      border-radius: 20px;
      overflow: hidden;
      border: 1px solid var(--line);
      background: var(--bg-elev);
      position: relative;
      box-shadow: 0 0 0 1px rgba(126,231,135,0.08), 0 20px 40px rgba(0,0,0,0.25);
    }
    .avatar-img { width: 100%; height: 100%; object-fit: cover; filter: grayscale(100%) contrast(1.05); }
    .avatar-fallback {
      width: 100%; height: 100%;
      display: flex; align-items: center; justify-content: center;
      background: linear-gradient(180deg, #1B2330, #141922);
      color: var(--accent);
      font-family: var(--mono);
      font-size: 56px; font-weight: 700;
    }
    .avatar-wrap::after {
      content: "";
      position: absolute; inset: 0;
      background: linear-gradient(180deg, transparent 60%, rgba(15,19,26,0.35));
      pointer-events: none;
    }

    .section {
      padding: 38px 0;
      border-bottom: 1px solid var(--line);
    }
    .section:last-of-type { border-bottom: 0; padding-bottom: 0; }
    .section-head {
      display: flex; align-items: baseline; gap: 16px;
      margin-bottom: 24px;
    }
    .section-num {
      font-family: var(--mono); font-size: 13px; color: var(--accent);
      min-width: 28px;
    }
    .section-title {
      font-size: 14px; font-weight: 700; letter-spacing: 0.1em;
      text-transform: uppercase; color: #F3F7FB;
    }
    .section-line { flex: 1; height: 1px; background: var(--line); align-self: center; }

    .about-text {
      font-size: 18px; line-height: 1.9; color: #C7D3E0;
      max-width: 820px; white-space: pre-line;
    }
    .about-text .comment { color: var(--soft); font-family: var(--mono); }

    .skills-wrap { display: flex; flex-wrap: wrap; gap: 10px; }
    .skill-pill {
      display: inline-flex; padding: 9px 14px;
      font-family: var(--mono); font-size: 13px; color: #CFE8D2;
      background: rgba(126,231,135,0.06);
      border: 1px solid rgba(126,231,135,0.2);
      border-radius: 6px;
    }

    .timeline { display: flex; flex-direction: column; gap: 0; }
    .timeline-item {
      display: grid; grid-template-columns: 20px minmax(0, 1fr);
      gap: 16px; align-items: start;
    }
    .timeline-dot {
      width: 10px; height: 10px; border-radius: 50%;
      background: var(--accent); margin-top: 10px;
      box-shadow: 0 0 0 4px rgba(126,231,135,0.08);
      position: relative;
    }
    .timeline-item:not(:last-child) .timeline-dot::after {
      content: ""; position: absolute; left: 4px; top: 14px;
      width: 2px; height: calc(100% + 48px); background: #223042;
    }
    .timeline-content {
      padding: 0 0 28px 0;
      border-bottom: 1px solid #1E2835;
    }
    .timeline-item:last-child .timeline-content { border-bottom: 0; padding-bottom: 0; }
    .entry-head {
      display: flex; justify-content: space-between; gap: 20px;
      align-items: flex-start; margin-bottom: 10px;
    }
    .entry-role { font-size: 20px; font-weight: 600; color: #F3F7FB; margin-bottom: 4px; line-height: 1.3; }
    .entry-company { font-size: 15px; color: var(--accent); font-family: var(--mono); }
    .entry-date { font-size: 13px; color: var(--soft); font-family: var(--mono); white-space: nowrap; padding-top: 4px; }
    .entry-desc { font-size: 15px; line-height: 1.85; color: #B7C4D3; white-space: pre-line; max-width: 760px; }

    .projects-grid {
      display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px;
    }
    .project-card {
      background: var(--bg-elev);
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 22px;
      transition: border-color 0.2s ease, transform 0.2s ease;
      min-width: 0;
    }
    .project-card:hover { border-color: #3A4D63; transform: translateY(-2px); }
    .project-top { display: flex; justify-content: space-between; gap: 16px; align-items: flex-start; margin-bottom: 14px; }
    .project-label { font-family: var(--mono); font-size: 12px; color: var(--soft); }
    .project-label::before { content: "> "; color: var(--accent); }
    .project-link { font-family: var(--mono); font-size: 12px; color: var(--accent); text-decoration: none; word-break: break-word; text-align: right; }
    .project-link:hover { text-decoration: underline; text-underline-offset: 3px; }
    .project-name { font-size: 20px; font-weight: 600; color: #F3F7FB; margin-bottom: 10px; line-height: 1.3; }
    .project-desc { font-size: 14px; line-height: 1.8; color: #AEBBCD; white-space: pre-line; }

    .contact-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 28px; }
    .contact-rows { display: flex; flex-direction: column; gap: 14px; }
    .contact-row { display: flex; gap: 16px; align-items: baseline; padding-bottom: 14px; border-bottom: 1px solid #1E2835; }
    .contact-key { font-family: var(--mono); font-size: 13px; color: var(--soft); min-width: 80px; flex-shrink: 0; }
    .contact-val { font-size: 15px; color: #D8E2EE; text-decoration: none; word-break: break-word; }
    a.contact-val:hover { color: var(--accent); }
    .socials { display: flex; flex-direction: column; gap: 12px; align-items: flex-start; }
    .social-link { font-family: var(--mono); font-size: 14px; color: #D8E2EE; text-decoration: none; }
    .social-link:hover { color: var(--accent); }
    .social-arrow { color: var(--accent); margin-right: 8px; }

    .footer {
      margin-top: 40px; padding-top: 24px; border-top: 1px solid var(--line);
      display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap;
      font-family: var(--mono); font-size: 12px; color: var(--soft);
    }
    .footer-accent { color: var(--accent); }

    @media (max-width: 900px) {
      .hero { grid-template-columns: 1fr; gap: 28px; }
      .hero-aside { justify-content: flex-start; order: -1; }
      .avatar-wrap { width: 160px; height: 160px; }
      .projects-grid { grid-template-columns: 1fr; }
      .contact-grid { grid-template-columns: 1fr; gap: 24px; }
    }
    @media (max-width: 640px) {
      .page { padding: 20px 18px 52px; }
      .topbar { flex-direction: column; align-items: flex-start; margin-bottom: 28px; }
      .entry-head { flex-direction: column; gap: 4px; }
      .entry-date { white-space: normal; }
      .avatar-wrap { width: 132px; height: 132px; border-radius: 16px; }
      .avatar-fallback { font-size: 42px; }
      .about-text { font-size: 16px; }
    }
    @media (max-width: 420px) {
      .page { padding: 18px 14px 44px; }
      .project-top { flex-direction: column; gap: 6px; }
      .project-link { text-align: left; }
      .contact-row { flex-direction: column; gap: 4px; }
    }
  </style>
</head>
<body>
  <div class="page">
    <header class="topbar">
      <div class="brand"><span>&lt;</span>${esc(name.split(/\s+/)[0] || 'portfolio')}<span> /&gt;</span></div>
      ${nav.length ? `<nav class="nav" aria-label="Sections">${nav.join('')}</nav>` : ''}
    </header>

    <section class="hero" id="top">
      <div class="hero-main">
        <p class="eyebrow">// hello, world. I'm</p>
        <h1 class="hero-name">${esc(name)}</h1>
        ${(showBasics && has(data.position)) ? `<p class="hero-role"><span class="prompt">&gt;</span>${esc(position)}</p>` : ''}
        ${showAge && age ? `<p class="hero-meta">age: ${esc(age)}</p>` : ''}
      </div>
      <div class="hero-aside">
        <div class="avatar-wrap">${avatar}</div>
      </div>
    </section>

    ${showAbout ? `
    <section class="section" id="about">
      <div class="section-head"><span class="section-num">01</span><h2 class="section-title">About</h2><span class="section-line"></span></div>
      <p class="about-text">${esc(about)}</p>
    </section>` : ''}

    ${showSkills ? `
    <section class="section" id="skills">
      <div class="section-head"><span class="section-num">02</span><h2 class="section-title">Skills</h2><span class="section-line"></span></div>
      <div class="skills-wrap">${skillsHtml}</div>
    </section>` : ''}

    ${showExperience ? `
    <section class="section" id="experience">
      <div class="section-head"><span class="section-num">03</span><h2 class="section-title">Experience</h2><span class="section-line"></span></div>
      <div class="timeline">${expHtml}</div>
    </section>` : ''}

    ${showProjects ? `
    <section class="section" id="projects">
      <div class="section-head"><span class="section-num">04</span><h2 class="section-title">Projects</h2><span class="section-line"></span></div>
      <div class="projects-grid">${projectsHtml}</div>
    </section>` : ''}

    ${showEducation ? `
    <section class="section" id="education">
      <div class="section-head"><span class="section-num">05</span><h2 class="section-title">Education</h2><span class="section-line"></span></div>
      <div class="timeline">${eduHtml}</div>
    </section>` : ''}

    ${(showContact && contactRows.length) || (showSocials && socials.length) ? `
    <section class="section" id="contact">
      <div class="section-head"><span class="section-num">06</span><h2 class="section-title">Contact</h2><span class="section-line"></span></div>
      <div class="contact-grid">
        <div>
          ${(showContact && contactRows.length) ? `<div class="contact-rows">${contactRows.join('')}</div>` : ''}
        </div>
        <div>
          ${(showSocials && socialLinks) ? `<div class="socials">${socialLinks}</div>` : ''}
        </div>
      </div>
    </section>` : ''}

    <footer class="footer">
      <span><span class="footer-accent">const</span> portfolio = <span class="footer-accent">"${esc(name)}"</span>;</span>
      <span>Built with Portfolio Maker</span>
    </footer>
  </div>
</body>
</html>`;
  }

  window.PortfolioTemplates['dark-developer'] = {
    id: 'dark-developer',
    name: 'Dark Developer',
    description: 'A bold, dark layout with a code-inspired feel. Great for developers and engineers.',
    render: render
  };

})();
