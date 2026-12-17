/* ===========================================
   Template: Creative
   A bold, expressive portfolio with personality.
   Exposes: window.PortfolioTemplates.creative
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
    const contact = { email: N.email, phone: N.phone, location: N.location, website: N.website, address: N.address };

    const showBasics = sectionVisible(d, 'basics', () => has(name) || has(position));
    const showAge = sectionVisible(d, 'age', () => has(age));
    const showAbout = sectionVisible(d, 'about', () => has(about) || has(N.clientsText) || logos.length > 0);
    const showSkills = sectionVisible(d, 'skills', () => skills.length > 0);
    const showExperience = sectionVisible(d, 'experience', () => experience.length > 0);
    const showEducation = sectionVisible(d, 'education', () => education.length > 0 || certifications.length > 0 || languages.length > 0);
    const showProjects = sectionVisible(d, 'projects', () => projects.length > 0);
    const showServices = services.length > 0;
    const showStats = stats.length > 0;
    const showContact = sectionVisible(d, 'contact', () => has(contact.email) || has(contact.phone) || has(contact.location) || has(contact.website) || has(contact.address));
    const showSocials = sectionVisible(d, 'socials', () => socials.length > 0);

    const avatar = photo
      ? `<img class="avatar-img" src="${photo}" alt="Photo of ${esc(name)}">`
      : `<div class="avatar-fallback"><span>${esc(initials(name))}</span></div>`;

    const nav = [];
    if (showAbout) nav.push('<a href="#about">About</a>');
    if (showSkills) nav.push('<a href="#skills">Skills</a>');
    if (showExperience) nav.push('<a href="#experience">Work</a>');
    if (showProjects) nav.push('<a href="#projects">Projects</a>');
    if (showEducation) nav.push('<a href="#education">Education</a>');
    if (showServices) nav.push('<a href="#services">Services</a>');
    const mobileMenuHtml = nav.length ? `<details class="mobile-menu"><summary class="menu-btn" aria-label="Open menu"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></summary><nav class="mobile-nav" aria-label="Sections">${nav.join('')}</nav></details>` : '';
    if (showContact || showSocials) nav.push('<a href="#contact" class="nav-pill">Let\'s talk</a>');

    const skillsHtml = skills.map((s, i) => `<span class="skill-tag ${i % 3 === 0 ? 'skill-tag-accent' : ''}">${esc(s)}</span>`).join('');

    const heroActions = [];
    heroButtons.forEach(b => heroActions.push(`<a class="social-pill" href="${esc(b.url)}" target="_blank" rel="noopener noreferrer">${esc(b.label)}</a>`));
    if (cvHref) heroActions.push(`<a class="social-pill" href="${esc(cvHref)}" download="${esc(cvName)}">Download CV</a>`);
    if (N.email) heroActions.push(`<a class="social-pill" href="mailto:${esc(N.email)}">Contact</a>`);
    const heroActionsHtml = heroActions.length ? `<div class="socials" style="margin-top:20px">${heroActions.join('')}</div>` : '';

    const expHtml = experience.map(item => {
      const date = joinParts([item.start, item.end], ' – ');
      return `
        <article class="exp-card">
          <div class="exp-top">
            <div>
              <h3 class="exp-role">${esc(item.role || 'Role')}</h3>
              ${has(item.company) ? `<p class="exp-company">${esc(item.company)}</p>` : ''}
            </div>
            ${date ? `<span class="exp-date">${esc(date)}</span>` : ''}
          </div>
          ${item.points && item.points.length ? `<ul class="entry-points">${item.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
          ${has(item.description) ? `<p class="exp-desc">${esc(item.description)}</p>` : ''}
        </article>`;
    }).join('');

    const eduHtml = education.map(item => {
      const date = joinParts([item.start, item.end], ' – ');
      return `
        <article class="edu-card">
          <div class="edu-top">
            <h3 class="edu-degree">${esc(item.degree || 'Education')}</h3>
            ${date ? `<span class="exp-date">${esc(date)}</span>` : ''}
          </div>
          ${has(item.school) ? `<p class="exp-company">${esc(item.school)}</p>` : ''}
          ${has(item.grade) ? `<p class="exp-company">Grade: ${esc(item.grade)}</p>` : ''}
          ${has(item.description) ? `<p class="exp-desc" style="margin-top:10px;">${esc(item.description)}</p>` : ''}
        </article>`;
    }).join('') + (certifications.length ? `<div style="margin-top:24px"><h4 class="section-title" style="font-size:14px">Certifications</h4>${certifications.map(c => `<article class="edu-card"><div class="edu-top"><h3 class="edu-degree">${esc(c.title || 'Certificate')}</h3>${has(c.year) ? `<span class="exp-date">${esc(c.year)}</span>` : ''}</div>${has(c.issuer) ? `<p class="exp-company">${esc(c.issuer)}</p>` : ''}${has(c.description) ? `<p class="exp-desc">${esc(c.description)}</p>` : ''}</article>`).join('')}</div>` : '') + (languages.length ? `<div style="margin-top:24px"><h4 class="section-title" style="font-size:14px">Languages</h4>${languages.map(l => `<article class="edu-card"><h3 class="edu-degree">${esc(l.name)}</h3>${has(l.level) ? `<p class="exp-company">${esc(l.level)}</p>` : ''}</article>`).join('')}</div>` : '');

    const projectsHtml = projects.map((item, idx) => {
      const href = item.demo;
      const linkLabel = displayUrl(item.demo);
      const num = String(idx + 1).padStart(2, '0');
      return `
        <article class="project-card">
          ${item.image ? `<img src="${esc(item.image)}" alt="${esc(item.name || 'Project')}" style="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:14px;margin-bottom:12px">` : ''}
          <div class="project-num">${num}</div>
          <div class="project-body">
            <div class="project-top">
              <h3 class="project-name">${esc(item.name || 'Project')}</h3>
              ${href ? `<a class="project-link" href="${esc(href)}" target="_blank" rel="noopener noreferrer">View ↗</a>` : ''}
            </div>
            ${(has(item.category) || has(item.year)) ? `<p class="exp-company">${esc(joinParts([item.category, item.year], ' · '))}</p>` : ''}
            ${has(item.description) ? `<p class="project-desc">${esc(item.description)}</p>` : ''}
            ${item.points && item.points.length ? `<ul class="entry-points">${item.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
            ${item.tags && item.tags.length ? `<div class="skills-list" style="margin-top:10px">${item.tags.map(t => `<span class="skill-tag" style="padding:4px 10px;font-size:12px">${esc(t)}</span>`).join('')}</div>` : ''}
            ${item.code ? `<p style="margin-top:10px"><a class="project-link" href="${esc(item.code)}" target="_blank" rel="noopener noreferrer">View code ↗</a></p>` : ''}
          </div>
        </article>`;
    }).join('');

    const contactItems = [];
    if (has(contact.email)) contactItems.push(`<a class="contact-card" href="mailto:${esc(contact.email.trim())}"><span class="contact-label">Email</span><span class="contact-value">${esc(contact.email.trim())}</span></a>`);
    if (has(contact.phone)) { const tel = contact.phone.trim().replace(/[^\d+]/g,''); contactItems.push(`<a class="contact-card" href="tel:${esc(tel)}"><span class="contact-label">Phone</span><span class="contact-value">${esc(contact.phone.trim())}</span></a>`); }
    if (has(contact.location)) contactItems.push(`<div class="contact-card"><span class="contact-label">Location</span><span class="contact-value">${esc(contact.location)}</span></div>`);
    if (has(contact.address) && contact.address !== contact.location) contactItems.push(`<div class="contact-card"><span class="contact-label">Address</span><span class="contact-value">${esc(contact.address)}</span></div>`);
    if (has(contact.website)) { const href = safeHref(contact.website); const label = displayUrl(contact.website); if (href) contactItems.push(`<a class="contact-card" href="${esc(href)}" target="_blank" rel="noopener noreferrer"><span class="contact-label">Website</span><span class="contact-value">${esc(label)}</span></a>`); else contactItems.push(`<div class="contact-card"><span class="contact-label">Website</span><span class="contact-value">${esc(label)}</span></div>`); }

    const socialHtml = socials.map(s => {
      const href = safeHref(s.url);
      const label = esc(s.label || displayUrl(s.url) || 'Link');
      return href ? `<a class="social-pill" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label}</a>` : `<span class="social-pill">${label}</span>`;
    }).join('');
    const servicesHtml = showServices ? `<section class="section" id="services"><div class="section-label"><span>Services</span></div><div class="section-body"><div class="section-grid"><p class="section-desc">What I offer</p><div>${services.map(s => `<article class="exp-card"><div class="exp-top"><div><h3 class="exp-role">${esc(s.title || 'Service')}</h3>${has(s.subtitle) ? `<p class="exp-company">${esc(s.subtitle)}</p>` : ''}</div>${has(s.price) ? `<span class="exp-date">${esc(s.price)}</span>` : ''}</div>${has(s.description) ? `<p class="exp-desc">${esc(s.description)}</p>` : ''}${s.items.length ? `<div class="skills-list" style="margin-top:10px">${s.items.map(it => `<span class="skill-tag" style="padding:4px 10px;font-size:12px">${esc(it)}</span>`).join('')}</div>` : ''}</article>`).join('')}</div></div></div></section>` : '';
    const statsHtml = showStats ? `<section class="section" id="stats"><div class="section-label"><span>Numbers</span></div><div class="section-body"><div class="section-grid"><p class="section-desc">Highlights</p><div class="skills-list">${stats.map(st => `<span class="skill-tag skill-tag-accent">${esc(st.value)} ${esc(st.label)}</span>`).join('')}</div></div></div></section>` : '';
    const clientsHtml = (has(N.clientsText) || logos.length) ? `<section class="section" id="clients"><div class="section-label"><span>Clients</span></div><div class="section-body"><div class="section-grid"><p class="section-desc">Clients</p><div>${has(N.clientsText) ? `<p class="about-text">${esc(N.clientsText)}</p>` : ''}${logos.length ? `<div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:12px;align-items:center">${logos.map(l => l.image ? `<img src="${esc(l.image)}" alt="${esc(l.name)}" style="max-height:44px;max-width:130px;object-fit:contain">` : `<span class="skill-tag">${esc(l.name)}</span>`).join('')}</div>` : ''}</div></div></div></section>` : '';

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(name)}${has(data.position) ? ' — ' + esc(data.position) : ''}</title>
  <style>
    :root {
      --bg: #FFFBF7;
      --paper: #FFFFFF;
      --ink: #1E1B18;
      --muted: #6A655F;
      --soft: #8A847D;
      --line: #EAE3DA;
      --accent: #E86F4A;
      --accent-soft: #FBEAE5;
      --accent-2: #2F6B5E;
      --accent-2-soft: #E8F1EE;
      --yellow: #F4D58D;
      --max: 1120px;
    }
    *, *::before, *::after { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      font-family: "Trebuchet MS", "Segoe UI", Candara, "Gill Sans", sans-serif;
      font-size: 16px;
      line-height: 1.7;
      color: var(--ink);
      background: var(--bg);
      -webkit-font-smoothing: antialiased;
    }
    a { color: inherit; }
    img { display: block; max-width: 100%; }
    p, h1, h2, h3 { margin: 0; }

    .page { max-width: var(--max); margin: 0 auto; padding: 24px 24px 64px; }

    .topbar {
      display: flex; align-items: center; justify-content: space-between;
      gap: 20px; padding: 14px 0 30px; flex-wrap: wrap;
    }
    .logo {
      font-size: 18px; font-weight: 800; letter-spacing: -0.01em;
      display: flex; align-items: center; gap: 10px;
    }
    .logo-dot {
      width: 12px; height: 12px; border-radius: 50%; background: var(--accent);
      box-shadow: 0 0 0 5px rgba(232,111,74,0.12);
    }
    .nav { display: flex; flex-wrap: wrap; gap: 10px 20px; align-items: center; }
    .nav a {
      font-size: 14px; font-weight: 600; color: var(--muted); text-decoration: none;
    }
    .nav a:hover { color: var(--ink); }
    .nav .nav-pill {
      padding: 10px 16px; border-radius: 999px;
      background: var(--ink); color: #fff;
    }
    .nav .nav-pill:hover { color: #fff; background: #3A3531; }

    .hero {
      display: grid;
      grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
      gap: 32px;
      align-items: stretch;
      margin-bottom: 26px;
    }
    .hero-card {
      background: var(--paper);
      border: 1px solid var(--line);
      border-radius: 28px;
      padding: 42px 38px;
      position: relative;
      overflow: hidden;
      min-width: 0;
    }
    .hero-card::before {
      content: "";
      position: absolute; top: -60px; right: -40px;
      width: 220px; height: 220px; border-radius: 50%;
      background: #FCEFEB;
    }
    .hero-card::after {
      content: "";
      position: absolute; bottom: 30px; right: 60px;
      width: 72px; height: 72px; border-radius: 18px;
      background: rgba(244,213,141,0.55);
      transform: rotate(12deg);
    }
    .eyebrow {
      display: inline-flex; align-items: center; gap: 10px;
      font-size: 13px; font-weight: 800; letter-spacing: 0.1em;
      text-transform: uppercase; color: var(--accent);
      margin-bottom: 20px; position: relative;
    }
    .eyebrow::before { content: ""; width: 28px; height: 2px; background: var(--accent); }
    .hero-name {
      font-size: clamp(42px, 6.2vw, 78px);
      line-height: 0.98;
      letter-spacing: -0.04em;
      font-weight: 800;
      margin-bottom: 20px;
      max-width: 700px;
      position: relative;
    }
    .hero-role {
      font-size: 20px; line-height: 1.6; color: #4F4A45;
      max-width: 600px; position: relative;
    }
    .hero-age {
      margin-top: 20px;
      display: inline-flex;
      padding: 8px 14px;
      background: #F8F3EE;
      border: 1px solid var(--line);
      border-radius: 999px;
      font-size: 13px; font-weight: 700; color: #5C5752;
      position: relative;
    }
    .hero-photo {
      background: #F6EFE8;
      border: 1px solid var(--line);
      border-radius: 28px;
      overflow: hidden;
      min-height: 360px;
      position: relative;
    }
    .avatar-img { width: 100%; height: 100%; object-fit: cover; min-height: 360px; }
    .avatar-fallback {
      width: 100%; min-height: 360px; height: 100%;
      display: flex; align-items: center; justify-content: center;
      background:
        radial-gradient(circle at 20% 20%, #FCE4DA 0, transparent 35%),
        radial-gradient(circle at 80% 30%, #E6F0EC 0, transparent 32%),
        linear-gradient(180deg, #F8F2EC 0%, #F1E8DF 100%);
    }
    .avatar-fallback span {
      font-size: 72px; font-weight: 800; color: #D4A79A; letter-spacing: -0.03em;
    }
    .photo-badge {
      position: absolute; left: 20px; bottom: 20px;
      padding: 10px 16px; border-radius: 999px;
      background: rgba(255,251,247,0.92);
      border: 1px solid rgba(30,27,24,0.08);
      font-size: 13px; font-weight: 700; color: #3F3A36;
      backdrop-filter: blur(6px);
    }

    .section {
      padding: 34px 0;
      border-top: 1px solid var(--line);
    }
    .section-grid {
      display: grid;
      grid-template-columns: 260px minmax(0, 1fr);
      gap: 28px;
      align-items: start;
    }
    .section-label-wrap { position: sticky; top: 20px; }
    .section-kicker {
      font-size: 12px; font-weight: 800; letter-spacing: 0.12em;
      text-transform: uppercase; color: var(--accent); margin-bottom: 10px;
    }
    .section-title {
      font-size: 34px; line-height: 1.1; letter-spacing: -0.02em;
      font-weight: 800; color: var(--ink);
    }
    .section-desc { margin-top: 12px; font-size: 14px; line-height: 1.75; color: var(--muted); max-width: 240px; }

    .about-text {
      font-size: 20px; line-height: 1.9; color: #3E3A36;
      max-width: 760px; white-space: pre-line;
    }

    .skills-wrap { display: flex; flex-wrap: wrap; gap: 12px; }
    .skill-tag {
      padding: 12px 18px;
      border-radius: 999px;
      background: #F6F1EC;
      border: 1px solid #EBE2D9;
      font-size: 14px; font-weight: 700; color: #3F3A36;
    }
    .skill-tag-accent {
      background: var(--accent-soft);
      border-color: #F2D2C9;
      color: #B95435;
    }

    .exp-list { display: flex; flex-direction: column; gap: 16px; }
    .exp-card, .edu-card {
      background: var(--paper);
      border: 1px solid var(--line);
      border-radius: 20px;
      padding: 24px;
    }
    .exp-top, .edu-top {
      display: flex; justify-content: space-between; gap: 20px;
      align-items: flex-start; margin-bottom: 8px;
    }
    .exp-role, .edu-degree { font-size: 22px; line-height: 1.3; font-weight: 800; color: var(--ink); }
    .exp-company { font-size: 15px; color: var(--accent-2); font-weight: 700; }
    .exp-date {
      padding: 8px 12px; background: #F8F4F0; border-radius: 999px;
      font-size: 12px; font-weight: 700; color: #6A655F; white-space: nowrap; flex-shrink: 0;
    }
    .exp-desc { font-size: 15px; line-height: 1.85; color: #5E5954; white-space: pre-line; margin-top: 10px; }

    .projects-list { display: flex; flex-direction: column; gap: 16px; }
    .project-card {
      display: grid; grid-template-columns: 72px minmax(0, 1fr);
      gap: 18px;
      padding: 24px;
      background: var(--paper);
      border: 1px solid var(--line);
      border-radius: 20px;
      align-items: start;
    }
    .project-num {
      width: 56px; height: 56px; border-radius: 16px;
      background: #F8F0EC; color: var(--accent);
      display: flex; align-items: center; justify-content: center;
      font-size: 16px; font-weight: 800;
    }
    .project-top { display: flex; justify-content: space-between; gap: 16px; align-items: flex-start; margin-bottom: 8px; }
    .project-name { font-size: 22px; line-height: 1.3; font-weight: 800; }
    .project-link {
      font-size: 14px; font-weight: 700; color: var(--accent);
      text-decoration: none; white-space: nowrap;
    }
    .project-link:hover { text-decoration: underline; text-underline-offset: 3px; }
    .project-desc { font-size: 15px; line-height: 1.85; color: #5E5954; white-space: pre-line; }
    .project-link-plain { margin-top: 8px; font-size: 13px; color: var(--soft); word-break: break-word; }

    .contact-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;
      margin-bottom: 20px;
    }
    .contact-card {
      display: block;
      padding: 20px;
      background: var(--paper);
      border: 1px solid var(--line);
      border-radius: 18px;
      text-decoration: none;
      min-width: 0;
    }
    a.contact-card:hover { border-color: #E2CFC6; transform: translateY(-1px); }
    .contact-label {
      display: block; font-size: 12px; font-weight: 800; letter-spacing: 0.08em;
      text-transform: uppercase; color: var(--soft); margin-bottom: 8px;
    }
    .contact-value { font-size: 16px; color: var(--ink); word-break: break-word; line-height: 1.6; }
    .socials { display: flex; flex-wrap: wrap; gap: 10px; }
    .social-pill {
      display: inline-flex; padding: 12px 18px;
      background: var(--ink); color: #fff;
      border-radius: 999px; font-size: 14px; font-weight: 700; text-decoration: none;
    }
    a.social-pill:hover { background: #3A3531; }

    .footer {
      padding: 28px 0 0;
      margin-top: 10px;
      border-top: 1px solid var(--line);
      display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap;
      font-size: 14px; color: var(--muted);
    }
    .mobile-menu { display: none; position: relative; margin-left: auto; }
    .menu-btn { list-style: none; width: 40px; height: 40px; display: grid; place-items: center; border-radius: 8px; border: 1px solid var(--line); background: var(--paper); cursor: pointer; color: var(--ink); }
    .menu-btn::-webkit-details-marker { display: none; }
    .mobile-nav { position: absolute; right: 0; top: calc(100% + 8px); min-width: 190px; padding: 10px; display: flex; flex-direction: column; gap: 2px; background: var(--paper); border: 1px solid var(--line); border-radius: 10px; box-shadow: 0 10px 24px rgba(31,31,29,.1); z-index: 60; }
    .mobile-nav a { padding: 8px 10px; border-radius: 6px; color: var(--ink); text-decoration: none; font-size: 14px; font-weight: 600; }
    .mobile-nav a:hover { background: #F3F2EE; }
    .entry-points { margin-top: 8px; display: grid; gap: 4px; font-size: 15px; color: #555451; padding-left: 18px; list-style: disc; }
    .footer strong { color: var(--ink); }

    @media (max-width: 920px) {
      .hero { grid-template-columns: 1fr; }
      .hero-photo { min-height: 320px; }
      .avatar-img, .avatar-fallback { min-height: 320px; }
      .section-grid { grid-template-columns: 1fr; gap: 20px; }
      .section-label-wrap { position: static; }
      .section-desc { max-width: none; }
    }
    @media (max-width: 700px) {
      .nav { display: none; }
      .mobile-menu { display: block; }
      .page { padding: 18px 18px 52px; }
      .hero-card { padding: 30px 24px; }
      .hero-name { font-size: 52px; }
      .contact-grid { grid-template-columns: 1fr; }
      .exp-top, .edu-top, .project-top { flex-direction: column; gap: 8px; }
      .project-card { grid-template-columns: 1fr; gap: 14px; }
      .project-num { width: 48px; height: 48px; }
    }
    @media (max-width: 420px) {
      .page { padding: 16px 14px 44px; }
      .hero-card { padding: 24px 18px; border-radius: 22px; }
      .hero-photo { border-radius: 22px; min-height: 260px; }
      .avatar-img, .avatar-fallback { min-height: 260px; }
      .about-text { font-size: 17px; }
    }
  </style>
</head>
<body>
  <div class="page">
    <header class="topbar">
      <div class="logo"><span class="logo-dot" aria-hidden="true"></span><span>${esc(name.split(/\s+/)[0] || 'Portfolio')}</span></div>
      ${nav.length ? `<nav class="nav" aria-label="Sections">${nav.join('')}</nav>` : ''}
      ${mobileMenuHtml}
    </header>

    <section class="hero">
      <div class="hero-card">
        <p class="eyebrow">Portfolio</p>
        <h1 class="hero-name">${esc(name)}</h1>
        ${(showBasics && has(data.position)) ? `<p class="hero-role">${esc(position)}</p>` : ''}
        ${has(headline) && headline !== position ? `<p class="hero-role" style="font-size:16px;margin-top:10px">${esc(headline)}</p>` : ''}
        ${has(intro) ? `<p class="hero-role" style="font-size:16px;margin-top:10px;white-space:pre-line">${esc(intro)}</p>` : ''}
        ${has(availability) ? `<p class="hero-age">${esc(availability)}</p>` : ''}
        ${showAge && age ? `<p class="hero-age">Age: ${esc(age)}</p>` : ''}
        ${heroActionsHtml}
      </div>
      <div class="hero-photo">
        ${avatar}
        ${has(data.position) ? `<div class="photo-badge">${esc(position)}</div>` : ''}
      </div>
    </section>

    ${showAbout ? `
    <section class="section" id="about">
      <div class="section-grid">
        <div class="section-label-wrap">
          <p class="section-kicker">About</p>
          <h2 class="section-title">A little<br>about me</h2>
        </div>
        <div>
          <p class="about-text">${has(about) ? esc(about) : ''}</p>
          ${has(N.clientsText) ? `<p class="about-text" style="margin-top:12px">${esc(N.clientsText)}</p>` : ''}
          ${logos.length ? `<div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:16px;align-items:center">${logos.map(l => l.image ? `<img src="${esc(l.image)}" alt="${esc(l.name)}" style="max-height:44px;max-width:130px;object-fit:contain">` : `<span class="skill-tag">${esc(l.name)}</span>`).join('')}</div>` : ''}
        </div>
      </div>
    </section>` : ''}

    ${showSkills ? `
    <section class="section" id="skills">
      <div class="section-grid">
        <div class="section-label-wrap">
          <p class="section-kicker">Skills</p>
          <h2 class="section-title">What I<br>work with</h2>
        </div>
        <div class="skills-wrap">${skillsHtml}</div>
      </div>
    </section>` : ''}

    ${showExperience ? `
    <section class="section" id="experience">
      <div class="section-grid">
        <div class="section-label-wrap">
          <p class="section-kicker">Experience</p>
          <h2 class="section-title">Where I've<br>worked</h2>
        </div>
        <div class="exp-list">${expHtml}</div>
      </div>
    </section>` : ''}

    ${showProjects ? `
    <section class="section" id="projects">
      <div class="section-grid">
        <div class="section-label-wrap">
          <p class="section-kicker">Projects</p>
          <h2 class="section-title">Things I've<br>made</h2>
        </div>
        <div class="projects-list">${projectsHtml}</div>
      </div>
    </section>` : ''}

    ${showEducation ? `
    <section class="section" id="education">
      <div class="section-grid">
        <div class="section-label-wrap">
          <p class="section-kicker">Education</p>
          <h2 class="section-title">Where I<br>learned</h2>
        </div>
        <div class="exp-list">${eduHtml}</div>
      </div>
    </section>` : ''}
    ${statsHtml}
    ${clientsHtml}
    ${servicesHtml}

    ${(showContact && contactItems.length) || (showSocials && socialHtml) ? `
    <section class="section" id="contact">
      <div class="section-grid">
        <div class="section-label-wrap">
          <p class="section-kicker">Contact</p>
          <h2 class="section-title">Let's<br>connect</h2>
          <p class="section-desc">Feel free to reach out for opportunities, collaborations, or just a friendly hello.</p>
        </div>
        <div>
          ${(showContact && contactItems.length) ? `<div class="contact-grid">${contactItems.join('')}</div>` : ''}
          ${(showSocials && socialHtml) ? `<div class="socials">${socialHtml}</div>` : ''}
        </div>
      </div>
    </section>` : ''}

    <footer class="footer">
      <span><strong>${esc(name)}</strong>${has(data.position) ? ` · ${esc(position)}` : ''}</span>
      <span>Made with Portfolio Maker</span>
    </footer>
  </div>
  <script>(function(){document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.mobile-nav a');if(!a)return;var d=a.closest('details');if(d)d.open=false;});})();<\/script>
</body>
</html>`;
  }

  window.PortfolioTemplates.creative = {
    id: 'creative',
    name: 'Creative',
    description: 'Bold and expressive, with warm color and personality. Great for designers and makers.',
    render: render
  };

})();
