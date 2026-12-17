/* ===========================================
   Portfolio Maker - Neon Template
   Dark background with bright cyan and pink accents.
   Exposes: window.PortfolioTemplates.neon
   =========================================== */
(function () {
  'use strict';

  window.PortfolioTemplates = window.PortfolioTemplates || {};

  const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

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
    if (cvHref) heroActions.push(`<a class="btn" href="${esc(cvHref)}" download="${esc(cvName)}">Download CV</a>`);
    if (email) heroActions.push(`<a class="btn" href="mailto:${esc(email)}">Contact me</a>`);
    if (showProjects) heroActions.push(`<a class="btn" href="#projects">View work</a>`);

    const socialHtml = socials.map(s => `<a class="social-link" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" title="${esc(s.label)}" aria-label="${esc(s.label)}">${esc(s.label)}</a>`).join('');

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
      <h2 data-r>About <span class="g">me</span></h2>
      ${has(about) ? `<p class="about-text" data-r>${esc(about)}</p>` : ''}
      ${has(N.clientsText) ? `<p class="clients-text" data-r>${esc(N.clientsText)}</p>` : ''}
      ${infoItems.length ? `<div class="info-grid" data-r>${infoItems.map(([k, v]) => `<div class="info-card"><small>${esc(k)}</small><span>${v}</span></div>`).join('')}</div>` : ''}
      ${logos.length ? `<div class="logo-row" data-r>${logos.map(l => l.image ? `<img src="${esc(l.image)}" alt="${esc(l.name)}">` : `<span class="logo-name">${esc(l.name)}</span>`).join('')}</div>` : ''}
    </section>` : '';

    const skillsHtml = showSkills ? `
    <section class="pn" id="skills">
      <h2 data-r>My <span class="g">skills</span></h2>
      <div class="chips">${skills.map((s, i) => `<span data-r style="--i:${i % 8}">${esc(s.name)}</span>`).join('')}</div>
    </section>` : '';

    const experienceHtml = showExperience ? `
    <section class="pn" id="experience">
      <h2 data-r>Work <span class="g">experience</span></h2>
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
      <h2 data-r>My <span class="g">portfolio</span></h2>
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
      <h2 data-r>What I <span class="g">offer</span></h2>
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
      <h2 data-r><span class="g">Education</span> &amp; more</h2>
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
          ${certifications.length ? `<h3 class="h">Certifications</h3><div class="grid">${certifications.map(x => `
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
      <h2 data-r>Get in <span class="g">touch</span></h2>
      ${(email || phone || location) ? `<p data-r style="color:#9aa6bc">${esc([email, phone, location].filter(Boolean).join('  ·  '))}</p>` : ''}
      <div class="btns" data-r>
        ${email ? `<a class="b p" href="mailto:${esc(email)}">Send email</a>` : ''}
        ${phone ? `<a class="b" href="tel:${esc(tel)}">Call</a>` : ''}
        ${socials.map(s => `<a class="b" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>`).join('')}
      </div>
    </section>` : '';

    const css = `
:root{--bg:#0a0a0f;--bg-sub:#111118;--neon-cyan:#00fffd;--neon-pink:#ff2d95;--neon-purple:#9b59b6;--muted:#9aa6bc;--line:#333344;--radius:14px;--max:1120px}
*{box-sizing:border-box}html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:#fff;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.6;overflow-x:hidden}
img{display:block;max-width:100%}a{color:inherit}h1,h2,h3,p,ul{margin:0}ul{padding:0;list-style:none}
section[id]{scroll-margin-top:84px}
.js [data-r]{opacity:0;transform:translateY(20px);transition:opacity .7s cubic-bezier(.22,1,.36,1),transform .7s cubic-bezier(.22,1,.36,1);transition-delay:calc(var(--i,0)*70ms)}
.js [data-r].in{opacity:1;transform:none}
.bg i{position:fixed;z-index:0;border-radius:50%;filter:blur(90px);opacity:.3;pointer-events:none}
.bg i:nth-child(1){width:420px;height:420px;background:#1e90ff;left:-80px;top:10%}
.bg i:nth-child(2){width:360px;height:360px;background:#22c3e6;right:-60px;top:45%}
.bg i:nth-child(3){width:300px;height:300px;background:#6d28d9;left:35%;bottom:-120px}
.topbar{position:sticky;top:0;z-index:50;background:rgba(10,10,15,.85);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.topbar-inner{max-width:var(--max);margin:0 auto;padding:14px 20px;display:flex;align-items:center;gap:18px}
.brand{font-size:15px;font-weight:700;text-decoration:none;background:linear-gradient(135deg,var(--neon-cyan),var(--neon-pink));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;max-width:30vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.brand-mark{display:inline-block;width:8px;height:8px;margin-right:7px;border-radius:50%;background:var(--neon-pink);box-shadow:0 0 10px var(--neon-pink);vertical-align:1px}
.nav-links{display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-left:auto}
.nav-links a{font-size:13px;color:var(--muted);text-decoration:none;white-space:nowrap;position:relative}
.nav-links a:hover{color:var(--neon-cyan)}
.nav-links a:hover::after{width:100%}
.nav-links a::after{content:"";position:absolute;bottom:-4px;left:0;width:0;height:2px;background:var(--neon-cyan);transition:width .2s}
.topbar-actions{display:flex;align-items:center;gap:8px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:38px;padding:7px 16px;border-radius:999px;font-size:13px;font-weight:700;text-decoration:none;border:1px solid var(--neon-cyan);background:transparent;color:var(--neon-cyan);transition:all .15s;cursor:pointer}
.btn:hover{background:var(--neon-cyan);color:var(--bg);box-shadow:0 0 20px rgba(0,255,253,.5)}
.btn-primary{background:var(--neon-pink);border-color:var(--neon-pink);color:#fff}
.btn-primary:hover{background:var(--neon-pink);color:#fff;box-shadow:0 0 26px rgba(255,45,149,.55)}
.btn-cv{background:var(--neon-purple);border-color:var(--neon-purple);color:#fff}
.mobile-menu{display:none;position:relative;margin-left:auto}
.menu-button{list-style:none;width:38px;height:38px;display:grid;place-items:center;border-radius:9px;border:1px solid var(--line);background:var(--bg-sub);cursor:pointer;color:var(--neon-cyan)}
.menu-button::-webkit-details-marker{display:none}.menu-button svg{width:18px;height:18px}
.mobile-nav{position:absolute;right:0;top:calc(100% + 8px);min-width:200px;padding:10px;display:flex;flex-direction:column;gap:3px;background:var(--bg-sub);border:1px solid var(--line);border-radius:12px;box-shadow:0 0 25px rgba(0,255,253,.18);z-index:60}
.mobile-nav a{padding:8px 10px;border-radius:7px;color:var(--neon-cyan);text-decoration:none;font-size:13px;font-weight:600}
.mobile-nav a:hover{background:var(--neon-cyan);color:var(--bg)}
.mobile-nav .btn-cv{margin-top:4px;text-align:center;background:var(--neon-purple);color:#fff}
main{position:relative;z-index:1}
.page{max-width:var(--max);margin:0 auto;padding:0 20px 50px}
.hero{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(240px,.85fr);gap:40px;align-items:center;padding:64px 0 40px}
.availability{display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:999px;background:var(--neon-pink);color:#fff;font-size:11px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;margin-bottom:14px}
.hero-name{font-size:clamp(34px,5.6vw,56px);line-height:1.05;letter-spacing:-.02em;font-weight:800;background:linear-gradient(135deg,var(--neon-cyan),var(--neon-pink));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;overflow-wrap:anywhere}
.hero-headline{margin-top:12px;font-size:clamp(17px,2.4vw,24px);font-weight:600;color:var(--neon-purple)}
.hero-intro{margin-top:12px;font-size:15px;line-height:1.7;color:var(--muted);white-space:pre-line;max-width:540px}
.hero-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:22px}
.social-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}
.social-link{display:inline-flex;align-items:center;justify-content:center;min-height:34px;padding:5px 12px;border-radius:9px;background:var(--bg-sub);border:1px solid var(--line);color:var(--neon-cyan);font-size:12px;font-weight:600;text-decoration:none;transition:.15s}
.social-link:hover{background:var(--neon-cyan);color:var(--bg);box-shadow:0 0 20px rgba(0,255,253,.4)}
.hero-photo{display:grid;place-items:center}
.hero-photo img,.hero-initials{width:min(100%,300px);aspect-ratio:1;border-radius:50%;object-fit:cover;border:3px solid var(--neon-cyan);box-shadow:0 0 44px rgba(0,255,253,.35)}
.hero-initials{display:grid;place-items:center;background:linear-gradient(135deg,#172136,#111118);font-size:72px;font-weight:800;color:var(--neon-cyan)}
.pn{padding:56px 0;max-width:var(--max);margin:0 auto}
.pn h2{font-size:clamp(26px,3.4vw,38px);font-weight:800;letter-spacing:-.02em;margin-bottom:24px}
.g{background:linear-gradient(90deg,#00fffd,#ff2d95);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.card{background:#161c25;border:1px solid var(--line);border-radius:16px;padding:22px;transition:transform .3s,border-color .3s,box-shadow .3s;min-width:0}
.card:hover{transform:translateY(-4px);border-color:var(--neon-cyan);box-shadow:0 0 32px rgba(0,255,253,.22)}
.card h3{font-size:18px;overflow-wrap:anywhere}.card p{color:var(--muted);font-size:15px;white-space:pre-line}.card small{display:block;color:#22c3e6;font-weight:600;margin-top:2px}
.card ul{margin-top:10px;display:grid;gap:5px;color:var(--muted);font-size:14px}
.card ul li{padding-left:16px;position:relative}.card ul li::before{content:"";position:absolute;left:0;top:9px;width:6px;height:6px;border-radius:50%;background:var(--neon-pink)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px}
.tl{display:grid;gap:18px}
.chips{display:flex;flex-wrap:wrap;gap:12px}
.chips span{padding:10px 18px;border-radius:12px;background:#161c25;border:1px solid var(--line);font-weight:600;transition:all .3s}
.chips span:hover{border-color:var(--neon-cyan);box-shadow:0 0 22px rgba(0,255,253,.3);transform:translateY(-3px)}
.tg{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.tg span{font-size:12px;padding:2px 10px;border-radius:999px;background:var(--bg);border:1px solid var(--line);color:var(--neon-cyan)}
.btn-row{display:flex;flex-wrap:wrap;gap:12px;margin-top:8px}
.card a.l{color:var(--neon-cyan);font-weight:600;text-decoration:none}.card a.l:hover{text-decoration:underline}
.proj-img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:10px;margin-bottom:12px;border:1px solid var(--line)}
.price{display:inline-block;margin-top:10px;color:var(--neon-pink)}
.two{display:grid;grid-template-columns:1fr 1fr;gap:28px}.two h3.h{font-size:18px;color:#22c3e6;margin-bottom:14px}.two .grid{grid-template-columns:1fr}
.lang{display:flex;justify-content:space-between;align-items:center;gap:12px}
.stats-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:16px}
.stat-card{background:#161c25;border:1px solid var(--line);border-radius:16px;padding:20px;text-align:center}
.stat-card b{display:block;font-size:32px;line-height:1.1;color:var(--neon-cyan)}.stat-card span{color:var(--muted);font-size:13px}
.about-text{font-size:16px;line-height:1.85;color:#cdd5e5;white-space:pre-line;max-width:780px}
.clients-text{margin-top:14px;color:var(--muted);font-size:15px}
.info-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin-top:22px}
.info-card{background:#161c25;border:1px solid var(--line);border-radius:12px;padding:14px 16px;min-width:0}
.info-card small{display:block;font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#22c3e6;margin-bottom:4px}
.info-card span,.info-card a{font-size:14px;color:#fff;font-weight:600;overflow-wrap:anywhere;text-decoration:none}
.info-card a:hover{color:var(--neon-cyan)}
.logo-row{display:flex;flex-wrap:wrap;gap:12px;margin-top:22px;align-items:center}
.logo-row img{max-height:46px;max-width:130px;object-fit:contain;background:#fff;padding:6px 10px;border-radius:8px}
.logo-name{padding:8px 14px;border:1px solid var(--line);border-radius:8px;color:var(--muted);font-size:13px;font-weight:600}
.ct{text-align:center}.ct .btns{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin-top:20px}
.b{display:inline-flex;align-items:center;padding:12px 24px;border-radius:999px;font-weight:600;text-decoration:none;border:1px solid #2c3d5e;color:#fff;transition:transform .25s,box-shadow .25s}
.b.p{background:linear-gradient(135deg,#1e90ff,#22c3e6);border-color:transparent}
.b:hover{transform:translateY(-3px);box-shadow:0 0 30px rgba(34,195,230,.45)}
footer{position:relative;z-index:1;text-align:center;padding:30px 24px 40px;color:#6b7690;font-size:13px;border-top:1px solid var(--line)}
@media(max-width:860px){
  .nav-links{display:none}.mobile-menu{display:block}.topbar-actions{display:none}
  .hero{grid-template-columns:1fr;gap:28px;padding:44px 0 28px}.hero-photo{order:-1}.hero-photo img,.hero-initials{width:min(70vw,240px)}
  .pn{padding:40px 0}.two{grid-template-columns:1fr}
}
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
<div class="bg" aria-hidden="true"><i></i><i></i><i></i></div>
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

  window.PortfolioTemplates.neon = {
    id: 'neon',
    name: 'Neon',
    description: 'Dark background with bright cyan and pink accents.',
    render: render
  };
})();
