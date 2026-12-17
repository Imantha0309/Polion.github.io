/* ===========================================
   Template: Neon
   A cyberpunk portfolio with glowing gradient
   borders, neon type and a typewriter role.
   Exposes: window.PortfolioTemplates.neon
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
    if (!p.length) return 'N';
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
    if (showProjects) nav.push(['projects', 'Projects']);
    if (showExperience) nav.push(['experience', 'Experience']);
    if (showServices) nav.push(['services', 'Services']);
    if (showEducation) nav.push(['education', 'Education']);
    if (showContact) nav.push(['contact', 'Contact']);
    const navHtml = nav.map(([id, label]) => `<a href="#${id}">${label}</a>`).join('');

    const socialHtml = socials.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>`).join('');

    const heroActions = [];
    heroButtons.forEach(b => heroActions.push(`<a class="btn solid" href="${esc(b.url)}"${/^https?:/i.test(b.url) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(b.label)}</a>`));
    if (cvHref) heroActions.push(`<a class="btn" href="${esc(cvHref)}" download="${esc(cvName)}">Download CV</a>`);

    const roles = String(position).split(/\s*[\/|]\s*/).filter(Boolean);

    const statsHtml = showStats ? `<div class="stats">${stats.map(s => `<div class="stat"><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join('')}</div>` : '';

    const aboutHtml = showAbout ? `
<section class="sec" id="about">
  <div class="sec-head"><span class="tagline">01</span><h2>About</h2><span class="sec-line" aria-hidden="true"></span></div>
  <div class="panel about-panel">
    ${has(about) ? `<p class="text">${esc(about)}</p>` : ''}
    ${has(N.clientsText) ? `<p class="text dim">${esc(N.clientsText)}</p>` : ''}
    ${[location, address, age ? age + ' years old' : ''].filter(has).length ? `<p class="chips">${[location, address, age ? age + ' years old' : ''].filter(has).map(x => `<span class="chip">${esc(x)}</span>`).join('')}</p>` : ''}
    ${logos.length ? `<div class="logo-row">${logos.map(l => l.image ? `<img src="${esc(l.image)}" alt="${esc(l.name)}">` : `<span class="chip">${esc(l.name)}</span>`).join('')}</div>` : ''}
  </div>
</section>` : '';

    const skillsHtml = showSkills ? `
<section class="sec" id="skills">
  <div class="sec-head"><span class="tagline">02</span><h2>Skills</h2><span class="sec-line" aria-hidden="true"></span></div>
  <div class="skills-grid">
    ${skills.map((s, i) => `
    <div class="skill panel">
      <span class="skill-name">${esc(s.name)}</span>
      ${s.level != null ? `<span class="bar" aria-hidden="true"><i style="--p:${Math.max(0, Math.min(100, s.level))}%"></i></span><span class="lvl">${esc(s.level)}%</span>` : `<span class="spark" style="--d:${i % 6}" aria-hidden="true">◢</span>`}
    </div>`).join('')}
  </div>
</section>` : '';

    const projectsHtml = showProjects ? `
<section class="sec" id="projects">
  <div class="sec-head"><span class="tagline">03</span><h2>Projects</h2><span class="sec-line" aria-hidden="true"></span></div>
  <div class="cards">
    ${projects.map(p => `
    <article class="panel card">
      ${p.image ? `<img class="card-img" src="${esc(p.image)}" alt="${esc(p.name)}">` : ''}
      <div class="card-body">
        ${has(p.category) || has(p.year) ? `<p class="meta">${esc(joinParts([p.category, p.year], ' · '))}</p>` : ''}
        <h3>${esc(p.name || 'Untitled')}</h3>
        ${has(p.description) ? `<p class="text">${esc(p.description)}</p>` : ''}
        ${p.points.length ? `<ul>${p.points.map(pt => `<li>${esc(pt)}</li>`).join('')}</ul>` : ''}
        ${p.tags.length ? `<div class="tags">${p.tags.map(t => `<span>#${esc(t)}</span>`).join('')}</div>` : ''}
        <div class="links">${p.demo ? `<a href="${esc(p.demo)}" target="_blank" rel="noopener noreferrer">Live ↗</a>` : ''}${p.code ? `<a href="${esc(p.code)}" target="_blank" rel="noopener noreferrer">Code ↗</a>` : ''}</div>
      </div>
    </article>`).join('')}
  </div>
</section>` : '';

    const experienceHtml = showExperience ? `
<section class="sec" id="experience">
  <div class="sec-head"><span class="tagline">04</span><h2>Experience</h2><span class="sec-line" aria-hidden="true"></span></div>
  <ol class="timeline">
    ${experience.map(x => `
    <li class="tl">
      <span class="node" aria-hidden="true"></span>
      <div class="panel tl-card">
        <div class="tl-head">
          <h3>${esc(x.role || x.company || 'Role')}</h3>
          ${has(joinParts([x.start, x.end], ' ')) ? `<span class="date">${esc(joinParts([x.start, x.end], ' → '))}</span>` : ''}
        </div>
        ${has(x.role) && has(x.company) ? `<p class="org">${esc(x.company)}</p>` : ''}
        ${x.points.length ? `<ul>${x.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
      </div>
    </li>`).join('')}
  </ol>
</section>` : '';

    const servicesHtml = showServices ? `
<section class="sec" id="services">
  <div class="sec-head"><span class="tagline">05</span><h2>Services</h2><span class="sec-line" aria-hidden="true"></span></div>
  <div class="cards">
    ${services.map(s => `<article class="panel card"><div class="card-body"><h3>${esc(s.title || 'Service')}</h3>${has(s.description) ? `<p class="text">${esc(s.description)}</p>` : ''}${has(s.price) ? `<p class="price">${esc(s.price)}</p>` : ''}</div></article>`).join('')}
  </div>
</section>` : '';

    const educationHtml = showEducation ? `
<section class="sec" id="education">
  <div class="sec-head"><span class="tagline">06</span><h2>Education</h2><span class="sec-line" aria-hidden="true"></span></div>
  <div class="cards two">
    ${education.length ? `<div class="panel edu"><h3>Education</h3>${education.map(x => `<div class="edu-item"><b>${esc(x.degree || x.school || 'Degree')}</b><span>${esc(x.school)}</span>${has(joinParts([x.start, x.end], ' ')) ? `<em>${esc(joinParts([x.start, x.end], ' – '))}</em>` : ''}${has(x.grade) ? `<small>GPA ${esc(x.grade)}</small>` : ''}</div>`).join('')}</div>` : ''}
    ${certifications.length || languages.length ? `<div class="panel edu"><h3>Extras</h3>${certifications.map(x => `<div class="edu-item"><b>${esc(x.title || 'Certificate')}</b><span>${esc(x.issuer)}</span>${has(x.year) ? `<em>${esc(x.year)}</em>` : ''}</div>`).join('')}${languages.length ? `<div class="langs">${languages.map(l => `<span class="chip">${esc(l.name)}${has(l.level) ? ` · ${esc(l.level)}` : ''}</span>`).join('')}</div>` : ''}</div>` : ''}
  </div>
</section>` : '';

    const contactHtml = showContact ? `
<section class="sec contact" id="contact">
  <div class="sec-head"><span class="tagline">07</span><h2>Contact</h2><span class="sec-line" aria-hidden="true"></span></div>
  <div class="panel contact-panel">
    <p class="contact-big">Let's build something <span class="grad">bright</span>.</p>
    <div class="contact-lines">
      ${has(email) ? `<a href="mailto:${esc(email)}">${esc(email)}</a>` : ''}
      ${has(phone) ? `<a href="tel:${esc(tel)}">${esc(phone)}</a>` : ''}
      ${has(website) ? `<a href="${esc(website)}" target="_blank" rel="noopener noreferrer">${esc(website.replace(/^https?:\/\//, ''))}</a>` : ''}
    </div>
    ${socialHtml ? `<div class="socials">${socialHtml}</div>` : ''}
    ${heroActions.length ? `<div class="hero-actions">${heroActions.join('')}</div>` : ''}
  </div>
</section>` : '';

    const css = `
:root{--bg:#05060f;--panel:#0a0d1f;--text:#e9ecff;--dim:#8b93b8;--line:#1c2244;--cyan:#22d3ee;--pink:#e879f9;--violet:#8b5cf6}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--text);font:16px/1.65 'Space Grotesk',Inter,system-ui,-apple-system,'Segoe UI',sans-serif;min-height:100vh;overflow-x:hidden}
a{color:inherit}
.bg{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden}
.bg::before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(139,92,246,.16) 1px,transparent 1px);background-size:34px 34px;mask-image:radial-gradient(ellipse at 50% 0%,#000 25%,transparent 75%)}
.bg i{position:absolute;border-radius:50%;filter:blur(110px);opacity:.35;animation:drift 18s ease-in-out infinite alternate}
.bg i:nth-child(1){width:46vw;height:46vw;background:#0ea5e9;left:-14vw;top:-16vw}
.bg i:nth-child(2){width:38vw;height:38vw;background:#d946ef;right:-12vw;top:28vh;animation-delay:-6s;opacity:.24}
.bg i:nth-child(3){width:34vw;height:34vw;background:#7c3aed;left:28vw;bottom:-18vw;animation-delay:-12s}
@keyframes drift{to{transform:translate(5vw,-4vh) scale(1.1)}}
.wrap{position:relative;z-index:2;max-width:1100px;margin:0 auto;padding:0 clamp(16px,4vw,40px)}
.topbar{position:sticky;top:0;z-index:30;background:rgba(5,6,15,.72);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-bottom:1px solid var(--line)}
.topbar-in{max-width:1100px;margin:0 auto;padding:12px clamp(16px,4vw,40px);display:flex;align-items:center;justify-content:space-between;gap:12px}
.brand{display:inline-flex;align-items:center;gap:9px;font-weight:700;text-decoration:none;letter-spacing:.02em}
.brand i{width:10px;height:10px;border-radius:2px;background:linear-gradient(135deg,var(--cyan),var(--pink));box-shadow:0 0 12px var(--cyan);transform:rotate(45deg)}
.nav{display:flex;gap:16px;font-size:13px}
.nav a{color:var(--dim);text-decoration:none;transition:color .2s,text-shadow .2s}
.nav a:hover{color:#fff;text-shadow:0 0 14px var(--cyan)}
main{padding:clamp(24px,5vw,60px) 0 40px}
.hero{display:grid;grid-template-columns:1fr auto;gap:clamp(24px,5vw,56px);align-items:center;padding:clamp(16px,4vw,40px) 0 clamp(28px,5vw,48px)}
.eyebrow{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--line);border-radius:99px;padding:5px 14px;font-size:12.5px;color:var(--dim);background:rgba(10,13,31,.6);margin:0 0 18px}
.eyebrow i{width:7px;height:7px;border-radius:50%;background:var(--cyan);box-shadow:0 0 10px var(--cyan);animation:ping 2s infinite}
@keyframes ping{0%{box-shadow:0 0 0 0 rgba(34,211,238,.5)}100%{box-shadow:0 0 0 9px rgba(34,211,238,0)}}
h1{font-size:clamp(36px,6.4vw,70px);line-height:1.04;letter-spacing:-.03em;margin:0 0 12px;font-weight:700;overflow-wrap:anywhere}
.grad{background:linear-gradient(100deg,var(--cyan),var(--violet) 52%,var(--pink));-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 22px rgba(34,211,238,.35))}
.role{font-size:clamp(16px,2.3vw,20px);color:var(--cyan);margin:0 0 14px;min-height:1.6em;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.role::after{content:"▊";margin-left:2px;color:var(--pink);animation:blink 1s step-end infinite}
@keyframes blink{50%{opacity:0}}
.intro{max-width:560px;color:var(--dim);margin:0 0 22px}
.hero-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:6px}
.btn{display:inline-flex;align-items:center;gap:8px;padding:10px 20px;border-radius:10px;border:1px solid var(--line);color:var(--text);font-size:14px;font-weight:600;text-decoration:none;background:rgba(10,13,31,.6);transition:transform .2s,box-shadow .25s,border-color .25s}
.btn:hover{transform:translateY(-2px);border-color:var(--cyan);box-shadow:0 0 22px rgba(34,211,238,.35)}
.btn.solid{background:linear-gradient(120deg,var(--cyan),var(--violet));border:0;color:#04060f;box-shadow:0 0 24px rgba(34,211,238,.45)}
.btn.solid:hover{box-shadow:0 0 34px rgba(232,121,249,.55)}
.avatar{position:relative;width:clamp(110px,17vw,180px);height:clamp(110px,17vw,180px);border-radius:22px;padding:2px;background:linear-gradient(140deg,var(--cyan),var(--violet),var(--pink));box-shadow:0 0 40px rgba(139,92,246,.45)}
.avatar-in{width:100%;height:100%;border-radius:20px;overflow:hidden;display:grid;place-items:center;background:#0a0d1f;font-size:clamp(34px,5vw,54px);font-weight:700}
.avatar img{width:100%;height:100%;object-fit:cover}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:12px;margin:0 0 clamp(30px,5vw,50px)}
.stat{border:1px solid var(--line);border-radius:14px;padding:14px;text-align:center;background:rgba(10,13,31,.55)}
.stat b{display:block;font-size:26px;background:linear-gradient(120deg,var(--cyan),var(--pink));-webkit-background-clip:text;background-clip:text;color:transparent}
.stat span{font-size:12px;color:var(--dim)}
.sec{margin:0 0 clamp(36px,6vw,60px);scroll-margin-top:80px}
.sec-head{display:flex;align-items:center;gap:14px;margin-bottom:20px}
.tagline{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;color:var(--pink)}
.sec-head h2{margin:0;font-size:clamp(20px,3vw,26px);letter-spacing:-.02em}
.sec-line{flex:1;height:1px;background:linear-gradient(90deg,var(--line),transparent)}
.panel{position:relative;border-radius:16px;background:linear-gradient(var(--panel),var(--panel)) padding-box,linear-gradient(140deg,rgba(34,211,238,.55),rgba(139,92,246,.25) 40%,rgba(232,121,249,.5)) border-box;border:1px solid transparent}
.about-panel{padding:clamp(18px,3vw,28px)}
.text{margin:0 0 12px;white-space:pre-line}
.text.dim,.dim{color:var(--dim)}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 0}
.chip{display:inline-block;border:1px solid var(--line);border-radius:99px;padding:4px 12px;font-size:12.5px;color:var(--dim);background:rgba(5,6,15,.5)}
.skills-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
.skill{display:flex;align-items:center;gap:10px;padding:12px 16px;overflow:hidden}
.skill-name{flex:1;font-weight:600;font-size:14px;min-width:0;overflow-wrap:anywhere}
.bar{flex:none;width:70px;height:5px;border-radius:99px;background:#141a36;overflow:hidden}
.bar i{display:block;height:100%;width:var(--p);border-radius:99px;background:linear-gradient(90deg,var(--cyan),var(--pink));box-shadow:0 0 8px var(--cyan)}
.lvl{font-size:11px;color:var(--dim);font-family:ui-monospace,monospace}
.spark{color:var(--cyan);font-size:12px;animation:spark 2.4s ease-in-out infinite;animation-delay:calc(var(--d) * .2s);text-shadow:0 0 10px var(--cyan)}
@keyframes spark{50%{opacity:.2}}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:16px}
.cards.two{grid-template-columns:repeat(auto-fit,minmax(280px,1fr))}
.card{overflow:hidden;display:flex;flex-direction:column;transition:transform .3s,box-shadow .3s}
.card:hover{transform:translateY(-4px);box-shadow:0 0 34px rgba(34,211,238,.2)}
.card-img{width:100%;aspect-ratio:16/9;object-fit:cover}
.card-body{padding:18px 20px;display:flex;flex-direction:column;gap:8px}
.card-body h3{margin:0;font-size:17px}
.meta{font-family:ui-monospace,monospace;font-size:11.5px;color:var(--pink);margin:0;letter-spacing:.06em}
.card ul{margin:0;padding-left:18px;color:var(--dim);font-size:14px}
.tags{display:flex;flex-wrap:wrap;gap:6px}
.tags span{font-size:11.5px;color:var(--cyan);border:1px solid rgba(34,211,238,.3);border-radius:6px;padding:2px 8px}
.links{display:flex;gap:14px;font-size:13.5px;margin-top:2px}
.links a{color:var(--pink);text-decoration:none}
.links a:hover{text-decoration:underline}
.price{margin:0;color:var(--cyan);font-weight:700}
.timeline{list-style:none;margin:0;padding:0;display:grid;gap:16px;position:relative}
.timeline::before{content:"";position:absolute;left:6px;top:10px;bottom:10px;width:1px;background:linear-gradient(180deg,var(--cyan),var(--violet),transparent)}
.tl{position:relative;padding-left:28px}
.node{position:absolute;left:0;top:22px;width:13px;height:13px;border-radius:50%;background:var(--bg);border:2px solid var(--cyan);box-shadow:0 0 12px var(--cyan)}
.tl-card{padding:18px 20px}
.tl-head{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:baseline}
.tl-head h3{margin:0;font-size:17px}
.date{font-family:ui-monospace,monospace;font-size:11.5px;color:var(--dim);border:1px solid var(--line);border-radius:99px;padding:2px 10px;white-space:nowrap}
.org{color:var(--cyan);margin:2px 0 0;font-size:14px}
.tl-card ul{margin:8px 0 0;padding-left:18px;color:var(--dim);font-size:14px}
.edu{padding:18px 20px}
.edu h3{margin:0 0 12px;font-size:16px;color:var(--pink)}
.edu-item{display:grid;gap:2px;padding:9px 0;border-bottom:1px dashed var(--line)}
.edu-item:last-of-type{border-bottom:0}
.edu-item b{font-size:15px}
.edu-item span{color:var(--dim);font-size:13.5px}
.edu-item em{font-style:normal;font-family:ui-monospace,monospace;font-size:11.5px;color:var(--dim)}
.edu-item small{color:var(--dim)}
.langs{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.contact-panel{padding:clamp(22px,4vw,40px);text-align:center}
.contact-big{font-size:clamp(22px,4vw,34px);font-weight:700;letter-spacing:-.02em;margin:0 0 18px}
.contact-lines{display:flex;flex-wrap:wrap;justify-content:center;gap:10px 24px;font-size:14.5px;margin-bottom:6px}
.contact-lines a{color:var(--text);text-decoration:none;border-bottom:1px solid var(--line)}
.contact-lines a:hover{color:var(--cyan);border-color:var(--cyan)}
.socials{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:14px 0 4px}
.socials a{font-size:12.5px;color:var(--dim);border:1px solid var(--line);border-radius:99px;padding:4px 12px;text-decoration:none}
.socials a:hover{color:var(--cyan);border-color:var(--cyan)}
.contact-panel .hero-actions{justify-content:center;margin-top:18px}
.logo-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:14px}
.logo-row img{max-height:34px;max-width:100px;object-fit:contain;background:#fff;border-radius:6px;padding:4px 8px}
footer{position:relative;z-index:2;text-align:center;padding:24px;color:var(--dim);font-size:12.5px;border-top:1px solid var(--line);font-family:ui-monospace,monospace}
@media(max-width:760px){.hero{grid-template-columns:1fr}.avatar{order:-1}.nav{display:none}}
@media (prefers-reduced-motion: reduce){html{scroll-behavior:auto}.bg i,.role::after,.eyebrow i,.spark{animation:none}*{transition:none!important;animation:none!important}}
`;

    const js = `(function(){
var el=document.querySelector('[data-type]');
var nm=document.documentElement.classList.contains('no-motion')||matchMedia('(prefers-reduced-motion:reduce)').matches;
if(el&&!nm){var roles=JSON.parse(el.getAttribute('data-type')),i=0,j=0,del=false;
(function tick(){var w=roles[i];j+=del?-1:1;el.textContent=w.slice(0,j);var t=del?30:70;
if(!del&&j===w.length){del=true;t=1600}else if(del&&j===0){del=false;i=(i+1)%roles.length;t=280}setTimeout(tick,t)})();}
var as=document.querySelectorAll('.nav a');
if(as.length&&'IntersectionObserver' in window){var secs=[].map.call(as,function(a){return document.querySelector(a.getAttribute('href'))}).filter(Boolean);
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){[].forEach.call(as,function(a){a.style.color=a.getAttribute('href')==='#'+e.target.id?'#fff':''})}})},{rootMargin:'-40% 0px -55% 0px'});secs.forEach(function(s){io.observe(s)})}
})();`;

    return `<!DOCTYPE html>
<html lang="en" class="${motionOn ? '' : 'no-motion'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(name)}${position ? ' – ' + esc(position) : ''}</title>
${intro ? `<meta name="description" content="${esc(intro)}">` : ''}
<style>${css}</style>
</head>
<body>
<div class="bg" aria-hidden="true"><i></i><i></i><i></i></div>
<header class="topbar">
  <div class="topbar-in">
    <a class="brand" href="#top"><i aria-hidden="true"></i>${esc(name)}</a>
    <nav class="nav" aria-label="Sections">${navHtml}</nav>
  </div>
</header>
<main class="wrap">
  <section class="hero" id="top">
    <div>
      ${N.availability ? `<p class="eyebrow"><i aria-hidden="true"></i>${esc(N.availability)}</p>` : ''}
      <h1>${esc(name.split(/\s+/)[0] || name)}<br><span class="grad">${esc(name.split(/\s+/).slice(1).join(' ') || position || 'Portfolio')}</span></h1>
      ${roles.length ? `<p class="role" ${roles.length > 1 ? `data-type="${esc(JSON.stringify(roles))}"` : ''}>${esc(roles[0])}</p>` : ''}
      ${intro ? `<p class="intro">${esc(intro)}</p>` : ''}
      ${heroActions.length ? `<div class="hero-actions">${heroActions.join('')}</div>` : ''}
    </div>
    <div class="avatar"><div class="avatar-in">${photo ? `<img src="${esc(photo)}" alt="Photo of ${esc(name)}">` : esc(initials(name))}</div></div>
  </section>
  ${statsHtml}
  ${aboutHtml}
  ${skillsHtml}
  ${projectsHtml}
  ${experienceHtml}
  ${servicesHtml}
  ${educationHtml}
  ${contactHtml}
</main>
<footer>© ${new Date().getFullYear()} ${esc(name)} · neon.exe</footer>
<script>${js}<\/script>
</body>
</html>`;
  }

  window.PortfolioTemplates.neon = {
    render: render
  };
})();
