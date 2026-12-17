/* ===========================================
   Template: Paper
   A classic, print-friendly résumé-style portfolio.
   Exposes: window.PortfolioTemplates.paper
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
    if (!p.length) return 'YN';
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

    const contactBits = [];
    if (has(email)) contactBits.push(`<a href="mailto:${esc(email)}">${esc(email)}</a>`);
    if (has(phone)) contactBits.push(`<a href="tel:${esc(tel)}">${esc(phone)}</a>`);
    if (has(location)) contactBits.push(`<span>${esc(location)}</span>`);
    if (has(website)) contactBits.push(`<a href="${esc(website)}" target="_blank" rel="noopener noreferrer">${esc(website)}</a>`);

    const socialHtml = socials.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>`).join(' · ');

    const heroActions = [];
    heroButtons.forEach(b => heroActions.push(`<a class="btn" href="${esc(b.url)}"${/^https?:/i.test(b.url) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(b.label)}</a>`));
    if (cvHref) heroActions.push(`<a class="btn" href="${esc(cvHref)}" download="${esc(cvName)}">Download CV</a>`);

    const statsHtml = showStats ? `<p class="stats-line">${stats.map(s => `<b>${esc(s.value)}</b> ${esc(s.label)}`).join(' &nbsp;·&nbsp; ')}</p>` : '';

    const aboutHtml = showAbout ? `
<section class="sec">
  <h2>Profile</h2>
  ${has(about) ? `<p class="prose">${esc(about)}</p>` : ''}
  ${has(N.clientsText) ? `<p class="prose small">${esc(N.clientsText)}</p>` : ''}
  ${logos.length ? `<p class="logo-row">${logos.map(l => l.image ? `<img src="${esc(l.image)}" alt="${esc(l.name)}">` : `<span>${esc(l.name)}</span>`).join('')}</p>` : ''}
</section>` : '';

    const skillsHtml = showSkills ? `
<section class="sec">
  <h2>Skills</h2>
  <p class="skill-line">${skills.map(s => esc(s.name)).join(' · ')}</p>
</section>` : '';

    const experienceHtml = showExperience ? `
<section class="sec">
  <h2>Experience</h2>
  ${experience.map(x => `
  <article class="entry">
    <div class="entry-head">
      <h3>${esc(x.role || x.company || 'Role')}</h3>
      ${has(joinParts([x.start, x.end], ' ')) ? `<span class="dates">${esc(joinParts([x.start, x.end], ' – '))}</span>` : ''}
    </div>
    ${has(x.role) && has(x.company) ? `<p class="org">${esc(x.company)}</p>` : ''}
    ${x.points.length ? `<ul>${x.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
  </article>`).join('')}
</section>` : '';

    const educationHtml = showEducation ? `
<section class="sec">
  <h2>Education</h2>
  ${education.map(x => `
  <article class="entry">
    <div class="entry-head">
      <h3>${esc(x.degree || x.school || 'Degree')}</h3>
      ${has(joinParts([x.start, x.end], ' ')) ? `<span class="dates">${esc(joinParts([x.start, x.end], ' – '))}</span>` : ''}
    </div>
    ${has(x.degree) && has(x.school) ? `<p class="org">${esc(x.school)}</p>` : ''}
    ${has(x.grade) ? `<p class="org">GPA ${esc(x.grade)}</p>` : ''}
    ${has(x.description) ? `<p class="prose small">${esc(x.description)}</p>` : ''}
  </article>`).join('')}
  ${certifications.length ? `<h3 class="sub">Certificates</h3>${certifications.map(x => `<p class="cert"><b>${esc(x.title || 'Certificate')}</b>${has(x.issuer) ? `, ${esc(x.issuer)}` : ''}${has(x.year) ? ` <span class="dates">(${esc(x.year)})</span>` : ''}</p>`).join('')}` : ''}
  ${languages.length ? `<h3 class="sub">Languages</h3><p class="skill-line">${languages.map(l => `${esc(l.name)}${has(l.level) ? ` (${esc(l.level)})` : ''}`).join(' · ')}</p>` : ''}
</section>` : '';

    const projectsHtml = showProjects ? `
<section class="sec">
  <h2>Projects</h2>
  ${projects.map(p => `
  <article class="entry">
    <div class="entry-head">
      <h3>${esc(p.name || 'Untitled')}</h3>
      ${has(p.year) ? `<span class="dates">${esc(p.year)}</span>` : ''}
    </div>
    ${has(p.description) ? `<p class="prose small">${esc(p.description)}</p>` : ''}
    ${p.points.length ? `<ul>${p.points.map(pt => `<li>${esc(pt)}</li>`).join('')}</ul>` : ''}
    ${p.tags.length ? `<p class="tags-line">${p.tags.map(t => esc(t)).join(' · ')}</p>` : ''}
    ${p.demo || p.code ? `<p class="links">${p.demo ? `<a href="${esc(p.demo)}" target="_blank" rel="noopener noreferrer">Demo</a>` : ''}${p.demo && p.code ? ' · ' : ''}${p.code ? `<a href="${esc(p.code)}" target="_blank" rel="noopener noreferrer">Code</a>` : ''}</p>` : ''}
  </article>`).join('')}
</section>` : '';

    const servicesHtml = showServices ? `
<section class="sec">
  <h2>Services</h2>
  ${services.map(s => `<p class="cert"><b>${esc(s.title || 'Service')}</b>${has(s.price) ? ` <span class="dates">${esc(s.price)}</span>` : ''}${has(s.description) ? `<br><span class="prose small">${esc(s.description)}</span>` : ''}</p>`).join('')}
</section>` : '';

    const contactHtml = showContact ? `
<section class="sec">
  <h2>Contact</h2>
  <p class="contact-line">${contactBits.join(' &nbsp;|&nbsp; ')}</p>
  ${has(address) ? `<p class="prose small">${esc(address)}</p>` : ''}
  ${socialHtml ? `<p class="contact-line">${socialHtml}</p>` : ''}
  ${heroActions.length ? `<p class="actions">${heroActions.join(' ')}</p>` : ''}
</section>` : '';

    const css = `
:root{--paper:#faf8f2;--ink:#1c1a17;--dim:#57534a;--rule:#d8d2c4;--accent:#8a3324}
*{box-sizing:border-box}
body{margin:0;background:#e7e3d8;color:var(--ink);font:16px/1.7 Georgia,'Times New Roman',serif;min-height:100vh;padding:40px 16px}
.sheet{max-width:820px;margin:0 auto;background:var(--paper);padding:clamp(28px,5vw,64px) clamp(22px,5vw,64px);box-shadow:0 20px 60px rgba(28,26,23,.18);border:1px solid var(--rule)}
a{color:var(--accent);text-decoration:none;border-bottom:1px solid rgba(138,51,36,.3)}
a:hover{border-color:var(--accent)}
.masthead{display:grid;grid-template-columns:1fr auto;gap:24px;align-items:start;padding-bottom:24px;border-bottom:3px double var(--ink)}
h1{font-size:clamp(30px,5vw,46px);line-height:1.08;margin:0 0 6px;font-weight:400;letter-spacing:.02em;font-variant:small-caps}
.role{font-style:italic;color:var(--dim);margin:0 0 10px;font-size:17px}
.meta{font-size:13.5px;color:var(--dim);line-height:1.8}
.meta a{border-bottom-color:transparent}
.avatar{width:96px;height:96px;border:1px solid var(--ink);border-radius:50%;overflow:hidden;display:grid;place-items:center;font-size:28px;font-family:Georgia,serif}
.avatar img{width:100%;height:100%;object-fit:cover}
.intro{font-style:italic;margin:20px 0 0;color:var(--dim);font-size:16.5px}
.stats-line{margin:16px 0 0;font-size:13.5px;color:var(--dim);letter-spacing:.02em}
.stats-line b{color:var(--ink);font-weight:600}
main{padding-top:8px}
.sec{margin:30px 0 0}
h2{font-size:13px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;margin:0 0 14px;padding-bottom:6px;border-bottom:1px solid var(--rule);color:var(--accent)}
.entry{margin:0 0 18px}
.entry-head{display:flex;justify-content:space-between;gap:14px;align-items:baseline;flex-wrap:wrap}
.entry-head h3{font-size:17px;margin:0;font-weight:600}
.dates{font-size:12.5px;color:var(--dim);font-style:italic;white-space:nowrap}
.org{margin:0;color:var(--dim);font-size:14.5px;font-style:italic}
.prose{margin:0;max-width:70ch;white-space:pre-line}
.prose.small{font-size:14.5px;color:var(--dim)}
ul{margin:6px 0 0;padding-left:20px;font-size:15px}
li{margin:3px 0}
.skill-line{margin:0;font-size:15.5px}
.sub{font-size:14px;font-style:italic;margin:20px 0 8px;font-weight:600}
.cert{margin:0 0 10px;font-size:15px}
.tags-line{margin:4px 0 0;font-size:13px;color:var(--dim);font-style:italic}
.links{margin:4px 0 0;font-size:13.5px}
.contact-line{margin:0 0 6px;font-size:14.5px}
.logo-row{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin:12px 0 0}
.logo-row img{max-height:36px;max-width:110px;object-fit:contain;filter:grayscale(1);opacity:.8}
.logo-row span{font-size:13px;color:var(--dim);border:1px solid var(--rule);padding:3px 10px}
.actions{margin:14px 0 0}
.btn{display:inline-block;font-size:13.5px;padding:6px 14px;border:1px solid var(--ink);color:var(--ink);margin-right:8px;border-bottom-style:solid;transition:background .2s,color .2s}
.btn:hover{background:var(--ink);color:var(--paper)}
footer{margin-top:36px;padding-top:14px;border-top:1px solid var(--rule);font-size:12px;color:var(--dim);text-align:center;font-style:italic}
@media(max-width:600px){body{padding:16px 8px}.masthead{grid-template-columns:1fr}.avatar{order:-1;width:72px;height:72px}}
@media print{
  body{background:#fff;padding:0}
  .sheet{box-shadow:none;border:0;max-width:none;padding:0}
  .btn{display:none}
  a{color:inherit;border:0}
  .sec{break-inside:avoid}
}
@media (prefers-reduced-motion: reduce){*{transition:none!important;animation:none!important}}
`;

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
<div class="sheet">
  <header class="masthead">
    <div>
      <h1>${esc(name)}</h1>
      ${headline ? `<p class="role">${esc(headline)}</p>` : ''}
      <div class="meta">${contactBits.join(' &nbsp;·&nbsp; ')}${socialHtml ? `<br>${socialHtml}` : ''}</div>
      ${intro ? `<p class="intro">${esc(intro)}</p>` : ''}
      ${statsHtml}
    </div>
    <div class="avatar" aria-hidden="true">${photo ? `<img src="${esc(photo)}" alt="">` : esc(initials(name))}</div>
  </header>
  <main>
    ${aboutHtml}
    ${experienceHtml}
    ${educationHtml}
    ${projectsHtml}
    ${skillsHtml}
    ${servicesHtml}
    ${contactHtml}
  </main>
  <footer>© ${new Date().getFullYear()} ${esc(name)}</footer>
</div>
</body>
</html>`;
  }

  window.PortfolioTemplates.paper = {
    render: render
  };
})();
