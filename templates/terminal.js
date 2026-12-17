/* ===========================================
   Template: Terminal
   A hacker-style green-on-black portfolio.
   Exposes: window.PortfolioTemplates.terminal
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
    if (!p.length) return '>_';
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

    const nav = [['top', 'home']];
    if (showAbout) nav.push(['about', 'about']);
    if (showSkills) nav.push(['skills', 'skills']);
    if (showExperience) nav.push(['experience', 'exp']);
    if (showProjects) nav.push(['projects', 'projects']);
    if (showServices) nav.push(['services', 'services']);
    if (showEducation) nav.push(['education', 'edu']);
    if (showContact) nav.push(['contact', 'contact']);
    const navHtml = nav.map(([id, label]) => `<a href="#${id}">./${label}</a>`).join('');

    const socialIcons = {
      linkedin: 'in', github: 'gh', instagram: 'ig', telegram: 'tg', website: 'web'
    };
    const socialHtml = socials.map(s => {
      const key = Object.keys(socialIcons).find(k => new RegExp(k, 'i').test(s.label + ' ' + s.url));
      const label = key ? socialIcons[key] : s.label.slice(0, 3).toLowerCase();
      return `<a class="social" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">[${esc(label)}]</a>`;
    }).join(' ');

    const heroActions = [];
    heroButtons.forEach(b => heroActions.push(`<a class="btn" href="${esc(b.url)}"${/^https?:/i.test(b.url) ? ' target="_blank" rel="noopener noreferrer"' : ''}>$ ${esc(b.label)}</a>`));
    if (cvHref) heroActions.push(`<a class="btn" href="${esc(cvHref)}" download="${esc(cvName)}">$ download cv</a>`);

    const statsHtml = showStats ? `<div class="stats">${stats.map(s => `<div class="stat"><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join('')}</div>` : '';

    const skillsHtml = showSkills ? `
<section class="sec" id="skills">
  <h2 class="cmd"><span class="prompt">$</span> ls skills/</h2>
  <div class="tags">${skills.map(s => `<span class="tag">${esc(s.name)}${s.level != null ? `<em>@${esc(s.level)}%</em>` : ''}</span>`).join('')}</div>
</section>` : '';

    const experienceHtml = showExperience ? `
<section class="sec" id="experience">
  <h2 class="cmd"><span class="prompt">$</span> git log --work</h2>
  ${experience.map(x => `
  <div class="entry">
    <div class="entry-head">
      <span class="commit">commit</span> <b>${esc(x.role || x.company || 'role')}</b>
      ${has(joinParts([x.start, x.end], ' – ')) ? `<span class="date">[${esc(joinParts([x.start, x.end], ' → '))}]</span>` : ''}
    </div>
    ${has(x.role) && has(x.company) ? `<div class="author">Author: ${esc(x.company)}</div>` : ''}
    ${x.points.length ? `<ul class="points">${x.points.map(p => `<li>+ ${esc(p)}</li>`).join('')}</ul>` : ''}
  </div>`).join('')}
</section>` : '';

    const projectsHtml = showProjects ? `
<section class="sec" id="projects">
  <h2 class="cmd"><span class="prompt">$</span> ls -la projects/</h2>
  <div class="proj-grid">
    ${projects.map(p => `
    <div class="proj">
      <div class="proj-name">drwxr-xr-x  ${esc(p.name || 'untitled')}</div>
      ${has(p.description) ? `<p class="proj-desc">${esc(p.description)}</p>` : ''}
      ${p.tags.length ? `<div class="proj-tags">${p.tags.map(t => `<span>#${esc(t)}</span>`).join('')}</div>` : ''}
      ${p.points.length ? `<ul class="points">${p.points.map(pt => `<li>+ ${esc(pt)}</li>`).join('')}</ul>` : ''}
      <div class="proj-links">
        ${p.demo ? `<a href="${esc(p.demo)}" target="_blank" rel="noopener noreferrer">→ demo</a>` : ''}
        ${p.code ? `<a href="${esc(p.code)}" target="_blank" rel="noopener noreferrer">→ code</a>` : ''}
      </div>
    </div>`).join('')}
  </div>
</section>` : '';

    const servicesHtml = showServices ? `
<section class="sec" id="services">
  <h2 class="cmd"><span class="prompt">$</span> cat services.json</h2>
  <div class="proj-grid">
    ${services.map(s => `<div class="proj"><div class="proj-name">${esc(s.title || 'service')}</div>${has(s.description) ? `<p class="proj-desc">${esc(s.description)}</p>` : ''}${has(s.price) ? `<div class="proj-tags"><span>${esc(s.price)}</span></div>` : ''}</div>`).join('')}
  </div>
</section>` : '';

    const aboutHtml = showAbout ? `
<section class="sec" id="about">
  <h2 class="cmd"><span class="prompt">$</span> cat about.txt</h2>
  ${has(about) ? `<p class="text">${esc(about)}</p>` : ''}
  ${has(N.clientsText) ? `<p class="text muted">${esc(N.clientsText)}</p>` : ''}
  ${logos.length ? `<div class="logo-row">${logos.map(l => l.image ? `<img src="${esc(l.image)}" alt="${esc(l.name)}">` : `<span class="logo-name">${esc(l.name)}</span>`).join('')}</div>` : ''}
</section>` : '';

    const educationHtml = showEducation ? `
<section class="sec" id="education">
  <h2 class="cmd"><span class="prompt">$</span> cat education.log</h2>
  ${education.map(x => `<div class="entry"><div class="entry-head"><b>${esc(x.degree || x.school || 'degree')}</b>${has(joinParts([x.start, x.end], ' – ')) ? `<span class="date">[${esc(joinParts([x.start, x.end], ' → '))}]</span>` : ''}</div>${has(x.degree) && has(x.school) ? `<div class="author">${esc(x.school)}</div>` : ''}${has(x.grade) ? `<div class="author">gpa: ${esc(x.grade)}</div>` : ''}${has(x.description) ? `<p class="text">${esc(x.description)}</p>` : ''}</div>`).join('')}
  ${certifications.length ? `<h3 class="sub">certifications</h3>${certifications.map(x => `<div class="entry"><div class="entry-head"><b>${esc(x.title || 'certificate')}</b>${has(x.year) ? `<span class="date">[${esc(x.year)}]</span>` : ''}</div>${has(x.issuer) ? `<div class="author">${esc(x.issuer)}</div>` : ''}</div>`).join('')}` : ''}
  ${languages.length ? `<h3 class="sub">languages</h3><div class="tags">${languages.map(l => `<span class="tag">${esc(l.name)}${has(l.level) ? `<em>${esc(l.level)}</em>` : ''}</span>`).join('')}</div>` : ''}
</section>` : '';

    const contactHtml = showContact ? `
<section class="sec" id="contact">
  <h2 class="cmd"><span class="prompt">$</span> contact --info</h2>
  <div class="contact-grid">
    ${has(email) ? `<a class="line" href="mailto:${esc(email)}"><span>email</span> ${esc(email)}</a>` : ''}
    ${has(phone) ? `<a class="line" href="tel:${esc(tel)}"><span>phone</span> ${esc(phone)}</a>` : ''}
    ${has(location) ? `<div class="line"><span>location</span> ${esc(location)}</div>` : ''}
    ${has(address) ? `<div class="line"><span>address</span> ${esc(address)}</div>` : ''}
    ${has(website) ? `<a class="line" href="${esc(website)}" target="_blank" rel="noopener noreferrer"><span>website</span> ${esc(website)}</a>` : ''}
  </div>
  ${socialHtml ? `<div class="socials">${socialHtml}</div>` : ''}
</section>` : '';

    const css = `
:root{--bg:#070b07;--panel:#0b120b;--line:#1d3a1d;--fg:#c8f5c8;--green:#3dff78;--dim:#6b9e6b;--amber:#ffd166}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.7 'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;min-height:100vh}
body::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:5;background:repeating-linear-gradient(0deg,rgba(0,0,0,.15) 0 1px,transparent 1px 3px);opacity:.4}
body::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:4;background:radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.55))}
a{color:var(--green)}
.wrap{max-width:1000px;margin:0 auto;padding:0 clamp(16px,4vw,40px)}
.topbar{position:sticky;top:0;z-index:30;background:rgba(7,11,7,.92);border-bottom:1px solid var(--line);backdrop-filter:blur(8px)}
.topbar-inner{max-width:1000px;margin:0 auto;padding:12px clamp(16px,4vw,40px);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.brand{display:inline-flex;align-items:center;gap:8px;font-weight:700;color:var(--green);text-decoration:none;font-size:15px}
.brand::before{content:"user@portfolio:~$";color:var(--dim);font-weight:400}
.nav-links{display:flex;gap:14px;flex-wrap:wrap;font-size:13px}
.nav-links a{color:var(--dim);text-decoration:none;transition:color .2s}
.nav-links a:hover{color:var(--green)}
.cv-btn{border:1px solid var(--green);padding:4px 12px;border-radius:4px;font-size:12px;text-decoration:none}
main{padding:clamp(32px,6vw,72px) 0 60px;position:relative;z-index:2}
.hero{padding:clamp(28px,5vw,56px) 0 40px;display:grid;grid-template-columns:1fr auto;gap:32px;align-items:start}
.h-eyebrow{color:var(--dim);font-size:13px;margin:0 0 12px}
.h-eyebrow::before{content:"> ";color:var(--green)}
h1{font-size:clamp(34px,6.5vw,64px);line-height:1.05;margin:0 0 8px;color:#fff;font-weight:700;letter-spacing:-.02em;overflow-wrap:anywhere}
h1::before{content:"";}
h1::after{content:"_";color:var(--green);animation:blink 1.1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
.role{color:var(--green);font-size:clamp(15px,2.4vw,19px);margin:0 0 14px}
.role::before{content:"# ";color:var(--dim)}
.intro{color:var(--fg);max-width:640px;margin:0 0 20px;font-size:14px}
.actions{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:18px}
.btn{display:inline-block;padding:8px 16px;border:1px solid var(--green);border-radius:4px;color:var(--green);text-decoration:none;font-size:13px;transition:background .2s,color .2s}
.btn:hover{background:var(--green);color:#04140a}
.social-row{margin:0 0 8px;font-size:13px}
.social{color:var(--dim);text-decoration:none;margin-right:8px}
.social:hover{color:var(--green)}
.avatar{width:clamp(90px,14vw,140px);height:clamp(90px,14vw,140px);border:1px solid var(--line);border-radius:6px;overflow:hidden;display:grid;place-items:center;background:var(--panel);color:var(--green);font-size:clamp(28px,4vw,44px);font-weight:700}
.avatar img{width:100%;height:100%;object-fit:cover}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:1px;background:var(--line);border:1px solid var(--line);margin:8px 0 40px}
.stat{background:var(--panel);padding:16px;text-align:center}
.stat b{display:block;color:var(--green);font-size:24px}
.stat span{color:var(--dim);font-size:12px}
.sec{margin:0 0 44px;scroll-margin-top:80px}
.cmd{font-size:15px;margin:0 0 16px;padding:8px 0;border-bottom:1px dashed var(--line);color:#fff;font-weight:400}
.prompt{color:var(--green);margin-right:6px}
.text{max-width:760px;white-space:pre-line;color:var(--fg)}
.text.muted{color:var(--dim)}
.tags{display:flex;flex-wrap:wrap;gap:8px}
.tag{border:1px solid var(--line);background:var(--panel);padding:4px 10px;border-radius:4px;font-size:13px;color:var(--fg)}
.tag em{color:var(--green);font-style:normal;margin-left:6px;font-size:11px}
.entry{background:var(--panel);border:1px solid var(--line);border-left:3px solid var(--green);padding:14px 16px;margin-bottom:10px}
.entry-head{display:flex;flex-wrap:wrap;gap:8px;align-items:baseline;color:#fff}
.entry-head b{font-weight:600}
.commit{color:var(--dim);font-size:12px}
.date{color:var(--amber);font-size:12px;margin-left:auto}
.author{color:var(--dim);font-size:13px}
.points{margin:8px 0 0;padding:0;list-style:none;font-size:13px;color:var(--fg)}
.points li{color:var(--fg)}
.proj-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px}
.proj{background:var(--panel);border:1px solid var(--line);padding:14px 16px;transition:border-color .2s}
.proj:hover{border-color:var(--green)}
.proj-name{color:var(--green);font-weight:600;margin-bottom:6px;word-break:break-word}
.proj-desc{font-size:13px;color:var(--fg);margin:0 0 8px;white-space:pre-line}
.proj-tags{display:flex;flex-wrap:wrap;gap:8px;font-size:12px;color:var(--dim);margin-bottom:6px}
.proj-links{display:flex;gap:14px;font-size:12px;margin-top:8px}
.sub{font-size:13px;color:var(--dim);margin:22px 0 10px}
.sub::before{content:"# "}
.contact-grid{display:grid;gap:6px;max-width:560px}
.line{display:flex;gap:12px;color:var(--fg);text-decoration:none;font-size:14px;padding:6px 10px;border:1px solid var(--line);background:var(--panel)}
.line span{color:var(--green);min-width:80px;display:inline-block}
.line:hover{border-color:var(--green)}
.socials{margin-top:14px;font-size:14px}
.logo-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;align-items:center}
.logo-row img{max-height:40px;max-width:120px;object-fit:contain;background:#fff;padding:4px 8px;border-radius:4px}
.logo-name{border:1px solid var(--line);padding:4px 10px;color:var(--dim);font-size:12px}
footer{border-top:1px solid var(--line);padding:20px;text-align:center;color:var(--dim);font-size:12px;position:relative;z-index:2}
footer::before{content:"// "}
@media(max-width:720px){.hero{grid-template-columns:1fr}.avatar{order:-1}.nav-links{display:none}.date{margin-left:0}}
.no-motion h1::after{animation:none}
@media (prefers-reduced-motion: reduce){html{scroll-behavior:auto}h1::after{animation:none}*{transition:none!important;animation:none!important}}
`;

    const js = `(function(){
var nav=document.querySelectorAll('.nav-links a');
if(!nav.length)return;
var secs=[].map.call(nav,function(a){return document.querySelector(a.getAttribute('href'))}).filter(Boolean);
if(!('IntersectionObserver' in window))return;
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){[].forEach.call(nav,function(a){a.style.color=a.getAttribute('href')==='#'+e.target.id?'var(--green)':''})}})},{rootMargin:'-30% 0px -60% 0px'});
secs.forEach(function(s){io.observe(s)});
})();`;

    return `<!DOCTYPE html>
<html lang="en" class="${motionOn ? '' : 'no-motion'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(name)}${position ? ' :: ' + esc(position) : ''}</title>
${intro ? `<meta name="description" content="${esc(intro)}">` : ''}
<style>${css}</style>
</head>
<body>
<header class="topbar">
  <div class="topbar-inner">
    <a class="brand" href="#top">${esc(name)}</a>
    <nav class="nav-links" aria-label="Sections">${navHtml}${cvHref ? ` <a class="cv-btn" href="${esc(cvHref)}" download="${esc(cvName)}">./cv</a>` : ''}</nav>
  </div>
</header>
<main class="wrap">
  <section class="hero" id="top">
    <div>
      ${N.availability ? `<p class="h-eyebrow">${esc(N.availability)}</p>` : `<p class="h-eyebrow">available for work</p>`}
      <h1>${esc(name)}</h1>
      ${headline ? `<p class="role">${esc(headline)}</p>` : ''}
      ${intro ? `<p class="intro">${esc(intro)}</p>` : ''}
      ${heroActions.length ? `<div class="actions">${heroActions.join('')}</div>` : ''}
      ${socialHtml ? `<div class="social-row">${socialHtml}</div>` : ''}
    </div>
    <div class="avatar">${photo ? `<img src="${esc(photo)}" alt="Photo of ${esc(name)}">` : esc(initials(name))}</div>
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
<footer>exit code 0 · ${new Date().getFullYear()} ${esc(name)}</footer>
<script>${js}<\/script>
</body>
</html>`;
  }

  window.PortfolioTemplates.terminal = {
    render: render
  };
})();
