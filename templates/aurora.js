/* ===========================================
   Template: Aurora
   A modern glassmorphism portfolio with aurora gradients.
   Exposes: window.PortfolioTemplates.aurora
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
    if (!p.length) return 'A';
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

    const nav = [['top', 'Home']];
    if (showAbout) nav.push(['about', 'About']);
    if (showSkills) nav.push(['skills', 'Skills']);
    if (showExperience) nav.push(['experience', 'Experience']);
    if (showProjects) nav.push(['projects', 'Projects']);
    if (showServices) nav.push(['services', 'Services']);
    if (showEducation) nav.push(['education', 'Education']);
    if (showContact) nav.push(['contact', 'Contact']);
    const navHtml = nav.map(([id, label]) => `<a href="#${id}">${label}</a>`).join('');

    const socialHtml = socials.map(s => `<a class="chip-link" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>`).join('');

    const heroActions = [];
    heroButtons.forEach(b => heroActions.push(`<a class="btn btn-primary" href="${esc(b.url)}"${/^https?:/i.test(b.url) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(b.label)}</a>`));
    if (cvHref) heroActions.push(`<a class="btn btn-ghost" href="${esc(cvHref)}" download="${esc(cvName)}">Download CV</a>`);

    const statsHtml = showStats ? `<div class="stats">${stats.map(s => `<div class="stat glass"><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join('')}</div>` : '';

    const aboutHtml = showAbout ? `
<section class="sec" id="about">
  <div class="glass panel">
    <h2 class="h">About</h2>
    ${has(about) ? `<p class="text">${esc(about)}</p>` : ''}
    ${has(N.clientsText) ? `<p class="text dim">${esc(N.clientsText)}</p>` : ''}
    ${logos.length ? `<div class="logo-row">${logos.map(l => l.image ? `<img src="${esc(l.image)}" alt="${esc(l.name)}">` : `<span class="logo-name">${esc(l.name)}</span>`).join('')}</div>` : ''}
  </div>
</section>` : '';

    const skillsHtml = showSkills ? `
<section class="sec" id="skills">
  <h2 class="h out">Skills</h2>
  <div class="pills">${skills.map(s => `<span class="pill glass">${esc(s.name)}${s.level != null ? `<i style="--p:${Math.max(0, Math.min(100, s.level))}"></i>` : ''}</span>`).join('')}</div>
</section>` : '';

    const experienceHtml = showExperience ? `
<section class="sec" id="experience">
  <h2 class="h out">Experience</h2>
  <div class="timeline">
    ${experience.map(x => `
    <div class="tl-item">
      <span class="tl-dot" aria-hidden="true"></span>
      <div class="glass panel tl-card">
        <div class="tl-head">
          <div>
            <h3>${esc(x.role || x.company || 'Role')}</h3>
            ${has(x.role) && has(x.company) ? `<p class="company">${esc(x.company)}</p>` : ''}
          </div>
          ${has(joinParts([x.start, x.end], ' ')) ? `<span class="dates">${esc(joinParts([x.start, x.end], ' – '))}</span>` : ''}
        </div>
        ${x.points.length ? `<ul>${x.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
      </div>
    </div>`).join('')}
  </div>
</section>` : '';

    const projectsHtml = showProjects ? `
<section class="sec" id="projects">
  <h2 class="h out">Projects</h2>
  <div class="cards">
    ${projects.map(p => `
    <article class="glass panel card">
      ${p.image ? `<img class="card-img" src="${esc(p.image)}" alt="${esc(p.name)}">` : ''}
      <div class="card-body">
        <h3>${esc(p.name || 'Untitled')}</h3>
        ${has(p.description) ? `<p class="text">${esc(p.description)}</p>` : ''}
        ${p.points.length ? `<ul>${p.points.map(pt => `<li>${esc(pt)}</li>`).join('')}</ul>` : ''}
        ${p.tags.length ? `<div class="tags">${p.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
        <div class="links">${p.demo ? `<a href="${esc(p.demo)}" target="_blank" rel="noopener noreferrer">Live demo →</a>` : ''}${p.code ? `<a href="${esc(p.code)}" target="_blank" rel="noopener noreferrer">Source →</a>` : ''}</div>
      </div>
    </article>`).join('')}
  </div>
</section>` : '';

    const servicesHtml = showServices ? `
<section class="sec" id="services">
  <h2 class="h out">Services</h2>
  <div class="cards">
    ${services.map(s => `<div class="glass panel card"><div class="card-body"><h3>${esc(s.title || 'Service')}</h3>${has(s.description) ? `<p class="text">${esc(s.description)}</p>` : ''}${has(s.price) ? `<p class="price">${esc(s.price)}</p>` : ''}</div></div>`).join('')}
  </div>
</section>` : '';

    const educationHtml = showEducation ? `
<section class="sec" id="education">
  <h2 class="h out">Education</h2>
  <div class="two">
    ${education.length ? `<div class="glass panel"><h3 class="mini">Education</h3>${education.map(x => `<div class="edu"><b>${esc(x.degree || x.school || 'Degree')}</b><span>${esc(x.school)}</span>${has(joinParts([x.start, x.end], ' ')) ? `<em>${esc(joinParts([x.start, x.end], ' – '))}</em>` : ''}${has(x.grade) ? `<small>GPA ${esc(x.grade)}</small>` : ''}</div>`).join('')}</div>` : ''}
    ${certifications.length || languages.length ? `<div class="glass panel"><h3 class="mini">Extras</h3>${certifications.map(x => `<div class="edu"><b>${esc(x.title || 'Certificate')}</b><span>${esc(x.issuer)}</span>${has(x.year) ? `<em>${esc(x.year)}</em>` : ''}</div>`).join('')}${languages.length ? `<div class="lang-row">${languages.map(l => `<span class="pill glass small">${esc(l.name)}${has(l.level) ? ` · ${esc(l.level)}` : ''}</span>`).join('')}</div>` : ''}</div>` : ''}
  </div>
</section>` : '';

    const contactHtml = showContact ? `
<section class="sec" id="contact">
  <div class="glass panel contact">
    <h2 class="h">Let's talk</h2>
    <p class="text dim">Reach out and I'll get back to you.</p>
    <div class="contact-lines">
      ${has(email) ? `<a href="mailto:${esc(email)}">${esc(email)}</a>` : ''}
      ${has(phone) ? `<a href="tel:${esc(tel)}">${esc(phone)}</a>` : ''}
      ${has(location) ? `<span>${esc(location)}</span>` : ''}
      ${has(address) ? `<span>${esc(address)}</span>` : ''}
      ${has(website) ? `<a href="${esc(website)}" target="_blank" rel="noopener noreferrer">${esc(website)}</a>` : ''}
    </div>
    ${socialHtml ? `<div class="socials">${socialHtml}</div>` : ''}
  </div>
</section>` : '';

    const css = `
:root{--bg:#08071a;--text:#eef0ff;--dim:#a3a8ce;--line:rgba(255,255,255,.14);--glass:rgba(255,255,255,.06);--violet:#8b5cf6;--cyan:#22d3ee;--pink:#f472b6}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--text);font:16px/1.65 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;min-height:100vh;overflow-x:hidden}
.aurora{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden}
.aurora i{position:absolute;border-radius:50%;filter:blur(100px);opacity:.4;animation:drift 22s ease-in-out infinite alternate}
.aurora i:nth-child(1){width:55vw;height:55vw;background:#7c3aed;left:-15vw;top:-18vw}
.aurora i:nth-child(2){width:45vw;height:45vw;background:#0891b2;right:-12vw;top:22vh;animation-delay:-7s}
.aurora i:nth-child(3){width:40vw;height:40vw;background:#db2777;left:22vw;bottom:-20vw;animation-delay:-13s;opacity:.28}
@keyframes drift{to{transform:translate(6vw,-4vh) scale(1.12)}}
a{color:inherit}
.wrap{position:relative;z-index:2;max-width:1080px;margin:0 auto;padding:0 clamp(16px,4vw,40px)}
.topbar{position:sticky;top:0;z-index:30;background:rgba(8,7,26,.55);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-bottom:1px solid var(--line)}
.topbar-inner{max-width:1080px;margin:0 auto;padding:14px clamp(16px,4vw,40px);display:flex;align-items:center;justify-content:space-between;gap:14px}
.brand{font-weight:700;text-decoration:none;display:inline-flex;align-items:center;gap:10px;font-size:15px}
.brand i{width:12px;height:12px;border-radius:50%;background:conic-gradient(from 0deg,var(--violet),var(--cyan),var(--pink),var(--violet));display:inline-block}
.nav-links{display:flex;gap:18px;flex-wrap:wrap;font-size:13.5px}
.nav-links a{text-decoration:none;color:var(--dim);transition:color .2s}
.nav-links a:hover{color:#fff}
main{padding:clamp(30px,6vw,70px) 0 60px}
.hero{display:grid;grid-template-columns:1fr auto;gap:40px;align-items:center;padding:10px 0 30px}
.eyebrow{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--line);background:var(--glass);backdrop-filter:blur(10px);padding:5px 14px;border-radius:99px;font-size:12.5px;color:var(--dim);margin:0 0 18px}
.eyebrow i{width:7px;height:7px;border-radius:50%;background:#34d399;box-shadow:0 0 12px #34d399}
h1{font-size:clamp(36px,6.5vw,68px);line-height:1.04;letter-spacing:-.03em;margin:0 0 12px;font-weight:800;overflow-wrap:anywhere}
h1 span{background:linear-gradient(100deg,var(--violet),var(--cyan) 55%,var(--pink));-webkit-background-clip:text;background-clip:text;color:transparent}
.role{font-size:clamp(16px,2.4vw,20px);color:var(--dim);margin:0 0 14px}
.intro{max-width:600px;color:var(--dim);margin:0 0 22px}
.actions{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px}
.btn{display:inline-flex;align-items:center;padding:10px 20px;border-radius:12px;font-weight:600;font-size:14px;text-decoration:none;transition:transform .2s,box-shadow .2s}
.btn:hover{transform:translateY(-2px)}
.btn-primary{background:linear-gradient(120deg,var(--violet),var(--cyan));color:#06051a;box-shadow:0 8px 30px rgba(139,92,246,.4)}
.btn-ghost{border:1px solid var(--line);background:var(--glass);color:var(--text);backdrop-filter:blur(10px)}
.socials{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}
.chip-link{font-size:13px;text-decoration:none;color:var(--dim);border:1px solid var(--line);border-radius:99px;padding:5px 14px;background:var(--glass);transition:color .2s,border-color .2s}
.chip-link:hover{color:#fff;border-color:rgba(255,255,255,.4)}
.photo{width:clamp(120px,18vw,190px);height:clamp(120px,18vw,190px);border-radius:32px;overflow:hidden;border:1px solid var(--line);background:linear-gradient(135deg,rgba(139,92,246,.3),rgba(34,211,238,.3));display:grid;place-items:center;font-size:clamp(34px,5vw,54px);font-weight:800;backdrop-filter:blur(10px)}
.photo img{width:100%;height:100%;object-fit:cover}
.glass{background:var(--glass);border:1px solid var(--line);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-radius:20px}
.panel{padding:clamp(20px,3vw,30px)}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px;margin:10px 0 46px}
.stat{padding:16px;text-align:center}
.stat b{display:block;font-size:26px;background:linear-gradient(120deg,var(--violet),var(--cyan));-webkit-background-clip:text;background-clip:text;color:transparent}
.stat span{color:var(--dim);font-size:12.5px}
.sec{margin:0 0 46px;scroll-margin-top:90px}
.h{font-size:clamp(20px,3vw,26px);letter-spacing:-.02em;margin:0 0 16px}
.h.out{display:flex;align-items:center;gap:12px}
.h.out::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,var(--line),transparent)}
.text{color:var(--dim);white-space:pre-line;margin:0 0 10px}
.text.dim,.dim{color:var(--dim)}
.pills{display:flex;flex-wrap:wrap;gap:10px}
.pill{position:relative;overflow:hidden;padding:8px 16px;border-radius:99px;font-size:14px;display:inline-flex;align-items:center;gap:8px}
.pill i{position:absolute;left:0;bottom:0;height:3px;width:calc(var(--p) * 1%);background:linear-gradient(90deg,var(--violet),var(--cyan))}
.pill.small{padding:5px 12px;font-size:12.5px}
.timeline{position:relative;display:grid;gap:16px;padding-left:26px}
.timeline::before{content:"";position:absolute;left:7px;top:8px;bottom:8px;width:1px;background:linear-gradient(180deg,var(--violet),var(--cyan),transparent)}
.tl-item{position:relative}
.tl-dot{position:absolute;left:-26px;top:24px;width:11px;height:11px;border-radius:50%;background:linear-gradient(120deg,var(--violet),var(--cyan));box-shadow:0 0 14px rgba(139,92,246,.8);transform:translateX(1px)}
.tl-card{padding:20px 22px}
.tl-head{display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;align-items:baseline}
.tl-head h3{margin:0;font-size:17px}
.company{color:var(--dim);margin:2px 0 0;font-size:14px}
.dates{font-size:12.5px;color:var(--dim);border:1px solid var(--line);padding:2px 10px;border-radius:99px;white-space:nowrap}
ul{margin:10px 0 0;padding-left:18px;color:var(--dim);font-size:14px}
li{margin:4px 0}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:16px}
.card{overflow:hidden;display:flex;flex-direction:column;transition:transform .3s,border-color .3s}
.card:hover{transform:translateY(-4px);border-color:rgba(255,255,255,.32)}
.card-img{width:100%;aspect-ratio:16/9;object-fit:cover}
.card-body{padding:20px 22px;display:flex;flex-direction:column;gap:8px}
.card-body h3{margin:0;font-size:17px}
.tags{display:flex;flex-wrap:wrap;gap:6px}
.tags span{font-size:11.5px;border:1px solid var(--line);border-radius:99px;padding:3px 10px;color:var(--dim)}
.links{display:flex;gap:14px;font-size:13.5px;margin-top:4px}
.links a{color:var(--cyan);text-decoration:none}
.links a:hover{text-decoration:underline}
.price{margin:0;color:var(--cyan);font-weight:700}
.two{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.mini{margin:0 0 14px;font-size:15px;color:var(--dim);text-transform:uppercase;letter-spacing:.12em;font-size:12px}
.edu{display:grid;gap:3px;padding:10px 0;border-bottom:1px dashed var(--line)}
.edu:last-child{border-bottom:0}
.edu b{font-size:15px}
.edu span{color:var(--dim);font-size:13.5px}
.edu em{font-style:normal;font-size:12px;color:var(--dim)}
.edu small{color:var(--dim)}
.lang-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.contact{text-align:center}
.contact .h{justify-content:center}
.contact-lines{display:flex;flex-wrap:wrap;gap:10px 22px;justify-content:center;margin:14px 0 4px;color:var(--dim);font-size:14.5px}
.contact-lines a{color:var(--text);text-decoration:none;border-bottom:1px solid var(--line)}
.contact-lines a:hover{border-color:var(--cyan)}
.contact .socials{justify-content:center;margin-top:16px}
.logo-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;align-items:center}
.logo-row img{max-height:40px;max-width:120px;object-fit:contain;background:#fff;padding:5px 9px;border-radius:8px}
.logo-name{border:1px solid var(--line);border-radius:8px;padding:5px 12px;color:var(--dim);font-size:12.5px}
footer{position:relative;z-index:2;text-align:center;padding:24px;color:var(--dim);font-size:13px;border-top:1px solid var(--line)}
@media(max-width:760px){.hero{grid-template-columns:1fr;gap:26px}.photo{order:-1}.nav-links{display:none}.two{grid-template-columns:1fr}}
@media (prefers-reduced-motion: reduce){html{scroll-behavior:auto}.aurora i{animation:none}*{transition:none!important;animation:none!important}}
`;

    const js = `(function(){
var as=document.querySelectorAll('.nav-links a');
if(!as.length||!('IntersectionObserver' in window))return;
var secs=[].map.call(as,function(a){return document.querySelector(a.getAttribute('href'))}).filter(Boolean);
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){[].forEach.call(as,function(a){a.style.color=a.getAttribute('href')==='#'+e.target.id?'#fff':''})}})},{rootMargin:'-40% 0px -55% 0px'});
secs.forEach(function(s){io.observe(s)});
})();`;

    const nameParts = name.trim().split(/\s+/);
    const first = nameParts.length > 1 ? nameParts.slice(0, -1).join(' ') : '';
    const last = nameParts.length > 1 ? nameParts[nameParts.length - 1] : name;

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
<div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>
<header class="topbar">
  <div class="topbar-inner">
    <a class="brand" href="#top"><i aria-hidden="true"></i>${esc(name)}</a>
    <nav class="nav-links" aria-label="Sections">${navHtml}</nav>
  </div>
</header>
<main class="wrap">
  <section class="hero" id="top">
    <div>
      ${N.availability ? `<p class="eyebrow"><i aria-hidden="true"></i>${esc(N.availability)}</p>` : ''}
      <h1>${first ? esc(first) + ' ' : ''}<span>${esc(last)}</span></h1>
      ${headline ? `<p class="role">${esc(headline)}</p>` : ''}
      ${intro ? `<p class="intro">${esc(intro)}</p>` : ''}
      ${heroActions.length ? `<div class="actions">${heroActions.join('')}</div>` : ''}
      ${socialHtml ? `<div class="socials">${socialHtml}</div>` : ''}
    </div>
    <div class="photo">${photo ? `<img src="${esc(photo)}" alt="Photo of ${esc(name)}">` : esc(initials(name))}</div>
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
<footer>© ${new Date().getFullYear()} ${esc(name)} · Built with Portfolio Maker</footer>
<script>${js}<\/script>
</body>
</html>`;
  }

  window.PortfolioTemplates.aurora = {
    render: render
  };
})();
