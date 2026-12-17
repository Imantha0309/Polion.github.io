/* ===========================================
   Template: Magazine
   A bold editorial portfolio with oversized type.
   Exposes: window.PortfolioTemplates.magazine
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
    if (!p.length) return 'M';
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

    const showAbout = has(about) || has(N.clientsText) || logos.length > 0;
    const showSkills = skills.length > 0;
    const showExperience = experience.length > 0;
    const showProjects = projects.length > 0;
    const showServices = services.length > 0;
    const showEducation = education.length > 0 || certifications.length > 0 || languages.length > 0;
    const showStats = stats.length > 0;
    const showContact = has(email) || has(phone) || has(location) || has(website) || socials.length > 0;

    let no = 0;
    const num = () => String(++no).padStart(2, '0');

    const socialHtml = socials.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ↗</a>`).join('');

    const heroActions = [];
    heroButtons.forEach(b => heroActions.push(`<a class="btn" href="${esc(b.url)}"${/^https?:/i.test(b.url) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(b.label)}</a>`));
    if (cvHref) heroActions.push(`<a class="btn btn-line" href="${esc(cvHref)}" download="${esc(cvName)}">Download CV</a>`);

    const aboutHtml = showAbout ? `
<section class="sec" id="about">
  <div class="sec-head"><span class="num">${num()}</span><h2>Profile</h2></div>
  <div class="about-grid">
    ${has(about) ? `<p class="dropcap">${esc(about)}</p>` : '<span></span>'}
    <aside>
      ${has(N.clientsText) ? `<p class="muted">${esc(N.clientsText)}</p>` : ''}
      ${logos.length ? `<div class="logo-row">${logos.map(l => l.image ? `<img src="${esc(l.image)}" alt="${esc(l.name)}">` : `<span>${esc(l.name)}</span>`).join('')}</div>` : ''}
      ${age ? `<p class="muted">Age ${esc(age)}</p>` : ''}
    </aside>
  </div>
</section>` : '';

    const experienceHtml = showExperience ? `
<section class="sec" id="experience">
  <div class="sec-head"><span class="num">${num()}</span><h2>Experience</h2></div>
  <div class="list">
    ${experience.map(x => `
    <article class="row">
      <div class="row-side">${esc(joinParts([x.start, x.end], '–')) || '&nbsp;'}</div>
      <div class="row-main">
        <h3>${esc(x.role || x.company || 'Role')}</h3>
        ${has(x.role) && has(x.company) ? `<p class="org">${esc(x.company)}</p>` : ''}
        ${x.points.length ? `<ul>${x.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
      </div>
    </article>`).join('')}
  </div>
</section>` : '';

    const projectsHtml = showProjects ? `
<section class="sec" id="projects">
  <div class="sec-head"><span class="num">${num()}</span><h2>Selected Work</h2></div>
  <div class="features">
    ${projects.map((p, i) => `
    <article class="feature${i === 0 ? ' big' : ''}">
      ${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}">` : `<div class="feature-ph" aria-hidden="true">${String(i + 1).padStart(2, '0')}</div>`}
      <div class="feature-body">
        <h3>${esc(p.name || 'Untitled')}</h3>
        ${has(p.description) ? `<p>${esc(p.description)}</p>` : ''}
        ${p.points.length ? `<ul>${p.points.map(pt => `<li>${esc(pt)}</li>`).join('')}</ul>` : ''}
        ${p.tags.length ? `<p class="tags">${p.tags.map(t => esc(t)).join(' / ')}</p>` : ''}
        <div class="links">${p.demo ? `<a href="${esc(p.demo)}" target="_blank" rel="noopener noreferrer">View project ↗</a>` : ''}${p.code ? `<a href="${esc(p.code)}" target="_blank" rel="noopener noreferrer">Code ↗</a>` : ''}</div>
      </div>
    </article>`).join('')}
  </div>
</section>` : '';

    const skillsHtml = showSkills ? `
<section class="sec" id="skills">
  <div class="sec-head"><span class="num">${num()}</span><h2>Skills</h2></div>
  <p class="big-list">${skills.map(s => `<span>${esc(s.name)}</span>`).join('')}</p>
</section>` : '';

    const servicesHtml = showServices ? `
<section class="sec" id="services">
  <div class="sec-head"><span class="num">${num()}</span><h2>Services</h2></div>
  <div class="list">
    ${services.map(s => `<article class="row"><div class="row-side">${esc(s.price) || '&nbsp;'}</div><div class="row-main"><h3>${esc(s.title || 'Service')}</h3>${has(s.description) ? `<p>${esc(s.description)}</p>` : ''}</div></article>`).join('')}
  </div>
</section>` : '';

    const educationHtml = showEducation ? `
<section class="sec" id="education">
  <div class="sec-head"><span class="num">${num()}</span><h2>Education</h2></div>
  <div class="list">
    ${education.map(x => `<article class="row"><div class="row-side">${esc(joinParts([x.start, x.end], '–')) || '&nbsp;'}</div><div class="row-main"><h3>${esc(x.degree || x.school || 'Degree')}</h3>${has(x.degree) && has(x.school) ? `<p class="org">${esc(x.school)}</p>` : ''}${has(x.grade) ? `<p class="org">GPA ${esc(x.grade)}</p>` : ''}</div></article>`).join('')}
    ${certifications.map(x => `<article class="row"><div class="row-side">${esc(x.year) || '&nbsp;'}</div><div class="row-main"><h3>${esc(x.title || 'Certificate')}</h3>${has(x.issuer) ? `<p class="org">${esc(x.issuer)}</p>` : ''}</div></article>`).join('')}
  </div>
  ${languages.length ? `<p class="muted">Languages: ${languages.map(l => esc(l.name) + (has(l.level) ? ` (${esc(l.level)})` : '')).join(' · ')}</p>` : ''}
</section>` : '';

    const contactHtml = showContact ? `
<section class="sec" id="contact">
  <div class="sec-head"><span class="num">${num()}</span><h2>Contact</h2></div>
  <div class="contact">
    ${has(email) ? `<a class="contact-line" href="mailto:${esc(email)}">${esc(email)}</a>` : ''}
    ${has(phone) ? `<a class="contact-line" href="tel:${esc(tel)}">${esc(phone)}</a>` : ''}
    ${has(location) ? `<span class="contact-line">${esc(location)}</span>` : ''}
    ${has(address) ? `<span class="contact-line muted">${esc(address)}</span>` : ''}
    ${has(website) ? `<a class="contact-line" href="${esc(website)}" target="_blank" rel="noopener noreferrer">${esc(website)}</a>` : ''}
  </div>
  ${socialHtml ? `<div class="socials">${socialHtml}</div>` : ''}
</section>` : '';

    const statsHtml = showStats ? `<div class="stats">${stats.map(s => `<div><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join('')}</div>` : '';

    const css = `
:root{--paper:#f5f2ea;--ink:#141311;--dim:#6b675e;--rule:#141311;--red:#c8281e}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.65 'Inter',system-ui,-apple-system,'Segoe UI',sans-serif;min-height:100vh}
a{color:inherit}
.wrap{max-width:1180px;margin:0 auto;padding:0 clamp(16px,4vw,44px)}
.masthead{border-bottom:3px solid var(--rule);position:sticky;top:0;z-index:30;background:color-mix(in srgb,var(--paper) 92%,transparent);backdrop-filter:blur(10px)}
.masthead-in{max-width:1180px;margin:0 auto;padding:12px clamp(16px,4vw,44px);display:flex;align-items:center;justify-content:space-between;gap:14px}
.brand{font-weight:900;letter-spacing:-.03em;font-size:20px;text-decoration:none;text-transform:uppercase}
.brand em{font-style:normal;color:var(--red)}
.mast-meta{display:flex;gap:16px;align-items:center;font-size:11.5px;text-transform:uppercase;letter-spacing:.18em;color:var(--dim)}
.mast-meta a{text-decoration:none;border-bottom:1px solid transparent}
.mast-meta a:hover{border-color:var(--ink);color:var(--ink)}
.nav-links{display:flex;gap:14px}
.nav-links a{text-decoration:none;color:var(--dim);transition:color .2s}
.nav-links a:hover{color:var(--ink)}
.hero{padding:clamp(34px,7vw,80px) 0 clamp(24px,4vw,44px);display:grid;grid-template-columns:1fr auto;gap:30px;align-items:end;border-bottom:1px solid var(--ink)}
.kicker{display:inline-block;font-size:11.5px;font-weight:700;letter-spacing:.24em;text-transform:uppercase;color:var(--red);margin:0 0 16px}
.kicker::before{content:"";display:inline-block;width:26px;height:2px;background:var(--red);vertical-align:middle;margin-right:10px}
h1{font-size:clamp(44px,9.5vw,110px);line-height:.92;letter-spacing:-.05em;margin:0 0 14px;font-weight:900;text-transform:uppercase;overflow-wrap:anywhere}
h1 em{font-style:normal;color:transparent;-webkit-text-stroke:2px var(--ink)}
.role{font-size:clamp(16px,2.6vw,22px);margin:0 0 14px;font-style:italic;color:var(--dim)}
.intro{max-width:620px;margin:0 0 20px;font-size:16.5px}
.actions{display:flex;flex-wrap:wrap;gap:10px}
.btn{display:inline-block;padding:9px 20px;background:var(--ink);color:var(--paper);font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.1em;text-decoration:none;transition:transform .2s,background .2s}
.btn:hover{transform:translateY(-2px);background:var(--red)}
.btn-line{background:transparent;color:var(--ink);border:1.5px solid var(--ink)}
.btn-line:hover{background:var(--ink);color:var(--paper)}
.portrait{width:clamp(110px,17vw,200px);height:clamp(110px,17vw,200px);border:2px solid var(--ink);overflow:hidden;display:grid;place-items:center;font-size:clamp(30px,5vw,52px);font-weight:900;background:var(--paper)}
.portrait img{width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.05)}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));border-bottom:1px solid var(--ink)}
.stats div{padding:18px 8px;border-right:1px solid var(--ink);text-align:center}
.stats div:last-child{border-right:0}
.stats b{display:block;font-size:clamp(22px,3vw,32px);font-weight:900;letter-spacing:-.02em}
.stats span{font-size:11px;text-transform:uppercase;letter-spacing:.16em;color:var(--dim)}
.sec{padding:clamp(28px,4vw,44px) 0;border-bottom:1px solid var(--ink);scroll-margin-top:70px}
.sec-head{display:flex;align-items:baseline;gap:16px;margin-bottom:22px}
.num{font-size:12px;font-weight:700;color:var(--red);letter-spacing:.14em}
.sec-head h2{margin:0;font-size:clamp(22px,3.4vw,32px);letter-spacing:-.03em;text-transform:uppercase;font-weight:900}
.about-grid{display:grid;grid-template-columns:1.6fr 1fr;gap:clamp(20px,4vw,48px)}
.dropcap{margin:0;font-size:17px;line-height:1.8;white-space:pre-line}
.dropcap::first-letter{float:left;font-size:4.2em;line-height:.82;padding:6px 10px 0 0;font-weight:900;color:var(--red)}
.muted{color:var(--dim);font-size:14px;margin:0 0 12px}
.list{display:grid}
.row{display:grid;grid-template-columns:150px 1fr;gap:20px;padding:18px 0;border-top:1px solid color-mix(in srgb,var(--ink) 22%,transparent)}
.row:first-child{border-top:0;padding-top:0}
.row-side{font-size:12px;text-transform:uppercase;letter-spacing:.14em;color:var(--dim);padding-top:5px}
.row-main h3{margin:0 0 4px;font-size:clamp(18px,2.4vw,23px);letter-spacing:-.02em}
.org{margin:0;color:var(--red);font-size:13.5px;text-transform:uppercase;letter-spacing:.12em;font-weight:700}
ul{margin:8px 0 0;padding-left:18px;color:var(--dim);font-size:14.5px}
.features{display:grid;grid-template-columns:1fr 1fr;gap:clamp(16px,3vw,30px)}
.feature{display:flex;flex-direction:column;border:1px solid var(--ink);background:#fff}
.feature.big{grid-column:1/-1}
.feature img{width:100%;aspect-ratio:16/9;object-fit:cover;filter:grayscale(1) contrast(1.05);border-bottom:1px solid var(--ink)}
.feature.big img{aspect-ratio:21/9}
.feature-ph{aspect-ratio:16/9;display:grid;place-items:center;font-size:clamp(48px,8vw,90px);font-weight:900;color:transparent;-webkit-text-stroke:1px var(--ink);border-bottom:1px solid var(--ink)}
.feature-body{padding:18px 20px 20px;display:flex;flex-direction:column;gap:8px}
.feature-body h3{margin:0;font-size:clamp(18px,2.4vw,24px);letter-spacing:-.02em;text-transform:uppercase}
.feature-body p{margin:0;color:var(--dim);font-size:14.5px}
.tags{font-size:12px!important;text-transform:uppercase;letter-spacing:.12em;color:var(--red)!important;font-weight:700}
.links{display:flex;gap:16px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;margin-top:4px}
.links a{text-decoration:none;border-bottom:2px solid var(--red)}
.big-list{display:flex;flex-wrap:wrap;gap:6px 22px;margin:0;font-weight:900;text-transform:uppercase;letter-spacing:-.02em;font-size:clamp(18px,3vw,28px);line-height:1.3}
.big-list span:nth-child(even){color:transparent;-webkit-text-stroke:1px var(--ink)}
.contact{display:flex;flex-direction:column;gap:2px;margin-bottom:16px}
.contact-line{font-size:clamp(17px,2.8vw,24px);font-weight:700;letter-spacing:-.02em;text-decoration:none;width:fit-content;border-bottom:2px solid transparent}
a.contact-line:hover{border-color:var(--red);color:var(--red)}
.socials{display:flex;flex-wrap:wrap;gap:16px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.1em}
.socials a{text-decoration:none;border-bottom:1px solid var(--ink)}
.socials a:hover{color:var(--red);border-color:var(--red)}
.logo-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.logo-row img{max-height:34px;max-width:100px;object-fit:contain;filter:grayscale(1)}
.logo-row span{font-size:12px;border:1px solid var(--ink);padding:2px 10px;text-transform:uppercase;letter-spacing:.1em}
footer{padding:26px 0 40px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:11.5px;text-transform:uppercase;letter-spacing:.18em;color:var(--dim)}
@media(max-width:820px){.hero{grid-template-columns:1fr}.portrait{order:-1}.about-grid{grid-template-columns:1fr}.features{grid-template-columns:1fr}.nav-links{display:none}.row{grid-template-columns:1fr;gap:4px}}
@media (prefers-reduced-motion: reduce){html{scroll-behavior:auto}*{transition:none!important;animation:none!important}}
`;

    const js = `(function(){
var as=document.querySelectorAll('.nav-links a');
if(!as.length||!('IntersectionObserver' in window))return;
var secs=[].map.call(as,function(a){return document.querySelector(a.getAttribute('href'))}).filter(Boolean);
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){[].forEach.call(as,function(a){a.style.color=a.getAttribute('href')==='#'+e.target.id?'var(--ink)':''})}})},{rootMargin:'-40% 0px -55% 0px'});
secs.forEach(function(s){io.observe(s)});
})();`;

    const navLinks = [['about', showAbout], ['experience', showExperience], ['projects', showProjects], ['skills', showSkills], ['services', showServices], ['education', showEducation], ['contact', showContact]]
      .filter(x => x[1]).map(([id]) => `<a href="#${id}">${id}</a>`).join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(name)}${position ? ' – ' + esc(position) : ''}</title>
${intro ? `<meta name="description" content="${esc(intro)}">` : ''}
<style>${css}</style>
</head>
<body>
<header class="masthead">
  <div class="masthead-in">
    <a class="brand" href="#top">${esc(name.split(/\s+/)[0] || 'Portfolio')}<em>.</em></a>
    <nav class="nav-links" aria-label="Sections">${navLinks}</nav>
    <div class="mast-meta">
      <span>Portfolio · ${new Date().getFullYear()}</span>
      ${has(location) ? `<span>${esc(location)}</span>` : ''}
      ${cvHref ? `<a href="${esc(cvHref)}" download="${esc(cvName)}">CV ↓</a>` : ''}
    </div>
  </div>
</header>
<main class="wrap">
  <section class="hero" id="top">
    <div>
      ${N.availability ? `<p class="kicker">${esc(N.availability)}</p>` : `<p class="kicker">Portfolio ${new Date().getFullYear()}</p>`}
      <h1>${esc(name.split(/\s+/)[0] || name)}${name.split(/\s+/).length > 1 ? `<br><em>${esc(name.split(/\s+/).slice(1).join(' '))}</em>` : ''}</h1>
      ${headline ? `<p class="role">${esc(headline)}</p>` : ''}
      ${intro ? `<p class="intro">${esc(intro)}</p>` : ''}
      ${heroActions.length ? `<div class="actions">${heroActions.join('')}</div>` : ''}
    </div>
    <div class="portrait" aria-hidden="true">${photo ? `<img src="${esc(photo)}" alt="">` : esc(initials(name))}</div>
  </section>
  ${statsHtml}
  ${aboutHtml}
  ${experienceHtml}
  ${projectsHtml}
  ${skillsHtml}
  ${servicesHtml}
  ${educationHtml}
  ${contactHtml}
</main>
<footer class="wrap">
  <span>© ${new Date().getFullYear()} ${esc(name)}</span>
  <span>Made with Portfolio Maker</span>
</footer>
<script>${js}<\/script>
</body>
</html>`;
  }

  window.PortfolioTemplates.magazine = {
    render: render
  };
})();
