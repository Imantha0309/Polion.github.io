/* ===========================================
   Template: Playful
   A bright, sticker-covered portfolio with bounce.
   Exposes: window.PortfolioTemplates.playful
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
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
  }

  function starSvg() {
    return svg('<path d="m12 2 2.6 6.1 6.6.6-5 4.3 1.5 6.4L12 16l-5.7 3.4 1.5-6.4-5-4.3 6.6-.6L12 2z"></path>');
  }

  function squiggleSvg() {
    return svg('<path d="M3 15c3-8 5 6 8-2s5 8 10-3"></path>');
  }

  function burstSvg() {
    return svg('<circle cx="12" cy="12" r="4"></circle><path d="M12 1v4M12 19v4M1 12h4M19 12h4M4.2 4.2l2.8 2.8M17 17l2.8 2.8M19.8 4.2 17 7M7 17l-2.8 2.8"></path>');
  }

  function arrowSvg() {
    return svg('<path d="M5 12h14"></path><polyline points="13 6 19 12 13 18"></polyline>');
  }

  function decorFor(index) {
    if (index % 3 === 0) return starSvg();
    if (index % 3 === 1) return squiggleSvg();
    return burstSvg();
  }

  function heroButtonHtml(button, index) {
    const external = /^https?:\/\//i.test(button.href);
    const attrs = [`href="${esc(button.href)}"`];
    if (button.download) attrs.push(`download="${esc(button.download)}"`);
    if (external) attrs.push('target="_blank"', 'rel="noopener noreferrer"');
    return `<a class="btn ${index === 0 ? 'btn-blue' : 'btn-lime'}" ${attrs.join(' ')}>${esc(button.label)}${arrowSvg()}</a>`;
  }

  function timelineItemHtml(item, kind) {
    const dates = [item.start, item.end].filter(has).join(' — ');
    return `<article class="timeline-item">
      <span class="timeline-dot" aria-hidden="true"></span>
      <h3 class="timeline-title">${esc(kind === 'job' ? item.role : item.degree)}</h3>
      ${has(kind === 'job' ? item.company : item.school) ? `<p class="timeline-sub">${esc(kind === 'job' ? item.company : item.school)}</p>` : ''}
      ${has(dates) ? `<span class="timeline-date">${esc(dates)}</span>` : ''}
      ${kind === 'edu' && item.kind === 'certificate' ? '<span class="timeline-chip">Certificate</span>' : ''}
      ${kind === 'edu' && item.kind !== 'certificate' && has(item.gpa) ? `<span class="timeline-chip">GPA ${esc(item.gpa)}</span>` : ''}
      ${Array.isArray(item.points) && item.points.length ? `<ul class="project-points">${item.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
      ${has(item.description) ? `<p class="timeline-desc">${esc(item.description)}</p>` : ''}
    </article>`;
  }

  function projectHtml(project, index) {
    const demoHref = safeHref(project.link);
    const codeHref = safeHref(project.codeLink);
    const chips = [];
    if (has(project.year)) chips.push({ text: project.year, tone: 'year' });
    if (has(project.category)) chips.push({ text: project.category, tone: 'category' });
    project.tags.slice(0, 3).forEach(t => chips.push({ text: t, tone: 'tag' }));
    const actions = [];
    if (demoHref) actions.push(`<a class="btn btn-blue btn-small" href="${esc(demoHref)}" target="_blank" rel="noopener noreferrer">Live demo ${arrowSvg()}</a>`);
    if (codeHref) actions.push(`<a class="btn btn-white btn-small" href="${esc(codeHref)}" target="_blank" rel="noopener noreferrer">View code</a>`);

    return `<article class="project-card tone-${index % 3}">
      <span class="project-star" aria-hidden="true">${decorFor(index)}</span>
      ${has(project.image) ? `<div class="project-shot"><img src="${esc(project.image)}" alt="${has(project.name) ? 'Screenshot of ' + esc(project.name) : 'Project screenshot'}"></div>` : ''}
      <div class="project-body">
        ${chips.length ? `<div class="project-chips">${chips.map(c => `<span class="chip chip-${c.tone}">${esc(c.text)}</span>`).join('')}</div>` : ''}
        ${has(project.name) ? `<h3 class="project-title">${esc(project.name)}</h3>` : ''}
        ${has(project.description) ? `<p class="project-desc">${esc(project.description)}</p>` : ''}
        ${project.points.length ? `<ul class="project-points">${project.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
        ${actions.length ? `<div class="project-actions">${actions.join('')}</div>` : ''}
      </div>
    </article>`;
  }

  function render(data) {
    const d = data || {};
    const N = window.PortfolioData ? window.PortfolioData(d) : null;
    const skipped = d.skipped || {};
    const certifications = N ? N.certifications : [];
    const languages = N ? N.languages : [];
    const services = N ? N.services : [];
    const stats = N ? N.stats : [];
    const logos = N ? N.logos : [];
    const clientsText = N ? N.clientsText : '';
    const age = N ? N.age : '';
    const availability = N ? N.availability : '';
    const name = has(d.name) ? String(d.name).trim() : '';
    const position = has(d.position) ? String(d.position).trim() : '';
    const headline = has(d.headline) ? String(d.headline).trim() : '';
    const intro = has(d.intro) ? String(d.intro).trim() : '';
    const about = has(d.about) ? String(d.about).trim() : '';
    const pronouns = has(d.pronouns) ? String(d.pronouns).trim() : '';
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
    const skills = (Array.isArray(d.skillNames) ? d.skillNames : (Array.isArray(d.skillsList) ? d.skillsList : (Array.isArray(d.skills) ? d.skills : [])))
      .map(s => (s && typeof s === 'object') ? String(s.name || '').trim() : String(s || '').trim()).filter(has);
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

    const linkedin = socials.find(s => /linkedin/i.test(s.label + ' ' + s.url) && safeHref(s.url));
    const primarySocial = linkedin || socials.find(s => safeHref(s.url)) || null;
    const socialHref = primarySocial ? safeHref(primarySocial.url) : '';
    const socialLabel = primarySocial ? (has(primarySocial.label) ? primarySocial.label : displayUrl(primarySocial.url)) : '';
    const validSocials = socials.filter(s => safeHref(s.url));

    const heroButtons = (Array.isArray(d.heroButtons) ? d.heroButtons : [])
      .map(b => ({ label: String((b && b.label) || '').trim(), url: safeHref(b && b.url) }))
      .filter(b => b.label && b.url)
      .slice(0, 2);
    const actions = heroButtons.slice();
    function addAction(label, href, download) {
      if (!has(label) || !has(href)) return;
      if (actions.some(a => a.href === href)) return;
      actions.push({ label, href, download: download || '' });
    }
    if (!skipped.basics && cvHref) addAction('Download CV', cvHref, cvName);
    if (!skipped.contact && email) addAction('Send email', 'mailto:' + email);
    if (!skipped.projects && projects.length) addAction('See projects', '#projects');
    if (!skipped.socials && socialHref) addAction(socialLabel || 'Social', socialHref);

    const heroJob = !skipped.basics ? (position || headline) : '';
    const heroIntro = !skipped.basics ? intro : '';
    const heroAbout = !skipped.about ? about : '';
    const heroCopy = heroIntro || heroAbout;
    const heroFacts = (!skipped.basics && (has(name) || has(pronouns) || has(heroJob) || has(heroIntro) || has(photo))) ||
      has(heroAbout) ||
      (!skipped.contact && (has(email) || has(phone) || has(location) || has(websiteHref))) ||
      (!skipped.socials && socials.length > 0) ||
      (!skipped.projects && projects.length > 0);
    const showHero = heroFacts;

    const profileFacts = [];
    if (has(name) && !skipped.basics) profileFacts.push({ label: 'Name', value: name });
    if (has(pronouns) && !skipped.basics) profileFacts.push({ label: 'Pronouns', value: pronouns });
    if (has(location) && !skipped.contact) profileFacts.push({ label: 'Location', value: location });
    if (has(N && N.address) && N.address !== location) profileFacts.push({ label: 'Address', value: N.address });
    if (has(age)) profileFacts.push({ label: 'Age', value: age });
    if (has(socialLabel) && !skipped.socials) profileFacts.push({ label: 'Social', value: socialLabel, href: socialHref });
    if (has(email) && !skipped.contact) profileFacts.push({ label: 'Email', value: email, href: 'mailto:' + email });
    const showProfile = profileFacts.length > 0 || (!skipped.photo && has(photo));
    const showHello = has(heroCopy) || showProfile;

    const showExperience = sectionVisible(d, 'experience', () => experience.length > 0);
    const showEducation = sectionVisible(d, 'education', () => education.length > 0 || certifications.length > 0 || languages.length > 0);
    const showBackground = showExperience || showEducation;
    const showSkills = sectionVisible(d, 'skills', () => skills.length > 0);
    const showProjects = sectionVisible(d, 'projects', () => projects.length > 0);
    const showServices = services.length > 0;
    const showClients = logos.length > 0 || has(clientsText);
    const showStats = stats.length > 0;
    const showContact = sectionVisible(d, 'contact', () => has(email) || has(phone) || has(location) || has(websiteHref)) ||
      sectionVisible(d, 'socials', () => validSocials.length > 0);

    const nav = [];
    if (showHello) nav.push('<a href="#hello">Hello</a>');
    if (showExperience) nav.push('<a href="#experience">Experience</a>');
    if (showEducation) nav.push('<a href="#education">Education</a>');
    if (showSkills) nav.push('<a href="#skills">Skills</a>');
    if (showProjects) nav.push('<a href="#projects">Projects</a>');
    if (showContact) nav.push('<a href="#contact">Contact</a>');
    const navHtml = nav.length ? `<nav class="nav-links" aria-label="Sections">${nav.join('')}</nav>` : '';

    const mobileMenuHtml = nav.length
      ? `<details class="mobile-menu">
          <summary class="menu-button" aria-label="Open navigation menu">${starSvg()}</summary>
          <nav class="mobile-nav" aria-label="Sections">${nav.join('')}</nav>
        </details>`
      : '';

    const contactActions = [];
    if (email && !skipped.contact) contactActions.push(`<a class="btn btn-red" href="mailto:${esc(email)}">Say hello ${arrowSvg()}</a>`);
    if (websiteHref && !skipped.contact) contactActions.push(`<a class="btn btn-white" href="${esc(websiteHref)}" target="_blank" rel="noopener noreferrer">Website</a>`);
    validSocials.filter(s => !skipped.socials).forEach(s => {
      contactActions.push(`<a class="text-link" href="${esc(safeHref(s.url))}" target="_blank" rel="noopener noreferrer">${esc(has(s.label) ? s.label : displayUrl(s.url))}</a>`);
    });

    const year = String(new Date().getFullYear());
    const safeTitle = (name || 'Portfolio') + (heroJob ? ' — ' + heroJob : '');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(safeTitle)}</title>
  ${heroCopy ? `<meta name="description" content="${esc(heroCopy)}">` : ''}
  <style>
    :root {
      --paper: #FFFDF6;
      --ink: #17152B;
      --blue: #2557FF;
      --lime: #C9FF52;
      --red: #FF4D4D;
      --line: #E4DFCE;
      --white: #FFFFFF;
      --max: 1120px;
    }
    *, *::before, *::after { box-sizing: border-box; }
    html { scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
    body {
      margin: 0;
      background: var(--paper);
      color: var(--ink);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      font-size: 16px;
      line-height: 1.7;
      -webkit-font-smoothing: antialiased;
      overflow-x: hidden;
    }
    img { display: block; max-width: 100%; }
    a { color: inherit; }
    p, h1, h2, h3 { margin: 0; }
    ul { margin: 0; padding: 0; list-style: none; }
    section { scroll-margin-top: 88px; }
    :focus-visible { outline: 3px solid var(--blue); outline-offset: 3px; }
    .serif {
      font-family: Georgia, "Times New Roman", "Noto Serif", serif;
      font-weight: 700;
    }
    .doodle { display: inline-flex; color: var(--blue); }
    .doodle svg { width: 100%; height: 100%; }

    .topbar {
      position: sticky;
      top: 0;
      z-index: 50;
      background: rgba(255, 253, 246, 0.93);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-bottom: 2px solid var(--ink);
    }
    .topbar-inner {
      max-width: var(--max);
      margin: 0 auto;
      padding: 11px 24px;
      display: flex;
      align-items: center;
      gap: 18px;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      font-family: Georgia, "Times New Roman", serif;
      font-size: 18px;
      font-weight: 700;
      text-decoration: none;
      max-width: 40vw;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .brand-doodle { width: 20px; height: 20px; flex: 0 0 auto; color: var(--red); }
    .nav-links { margin-left: auto; display: flex; align-items: center; gap: 18px; flex-wrap: wrap; }
    .nav-links a {
      font-size: 13px;
      font-weight: 800;
      text-decoration: none;
      border-bottom: 2px solid transparent;
      padding-bottom: 2px;
    }
    .nav-links a:hover { border-color: var(--blue); color: var(--blue); }
    .mobile-menu { display: none; position: relative; margin-left: auto; }
    .menu-button {
      list-style: none;
      width: 42px;
      height: 42px;
      display: grid;
      place-items: center;
      background: var(--lime);
      border: 2px solid var(--ink);
      border-radius: 13px;
      box-shadow: 3px 3px 0 var(--ink);
      cursor: pointer;
      transform: rotate(-4deg);
    }
    .menu-button::-webkit-details-marker { display: none; }
    .menu-button .doodle { width: 21px; height: 21px; color: var(--ink); }
    .mobile-nav {
      position: absolute;
      right: 0;
      top: calc(100% + 12px);
      min-width: 190px;
      padding: 10px;
      display: flex;
      flex-direction: column;
      gap: 2px;
      background: var(--white);
      border: 2px solid var(--ink);
      border-radius: 16px;
      box-shadow: 5px 5px 0 var(--blue);
    }
    .mobile-nav a {
      padding: 9px 11px;
      border-radius: 9px;
      font-size: 13px;
      font-weight: 800;
      text-decoration: none;
    }
    .mobile-nav a:hover { background: var(--lime); }

    .page { max-width: var(--max); margin: 0 auto; padding: 0 24px 86px; }

    .hero {
      position: relative;
      padding: 74px 0 60px;
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(180px, 0.35fr);
      gap: 30px;
      align-items: center;
      overflow: hidden;
    }
    .hero-copy { min-width: 0; position: relative; z-index: 2; }
    .year-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 7px 15px;
      background: var(--red);
      color: var(--white);
      border: 2px solid var(--ink);
      border-radius: 999px;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.1em;
      transform: rotate(-3deg);
      box-shadow: 4px 4px 0 var(--ink);
    }
    .hero-title {
      margin-top: 20px;
      font-size: clamp(64px, 13vw, 164px);
      line-height: 0.82;
      letter-spacing: -0.055em;
      color: var(--blue);
      text-shadow: 5px 5px 0 var(--lime), 9px 9px 0 var(--ink);
      overflow-wrap: anywhere;
    }
    .job-badge {
      display: inline-block;
      margin-top: 28px;
      padding: 10px 20px;
      background: var(--lime);
      border: 2px solid var(--ink);
      border-radius: 12px;
      box-shadow: 5px 5px 0 var(--ink);
      font-size: clamp(16px, 2.4vw, 24px);
      font-weight: 800;
      line-height: 1.3;
      transform: rotate(2deg);
      overflow-wrap: anywhere;
    }
    .hero-intro {
      margin-top: 26px;
      max-width: 650px;
      font-size: 17px;
      line-height: 1.85;
      white-space: pre-line;
      overflow-wrap: anywhere;
    }
    .hero-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 30px; }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 44px;
      padding: 9px 18px;
      border: 2px solid var(--ink);
      border-radius: 12px;
      font-size: 13px;
      font-weight: 800;
      text-decoration: none;
      box-shadow: 4px 4px 0 var(--ink);
      transition: transform 0.16s ease, box-shadow 0.16s ease;
    }
    .btn:hover { transform: translate(2px, 2px); box-shadow: 2px 2px 0 var(--ink); }
    .btn svg { width: 15px; height: 15px; }
    .btn-blue { background: var(--blue); color: var(--white); }
    .btn-lime { background: var(--lime); color: var(--ink); }
    .btn-red { background: var(--red); color: var(--white); }
    .btn-white { background: var(--white); color: var(--ink); }
    .btn-small { min-height: 38px; padding: 7px 14px; font-size: 12px; }
    .text-link {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 13px;
      font-weight: 800;
      text-decoration: none;
      border-bottom: 2px solid var(--blue);
    }
    .hero-side { position: relative; min-height: 300px; }
    .hero-doodle { position: absolute; }
    .hero-doodle.one { top: 8px; right: 8%; width: 86px; height: 86px; color: var(--red); transform: rotate(12deg); }
    .hero-doodle.two { bottom: 26px; left: 2%; width: 120px; height: 60px; color: var(--blue); transform: rotate(-9deg); }
    .hero-doodle.three { top: 42%; right: 0; width: 72px; height: 72px; color: var(--lime); transform: rotate(-14deg); }
    .hero-doodle svg { width: 100%; height: 100%; }

    .section { margin-top: 30px; }
    .card {
      padding: 36px;
      background: var(--white);
      border: 2px solid var(--ink);
      border-radius: 26px;
      box-shadow: 7px 7px 0 var(--ink);
    }
    .card.is-blue { background: #EDF1FF; }
    .card.is-lime { background: #F4FFD9; }
    .section-tag {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 5px 13px;
      border: 2px solid var(--ink);
      border-radius: 999px;
      background: var(--blue);
      color: var(--white);
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      transform: rotate(-2deg);
    }
    .section-heading {
      margin-top: 16px;
      font-size: clamp(30px, 4.4vw, 52px);
      line-height: 1.05;
      letter-spacing: -0.035em;
      overflow-wrap: anywhere;
    }
    .section-heading em { color: var(--red); font-style: italic; }

    .hello-grid {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(260px, 0.8fr);
      gap: 34px;
      align-items: center;
    }
    .hello-text { font-size: 18px; line-height: 1.9; white-space: pre-line; overflow-wrap: anywhere; }
    .profile-card {
      position: relative;
      padding: 22px;
      border: 2px solid var(--ink);
      border-radius: 24px;
      background: var(--lime);
      box-shadow: 6px 6px 0 var(--ink);
      transform: rotate(2deg);
    }
    .profile-photo {
      width: 100%;
      aspect-ratio: 4 / 3;
      display: grid;
      place-items: center;
      overflow: hidden;
      border: 2px solid var(--ink);
      border-radius: 18px;
      background: var(--white);
    }
    .profile-photo img { width: 100%; height: 100%; object-fit: cover; }
    .profile-initials { font-size: clamp(46px, 8vw, 76px); font-weight: 800; color: var(--blue); }
    .profile-sticker {
      position: absolute;
      top: -18px;
      right: -12px;
      width: 58px;
      height: 58px;
      color: var(--red);
      transform: rotate(14deg);
    }
    .profile-sticker svg { width: 100%; height: 100%; }
    .profile-list { margin-top: 16px; display: flex; flex-direction: column; gap: 0; }
    .profile-row {
      padding: 9px 0;
      border-top: 1px dashed rgba(23, 21, 43, 0.35);
      display: flex;
      gap: 12px;
      align-items: baseline;
      min-width: 0;
    }
    .profile-row:last-child { border-bottom: 1px dashed rgba(23, 21, 43, 0.35); }
    .profile-label {
      flex: 0 0 74px;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }
    .profile-value { font-size: 14px; font-weight: 700; overflow-wrap: anywhere; text-decoration: none; }
    a.profile-value:hover { color: var(--blue); }

    .split-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; }
    .split-grid.is-single { grid-template-columns: 1fr; }
    .timeline { display: flex; flex-direction: column; gap: 0; margin-top: 24px; }
    .timeline-item {
      position: relative;
      padding: 16px 0 16px 28px;
      border-top: 1px dashed var(--line);
    }
    .timeline-item:last-child { border-bottom: 1px dashed var(--line); }
    .timeline-dot {
      position: absolute;
      left: 0;
      top: 22px;
      width: 12px;
      height: 12px;
      border: 2px solid var(--ink);
      border-radius: 50%;
      background: var(--red);
    }
    .timeline-title { font-size: 18px; line-height: 1.3; font-weight: 800; overflow-wrap: anywhere; }
    .timeline-sub { font-size: 14px; color: #4B4861; overflow-wrap: anywhere; }
    .timeline-date { display: inline-block; margin-top: 5px; font-size: 12px; font-weight: 800; color: var(--blue); }
    .timeline-chip {
      display: inline-block;
      margin: 7px 6px 0 0;
      padding: 3px 9px;
      border-radius: 999px;
      background: var(--lime);
      border: 1px solid var(--ink);
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
    }
    .timeline-desc { margin-top: 8px; font-size: 14px; line-height: 1.7; white-space: pre-line; overflow-wrap: anywhere; }

    .sticker-skills { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 24px; }
    .skill-sticker {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      padding: 9px 16px;
      border: 2px solid var(--ink);
      border-radius: 999px;
      font-size: 15px;
      font-weight: 800;
      box-shadow: 3px 3px 0 var(--ink);
      overflow-wrap: anywhere;
    }
    .skill-sticker .doodle { width: 18px; height: 18px; flex: 0 0 auto; }
    .skill-sticker.tone-0 { background: var(--blue); color: var(--white); }
    .skill-sticker.tone-0 .doodle { color: var(--lime); }
    .skill-sticker.tone-1 { background: var(--lime); color: var(--ink); }
    .skill-sticker.tone-1 .doodle { color: var(--red); }
    .skill-sticker.tone-2 { background: var(--red); color: var(--white); }
    .skill-sticker.tone-2 .doodle { color: var(--white); }
    .skill-sticker:nth-child(3n+2) { transform: rotate(-2deg); }
    .skill-sticker:nth-child(3n+3) { transform: rotate(2deg); }

    .projects-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; margin-top: 26px; }
    .project-card {
      position: relative;
      min-width: 0;
      padding: 18px;
      border: 2px solid var(--ink);
      border-radius: 24px;
      box-shadow: 6px 6px 0 var(--ink);
      overflow: hidden;
    }
    .project-card.tone-0 { background: #EDF1FF; }
    .project-card.tone-1 { background: #F4FFD9; }
    .project-card.tone-2 { background: #FFECEC; }
    .project-card:nth-child(even) { transform: rotate(-1deg); }
    .project-star {
      position: absolute;
      top: 12px;
      right: 12px;
      width: 34px;
      height: 34px;
      color: var(--red);
    }
    .project-card.tone-1 .project-star { color: var(--blue); }
    .project-card.tone-2 .project-star { color: var(--blue); }
    .project-star svg { width: 100%; height: 100%; }
    .project-shot {
      aspect-ratio: 16 / 9;
      overflow: hidden;
      border: 2px solid var(--ink);
      border-radius: 16px;
      background: var(--white);
    }
    .project-shot img { width: 100%; height: 100%; object-fit: cover; }
    .project-body { padding: 18px 4px 2px; min-width: 0; }
    .project-chips { display: flex; flex-wrap: wrap; gap: 7px; padding-right: 34px; }
    .chip {
      padding: 4px 10px;
      border: 1px solid var(--ink);
      border-radius: 999px;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      overflow-wrap: anywhere;
    }
    .chip-year { background: var(--ink); color: var(--white); }
    .chip-category { background: var(--red); color: var(--white); }
    .chip-tag { background: var(--white); }
    .project-title {
      margin-top: 13px;
      font-size: clamp(21px, 2.7vw, 30px);
      line-height: 1.15;
      letter-spacing: -0.02em;
      overflow-wrap: anywhere;
    }
    .project-desc { margin-top: 10px; font-size: 14px; line-height: 1.75; white-space: pre-line; overflow-wrap: anywhere; }
    .project-points { margin-top: 12px; display: flex; flex-direction: column; gap: 7px; }
    .project-points li { position: relative; padding-left: 18px; font-size: 13px; line-height: 1.6; overflow-wrap: anywhere; }
    .project-points li::before { content: "★"; position: absolute; left: 0; color: var(--red); font-size: 11px; }
    .project-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px; }

    .contact-card {
      position: relative;
      padding: 42px 36px;
      border: 2px solid var(--ink);
      border-radius: 28px;
      background: var(--blue);
      color: var(--white);
      box-shadow: 8px 8px 0 var(--ink);
      overflow: hidden;
    }
    .contact-card .section-tag { background: var(--lime); color: var(--ink); }
    .contact-title {
      margin-top: 16px;
      font-size: clamp(36px, 6vw, 76px);
      line-height: 0.98;
      letter-spacing: -0.045em;
      overflow-wrap: anywhere;
    }
    .contact-detail { margin-top: 12px; font-size: 16px; overflow-wrap: anywhere; }
    .contact-actions { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin-top: 26px; }
    .contact-card .text-link { color: var(--white); border-color: var(--lime); }
    .contact-doodle { position: absolute; right: 24px; bottom: 12px; width: 120px; height: 120px; color: var(--lime); opacity: 0.8; }
    .contact-doodle svg { width: 100%; height: 100%; }

    .footer {
      max-width: var(--max);
      margin: 0 auto;
      padding: 0 24px 32px;
      display: flex;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
      font-size: 12px;
      font-weight: 800;
      overflow-wrap: anywhere;
    }

    @media (max-width: 940px) {
      .hello-grid { grid-template-columns: 1fr; }
      .projects-grid { grid-template-columns: 1fr; }
      .split-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 760px) {
      .nav-links { display: none; }
      .mobile-menu { display: block; }
      .topbar-inner { padding: 10px 16px; }
      .brand { max-width: 48vw; font-size: 16px; }
      .page { padding: 0 16px 64px; }
      .hero { grid-template-columns: 1fr; padding: 48px 0 42px; }
      .hero-side { display: none; }
      .hero-title { font-size: clamp(52px, 16vw, 96px); text-shadow: 3px 3px 0 var(--lime), 6px 6px 0 var(--ink); }
      .card { padding: 26px 20px; border-radius: 20px; }
      .project-card:nth-child(even) { transform: none; }
      .contact-card { padding: 30px 22px; }
      .contact-doodle { width: 84px; height: 84px; }
      .footer { padding: 0 16px 26px; }
    }
    @media (max-width: 420px) {
      .hero-title { font-size: clamp(44px, 15vw, 68px); }
      .hero-actions .btn { flex: 1 1 100%; }
      .profile-row { flex-direction: column; gap: 2px; }
      .profile-label { flex-basis: auto; }
      .skill-sticker { width: 100%; justify-content: flex-start; }
    }
    @media (prefers-reduced-motion: reduce) {
      html { scroll-behavior: auto; }
      .btn, .profile-card { transition: none; transform: none; }
      .project-card:nth-child(even) { transform: none; }
    }
  </style>
</head>
<body>
  <header class="topbar" id="top">
    <div class="topbar-inner">
      <a class="brand" href="#top"><span class="brand-doodle doodle">${starSvg()}</span>${esc(name || 'Portfolio')}</a>
      ${navHtml}
      ${mobileMenuHtml}
    </div>
  </header>

  <main class="page">
    ${showHero ? `
    <section class="hero" id="hero">
      <div class="hero-copy">
        <span class="year-badge">${esc(year)}</span>
        <h1 class="hero-title serif">Portfolio</h1>
        ${has(heroJob) && !skipped.basics ? `<span class="job-badge">${esc(heroJob)}</span>` : ''}
        ${has(heroCopy) ? `<p class="hero-intro">${esc(heroCopy)}</p>` : ''}
        ${has(availability) ? `<p class="hero-intro"><span class="job-badge">${esc(availability)}</span></p>` : ''}
        ${actions.length ? `<div class="hero-actions">${actions.map(heroButtonHtml).join('')}</div>` : ''}
      </div>
      <div class="hero-side" aria-hidden="true">
        <span class="hero-doodle one">${starSvg()}</span>
        <span class="hero-doodle two">${squiggleSvg()}</span>
        <span class="hero-doodle three">${burstSvg()}</span>
      </div>
    </section>` : ''}

    ${showHello ? `
    <section class="section card is-blue" id="hello">
      <span class="section-tag">Hello!</span>
      <h2 class="section-heading serif">A little about <em>me</em></h2>
      <div class="hello-grid" style="${showProfile ? '' : 'grid-template-columns:1fr;'}">
        ${has(heroCopy) ? `<p class="hello-text">${esc(heroCopy)}</p>` : ''}
        ${showProfile ? `
        <div class="profile-card">
          <span class="profile-sticker">${starSvg()}</span>
          <div class="profile-photo">
            ${!skipped.photo && has(photo)
              ? `<img src="${esc(photo)}" alt="${has(name) ? 'Photo of ' + esc(name) : 'Profile photo'}">`
              : `<span class="profile-initials serif">${esc(initials(name))}</span>`}
          </div>
          ${profileFacts.length ? `<div class="profile-list">${profileFacts.map(f => `
            <div class="profile-row">
              <span class="profile-label">${esc(f.label)}</span>
              ${f.href && has(f.href)
                ? `<a class="profile-value" href="${esc(f.href)}"${/^https?:\/\//i.test(f.href) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(f.value)}</a>`
                : `<span class="profile-value">${esc(f.value)}</span>`}
            </div>`).join('')}</div>` : ''}
        </div>` : ''}
      </div>
    </section>` : ''}

    ${showBackground ? `
    <section class="section" id="background">
      <div class="split-grid ${showExperience && showEducation ? '' : 'is-single'}">
        ${showExperience ? `
        <div class="card is-lime" id="experience">
          <span class="section-tag">Experience</span>
          <h2 class="section-heading serif">Where I've <em>been</em></h2>
          <div class="timeline">${experience.map(e => timelineItemHtml(e, 'job')).join('')}</div>
        </div>` : ''}
        ${showEducation ? `
        <div class="card" id="education">
          <span class="section-tag">Education</span>
          <h2 class="section-heading serif">What I <em>learned</em></h2>
          <div class="timeline">${education.map(e => timelineItemHtml(e, 'edu')).join('')}</div>
          ${certifications.length ? `<h3 style="margin-top:18px">Certifications</h3><div class="timeline">${certifications.map(c => `<div><b>${esc(c.title || 'Certificate')}</b>${has(c.issuer) ? ' — ' + esc(c.issuer) : ''}${has(c.year) ? ' (' + esc(c.year) + ')' : ''}</div>`).join('')}</div>` : ''}
          ${languages.length ? `<h3 style="margin-top:18px">Languages</h3><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px">${languages.map(l => `<span class="job-badge">${esc(l.name)}${has(l.level) ? ' — ' + esc(l.level) : ''}</span>`).join('')}</div>` : ''}
        </div>` : ''}
      </div>
    </section>` : ''}

    ${showStats ? `
    <section class="section" id="stats">
      <div class="card">
        <span class="section-tag">Numbers</span>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:16px;margin-top:12px">
          ${stats.map(st => `<div><b style="font-size:30px;display:block">${esc(st.value)}</b><span>${esc(st.label)}</span></div>`).join('')}
        </div>
      </div>
    </section>` : ''}

    ${showServices ? `
    <section class="section" id="services">
      <div class="card">
        <span class="section-tag">Services</span>
        <h2 class="section-heading serif">What I can <em>do</em></h2>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin-top:14px">
          ${services.map(sv => `<div><h3 style="font-size:18px">${esc(sv.title || 'Service')}</h3>${has(sv.subtitle) ? `<p>${esc(sv.subtitle)}</p>` : ''}${has(sv.description) ? `<p>${esc(sv.description)}</p>` : ''}${has(sv.price) ? `<b>${esc(sv.price)}</b>` : ''}</div>`).join('')}
        </div>
      </div>
    </section>` : ''}

    ${showClients ? `
    <section class="section" id="clients">
      <div class="card">
        <span class="section-tag">Clients</span>
        ${has(clientsText) ? `<p>${esc(clientsText)}</p>` : ''}
        <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:12px;align-items:center">
          ${logos.map(l => l.image ? `<img src="${esc(l.image)}" alt="${esc(l.name)}" style="max-height:48px;max-width:140px;object-fit:contain">` : `<span class="job-badge">${esc(l.name)}</span>`).join('')}
        </div>
      </div>
    </section>` : ''}

    ${showSkills ? `
    <section class="section card" id="skills">
      <span class="section-tag">Skills</span>
      <h2 class="section-heading serif">My little <em>toolbox</em></h2>
      <div class="sticker-skills">${skills.map((s, i) => `
        <span class="skill-sticker tone-${i % 3}"><span class="doodle">${decorFor(i)}</span><span>${esc(s)}</span></span>
      `).join('')}</div>
    </section>` : ''}

    ${showProjects ? `
    <section class="section" id="projects">
      <div class="card" style="background:transparent;box-shadow:none;border:0;padding:0;">
        <span class="section-tag">Projects</span>
        <h2 class="section-heading serif">Things I've <em>made</em></h2>
      </div>
      <div class="projects-grid">${projects.map(projectHtml).join('')}</div>
    </section>` : ''}

    ${showContact ? `
    <section class="section contact-card" id="contact">
      <span class="section-tag">Contact</span>
      <h2 class="contact-title serif">Let's make something fun</h2>
      ${(email || phone || location) && !skipped.contact ? `<p class="contact-detail">${esc([email, phone, location].filter(Boolean).join(' · '))}</p>` : ''}
      <div class="contact-actions">${contactActions.join('')}</div>
      <span class="contact-doodle">${burstSvg()}</span>
    </section>` : ''}
  </main>

  <footer class="footer">
    <span>${esc(name || 'Portfolio')}</span>
    <span>${year}</span>
  </footer>
  <script>(function(){document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.mobile-nav a');if(!a)return;var d=a.closest('details');if(d)d.open=false;});})();<\/script>
</body>
</html>`;
  }

  window.PortfolioTemplates.playful = {
    name: 'Playful',
    description: 'Bright stickers, bouncy serif type, and colorful cards.',
    render: render
  };
})();
