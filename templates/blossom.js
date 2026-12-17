/* ===========================================
   Template: Blossom
   A soft pink and purple portfolio with light cards.
   Exposes: window.PortfolioTemplates.blossom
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
    const p = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!p.length) return 'Y';
    if (p.length === 1) return p[0].slice(0, 2).toUpperCase();
    return (p[0][0] + p[p.length - 1][0]).toUpperCase();
  }
  function joinParts(parts, sep) { return parts.filter(has).join(sep); }

  function render(data, options) {
    const N = window.PortfolioData ? window.PortfolioData(data) : (data || {});
    const motionOn = !options || options.motion !== false;

    const name = N.name || 'Your Name';
    const position = N.position || '';
    const headline = N.headline || position;
    const intro = N.intro || '';
    const about = N.about || '';
    const photo = N.photo || '';
    const age = N.age || '';
    const location = N.location || '';
    const email = N.email || '';
    const phone = N.phone || '';
    const address = N.address || '';
    const website = N.website || '';
    const tel = phone.replace(/[^\d+]/g, '');
    const skills = N.skills || [];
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

    const showAbout = has(about) || has(N.clientsText) || logos.length > 0 ||
      has(email) || has(phone) || has(location) || has(address) || has(age) || has(website);
    const showSkills = skills.length > 0;
    const showExperience = experience.length > 0;
    const showProjects = projects.length > 0;
    const showServices = services.length > 0;
    const showEducation = education.length > 0 || certifications.length > 0 || languages.length > 0;
    const showContact = has(email) || has(phone) || has(location) || has(website) || socials.length > 0;

    const nav = [['top', 'Home']];
    if (showAbout) nav.push(['about', 'About']);
    if (showSkills) nav.push(['skills', 'Skills']);
    if (showExperience) nav.push(['experience', 'Experience']);
    if (showProjects) nav.push(['projects', 'Projects']);
    if (showServices) nav.push(['services', 'Services']);
    if (showEducation) nav.push(['education', 'Education']);
    if (showContact) nav.push(['contact', 'Contact']);
    const navHtml = nav.map(([id, label]) => `<a href="#${id}">${label}</a>`).join('');
    const mobileNavHtml = `<details class="mobile-menu"><summary class="menu-button" aria-label="Open menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"></path></svg></summary><nav class="mobile-nav" aria-label="Sections">${navHtml}${cvHref ? `<a class="btn btn-cv" href="${esc(cvHref)}" download="${esc(cvName)}">Download CV</a>` : ''}</nav></details>`;

    const heroActions = [];
    heroButtons.forEach(b => heroActions.push(`<a class="btn btn-primary" href="${esc(b.url)}"${/^https?:/i.test(b.url) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(b.label)}</a>`));
    if (cvHref) heroActions.push(`<a class="btn btn-secondary" href="${esc(cvHref)}" download="${esc(cvName)}">Download CV</a>`);
    if (email) heroActions.push(`<a class="btn btn-secondary" href="mailto:${esc(email)}">Contact me</a>`);
    if (showProjects) heroActions.push(`<a class="btn btn-secondary" href="#projects">View projects</a>`);

    const socialHtml = socials.map(s => `<a class="social-link" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>`).join('');
    const infoItems = [];
    if (email) infoItems.push(['Email', `<a href="mailto:${esc(email)}">${esc(email)}</a>`]);
    if (phone) infoItems.push(['Phone', `<a href="tel:${esc(tel)}">${esc(phone)}</a>`]);
    if (location) infoItems.push(['Location', esc(location)]);
    if (address && address !== location) infoItems.push(['Address', esc(address)]);
    if (age) infoItems.push(['Age', esc(age)]);
    if (website) infoItems.push(['Website', `<a href="${esc(website)}" target="_blank" rel="noopener noreferrer">${esc(website.replace(/^https?:\/\//i, ''))}</a>`]);

    const statsHtml = stats.length
      ? `<section class="pn" id="stats"><div class="stats-grid">${stats.map(s => `<div class="stat-card"><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join('')}</div></section>` : '';

    const aboutHtml = showAbout ? `
    <section class="pn" id="about">
      <h2 data-r>About <span class="hl">me</span></h2>
      ${has(about) ? `<p class="about-text" data-r>${esc(about)}</p>` : ''}
      ${has(N.clientsText) ? `<p class="clients-text" data-r>${esc(N.clientsText)}</p>` : ''}
      ${infoItems.length ? `<div class="info-grid" data-r>${infoItems.map(([k, v]) => `<div class="info-card"><small>${esc(k)}</small><span>${v}</span></div>`).join('')}</div>` : ''}
      ${logos.length ? `<div class="logo-row" data-r>${logos.map(l => l.image ? `<img src="${esc(l.image)}" alt="${esc(l.name)}">` : `<span class="logo-name">${esc(l.name)}</span>`).join('')}</div>` : ''}
    </section>` : '';

    const skillsHtml = showSkills ? `
    <section class="pn" id="skills">
      <h2 data-r>My <span class="hl">skills</span></h2>
      <div class="chips">${skills.map((s, i) => `<span data-r style="--i:${i % 8}">${esc(s.name)}</span>`).join('')}</div>
    </section>` : '';

    const experienceHtml = showExperience ? `
    <section class="pn" id="experience">
      <h2 data-r>Work <span class="hl">experience</span></h2>
      <div class="tl">${experience.map((x, i) => `
        <article class="card" data-r style="--i:${i % 3}">
          <h3>${esc(joinParts([x.role, x.company], ' · '))}</h3>
          ${(x.start || x.end) ? `<small>${esc(joinParts([x.start, x.end], ' – '))}</small>` : ''}
          ${x.points.length ? `<ul>${x.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
        </article>`).join('')}
      </div>
    </section>` : '';

    const projectsHtml = showProjects ? `
    <section class="pn" id="projects">
      <h2 data-r>My <span class="hl">projects</span></h2>
      <div class="grid">${projects.map((p, i) => `
        <article class="card" data-r style="--i:${i % 3}">
          ${p.image ? `<img class="proj-img" src="${esc(p.image)}" alt="${esc(p.name || 'Project')}">` : ''}
          <h3>${esc(p.name || 'Project')}</h3>
          ${(p.category || p.year) ? `<small>${esc(joinParts([p.category, p.year], ' · '))}</small>` : ''}
          ${p.description ? `<p>${esc(p.description)}</p>` : ''}
          ${p.points.length ? `<ul>${p.points.map(pt => `<li>${esc(pt)}</li>`).join('')}</ul>` : ''}
          ${p.tags.length ? `<div class="tg">${p.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
          ${(p.demo || p.code) ? `<div class="btn-row">${p.demo ? `<a class="l" href="${esc(p.demo)}" target="_blank" rel="noopener noreferrer">View project ↗</a>` : ''}${p.code ? `<a class="l" href="${esc(p.code)}" target="_blank" rel="noopener noreferrer">View code ↗</a>` : ''}</div>` : ''}
        </article>`).join('')}
      </div>
    </section>` : '';

    const servicesHtml = showServices ? `
    <section class="pn" id="services">
      <h2 data-r>What I <span class="hl">offer</span></h2>
      <div class="grid">${services.map((s, i) => `
        <article class="card" data-r style="--i:${i % 3}">
          <h3>${esc(s.title || 'Service')}</h3>
          ${s.subtitle ? `<small>${esc(s.subtitle)}</small>` : ''}
          ${s.description ? `<p>${esc(s.description)}</p>` : ''}
          ${s.items.length ? `<div class="tg">${s.items.map(it => `<span>${esc(it)}</span>`).join('')}</div>` : ''}
          ${s.price ? `<b class="price">${esc(s.price)}</b>` : ''}
        </article>`).join('')}
      </div>
    </section>` : '';

    const educationHtml = showEducation ? `
    <section class="pn" id="education">
      <h2 data-r><span class="hl">Education</span> &amp; more</h2>
      <div class="two">
        <div>
          ${education.length ? `<h3 class="h">Education</h3><div class="grid">${education.map(x => `
            <div class="card" data-r>
              <h3>${esc(x.degree || x.school || 'Education')}</h3>
              ${x.degree && x.school ? `<p>${esc(x.school)}</p>` : ''}
              ${(x.start || x.end) ? `<small>${esc(joinParts([x.start, x.end], ' – '))}</small>` : ''}
              ${x.grade ? `<small>Grade: ${esc(x.grade)}</small>` : ''}
              ${x.description ? `<p>${esc(x.description)}</p>` : ''}
            </div>`).join('')}</div>` : ''}
          ${languages.length ? `<h3 class="h" style="margin-top:24px">Languages</h3><div class="grid">${languages.map(x => `<div class="card lang" data-r><b>${esc(x.name)}</b><small>${esc(x.level)}</small></div>`).join('')}</div>` : ''}
        </div>
        <div>
          ${certifications.length ? `<h3 class="h">Certificates</h3><div class="grid">${certifications.map(x => `
            <div class="card" data-r>
              <h3>${esc(x.title || 'Certificate')}</h3>
              ${x.issuer ? `<p>${esc(x.issuer)}</p>` : ''}
              ${x.year ? `<small>${esc(x.year)}</small>` : ''}
              ${x.description ? `<p>${esc(x.description)}</p>` : ''}
            </div>`).join('')}</div>` : ''}
        </div>
      </div>
    </section>` : '';

    const contactHtml = showContact ? `
    <section class="pn ct" id="contact">
      <h2 data-r>Get in <span class="hl">touch</span></h2>
      ${(email || phone || location) ? `<p data-r class="contact-line">${esc([email, phone, location].filter(Boolean).join('  ·  '))}</p>` : ''}
      <div class="btns" data-r>
        ${email ? `<a class="btn btn-primary" href="mailto:${esc(email)}">Send email</a>` : ''}
        ${phone ? `<a class="btn btn-secondary" href="tel:${esc(tel)}">Call</a>` : ''}
        ${socials.map(s => `<a class="btn btn-secondary" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>`).join('')}
      </div>
    </section>` : '';

    const css = `
:root{--bg:#fff0f5;--pink:#ffc8de;--pink-light:#ffe8f0;--purple:#7a4a9e;--purple-dark:#a777e5;--ink:#4a2a5e;--muted:#6b3a6f;--line:#d2bce8;--radius:18px;--max:1120px}
*{box-sizing:border-box}html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.7;-webkit-font-smoothing:antialiased}
img{display:block;max-width:100%}a{color:inherit}h1,h2,h3,p,ul{margin:0}ul{padding:0;list-style:none}
section[id]{scroll-margin-top:84px}
.js [data-r]{opacity:0;transform:translateY(20px);transition:opacity .7s cubic-bezier(.22,1,.36,1),transform .7s cubic-bezier(.22,1,.36,1);transition-delay:calc(var(--i,0)*70ms)}
.js [data-r].in{opacity:1;transform:none}
.topbar{position:sticky;top:0;z-index:50;background:rgba(255,255,255,.9);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
.topbar-inner{max-width:var(--max);margin:0 auto;padding:13px 24px;display:flex;align-items:center;gap:22px}
.brand{font-size:16px;font-weight:800;text-decoration:none;max-width:34vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.brand-mark{display:inline-block;width:10px;height:10px;margin-right:9px;border-radius:50%;background:var(--purple-dark);box-shadow:0 0 0 5px rgba(167,119,229,.2);vertical-align:1px}
.nav-links{display:flex;align-items:center;gap:20px;flex-wrap:wrap;margin-left:auto}
.nav-links a{font-size:14px;font-weight:600;color:var(--muted);text-decoration:none;white-space:nowrap}
.nav-links a:hover{color:var(--purple)}
.topbar-actions{display:flex;align-items:center;gap:10px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:42px;padding:9px 20px;border-radius:999px;font-size:14px;font-weight:700;text-decoration:none;border:1px solid transparent;transition:transform .18s,box-shadow .18s;cursor:pointer}
.btn:hover{transform:translateY(-1px)}
.btn-primary{background:var(--purple-dark);color:#fff;box-shadow:0 8px 18px rgba(167,119,229,.3)}
.btn-secondary{background:#fff;color:var(--ink);border-color:var(--line)}
.btn-cv{background:var(--ink);color:#fff;min-height:38px;padding:8px 16px}
.mobile-menu{display:none;position:relative;margin-left:auto}
.menu-button{list-style:none;width:42px;height:42px;display:grid;place-items:center;border-radius:12px;border:1px solid var(--line);background:#fff;cursor:pointer;color:var(--ink)}
.menu-button::-webkit-details-marker{display:none}.menu-button svg{width:20px;height:20px}
.mobile-nav{position:absolute;right:0;top:calc(100% + 12px);min-width:210px;padding:14px;display:flex;flex-direction:column;gap:4px;background:#fff;border:1px solid var(--line);border-radius:18px;box-shadow:0 12px 32px rgba(74,42,94,.14);z-index:60}
.mobile-nav a{padding:10px 12px;border-radius:10px;color:var(--ink);text-decoration:none;font-size:14px;font-weight:600}
.mobile-nav a:hover{background:var(--pink-light)}
.mobile-nav .btn-cv{color:#fff;text-align:center;margin-top:6px}
.page{max-width:var(--max);margin:0 auto;padding:0 24px 70px}
.hero{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(260px,.85fr);gap:48px;align-items:center;padding:70px 0 56px}
.availability{display:inline-flex;align-items:center;gap:8px;padding:7px 15px;border-radius:999px;background:var(--pink-light);color:var(--muted);font-size:13px;font-weight:800;margin-bottom:20px}
.hero-name{font-size:clamp(40px,6.4vw,76px);line-height:.98;letter-spacing:-.04em;font-weight:800;overflow-wrap:anywhere}
.hero-headline{margin-top:18px;font-size:clamp(20px,2.6vw,28px);line-height:1.35;font-weight:600;color:var(--muted);max-width:720px}
.hero-intro{margin-top:14px;font-size:17px;line-height:1.85;color:var(--muted);max-width:640px;white-space:pre-line}
.hero-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}
.social-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}
.social-link{display:inline-flex;align-items:center;padding:7px 14px;border-radius:999px;background:#fff;border:1px solid var(--line);color:var(--muted);font-size:13px;font-weight:600;text-decoration:none;transition:.2s}
.social-link:hover{background:var(--purple-dark);color:#fff;border-color:var(--purple-dark)}
.hero-photo{display:grid;place-items:center}
.hero-photo img,.hero-initials{width:min(100%,320px);aspect-ratio:1;border-radius:44% 56% 52% 48% / 50% 44% 56% 50%;object-fit:cover;border:8px solid rgba(255,255,255,.85);box-shadow:0 20px 46px rgba(74,42,94,.16)}
.hero-initials{display:grid;place-items:center;background:linear-gradient(135deg,#ffdff0,var(--purple-dark));font-size:76px;font-weight:800;color:#fff}
.pn{padding:52px 0}
.pn h2{font-size:clamp(28px,3.5vw,40px);line-height:1.1;letter-spacing:-.03em;font-weight:800;margin-bottom:28px}
.hl{background:linear-gradient(transparent 62%,var(--pink) 62%,var(--pink) 92%,transparent 92%)}
.card{background:#fff;border:1px solid var(--line);border-radius:20px;padding:22px;box-shadow:0 8px 24px rgba(74,42,94,.06);transition:transform .3s,box-shadow .3s;min-width:0}
.card:hover{transform:translateY(-5px);box-shadow:0 18px 40px rgba(74,42,94,.13)}
.card h3{font-size:18px;overflow-wrap:anywhere}.card p{color:var(--muted);font-size:15px;white-space:pre-line}.card small{display:block;color:var(--purple-dark);font-weight:600;margin-top:2px}
.card ul{margin-top:10px;display:grid;gap:5px;color:var(--muted);font-size:14px}
.card ul li{padding-left:16px;position:relative}.card ul li::before{content:"";position:absolute;left:0;top:9px;width:6px;height:6px;border-radius:50%;background:var(--purple-dark)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:20px}
.tl{display:grid;gap:18px}
.chips{display:flex;flex-wrap:wrap;gap:12px}
.chips span{padding:10px 18px;border-radius:12px;background:#fff;border:1px solid var(--line);font-weight:600;font-size:14px;transition:.25s}
.chips span:hover{transform:translateY(-3px);background:var(--pink-light)}
.tg{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.tg span{font-size:12px;font-weight:600;padding:3px 10px;border-radius:999px;background:var(--pink-light);color:var(--muted)}
.btn-row{display:flex;flex-wrap:wrap;gap:14px;margin-top:8px}
.card a.l{color:var(--purple-dark);font-weight:600;text-decoration:none}.card a.l:hover{text-decoration:underline}
.proj-img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:12px;margin-bottom:12px}
.price{display:inline-block;margin-top:10px;color:var(--purple-dark)}
.two{display:grid;grid-template-columns:1fr 1fr;gap:28px}.two h3.h{font-size:18px;color:var(--purple-dark);margin-bottom:14px}.two .grid{grid-template-columns:1fr}
.lang{display:flex;justify-content:space-between;align-items:center;gap:12px}
.stats-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:16px}
.stat-card{background:#fff;border:1px solid var(--line);border-radius:18px;padding:20px;text-align:center;box-shadow:0 8px 24px rgba(74,42,94,.06)}
.stat-card b{display:block;font-size:32px;line-height:1.1;color:var(--purple-dark)}.stat-card span{color:var(--muted);font-size:13px}
.about-text{font-size:18px;line-height:1.9;color:#5a3270;white-space:pre-line;max-width:780px}
.clients-text{margin-top:14px;color:var(--muted);font-size:15px}
.info-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin-top:22px}
.info-card{background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px 16px;min-width:0}
.info-card small{display:block;font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--purple-dark);margin-bottom:4px}
.info-card span,.info-card a{font-size:14px;color:var(--ink);font-weight:600;overflow-wrap:anywhere;text-decoration:none}
.info-card a:hover{color:var(--purple-dark)}
.logo-row{display:flex;flex-wrap:wrap;gap:12px;margin-top:22px;align-items:center}
.logo-row img{max-height:46px;max-width:130px;object-fit:contain;background:#fff;padding:6px 10px;border-radius:10px;border:1px solid var(--line)}
.logo-name{padding:8px 14px;border:1px solid var(--line);border-radius:10px;background:#fff;color:var(--muted);font-size:13px;font-weight:600}
.ct{text-align:center}.contact-line{color:var(--muted)}.btns{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin-top:20px}
footer{text-align:center;padding:28px 24px 40px;color:var(--muted);font-size:13px;border-top:1px solid var(--line)}
@media(max-width:900px){.hero{grid-template-columns:1fr;gap:30px;padding:46px 0 36px}.hero-photo{order:-1}.hero-photo img,.hero-initials{width:min(70vw,260px)}.two{grid-template-columns:1fr}}
@media(max-width:760px){.topbar-inner{padding:11px 16px;gap:12px}.brand{max-width:46vw;font-size:15px}.nav-links{display:none}.mobile-menu{display:block}.topbar-actions{display:none}.page{padding:0 16px 56px}.pn{padding:36px 0}}
.no-motion *, .no-motion *::before, .no-motion *::after { animation: none !important; transition: none !important; }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } *, *::before, *::after { animation: none !important; transition: none !important; } .js [data-r] { opacity: 1 !important; transform: none !important; } }
`;

    const js = `(function(){
var r=document.documentElement;
if(r.classList.contains('no-motion')||matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window)){r.classList.remove('js');return}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
[].forEach.call(document.querySelectorAll('[data-r]'),function(el){io.observe(el)});
[].forEach.call(document.querySelectorAll('.mobile-nav a'),function(a){a.addEventListener('click',function(){var d=a.closest('details');if(d)d.open=false})});
})();`;

    return `<!DOCTYPE html>
<html lang="en" class="${motionOn ? 'js' : 'no-motion'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(name)}${position ? ' – ' + esc(position) : ''}</title>
${intro ? `<meta name="description" content="${esc(intro)}">` : ''}
<style>${css}</style>
</head>
<body>
<header class="topbar">
  <div class="topbar-inner">
    <a class="brand" href="#top"><span class="brand-mark"></span>${esc(name)}</a>
    <nav class="nav-links" aria-label="Sections">${navHtml}</nav>
    <div class="topbar-actions">${cvHref ? `<a class="btn btn-cv" href="${esc(cvHref)}" download="${esc(cvName)}">Download CV</a>` : ''}</div>
    ${mobileNavHtml}
  </div>
</header>
<main class="page">
  <section class="hero" id="top">
    <div class="hero-copy">
      ${N.availability ? `<span class="availability">${esc(N.availability)}</span>` : ''}
      <h1 class="hero-name" data-r>${esc(name)}</h1>
      ${headline ? `<p class="hero-headline" data-r style="--i:1">${esc(headline)}</p>` : ''}
      ${intro ? `<p class="hero-intro" data-r style="--i:2">${esc(intro)}</p>` : ''}
      ${heroActions.length ? `<div class="hero-actions" data-r style="--i:3">${heroActions.join('')}</div>` : ''}
      ${socials.length ? `<div class="social-row" data-r style="--i:4">${socialHtml}</div>` : ''}
    </div>
    <div class="hero-photo" data-r style="--i:1">
      ${photo ? `<img src="${esc(photo)}" alt="Photo of ${esc(name)}">` : `<div class="hero-initials" aria-hidden="true">${esc(initials(name))}</div>`}
    </div>
  </section>
  ${statsHtml}
  ${aboutHtml}
  ${skillsHtml}
  ${experienceHtml}
  ${projectsHtml}
  ${servicesHtml}
  ${educationHtml}
  ${contactHtml}
</main>
<footer>© ${new Date().getFullYear()} ${esc(name)}</footer>
<script>${js}<\/script>
</body>
</html>`;
  }

  window.PortfolioTemplates.blossom = {
    id: 'blossom',
    name: 'Blossom',
    description: 'Soft pink and purple tones with light, rounded cards.',
    render: render
  };
})();
