/* ===========================================
   Template: Sunny
   A warm, sunlit portfolio with rounded cream cards.
   Exposes: window.PortfolioTemplates.sunny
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

  function joinParts(parts, sep) {
    return parts.filter(has).join(sep);
  }

  function sectionVisible(data, key, contentCheck) {
    if (data.skipped && data.skipped[key]) return false;
    return contentCheck();
  }

  function svg(paths) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
  }

  function socialIcon(value) {
    const v = String(value || '').toLowerCase();
    if (/linkedin/.test(v)) return svg('<rect x="3" y="8" width="4" height="12" rx="1"></rect><circle cx="5" cy="4.5" r="1.5"></circle><path d="M11 20V8m0 4c0-2.2 1.8-4 4-4s4 1.8 4 4v8"></path>');
    if (/github/.test(v)) return svg('<path d="M9 21c-4 1-4-2-6-2m12 4v-3.9a3.4 3.4 0 0 0-1-2.6c3.4-.4 7-1.7 7-7.5A5.9 5.9 0 0 0 19.3 4 5.5 5.5 0 0 0 19.1.5S17.9.1 15 2a13 13 0 0 0-6 0C6.1.1 4.9.5 4.9.5A5.5 5.5 0 0 0 4.7 4 5.9 5.9 0 0 0 3 10c0 5.8 3.6 7.1 7 7.5a3.4 3.4 0 0 0-1 2.6V21"></path>');
    if (/\bx\b|twitter/.test(v)) return svg('<path d="M4 4l7.2 8.1L4.5 20h2.3l6-6.7L17.6 20H20l-7.6-8.6L19.4 4h-2.2l-5.5 6.2L6.7 4H4z"></path>');
    if (/instagram/.test(v)) return svg('<rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"></circle>');
    if (/facebook/.test(v)) return svg('<path d="M14 8h3V4h-3c-2.2 0-4 1.8-4 4v3H7v4h3v9h4v-9h3l1-4h-4V8c0-.6.4-1 1-1z"></path>');
    if (/dribbble/.test(v)) return svg('<circle cx="12" cy="12" r="9"></circle><path d="M8 3.5c3 4 5 8.5 5.5 15M3.5 9.5c5 .5 10 1.5 15 5M20 6.5c-4 2-9 2.5-14 1"></path>');
    if (/behance/.test(v)) return svg('<path d="M3 6h6a3 3 0 0 1 0 6H3zM3 12h7a3 3 0 0 1 0 6H3zM14 8h7M17.5 6v10"></path>');
    if (/mail|email|e-mail/.test(v)) return svg('<rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="m4 7 8 6 8-6"></path>');
    if (/website|web|portfolio|link/.test(v)) return svg('<circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3c2.5 2.4 3.8 5.4 3.8 9s-1.3 6.6-3.8 9c-2.5-2.4-3.8-5.4-3.8-9S9.5 5.4 12 3z"></path>');
    return '';
  }

  function skillIcon(name) {
    const rules = [
      [/\b(js|javascript)\b/i, '<rect x="3" y="3" width="18" height="18" rx="3"></rect><text x="12" y="15" text-anchor="middle" font-size="7" font-weight="700" fill="currentColor" stroke="none">JS</text>'],
      [/\b(ts|typescript)\b/i, '<rect x="3" y="3" width="18" height="18" rx="3"></rect><text x="12" y="15" text-anchor="middle" font-size="7" font-weight="700" fill="currentColor" stroke="none">TS</text>'],
      [/\bhtml\b/i, '<path d="m4 4 8 16 8-16"></path><path d="M7 9h10"></path>'],
      [/\bcss\b/i, '<path d="M5 4h14l-1.5 14L12 20l-5.5-2L5 4z"></path><path d="M7.5 9h9"></path>'],
      [/react|next\.?js/i, '<circle cx="12" cy="12" r="2"></circle><ellipse cx="12" cy="12" rx="9" ry="3.6"></ellipse><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)"></ellipse><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)"></ellipse>'],
      [/node|express/i, '<path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3z"></path><path d="M9 15V9l6 6V9"></path>'],
      [/python/i, '<path d="M12 3c-4 0-5 1.5-5 4v3h10v2H6c-2 0-3 1-3 3s1 3 3 3h2v-3c0-2 1-3 3-3h5c2 0 3-1 3-3V7c0-2.5-1-4-5-4z"></path><circle cx="9.5" cy="7" r="1" fill="currentColor" stroke="none"></circle>'],
      [/git|github|gitlab/i, '<circle cx="7" cy="6" r="2"></circle><circle cx="7" cy="18" r="2"></circle><circle cx="17" cy="12" r="2"></circle><path d="M7 8v8M9 6c5 0 6 6 6 6"></path>'],
      [/figma/i, '<circle cx="9" cy="6" r="3"></circle><circle cx="15" cy="6" r="3"></circle><circle cx="9" cy="12" r="3"></circle><circle cx="15" cy="12" r="3"></circle><circle cx="9" cy="18" r="3"></circle>'],
      [/photoshop|illustrator|design|ui\/ux|ux|ui\b/i, '<path d="M4 5h16v14H4z"></path><circle cx="9" cy="10" r="3"></circle><path d="m3 18 6-5 4 3 3-2 5 4"></path>'],
      [/\bsql\b|database|postgres|mysql|mongo/i, '<ellipse cx="12" cy="6" rx="8" ry="3"></ellipse><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"></path>'],
      [/aws|cloud|azure|gcp/i, '<path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z"></path>'],
      [/docker/i, '<rect x="3" y="10" width="4" height="4" rx="1"></rect><rect x="8" y="10" width="4" height="4" rx="1"></rect><rect x="13" y="10" width="4" height="4" rx="1"></rect><path d="M4 14c-1 3 1 5 4 5 4 0 8-1 9-5"></path>'],
      [/vue/i, '<path d="m3 5 9 15 9-15h-4l-5 8-5-8H3z"></path>'],
      [/angular/i, '<path d="M12 3 3 6l1.4 12L12 21l7.6-3L21 6l-9-3z"></path><path d="m8 15 4-9 4 9h-2.4L12 9.5 10.4 15H8z"></path>'],
      [/java\b/i, '<path d="M8 15c-2 1-4 1-4-1s3-2 5-1c1 .5 0 3-3 5M12 4c3 0 4 2 3 5l-2 7c-.4 1.5 1 2 2 1M16 7h3"></path>']
    ];
    for (let i = 0; i < rules.length; i += 1) {
      if (rules[i][0].test(String(name || ''))) return svg(rules[i][1]);
    }
    return '';
  }

  function infoIcon(type) {
    if (type === 'name') return svg('<circle cx="12" cy="8" r="4"></circle><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"></path>');
    if (type === 'email') return svg('<rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="m4 7 8 6 8-6"></path>');
    if (type === 'phone') return svg('<path d="M6 3h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4a2 2 0 0 1-2 2C12 21 3 12 3 5a2 2 0 0 1 2-2z"></path>');
    if (type === 'location') return svg('<path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z"></path><circle cx="12" cy="10" r="2.5"></circle>');
    if (type === 'education') return svg('<path d="m3 9 9-5 9 5-9 5-9-5z"></path><path d="M7 11v5c0 1.7 2.2 3 5 3s5-1.3 5-3v-5"></path>');
    return svg('<path d="M12 3v18M5 8l14 10M19 8 5 18"></path>');
  }

  function infoCardHtml(card) {
    const external = /^https?:\/\//i.test(card.href || '');
    const attrs = card.href
      ? `href="${esc(card.href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}`
      : '';
    const inner = `<span class="info-icon">${infoIcon(card.key)}</span><span class="info-copy"><span class="info-label">${esc(card.label)}</span><span class="info-value">${esc(card.value)}</span></span>`;
    return card.href ? `<a class="info-card" ${attrs}>${inner}</a>` : `<div class="info-card">${inner}</div>`;
  }

  function socialHtml(item) {
    const href = safeHref(item.url);
    const label = has(item.label) ? item.label : (displayUrl(item.url) || 'Link');
    const icon = socialIcon(String(label) + ' ' + String(item.url));
    const inner = icon ? `<span class="social-icon">${icon}</span>` : `<span class="social-text">${esc(label)}</span>`;
    const attrs = href
      ? `href="${esc(href)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(label)}" title="${esc(label)}"`
      : `aria-label="${esc(label)}" title="${esc(label)}"`;
    return href ? `<a class="social-link" ${attrs}>${inner}</a>` : `<span class="social-link is-static" ${attrs}>${inner}</span>`;
  }

  function heroButtonHtml(button, index) {
    const external = /^https?:\/\//i.test(button.href);
    const attrs = [`href="${esc(button.href)}"`];
    if (button.download) attrs.push(`download="${esc(button.download)}"`);
    if (external) attrs.push('target="_blank"', 'rel="noopener noreferrer"');
    return `<a class="btn ${index === 0 ? 'btn-primary' : 'btn-secondary'}" ${attrs.join(' ')}>${esc(button.label)}</a>`;
  }

  function projectHtml(item, index) {
    const image = safeDataUrl(item.image, IMAGE_TYPES);
    const demoHref = safeHref(item.link);
    const codeHref = safeHref(item.codeLink);
    const tags = Array.isArray(item.tags) ? item.tags.filter(has) : [];
    const metaTags = [];
    if (has(item.category)) metaTags.push(String(item.category).trim());
    if (has(item.year)) metaTags.push(String(item.year).trim());
    const allTags = metaTags.concat(tags);
    const points = Array.isArray(item.points) ? item.points.filter(has) : [];
    const actions = [];
    if (demoHref) actions.push(`<a class="btn btn-primary btn-small" href="${esc(demoHref)}" target="_blank" rel="noopener noreferrer">Live Demo</a>`);
    if (codeHref) actions.push(`<a class="btn btn-secondary btn-small" href="${esc(codeHref)}" target="_blank" rel="noopener noreferrer">View Code</a>`);

    return `
      <article class="project-card">
        ${image ? `<div class="project-shot"><img src="${esc(image)}" alt="${has(item.name) ? 'Screenshot of ' + esc(item.name) : 'Project screenshot'}"></div>` : ''}
        <div class="project-body">
          <div class="project-top">
            <span class="project-index">${String(index + 1).padStart(2, '0')}</span>
            ${allTags.length ? `<div class="project-tags">${allTags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''}
          </div>
          ${has(item.name) ? `<h3 class="project-name">${esc(item.name)}</h3>` : ''}
          ${has(item.description) ? `<p class="project-desc">${esc(item.description)}</p>` : ''}
          ${points.length ? `<ul class="project-points">${points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
          ${actions.length ? `<div class="project-actions">${actions.join('')}</div>` : ''}
        </div>
      </article>`;
  }

  function entryHtml(item, isEducation) {
    const date = joinParts([item.start, item.end], ' – ');
    return `
      <article class="mini-card">
        <div class="mini-top">
          ${has(item.degree) ? `<h3 class="mini-title">${esc(item.degree)}</h3>` : ''}
          ${date ? `<span class="mini-date">${esc(date)}</span>` : ''}
        </div>
        ${has(item.school) ? `<p class="mini-school">${esc(item.school)}</p>` : ''}
        ${isEducation && has(item.gpa) ? `<span class="mini-gpa">GPA ${esc(item.gpa)}</span>` : ''}
        ${has(item.description) ? `<p class="mini-desc">${esc(item.description)}</p>` : ''}
      </article>`;
  }

  function heading(kicker, title) {
    return `<div class="section-head"><p class="section-kicker">${esc(kicker)}</p><h2 class="section-title">${esc(title)}</h2></div>`;
  }

  function motionHead(options, accent) {
    var enabled = !options || options.motion !== false;
    var showToggle = !!(options && options.showToggle);
    var a = accent || '#FFC220';
    var head = '<script>document.documentElement.classList.add(\'js\'' + (enabled ? '' : '+\' pm-no-motion\'') + ');<\/script>';
    head += '<style>' +
      'html{scroll-behavior:smooth;}' +
      '.pm-progress{position:fixed;top:0;left:0;height:3px;width:0;background:'+a+';z-index:9999;pointer-events:none}' +
      '.js [data-anim]{opacity:0;transform:translate3d(0,22px,0);transition:opacity .7s cubic-bezier(.22,1,.36,1),transform .7s cubic-bezier(.22,1,.36,1)}' +
      '.js [data-anim="fade-in"]{transform:none}' +
      '.js [data-anim="scale-in"]{transform:scale(.96)}' +
      '.js [data-anim].is-visible{opacity:1;transform:none}' +
      '.js [data-delay="1"]{transition-delay:.08s}.js [data-delay="2"]{transition-delay:.16s}.js [data-delay="3"]{transition-delay:.24s}.js [data-delay="4"]{transition-delay:.32s}.js [data-delay="5"]{transition-delay:.4s}.js [data-delay="6"]{transition-delay:.48s}' +
      '.pm-card{transition:transform .25s ease,box-shadow .25s ease}' +
      '.pm-card:hover{transform:translateY(-4px);box-shadow:0 16px 30px rgba(16,20,43,.1)}' +
      'a,button,.nav-pill,.contact-banner-btn{transition:color .15s ease,background-color .15s ease,border-color .15s ease,box-shadow .25s ease,transform .15s ease,opacity .15s ease}' +
      'a:focus-visible,button:focus-visible{outline:2px solid '+a+';outline-offset:3px}' +
      '.pm-motion-btn{position:fixed;right:16px;bottom:16px;z-index:9998;padding:8px 12px;font:600 12px/1 system-ui,sans-serif;border-radius:999px;border:1px solid rgba(0,0,0,.15);background:#fff;color:#111;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.12)}' +
      '@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto!important}.js [data-anim]{opacity:1!important;transform:none!important}*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}.pm-progress{display:none!important}}' +
      'html.pm-no-motion .js [data-anim]{opacity:1!important;transform:none!important}html.pm-no-motion .pm-progress{display:none!important}' +
      '</style>';
    return {enabled: enabled, showToggle: showToggle, head: head};
  }
  function motionFoot(options) {
    var enabled = !options || options.motion !== false;
    var showToggle = !!(options && options.showToggle);
    return '<script>(function(){' +
      'var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;' +
      'var on=' + (enabled ? 'true' : 'false') + ' && !reduce;' +
      'function apply(){document.documentElement.classList.toggle("pm-no-motion",!on);var b=document.getElementById("pmMotionBtn");if(b){b.textContent="Animations: "+(on?"On":"Off");b.setAttribute("aria-pressed",String(on));}}' +
      'apply();' +
      (showToggle ? 'var b=document.createElement("button");b.id="pmMotionBtn";b.className="pm-motion-btn";b.type="button";b.onclick=function(){on=!on;apply();};document.addEventListener("DOMContentLoaded",function(){document.body.appendChild(b);apply();});' : '') +
      'function ready(fn){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fn,{once:true}); else fn();}' +
      'ready(function(){' +
        'var bar=document.querySelector(".pm-progress");function up(){if(!bar)return;var h=document.documentElement;var m=h.scrollHeight-h.clientHeight;bar.style.width=m>0?((h.scrollTop||document.body.scrollTop)/m*100)+"%":"0%";} if(bar){up();window.addEventListener("scroll",up,{passive:true});window.addEventListener("resize",up);}' +
        'var items=[].slice.call(document.querySelectorAll("[data-anim]"));' +
        'if(!on||reduce||!("IntersectionObserver" in window)){items.forEach(function(el){el.classList.add("is-visible");});}' +
        'else{var io=new IntersectionObserver(function(entries){entries.forEach(function(en){if(en.isIntersecting){en.target.classList.add("is-visible");io.unobserve(en.target);}});},{threshold:0.12,rootMargin:"0px 0px -8% 0px"});items.forEach(function(el){io.observe(el);});}' +
        'function countUp(el){if(el.__done||!on||reduce)return;el.__done=true;var raw=(el.getAttribute("data-count")||el.textContent||"").trim();var m=raw.match(/-?\\d+(?:\\.\\d+)?/);if(!m)return;var target=parseFloat(m[0]);var pre=raw.slice(0,m.index);var suf=raw.slice(m.index+m[0].length);var t0=null;var dur=1200;function tick(ts){if(!t0)t0=ts;var p=Math.min((ts-t0)/dur,1);var e=1-Math.pow(1-p,3);var v=target*e;el.textContent=pre+(Math.abs(target%1)>0?v.toFixed(1):Math.round(v))+suf;if(p<1)requestAnimationFrame(tick);else el.textContent=raw;}requestAnimationFrame(tick);}' +
        'var counters=[].slice.call(document.querySelectorAll("[data-count]")); if(counters.length){if(!on||reduce||!("IntersectionObserver" in window)){counters.forEach(function(c){c.textContent=c.getAttribute("data-count")||c.textContent;});} else {var co=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){countUp(en.target);co.unobserve(en.target);}});},{threshold:0.4});counters.forEach(function(c){co.observe(c);});}}' +
        'document.addEventListener("click",function(e){var md=e.target.closest&&e.target.closest(".mobile-nav a");if(md){var dt=md.closest("details");if(dt)dt.open=false;}var a=e.target.closest&&e.target.closest("a[href^=\"#\"]");if(!a)return;var id=a.getAttribute("href");if(!id||id==="#")return;var t=document.querySelector(id);if(!t)return;e.preventDefault();var top=t.getBoundingClientRect().top+window.pageYOffset-80;window.scrollTo({top:Math.max(0,top),behavior:(on&&!reduce)?"smooth":"auto"});});' +
      '});' +
    '})();<\/script>';
  }

  function render(data, options) {
    const d = data || {};
    const N = window.PortfolioData ? window.PortfolioData(d) : d;
    const name = N.name || '';
    const position = N.position || '';
    const headline = N.headline || position;
    const intro = N.intro || '';
    const availability = N.availability || '';
    const about = N.about || '';
    const photo = N.photo || '';
    const email = N.email || '';
    const phone = N.phone || '';
    const location = N.location || '';
    const address = N.address || '';
    const website = N.website || '';
    const cvHref = N.cvHref || '';
    const cvName = N.cvName || 'cv';
    const skills = (N.skills || []).map(s => (s && typeof s === 'object') ? String(s.name || '').trim() : String(s || '').trim()).filter(has);
    const experience = N.experience || [];
    const education = (N.education || []).map(x => ({ degree: x.degree, school: x.school, start: x.start, end: x.end, description: x.description, gpa: x.grade || '' }));
    const certificates = (N.certifications || []).map(x => ({ degree: x.title, school: x.issuer, start: '', end: x.year, description: x.description, gpa: '' }));
    const languages = N.languages || [];
    const projects = (N.projects || []).map(x => ({ name: x.name, description: x.description, link: x.demo, image: x.image, tags: x.tags || [], points: x.points || [], codeLink: x.code, year: x.year, category: x.category }));
    const socials = N.socials || [];
    const services = N.services || [];
    const stats = N.stats || [];
    const logos = N.logos || [];
    const clientsText = N.clientsText || '';
    const age = N.age || '';

    const linkedin = socials.find(s => /linkedin/i.test(s.label + ' ' + s.url) && safeHref(s.url));
    const linkedinHref = linkedin ? safeHref(linkedin.url) : '';

    const infoCards = [];
    function addInfo(key, label, value, href) {
      if (!has(value)) return;
      infoCards.push({ key, label, value, href: href || '' });
    }
    addInfo('name', 'Name', name);
    addInfo('email', 'Email', email, email ? 'mailto:' + email : '');
    addInfo('location', 'Location', location);
    const tel = phone.replace(/[^\d+]/g, '');
    addInfo('phone', 'Phone', phone, tel ? 'tel:' + tel : '');
    const websiteHref = safeHref(website);
    addInfo('website', 'Website', website, websiteHref);
    if (address && address !== location) addInfo('location', 'Address', address);
    addInfo('gpa', 'Age', age);

    const primaryEducation = education.find(e => has(e.degree) || has(e.school) || has(e.gpa)) || null;
    if (primaryEducation) {
      addInfo('education', 'Education', joinParts([primaryEducation.degree, primaryEducation.school], ' · '));
    }
    const gpaValue = has(primaryEducation && primaryEducation.gpa)
      ? primaryEducation.gpa
      : ((education.find(e => has(e.gpa)) || {}).gpa || '');
    addInfo('gpa', 'GPA', gpaValue);

    const heroButtons = [];
    function addHeroButton(label, href, downloadName) {
      if (!has(label) || !has(href)) return;
      if (heroButtons.some(b => b.href === href)) return;
      heroButtons.push({ label, href, download: downloadName || '' });
    }
    (N.heroButtons || []).forEach(b => addHeroButton(b.label, b.url));
    if (heroButtons.length < 2 && cvHref) addHeroButton('Download CV', cvHref, cvName);
    if (heroButtons.length < 2 && email) addHeroButton('Send Email', 'mailto:' + email);
    if (heroButtons.length < 2 && projects.length) addHeroButton('View Projects', '#projects');
    if (heroButtons.length < 2 && linkedinHref) addHeroButton('LinkedIn', linkedinHref);

    const showHero = sectionVisible(d, 'basics', () =>
      has(name) || has(headline) || has(intro) || has(availability) || has(photo) ||
      heroButtons.length > 0 || socials.length > 0 || has(cvHref)
    );
    const showAbout = sectionVisible(d, 'about', () => has(about) || infoCards.length > 0 || has(clientsText) || logos.length > 0);
    const showSkills = sectionVisible(d, 'skills', () => skills.length > 0);
    const showExperience = sectionVisible(d, 'experience', () => experience.length > 0);
    const showProjects = sectionVisible(d, 'projects', () => projects.length > 0);
    const showServices = sectionVisible(d, 'services', () => services.length > 0);
    const showStats = stats.length > 0;
    const showLearning = sectionVisible(d, 'education', () => education.length > 0 || certificates.length > 0 || languages.length > 0);
    const showContact = sectionVisible(d, 'contact', () => has(email) || has(phone) || has(location) || has(website) || socials.length > 0);

    const nav = [];
    if (showAbout) nav.push('<a href="#about">About</a>');
    if (showSkills) nav.push('<a href="#skills">Skills</a>');
    if (showExperience) nav.push('<a href="#experience">Experience</a>');
    if (showProjects) nav.push('<a href="#projects">Projects</a>');
    if (showServices) nav.push('<a href="#services">Services</a>');
    if (showLearning) nav.push('<a href="#learning">Education</a>');
    if (showContact) nav.push('<a href="#contact">Contact</a>');

    const navHtml = nav.length ? `<nav class="nav-links" aria-label="Sections">${nav.join('')}</nav>` : '';
    const cvButtonHtml = cvHref
      ? `<a class="btn btn-cv" href="${esc(cvHref)}" download="${esc(cvName)}">Download CV</a>`
      : '';
    const mobileMenuHtml = nav.length
      ? `<details class="mobile-menu">
          <summary class="menu-button" aria-label="Open navigation menu">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"></path></svg>
          </summary>
          <nav class="mobile-nav" aria-label="Sections">${nav.join('')}${cvButtonHtml}</nav>
        </details>`
      : '';

    const contactActions = [];
    if (email) contactActions.push(`<a class="btn btn-dark" href="mailto:${esc(email)}">Send Email</a>`);
    if (phone) contactActions.push(`<a class="btn btn-outline" href="tel:${esc(tel)}">Call</a>`);
    socials.slice(0, 3).forEach(s => contactActions.push(`<a class="btn btn-outline" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>`));
    if (cvHref) contactActions.push(`<a class="btn btn-outline" href="${esc(cvHref)}" download="${esc(cvName)}">Download CV</a>`);

    const safeTitle = (name || 'Portfolio') + (headline ? ' — ' + headline : '');

    const m = motionHead(options, '#FFC220');
    const motionScript = motionFoot(options, '#FFC220');
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(safeTitle)}</title>
  ${intro ? `<meta name="description" content="${esc(intro)}">` : ''}
  <style>
    :root {
      --bg: #FFFFFF;
      --cream: #FFF9EC;
      --cream-deep: #FFF1CC;
      --yellow: #F6C445;
      --yellow-ink: #8A6100;
      --navy: #13243B;
      --muted: #5B6B82;
      --line: #E9E3D6;
      --shadow: 0 12px 32px rgba(19, 36, 59, 0.07);
      --shadow-soft: 0 6px 18px rgba(19, 36, 59, 0.05);
      --radius: 24px;
      --max: 1120px;
    }
    *, *::before, *::after { box-sizing: border-box; }
    html { scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--navy);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, "Noto Sans", "Liberation Sans", sans-serif;
      font-size: 16px;
      line-height: 1.7;
      -webkit-font-smoothing: antialiased;
    }
    img { display: block; max-width: 100%; }
    a { color: inherit; }
    p, h1, h2, h3 { margin: 0; }
    ul { margin: 0; padding: 0; list-style: none; }
    section { scroll-margin-top: 88px; }
    :focus-visible { outline: 3px solid var(--yellow); outline-offset: 3px; }

    .topbar {
      position: sticky;
      top: 0;
      z-index: 50;
      background: rgba(255, 255, 255, 0.92);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border-bottom: 1px solid var(--line);
    }
    .topbar-inner {
      max-width: var(--max);
      margin: 0 auto;
      padding: 13px 24px;
      display: flex;
      align-items: center;
      gap: 22px;
    }
    .brand {
      font-size: 16px;
      font-weight: 800;
      letter-spacing: -0.01em;
      text-decoration: none;
      max-width: 34vw;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .brand-mark {
      display: inline-block;
      width: 10px;
      height: 10px;
      margin-right: 9px;
      border-radius: 50%;
      background: var(--yellow);
      box-shadow: 0 0 0 5px rgba(246, 196, 69, 0.2);
      vertical-align: 1px;
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 22px;
      margin-left: auto;
      flex-wrap: wrap;
    }
    .nav-links a {
      font-size: 14px;
      font-weight: 600;
      color: var(--muted);
      text-decoration: none;
      white-space: nowrap;
    }
    .nav-links a:hover { color: var(--navy); }
    .topbar-actions { display: flex; align-items: center; gap: 10px; }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 44px;
      padding: 10px 20px;
      border-radius: 999px;
      font-size: 14px;
      font-weight: 700;
      line-height: 1.2;
      text-align: center;
      text-decoration: none;
      border: 1px solid transparent;
      transition: transform 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
    }
    .btn:hover { transform: translateY(-1px); }
    .btn-primary { background: var(--yellow); color: var(--navy); box-shadow: 0 8px 18px rgba(246, 196, 69, 0.32); }
    .btn-secondary { background: #FFFFFF; color: var(--navy); border-color: var(--line); box-shadow: var(--shadow-soft); }
    .btn-cv { background: var(--navy); color: #FFFFFF; min-height: 40px; padding: 8px 17px; }
    .btn-small { min-height: 38px; padding: 8px 16px; font-size: 13px; }
    .mobile-menu { display: none; position: relative; }
    .menu-button {
      list-style: none;
      width: 42px;
      height: 42px;
      display: grid;
      place-items: center;
      border-radius: 12px;
      border: 1px solid var(--line);
      background: #FFFFFF;
      cursor: pointer;
    }
    .menu-button::-webkit-details-marker { display: none; }
    .menu-button svg { width: 21px; height: 21px; }
    .mobile-nav {
      position: absolute;
      right: 0;
      top: calc(100% + 12px);
      min-width: 210px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      background: #FFFFFF;
      border: 1px solid var(--line);
      border-radius: 18px;
      box-shadow: var(--shadow);
    }
    .mobile-nav a {
      padding: 10px 12px;
      border-radius: 10px;
      color: var(--navy);
      text-decoration: none;
      font-size: 14px;
      font-weight: 600;
    }
    .mobile-nav a:hover { background: var(--cream); }
    .mobile-nav .btn-cv { color: #FFFFFF; margin-top: 6px; }

    .page { max-width: var(--max); margin: 0 auto; padding: 0 24px 80px; }
    .hero {
      display: grid;
      grid-template-columns: minmax(0, 1.15fr) minmax(280px, 0.85fr);
      align-items: center;
      gap: 52px;
      padding: 78px 0 66px;
    }
    .hero-copy { min-width: 0; }
    .availability {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      padding: 8px 15px;
      margin-bottom: 24px;
      border-radius: 999px;
      background: var(--cream-deep);
      color: var(--yellow-ink);
      font-size: 13px;
      font-weight: 800;
      letter-spacing: 0.01em;
    }
    .availability-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--yellow);
      box-shadow: 0 0 0 4px rgba(246, 196, 69, 0.22);
    }
    .hero-name {
      font-size: clamp(42px, 6.8vw, 86px);
      line-height: 0.98;
      letter-spacing: -0.045em;
      font-weight: 800;
      overflow-wrap: anywhere;
      text-wrap: balance;
    }
    .hero-headline {
      margin-top: 20px;
      font-size: clamp(20px, 2.6vw, 30px);
      line-height: 1.35;
      font-weight: 600;
      color: var(--navy);
      max-width: 720px;
      overflow-wrap: anywhere;
    }
    .hero-intro {
      margin-top: 16px;
      font-size: 17px;
      line-height: 1.85;
      color: var(--muted);
      max-width: 660px;
      white-space: pre-line;
    }
    .hero-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 30px; }
    .social-row { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 28px; }
    .social-link {
      width: 44px;
      height: 44px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 14px;
      background: #FFFFFF;
      border: 1px solid var(--line);
      color: var(--navy);
      box-shadow: var(--shadow-soft);
      text-decoration: none;
      transition: transform 0.18s ease, border-color 0.18s ease;
    }
    a.social-link:hover { transform: translateY(-2px); border-color: var(--yellow); }
    .social-link svg { width: 21px; height: 21px; }
    .social-text {
      max-width: 38px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
    }
    .hero-visual { min-height: 430px; display: grid; place-items: center; position: relative; }
    .soft-shape {
      position: absolute;
      width: min(100%, 430px);
      aspect-ratio: 1;
      border-radius: 58% 42% 47% 53% / 45% 55% 45% 55%;
      background: linear-gradient(145deg, var(--cream-deep), #FFF7DE 62%, #FFE9A8);
      transform: rotate(-8deg);
    }
    .photo-frame {
      position: relative;
      width: min(74%, 340px);
      aspect-ratio: 1;
      overflow: hidden;
      display: grid;
      place-items: center;
      background: #FFFFFF;
      border: 8px solid rgba(255, 255, 255, 0.82);
      border-radius: 44% 56% 52% 48% / 50% 44% 56% 50%;
      box-shadow: 0 20px 46px rgba(19, 36, 59, 0.14);
    }
    .photo-frame img { width: 100%; height: 100%; object-fit: cover; }
    .photo-initials {
      font-size: clamp(48px, 8vw, 84px);
      font-weight: 800;
      letter-spacing: -0.04em;
      color: var(--yellow-ink);
    }

    .section {
      background: var(--cream);
      border: 1px solid #F0E7D2;
      border-radius: 32px;
      padding: 44px;
      margin-bottom: 24px;
      box-shadow: var(--shadow-soft);
    }
    .section.is-white { background: #FFFFFF; border-color: var(--line); }
    .section-head { margin-bottom: 30px; }
    .section-kicker {
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: var(--yellow-ink);
      margin-bottom: 8px;
    }
    .section-title {
      font-size: clamp(28px, 3.5vw, 40px);
      line-height: 1.1;
      letter-spacing: -0.03em;
      font-weight: 800;
    }
    .about-grid { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(280px, 0.95fr); gap: 38px; align-items: start; }
    .about-text { font-size: 18px; line-height: 1.95; color: #384A61; white-space: pre-line; }
    .info-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .info-card {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      min-width: 0;
      padding: 15px;
      background: #FFFFFF;
      border: 1px solid var(--line);
      border-radius: 18px;
      box-shadow: 0 5px 14px rgba(19, 36, 59, 0.04);
      text-decoration: none;
    }
    a.info-card:hover { border-color: var(--yellow); }
    .info-icon {
      flex: 0 0 auto;
      width: 34px;
      height: 34px;
      display: grid;
      place-items: center;
      border-radius: 11px;
      background: var(--cream-deep);
      color: var(--yellow-ink);
    }
    .info-icon svg { width: 18px; height: 18px; }
    .info-copy { min-width: 0; display: flex; flex-direction: column; }
    .info-label { font-size: 11px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); }
    .info-value { font-size: 14px; font-weight: 650; color: var(--navy); overflow-wrap: anywhere; }

    .skills-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 14px; }
    .skill-card {
      min-height: 108px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 14px;
      padding: 20px;
      background: #FFFFFF;
      border: 1px solid var(--line);
      border-radius: 20px;
      box-shadow: 0 5px 14px rgba(19, 36, 59, 0.04);
      min-width: 0;
    }
    .skill-icon { width: 30px; height: 30px; color: var(--yellow-ink); }
    .skill-icon svg { width: 100%; height: 100%; }
    .skill-name { font-size: 15px; font-weight: 750; line-height: 1.4; overflow-wrap: anywhere; }

    .projects-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px; }
    .project-card {
      display: flex;
      flex-direction: column;
      min-width: 0;
      overflow: hidden;
      background: #FFFFFF;
      border: 1px solid var(--line);
      border-radius: 26px;
      box-shadow: var(--shadow);
    }
    .project-shot { aspect-ratio: 16 / 9; background: var(--cream-deep); overflow: hidden; }
    .project-shot img { width: 100%; height: 100%; object-fit: cover; }
    .project-body { padding: 24px; display: flex; flex-direction: column; gap: 12px; flex: 1; min-width: 0; }
    .project-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
    .project-index {
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.12em;
      color: var(--yellow-ink);
      padding-top: 4px;
    }
    .project-tags { display: flex; flex-wrap: wrap; gap: 7px; justify-content: flex-end; }
    .tag {
      padding: 5px 10px;
      border-radius: 999px;
      background: var(--cream);
      border: 1px solid #F0E7D2;
      font-size: 12px;
      font-weight: 700;
      color: #6A5A2E;
      overflow-wrap: anywhere;
    }
    .project-name { font-size: 22px; line-height: 1.3; letter-spacing: -0.02em; font-weight: 800; overflow-wrap: anywhere; }
    .project-desc { font-size: 15px; line-height: 1.8; color: var(--muted); white-space: pre-line; }
    .project-points { display: flex; flex-direction: column; gap: 8px; }
    .project-points li { position: relative; padding-left: 18px; font-size: 14px; line-height: 1.65; color: #384A61; overflow-wrap: anywhere; }
    .project-points li::before {
      content: "";
      position: absolute;
      left: 2px;
      top: 10px;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--yellow);
    }
    .project-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: auto; padding-top: 6px; }

    .learning-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px; }
    .learning-col { min-width: 0; }
    .learning-title { font-size: 18px; font-weight: 800; margin-bottom: 14px; }
    .mini-list { display: flex; flex-direction: column; gap: 12px; }
    .mini-card {
      padding: 20px;
      background: #FFFFFF;
      border: 1px solid var(--line);
      border-radius: 20px;
      box-shadow: 0 5px 14px rgba(19, 36, 59, 0.04);
      min-width: 0;
    }
    .mini-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 14px; flex-wrap: wrap; }
    .mini-title { font-size: 17px; line-height: 1.35; font-weight: 800; overflow-wrap: anywhere; }
    .mini-date { font-size: 12px; font-weight: 700; color: var(--muted); white-space: nowrap; }
    .mini-school { margin-top: 5px; font-size: 14px; color: var(--muted); overflow-wrap: anywhere; }
    .mini-gpa {
      display: inline-block;
      margin-top: 12px;
      padding: 5px 11px;
      border-radius: 999px;
      background: var(--cream-deep);
      color: var(--yellow-ink);
      font-size: 12px;
      font-weight: 800;
    }
    .mini-desc { margin-top: 12px; font-size: 14px; line-height: 1.75; color: #51627A; white-space: pre-line; }

    .contact-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 28px;
      padding: 42px;
      border-radius: 32px;
      background: linear-gradient(135deg, #FFF0BF 0%, #FFE29A 100%);
      box-shadow: var(--shadow);
      overflow: hidden;
    }
    .contact-copy { min-width: 0; }
    .contact-kicker { font-size: 12px; font-weight: 800; letter-spacing: 0.15em; text-transform: uppercase; color: var(--yellow-ink); margin-bottom: 8px; }
    .contact-title { font-size: clamp(28px, 4vw, 44px); line-height: 1.1; letter-spacing: -0.03em; font-weight: 800; }
    .contact-detail { margin-top: 10px; font-size: 15px; color: #6A5626; overflow-wrap: anywhere; }
    .contact-actions { display: flex; flex-wrap: wrap; gap: 12px; }
    .btn-dark { background: var(--navy); color: #FFFFFF; }
    .btn-outline { background: rgba(255, 255, 255, 0.65); border-color: rgba(19, 36, 59, 0.18); color: var(--navy); }

    @media (max-width: 960px) {
      .hero { grid-template-columns: 1fr; gap: 28px; padding: 56px 0 48px; }
      .hero-visual { min-height: 340px; }
      .about-grid { grid-template-columns: 1fr; gap: 26px; }
      .projects-grid, .learning-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 760px) {
      .topbar-inner { padding: 11px 16px; gap: 12px; }
      .brand { max-width: 46vw; font-size: 15px; }
      .nav-links { display: none; }
      .mobile-menu { display: block; margin-left: auto; }
      .topbar-actions { gap: 8px; }
      .page { padding: 0 16px 56px; }
      .hero { padding: 44px 0 36px; }
      .hero-name { font-size: clamp(38px, 12vw, 58px); }
      .hero-visual { min-height: 300px; }
      .soft-shape { width: min(100%, 340px); }
      .photo-frame { width: min(76%, 280px); border-width: 6px; }
      .section { padding: 28px 20px; border-radius: 24px; }
      .info-grid { grid-template-columns: 1fr; }
      .project-body { padding: 20px; }
      .contact-banner { padding: 28px 22px; flex-direction: column; align-items: flex-start; }
      .contact-actions { width: 100%; }
      .contact-actions .btn { flex: 1 1 160px; }
    }
    @media (max-width: 420px) {
      .topbar-actions .btn-cv { display: none; }
      .brand { max-width: 54vw; }
      .hero-actions .btn { flex: 1 1 140px; }
      .project-tags { justify-content: flex-start; }
    }
    @media (prefers-reduced-motion: reduce) {
      html { scroll-behavior: auto; }
      .btn, .social-link { transition: none; }
    }
  </style>
  ${m.head}
</head>
<body>
  <header class="topbar" id="top">
    <div class="topbar-inner">
      <a class="brand" href="#top"><span class="brand-mark" aria-hidden="true"></span>${esc(name || 'Portfolio')}</a>
      ${navHtml}
      <div class="topbar-actions">
        ${cvButtonHtml}
        ${mobileMenuHtml}
      </div>
    </div>
  </header>

  <main class="page">
    ${showHero ? `
    <section class="hero" id="hero">
      <div class="hero-copy">
        ${has(availability) ? `<span class="availability"><span class="availability-dot" aria-hidden="true"></span>${esc(availability)}</span>` : ''}
        ${has(name) ? `<h1 class="hero-name">${esc(name)}</h1>` : ''}
        ${has(headline) ? `<p class="hero-headline">${esc(headline)}</p>` : ''}
        ${has(intro) ? `<p class="hero-intro">${esc(intro)}</p>` : ''}
        ${heroButtons.length ? `<div class="hero-actions">${heroButtons.map(heroButtonHtml).join('')}</div>` : ''}
        ${socials.length ? `<div class="social-row">${socials.map(socialHtml).join('')}</div>` : ''}
      </div>
      ${has(photo) || has(name) ? `
      <div class="hero-visual" aria-hidden="${has(photo) ? 'false' : 'true'}">
        <div class="soft-shape"></div>
        <div class="photo-frame">
          ${has(photo)
            ? `<img src="${esc(photo)}" alt="Photo of ${esc(name)}">`
            : `<span class="photo-initials">${esc(initials(name))}</span>`}
        </div>
      </div>` : ''}
    </section>` : ''}

    ${showAbout ? `
    <section class="section" id="about">
      ${heading('About', 'A little about me')}
      <div class="about-grid">
        ${has(about) ? `<p class="about-text">${esc(about)}</p>` : '<div></div>'}
        ${infoCards.length ? `<div class="info-grid">${infoCards.map(infoCardHtml).join('')}</div>` : ''}
      </div>
      ${has(clientsText) ? `<p class="about-text" style="margin-top:18px">${esc(clientsText)}</p>` : ''}
      ${logos.length ? `<div class="client-logos">${logos.map(l => l.image ? `<div class="client-logo"><img src="${esc(l.image)}" alt="${esc(l.name)}"></div>` : `<div class="client-logo"><span class="info-value">${esc(l.name)}</span></div>`).join('')}</div>` : ''}
    </section>` : ''}

    ${showSkills ? `
    <section class="section is-white" id="skills">
      ${heading('Skills', 'What I work with')}
      <div class="skills-grid">
        ${skills.map(skill => {
          const icon = skillIcon(skill);
          return `<article class="skill-card">${icon ? `<span class="skill-icon">${icon}</span>` : ''}<span class="skill-name">${esc(skill)}</span></article>`;
        }).join('')}
      </div>
    </section>` : ''}

    ${showExperience ? `
    <section class="section" id="experience">
      ${heading('Experience', 'Where I have worked')}
      <div class="mini-list">
        ${experience.map(x => `<article class="mini-card"><div class="mini-top"><h3 class="mini-title">${esc(joinParts([x.role, x.company], ' · '))}</h3>${(x.start || x.end) ? `<span class="mini-date">${esc(joinParts([x.start, x.end], ' – '))}</span>` : ''}</div>${x.points.length ? `<ul class="project-points" style="margin-top:12px">${x.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}</article>`).join('')}
      </div>
    </section>` : ''}

    ${showProjects ? `
    <section class="section" id="projects">
      ${heading('Projects', 'Selected work')}
      <div class="projects-grid">
        ${projects.map(projectHtml).join('')}
      </div>
    </section>` : ''}

    ${showServices ? `
    <section class="section is-white" id="services">
      ${heading('Services', 'What I can do for you')}
      <div class="info-grid">
        ${services.map(s => `<div class="info-card"><span class="info-copy"><span class="info-label">${esc(s.title || 'Service')}</span><span class="info-value">${esc(joinParts([s.subtitle, s.price], ' · '))}</span>${s.description ? `<span class="mini-desc" style="margin-top:6px">${esc(s.description)}</span>` : ''}</span></div>`).join('')}
      </div>
    </section>` : ''}

    ${showStats ? `
    <section class="section" id="stats">
      ${heading('Numbers', 'A quick snapshot')}
      <div class="info-grid">
        ${stats.map(s => `<div class="info-card"><span class="info-copy"><span class="info-label">${esc(s.label)}</span><span class="info-value" style="font-size:24px" data-count="${esc(s.value)}">${esc(s.value)}</span></span></div>`).join('')}
      </div>
    </section>` : ''}

    ${showLearning ? `
    <section class="section is-white" id="learning">
      ${heading('Background', 'Learning & credentials')}
      <div class="learning-grid">
        ${education.length ? `
        <div class="learning-col" id="education">
          <h3 class="learning-title">Education</h3>
          <div class="mini-list">${education.map(item => entryHtml(item, true)).join('')}</div>
        </div>` : ''}
        ${certificates.length ? `
        <div class="learning-col" id="certificates">
          <h3 class="learning-title">Certificates</h3>
          <div class="mini-list">${certificates.map(item => entryHtml(item, false)).join('')}</div>
        </div>` : ''}
        ${languages.length ? `
        <div class="learning-col" id="languages">
          <h3 class="learning-title">Languages</h3>
          <div class="mini-list">${languages.map(x => `<article class="mini-card"><div class="mini-top"><h3 class="mini-title">${esc(x.name)}</h3></div>${x.level ? `<p class="mini-school">${esc(x.level)}</p>` : ''}</article>`).join('')}</div>
        </div>` : ''}
      </div>
    </section>` : ''}

    ${showContact ? `
    <section class="contact-banner" id="contact">
      <div class="contact-copy">
        <p class="contact-kicker">Contact</p>
        <h2 class="contact-title">Let's stay in touch</h2>
        ${(email || phone || location) ? `<p class="contact-detail">${esc([email, phone, location].filter(Boolean).join(' · '))}</p>` : ''}
      </div>
      <div class="contact-actions">${contactActions.join('')}</div>
    </section>` : ''}
  </main>
  ${motionScript}
</body>
</html>`;
  }

  window.PortfolioTemplates.sunny = {
    name: 'Sunny',
    description: 'Warm yellow accents, cream cards, and a soft photo shape.',
    render: render
  };
})();
