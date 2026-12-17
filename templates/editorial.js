/* ===========================================
   Template: Editorial
   A refined print-inspired portfolio with serif type,
   roman-numeral sections and hairline rules.
   Exposes: window.PortfolioTemplates.editorial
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
    if (!p.length) return 'E';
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

    let roman = 0;
    const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
    const rn = () => ROMAN[roman++] || String(roman);

    const nav = [['top', 'Top']];
    if (showAbout) nav.push(['about', 'About']);
    if (showExperience) nav.push(['experience', 'Experience']);
    if (showProjects) nav.push(['projects', 'Work']);
    if (showSkills) nav.push(['skills', 'Skills']);
    if (showServices) nav.push(['services', 'Services']);
    if (showEducation) nav.push(['education', 'Education']);
    if (showContact) nav.push(['contact', 'Contact']);
    const navHtml = nav.map(([id, label]) => `<a href="#${id}">${label}</a>`).join('');

    const socialHtml = socials.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>`).join('<i>·</i>');

    const heroActions = [];
    heroButtons.forEach(b => heroActions.push(`<a class="btn" href="${esc(b.url)}"${/^https?:/i.test(b.url) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(b.label)}</a>`));
    if (cvHref) heroActions.push(`<a class="btn ghost" href="${esc(cvHref)}" download="${esc(cvName)}">Curriculum Vitae</a>`);

    const statsHtml = showStats ? `<div class="stats">${stats.map(s => `<div><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join('')}</div>` : '';

    const aboutHtml = showAbout ? `
<section class="sec" id="about">
  <header class="sec-label"><span>${rn()}</span><h2>About</h2></header>
  <div class="about-cols">
    <div class="prose">
      ${has(about) ? about.split(/\n+/).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join('') : ''}
      ${has(N.clientsText) ? `<p class="muted">${esc(N.clientsText)}</p>` : ''}
    </div>
    <aside class="fact-sheet">
      ${has(location) ? `<div><dt>Based in</dt><dd>${esc(location)}</dd></div>` : ''}
      ${has(email) ? `<div><dt>Email</dt><dd><a href="mailto:${esc(email)}">${esc(email)}</a></dd></div>` : ''}
      ${has(phone) ? `<div><dt>Phone</dt><dd><a href="tel:${esc(tel)}">${esc(phone)}</a></dd></div>` : ''}
      ${has(address) ? `<div><dt>Address</dt><dd>${esc(address)}</dd></div>` : ''}
      ${has(age) ? `<div><dt>Age</dt><dd>${esc(age)}</dd></div>` : ''}
      ${has(website) ? `<div><dt>Website</dt><dd><a href="${esc(website)}" target="_blank" rel="noopener noreferrer">${esc(website.replace(/^https?:\/\//, ''))}</a></dd></div>` : ''}
      ${languages.length ? `<div><dt>Languages</dt><dd>${languages.map(l => esc(l.name) + (has(l.level) ? ` (${esc(l.level)})` : '')).join(', ')}</dd></div>` : ''}
    </aside>
  </div>
  ${logos.length ? `<div class="logo-row">${logos.map(l => l.image ? `<img src="${esc(l.image)}" alt="${esc(l.name)}">` : `<span>${esc(l.name)}</span>`).join('')}</div>` : ''}
</section>` : '';

    const experienceHtml = showExperience ? `
<section class="sec" id="experience">
  <header class="sec-label"><span>${rn()}</span><h2>Experience</h2></header>
  <div class="entries">
    ${experience.map(x => `
    <article class="entry">
      <div class="when">${esc(joinParts([x.start, x.end], ' – ')) || '&nbsp;'}</div>
      <div class="what">
        <h3>${esc(x.role || x.company || 'Role')}</h3>
        ${has(x.role) && has(x.company) ? `<p class="org">${esc(x.company)}</p>` : ''}
        ${x.points.length ? `<ul>${x.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
      </div>
    </article>`).join('')}
  </div>
</section>` : '';

    const projectsHtml = showProjects ? `
<section class="sec" id="projects">
  <header class="sec-label"><span>${rn()}</span><h2>Selected Work</h2></header>
  <ol class="work-list">
    ${projects.map((p, i) => `
    <li class="work">
      <span class="idx">${String(i + 1).padStart(2, '0')}</span>
      <div class="work-main">
        <h3>${esc(p.name || 'Untitled')}</h3>
        ${has(p.description) ? `<p>${esc(p.description)}</p>` : ''}
        ${p.points.length ? `<ul class="pts">${p.points.map(pt => `<li>${esc(pt)}</li>`).join('')}</ul>` : ''}
        ${p.tags.length ? `<p class="tags">${p.tags.map(t => esc(t)).join(', ')}</p>` : ''}
      </div>
      <div class="work-side">
        ${has(p.year) ? `<span class="year">${esc(p.year)}</span>` : ''}
        ${p.demo ? `<a href="${esc(p.demo)}" target="_blank" rel="noopener noreferrer">Visit ↗</a>` : ''}
        ${p.code ? `<a href="${esc(p.code)}" target="_blank" rel="noopener noreferrer">Code ↗</a>` : ''}
      </div>
    </li>`).join('')}
  </ol>
</section>` : '';

    const skillsHtml = showSkills ? `
<section class="sec" id="skills">
  <header class="sec-label"><span>${rn()}</span><h2>Skills</h2></header>
  <p class="skill-words">${skills.map(s => `<span>${esc(s.name)}</span>`).join('<i>·</i>')}</p>
</section>` : '';

    const servicesHtml = showServices ? `
<section class="sec" id="services">
  <header class="sec-label"><span>${rn()}</span><h2>Services</h2></header>
  <div class="entries">
    ${services.map(s => `
    <article class="entry">
      <div class="when">${esc(s.price) || '&nbsp;'}</div>
      <div class="what">
        <h3>${esc(s.title || 'Service')}</h3>
        ${has(s.description) ? `<p class="org">${esc(s.description)}</p>` : ''}
      </div>
    </article>`).join('')}
  </div>
</section>` : '';

    const educationHtml = showEducation ? `
<section class="sec" id="education">
  <header class="sec-label"><span>${rn()}</span><h2>Education</h2></header>
  <div class="entries">
    ${education.map(x => `
    <article class="entry">
      <div class="when">${esc(joinParts([x.start, x.end], ' – ')) || '&nbsp;'}</div>
      <div class="what">
        <h3>${esc(x.degree || x.school || 'Degree')}</h3>
        ${has(x.degree) && has(x.school) ? `<p class="org">${esc(x.school)}</p>` : ''}
        ${has(x.grade) ? `<p class="org">GPA ${esc(x.grade)}</p>` : ''}
        ${has(x.description) ? `<p class="org">${esc(x.description)}</p>` : ''}
      </div>
    </article>`).join('')}
    ${certifications.map(x => `
    <article class="entry">
      <div class="when">${esc(x.year) || '&nbsp;'}</div>
      <div class="what">
        <h3>${esc(x.title || 'Certificate')}</h3>
        ${has(x.issuer) ? `<p class="org">${esc(x.issuer)}</p>` : ''}
      </div>
    </article>`).join('')}
  </div>
</section>` : '';

    const contactHtml = showContact ? `
<section class="sec contact" id="contact">
  <header class="sec-label"><span>${rn()}</span><h2>Contact</h2></header>
  ${has(email) ? `<a class="big-mail" href="mailto:${esc(email)}">${esc(email)}</a>` : `<p class="big-mail">Say hello</p>`}
  <div class="contact-meta">
    ${has(phone) ? `<span>${esc(phone)}</span>` : ''}
    ${has(location) ? `<span>${esc(location)}</span>` : ''}
    ${has(website) ? `<a href="${esc(website)}" target="_blank" rel="noopener noreferrer">${esc(website.replace(/^https?:\/\//, ''))}</a>` : ''}
  </div>
  ${socialHtml ? `<div class="social-row">${socialHtml}</div>` : ''}
  ${heroActions.length ? `<div class="hero-actions">${heroActions.join('')}</div>` : ''}
</section>` : '';

    const css = `
:root{--paper:#f6f2ea;--ink:#1c1a16;--dim:#6f6a60;--rule:#cfc8ba;--accent:#a33a1e}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.7 'Instrument Serif',Georgia,'Times New Roman',serif;min-height:100vh}
a{color:inherit}
.masthead{position:sticky;top:0;z-index:30;background:color-mix(in srgb,var(--paper) 92%,transparent);backdrop-filter:blur(8px);border-bottom:1px solid var(--rule)}
.masthead-in{max-width:1040px;margin:0 auto;padding:12px clamp(18px,4vw,40px);display:flex;align-items:center;justify-content:space-between;gap:16px}
.mark{font-size:19px;letter-spacing:.06em;text-transform:uppercase;text-decoration:none;font-weight:400}
.mark i{color:var(--accent);font-style:normal}
.nav{display:flex;gap:18px}
.nav a{font:11.5px/1 'Inter',system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;text-decoration:none;color:var(--dim);padding:6px 0;border-bottom:1px solid transparent;transition:color .2s,border-color .2s}
.nav a:hover{color:var(--ink);border-color:var(--ink)}
.wrap{max-width:1040px;margin:0 auto;padding:0 clamp(18px,4vw,40px)}
.hero{padding:clamp(40px,8vw,90px) 0 clamp(28px,5vw,50px);display:grid;grid-template-columns:1.25fr .75fr;gap:clamp(24px,5vw,60px);align-items:end}
.kicker{font:11.5px/1.4 'Inter',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:var(--accent);margin:0 0 22px}
.kicker::after{content:"";display:block;width:44px;height:1px;background:var(--accent);margin-top:10px}
h1{font-size:clamp(46px,8.6vw,104px);line-height:.98;letter-spacing:-.02em;margin:0 0 18px;font-weight:400;overflow-wrap:anywhere}
h1 em{font-style:italic}
.role{font-size:clamp(18px,2.6vw,23px);font-style:italic;color:var(--dim);margin:0 0 18px}
.intro{max-width:520px;margin:0 0 24px;font-size:18px}
.hero-actions{display:flex;flex-wrap:wrap;gap:10px}
.btn{display:inline-block;font:12px/1 'Inter',sans-serif;letter-spacing:.14em;text-transform:uppercase;text-decoration:none;padding:12px 20px;border:1px solid var(--ink);transition:background .2s,color .2s}
.btn:hover{background:var(--ink);color:var(--paper)}
.btn.ghost{border-color:var(--rule)}
.btn.ghost:hover{border-color:var(--ink)}
.portrait{position:relative}
.portrait .frame{width:100%;aspect-ratio:4/5;overflow:hidden;border:1px solid var(--ink);border-radius:999px 999px 0 0;background:linear-gradient(160deg,#e8e2d4,#d6cdbb);display:grid;place-items:center}
.portrait img{width:100%;height:100%;object-fit:cover;filter:sepia(.18) contrast(1.02)}
.ini{font-size:clamp(54px,8vw,92px);color:var(--dim);letter-spacing:.04em}
.portrait figcaption{margin-top:12px;text-align:center;font:11px/1.6 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--dim)}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));border-top:1px solid var(--rule);border-bottom:1px solid var(--rule);margin:8px 0 0}
.stats div{padding:16px 8px;text-align:center;border-right:1px solid var(--rule)}
.stats div:last-child{border-right:0}
.stats b{display:block;font-size:30px;font-weight:400}
.stats span{font:10.5px/1.5 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--dim)}
.sec{padding:clamp(30px,5vw,46px) 0;border-top:1px solid var(--rule);scroll-margin-top:70px}
.sec:first-of-type{border-top:0}
.sec-label{display:flex;align-items:baseline;gap:18px;margin-bottom:clamp(20px,3vw,32px)}
.sec-label span{font:11.5px/1 'Inter',sans-serif;letter-spacing:.2em;color:var(--accent)}
.sec-label h2{margin:0;font-size:clamp(26px,3.6vw,36px);font-weight:400;letter-spacing:-.01em}
.about-cols{display:grid;grid-template-columns:1.5fr 1fr;gap:clamp(24px,5vw,56px)}
.prose{max-width:60ch}
.prose p{margin:0 0 14px;font-size:18.5px}
.prose .muted,.muted{color:var(--dim);font-style:italic}
.fact-sheet{margin:0;border-left:1px solid var(--rule);padding-left:clamp(16px,3vw,28px)}
.fact-sheet div{margin-bottom:14px}
.fact-sheet dt{font:10.5px/1.4 'Inter',sans-serif;letter-spacing:.18em;text-transform:uppercase;color:var(--dim);margin-bottom:2px}
.fact-sheet dd{margin:0;font-size:16.5px;overflow-wrap:anywhere}
.fact-sheet a{text-decoration:none;border-bottom:1px solid var(--rule)}
.fact-sheet a:hover{border-color:var(--accent)}
.entries{display:grid}
.entry{display:grid;grid-template-columns:170px 1fr;gap:clamp(14px,3vw,32px);padding:20px 0;border-bottom:1px solid var(--rule)}
.entry:last-child{border-bottom:0}
.when{font:11.5px/1.7 'Inter',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--dim);padding-top:6px}
.what h3{margin:0;font-size:clamp(21px,2.6vw,26px);font-weight:400;line-height:1.2}
.org{margin:4px 0 0;font-style:italic;color:var(--dim)}
.what ul{margin:8px 0 0;padding-left:18px;color:var(--ink)}
.what li{margin:3px 0}
.work-list{list-style:none;margin:0;padding:0;counter-reset:w}
.work{display:grid;grid-template-columns:52px 1fr 130px;gap:clamp(12px,3vw,28px);padding:22px 0;border-bottom:1px solid var(--rule);transition:padding-left .35s cubic-bezier(.22,1,.36,1)}
.work:hover{padding-left:12px}
.work:last-child{border-bottom:0}
.idx{font:11.5px/1 'Inter',sans-serif;color:var(--accent);letter-spacing:.14em;padding-top:8px}
.work-main h3{margin:0 0 4px;font-size:clamp(23px,3vw,30px);font-weight:400;line-height:1.15}
.work-main p{margin:0;color:var(--dim)}
.pts{margin:6px 0 0;padding-left:18px;font-size:16px}
.tags{margin-top:6px!important;font:11px/1.6 'Inter',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--accent)!important}
.work-side{text-align:right;display:flex;flex-direction:column;gap:4px;align-items:flex-end;font:11.5px/1.8 'Inter',sans-serif;letter-spacing:.1em;text-transform:uppercase}
.work-side a{text-decoration:none;border-bottom:1px solid var(--rule)}
.work-side a:hover{border-color:var(--accent);color:var(--accent)}
.year{color:var(--dim)}
.skill-words{margin:0;font-size:clamp(23px,4vw,40px);line-height:1.45;letter-spacing:-.01em}
.skill-words i{margin:0 .35em;color:var(--rule);font-style:normal}
.skill-words span:nth-child(even){font-style:italic;color:var(--dim)}
.contact{text-align:center;padding-bottom:clamp(40px,6vw,60px)}
.contact .sec-label{justify-content:center}
.big-mail{display:inline-block;font-size:clamp(26px,5vw,52px);text-decoration:none;border-bottom:2px solid var(--ink);line-height:1.25;overflow-wrap:anywhere;transition:color .2s,border-color .2s}
.big-mail:hover{color:var(--accent);border-color:var(--accent)}
.contact-meta{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 22px;margin-top:22px;font:12px/1.8 'Inter',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--dim)}
.contact-meta a{text-decoration:none;border-bottom:1px solid var(--rule)}
.social-row{display:flex;flex-wrap:wrap;justify-content:center;gap:0 10px;margin-top:16px;font-style:italic;font-size:17px}
.social-row i{font-style:normal;color:var(--rule);margin:0 4px}
.social-row a{text-decoration:none}
.social-row a:hover{color:var(--accent)}
.contact .hero-actions{justify-content:center;margin-top:24px}
.logo-row{display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin-top:20px;padding-top:16px;border-top:1px dashed var(--rule)}
.logo-row img{max-height:34px;max-width:100px;object-fit:contain;filter:grayscale(1) sepia(.2)}
.logo-row span{font:11px/1 'Inter',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--dim)}
footer{max-width:1040px;margin:0 auto;padding:22px clamp(18px,4vw,40px) 36px;border-top:1px solid var(--rule);display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font:10.5px/1.7 'Inter',sans-serif;letter-spacing:.18em;text-transform:uppercase;color:var(--dim)}
@media(max-width:820px){.hero{grid-template-columns:1fr}.portrait{order:-1;max-width:260px}.nav{display:none}.about-cols{grid-template-columns:1fr}.fact-sheet{border-left:0;padding-left:0;border-top:1px solid var(--rule);padding-top:18px}.entry,.work{grid-template-columns:1fr}.work-side{flex-direction:row;text-align:left;align-items:baseline;gap:14px}.when{padding-top:0}}
@media (prefers-reduced-motion: reduce){html{scroll-behavior:auto}*{transition:none!important;animation:none!important}}
`;

    const js = `(function(){
var as=document.querySelectorAll('.nav a');
if(!as.length||!('IntersectionObserver' in window))return;
var secs=[].map.call(as,function(a){return document.querySelector(a.getAttribute('href'))}).filter(Boolean);
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){[].forEach.call(as,function(a){a.style.color=a.getAttribute('href')==='#'+e.target.id?'var(--ink)':''})}})},{rootMargin:'-40% 0px -55% 0px'});
secs.forEach(function(s){io.observe(s)});
})();`;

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
    <a class="mark" href="#top">${esc(name)}<i>.</i></a>
    <nav class="nav" aria-label="Sections">${navHtml}</nav>
  </div>
</header>
<main class="wrap">
  <section class="hero" id="top">
    <div>
      ${N.availability ? `<p class="kicker">${esc(N.availability)}</p>` : `<p class="kicker">Portfolio · ${new Date().getFullYear()}</p>`}
      <h1>${esc(name)}</h1>
      ${headline ? `<p class="role">${esc(headline)}</p>` : ''}
      ${intro ? `<p class="intro">${esc(intro)}</p>` : ''}
      ${heroActions.length ? `<div class="hero-actions">${heroActions.join('')}</div>` : ''}
    </div>
    <figure class="portrait">
      <div class="frame">${photo ? `<img src="${esc(photo)}" alt="Photo of ${esc(name)}">` : `<span class="ini" aria-hidden="true">${esc(initials(name))}</span>`}</div>
      ${socialHtml ? `<figcaption>${socialHtml}</figcaption>` : ''}
    </figure>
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
<footer>
  <span>© ${new Date().getFullYear()} ${esc(name)}</span>
  <span>Set in serif · Editorial</span>
</footer>
<script>${js}<\/script>
</body>
</html>`;
  }

  window.PortfolioTemplates.editorial = {
    render: render
  };
})();
