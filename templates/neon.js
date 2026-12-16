/* ===========================================
   Portfolio Maker - Neon Template
   Plain JavaScript, no dependencies.
   =========================================== */
(window.PortfolioTemplates = window.PortfolioTemplates || {}).neon = {
  render: function render(data, options) {
    const d = data || {};
    const esc = (value) => String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
    const has = (v) => String(v ?? '').trim().length > 0;
    const safeHref = (url) => {
      const raw = String(url || '').trim();
      if (/^(https?:\/\/|mailto:|tel:)/i.test(raw)) return raw;
      return '';
    };
    const safeDataUrl = (value, allowedTypes) => {
      const raw = String(value || '').trim();
      if (!/^data:/i.test(raw)) return '';
      const match = raw.match(/^data:([^;,]+)(?:;[^,]*)?,/i);
      if (!match) return '';
      const type = match[1].toLowerCase();
      const allowed = Array.isArray(allowedTypes) ? allowedTypes.map(t => String(t).toLowerCase()) : [];
      return allowed.includes(type) ? raw : '';
    };
    const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
    const CV_TYPES = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

    // Build data values
    let name = '';
    let position = '';
    let headline = '';
    let intro = '';
    let about = '';
    let availability = '';
    let photo = '';
    let cvHref = '';
    let cvName = 'cv';
    let email = '';
    let phone = '';
    let website = '';
    let socials = [];
    let skills = [];
    let skillNames = [];
    let education = [];
    let certificates = [];
    let projects = [];
    let stats = [];
    let logos = [];
    let clientsText = '';
    let heroButtons = [];

    // name / position / headline
    name = d.name && typeof d.name === 'string' ? d.name.trim() : (d.handle || '');
    position = d.position && typeof d.position === 'string' ? d.position.trim() : '';
    headline = d.headline && typeof d.headline === 'string' ? d.headline.trim() : position;

    // intro / about
    intro = d.intro && typeof d.intro === 'string' ? d.intro.trim() : '';
    about = d.about && typeof d.about === 'string' ? d.about.trim() : '';

    // availability
    availability = d.availability && typeof d.availability === 'string' ? d.availability.trim() : '';
    const showAvailable = availability ? true : !!d.available;

    // photo
    photo = d.photo && typeof d.photo === 'string' ? d.photo : '';

    // CV
    let cvData = '';
    let cvDataObj = null;
    if (d.cv && typeof d.cv === 'object') {
      cvDataObj = d.cv;
    } else if (d.cvFile && typeof d.cvFile === 'object') {
      cvDataObj = d.cvFile;
    } else if (d.cvObject && typeof d.cvObject === 'object') {
      cvDataObj = d.cvObject;
    }
    if (cvDataObj) {
      cvData = cvDataObj.data || '';
      cvName = cvDataObj.name || 'cv';
      if (cvData && cvDataObj.included) {
        if (cvData.startsWith('data:')) {
          cvHref = cvData;
        }
      }
    }
    if (!cvHref && d.cv && typeof d.cv === 'string') {
      if (d.cv.startsWith('data:')) {
        cvHref = d.cv;
      }
    }

    // socials
    let socialsObj = null;
    if (d.socials && typeof d.socials === 'object' && !Array.isArray(d.socials)) {
      socialsObj = d.socials;
    }
    let socialsRaw = [];
    if (d.socialsList && Array.isArray(d.socialsList)) {
      socialsRaw = d.socialsList;
    } else if (d.socialLinks && Array.isArray(d.socialLinks)) {
      socialsRaw = d.socialLinks;
    } else if (socialsObj) {
      socialsRaw = [ { label: 'LinkedIn', url: socialsObj.linkedin || '' },
                     { label: 'GitHub', url: socialsObj.github || '' },
                     { label: 'Instagram', url: socialsObj.instagram || '' },
                     { label: 'Telegram', url: socialsObj.telegram || '' },
                     { label: 'Website', url: socialsObj.website || '' } ];
    }
    socials = [];
    for (let i = 0; i < socialsRaw.length; i++) {
      const s = socialsRaw[i];
      if (!s) continue;
      const label = (s.label && typeof s.label === 'string') ? s.label.trim() : '';
      const url = (s.url && typeof s.url === 'string') ? s.url.trim() : '';
      if (!label && !url) continue;
      if (/^(https?:\/\/|mailto:|tel:)/i.test(url) || url) {
        socials.push({ label: label || '', url: url || '' });
      }
    }

    // skills
    let rawSkills = [];
    if (d.skills && Array.isArray(d.skills)) {
      rawSkills = d.skills;
    } else if (d.skillNames && Array.isArray(d.skillNames)) {
      rawSkills = d.skillNames;
    } else if (d.skillsList && Array.isArray(d.skillsList)) {
      rawSkills = d.skillsList;
    }
    skills = [];
    skillNames = [];
    for (let i = 0; i < rawSkills.length; i++) {
      const s = rawSkills[i];
      let name = '';
      let level = null;
      if (s && typeof s === 'object') {
        name = (s.name && typeof s.name === 'string') ? s.name.trim() : '';
        level = (s.level != null) ? (Number(s.level) || null) : null;
      } else if (typeof s === 'string') {
        name = s.trim();
      }
      if (name) {
        skills.push({ name: name, level: level });
        skillNames.push(name);
      }
    }

    // contact
    if (d.contact && typeof d.contact === 'object') {
      email = (d.contact.email && typeof d.contact.email === 'string') ? d.contact.email.trim() : '';
      phone = (d.contact.phone && typeof d.contact.phone === 'string') ? d.contact.phone.trim() : '';
    }
    website = (d.contact && d.contact.website && typeof d.contact.website === 'string') ? d.contact.website.trim() : '';
    if (!website && socialsObj && socialsObj.website) {
      website = socialsObj.website.trim();
    }
    const address = (d.contact && d.contact.address && typeof d.contact.address === 'string') ? d.contact.address.trim() : '';
    const addressVisible = !!(d.contact && d.contact.addressVisible);

    // location
    location = (d.location && typeof d.location === 'string') ? d.location.trim() : '';

    // position fallback
    if (!position && d.roles && Array.isArray(d.roles) && d.roles.length > 0) {
      position = d.roles[0];
    }

    // available
    available = !!(d.available);

    // all education
    let allEdu = [];
    if (d.education && Array.isArray(d.education)) {
      allEdu = d.education;
    }
    education = [];
    certificates = [];
    for (let i = 0; i < allEdu.length; i++) {
      const x = allEdu[i];
      if (!x) continue;
      const school = (x.school && typeof x.school === 'string') ? x.school.trim() : '';
      const degree = (x.degree && typeof x.degree === 'string') ? x.degree.trim() : '';
      const start = (x.start && typeof x.start === 'string') ? x.start.trim() : '';
      const end = (x.end && typeof x.end === 'string') ? x.end.trim() : '';
      const grade = (x.grade && typeof x.grade === 'string') ? x.grade.trim() : (x.gpa && typeof x.gpa === 'string') ? x.gpa.trim() : '';
      const kind = (x.kind && typeof x.kind === 'string') ? x.kind.toLowerCase() : '';
      if (school || degree || start || end || grade) {
        const entry = { school, degree, start, end, grade };
        if (kind === 'certificate') {
          certificates.push(entry);
        } else {
          education.push(entry);
        }
      }
    }

    // projects
    let rawProjects = [];
    if (d.projects && Array.isArray(d.projects)) {
      rawProjects = d.projects;
    }
    projects = [];
    for (let i = 0; i < rawProjects.length; i++) {
      const p = rawProjects[i];
      if (!p) continue;
      const pname = (p.name && typeof p.name === 'string') ? p.name.trim() : (p.title && typeof p.title === 'string') ? p.title.trim() : '';
      const pdescription = (p.description && typeof p.description === 'string') ? p.description.trim() : '';
      const plink = (p.link && typeof p.link === 'string') ? p.link.trim() : (p.demo && typeof p.demo === 'string') ? p.demo.trim() : '';
      const pcodeLink = (p.codeLink && typeof p.codeLink === 'string') ? p.codeLink.trim() : (p.code && typeof p.code === 'string') ? p.code.trim() : '';
      const pimage = p.image && typeof p.image === 'string' ? p.image : safeDataUrl(p.image, IMAGE_TYPES);
      const ptags = p.tags && Array.isArray(p.tags) ? p.tags.filter(t => typeof t === 'string' && t.trim()).map(t => t.trim()) : [];
      const pcategory = (p.category && typeof p.category === 'string') ? p.category.trim() : '';
      const pyear = (p.year && typeof p.year === 'string') ? p.year.trim() : '';
      const points = p.points && Array.isArray(p.points) ? p.points.filter(t => typeof t === 'string' && t.trim()).map(t => t.trim()) : [];
      if (pname || pdescription || plink || pimage || pcodeLink || pyear || pcategory || ptags.length > 0 || points.length > 0) {
        projects.push({ name: pname, description: pdescription, link: plink, codeLink: pcodeLink, image: pimage, category: pcategory, year: pyear, tags: ptags, points: points });
      }
    }

    // stats
    let rawStats = [];
    if (d.stats && Array.isArray(d.stats)) {
      rawStats = d.stats;
    }
    stats = [];
    for (let i = 0; i < rawStats.length; i++) {
      const x = rawStats[i];
      if (!x) continue;
      const value = (x.value && typeof x.value === 'string') ? x.value.trim() : '';
      const label = (x.label && typeof x.label === 'string') ? x.label.trim() : '';
      if (value && label) {
        stats.push({ value, label });
      }
    }

    // logos
    let rawLogos = [];
    if (d.logos && Array.isArray(d.logos)) {
      rawLogos = d.logos;
    } else if (d.clientLogos && Array.isArray(d.clientLogos)) {
      rawLogos = d.clientLogos;
    }
    logos = [];
    for (let i = 0; i < rawLogos.length; i++) {
      const x = rawLogos[i];
      if (!x) continue;
      const lname = (x.name && typeof x.name === 'string') ? x.name.trim() : '';
      const limage = x.image && typeof x.image === 'string' ? x.image : safeDataUrl(x.image, IMAGE_TYPES);
      if (lname || limage) {
        logos.push({ name: lname, image: limage });
      }
    }

    // clientsText
    clientsText = (d.clientsText && typeof d.clientsText === 'string') ? d.clientsText.trim() : '';

    // hero buttons
    if (d.heroButtons && Array.isArray(d.heroButtons)) {
      heroButtons = [];
      for (let i = 0; i < d.heroButtons.length; i++) {
        const b = d.heroButtons[i];
        if (b && typeof b === 'object') {
          const label = (b.label && typeof b.label === 'string') ? b.label.trim() : '';
          const url = (b.url && typeof b.url === 'string') ? b.url.trim() : '';
          if (label && url) {
            heroButtons.push({ label, url });
          }
        }
      }
      if (heroButtons.length > 2) heroButtons.length = 2;
    }

    // determine visible sections
    const showHero = name || headline || intro || showAvailable || photo || socials.length > 0 || cvHref;
    const showAbout = about || clientsText;
    const showSkills = skills.length > 0;
    const showProjects = projects.length > 0;
    const showEducation = education.length > 0 || certificates.length > 0;
    const showContact = email || socials.length > 0 || (phone && !showAvailable);

    // build navigation
    let navHtml = '';
    if (showAbout) navHtml += '<a href="#about">About</a>';
    if (showSkills) navHtml += '<a href="#skills">Skills</a>';
    if (showProjects) navHtml += '<a href="#projects">Projects</a>';
    if (showEducation) navHtml += '<a href="#education">Education</a>';
    if (certificates.length) navHtml += '<a href="#certificates">Certificates</a>';
    if (showContact) navHtml += '<a href="#contact">Contact</a>';

    // build CV button
    let cvButton = '';
    if (cvHref) {
      cvButton = '<a class="btn btn-cv" href="' + esc(cvHref) + '" download="' + esc(cvName) + '">Download CV</a>';
    }

    // build email link
    let emailLink = '';
    if (email) {
      emailLink = '<a class="btn btn-dark" href="mailto:' + esc(email) + '">Send Email</a>';
    }

    // build phone link
    let phoneLink = '';
    if (phone) {
      const tel = phone.replace(/[^\d+]/g, '');
      phoneLink = '<a class="btn btn-outline" href="tel:' + tel + '">Phone</a>';
    }

    // build website link
    let websiteLink = '';
    const safeWebsiteHref = safeHref(website);
    if (safeWebsiteHref) {
      websiteLink = '<a class="btn btn-outline" href="' + safeWebsiteHref + '" target="_blank" rel="noopener noreferrer">Website</a>';
    }

    // build social links for contact section
    let socialLinksHtml = '';
    if (socials.length > 0) {
      socialLinksHtml = '<div class="social-row">';
      for (let i = 0; i < socials.length; i++) {
        const s = socials[i];
        const href = safeHref(s.url);
        if (href) {
          socialLinksHtml += '<a class="social-link" href="' + href + '" target="_blank" rel="noopener noreferrer">';
          socialLinksHtml += '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 7h16M4 12h16M4 17h16"></path></svg>';
          socialLinksHtml += esc(s.label || 'Social') + '</a>';
        }
      }
      socialLinksHtml += '</div>';
    }

    // build skills tags
    let skillsHtml = '';
    if (skills.length > 0) {
      skillsHtml = '<div>';
      for (let i = 0; i < skills.length; i++) {
        skillsHtml += '<span class="skill-tag">' + esc(skills[i].name) + '</span>';
      }
      skillsHtml += '</div>';
    }

    // build education HTML
    let eduHtml = '';
    if (education.length > 0) {
      eduHtml += '<h3>Education</h3>';
      for (let i = 0; i < education.length; i++) {
        const e = education[i];
        eduHtml += '<div>';
        if (e.school) eduHtml += '<div>' + esc(e.school) + '</div>';
        if (e.degree) eduHtml += '<div>' + esc(e.degree) + '</div>';
        if (e.start || e.end) eduHtml += '<div>' + esc(e.start || '') + ' ' + esc(e.end || '') + '</div>';
        if (e.grade) eduHtml += '<div>Grade: ' + esc(e.grade) + '</div>';
        eduHtml += '</div>';
      }
    }
    if (certificates.length > 0) {
      eduHtml += '<h3>Certificates</h3>';
      for (let i = 0; i < certificates.length; i++) {
        const c = certificates[i];
        eduHtml += '<div class="cert-card">';
        if (c.title) eduHtml += '<div class="cert-title">' + esc(c.title) + '</div>';
        if (c.issuer) eduHtml += '<div class="cert-issuer">' + esc(c.issuer) + '</div>';
        if (c.year) eduHtml += '<div class="cert-year">' + esc(c.year) + '</div>';
        if (c.description) eduHtml += '<div class="cert-desc">' + esc(c.description) + '</div>';
        eduHtml += '</div>';
      }
    }

    // build projects HTML
    let projectsHtml = '';
    if (projects.length > 0) {
      projectsHtml += '<h2>Projects</h2>';
      for (let i = 0; i < projects.length; i++) {
        const p = projects[i];
        projectsHtml += '<div class="proj-item">';
        projectsHtml += '<div class="proj-name">' + esc(p.name) + '</div>';
        if (p.description) projectsHtml += '<div class="proj-desc">' + esc(p.description) + '</div>';
        if (p.image) projectsHtml += '<div class="proj-img"><img src="' + p.image + '" alt="Project"></div>';
        if (p.tags && p.tags.length > 0) {
          projectsHtml += '<div class="proj-tags">';
          for (let j = 0; j < p.tags.length; j++) {
            projectsHtml += '<span class="proj-tag">' + esc(p.tags[j]) + '</span>';
          }
          projectsHtml += '</div>';
        }
        if (p.link) projectsHtml += '<a class="btn btn-secondary" href="' + esc(p.link) + '">View Demo</a>';
        if (p.codeLink) projectsHtml += '<a class="btn btn-secondary" href="' + esc(p.codeLink) + '">View Code</a>';
        if (p.year) projectsHtml += '<span>Year: ' + esc(p.year) + '</span>';
        if (p.category) projectsHtml += '<span>Category: ' + esc(p.category) + '</span>';
        if (p.points && p.points.length > 0) {
          projectsHtml += '<div class="proj-points">';
          for (let j = 0; j < p.points.length; j++) {
            projectsHtml += '<span>• ' + esc(p.points[j]) + '</span>';
          }
          projectsHtml += '</div>';
        }
        projectsHtml += '</div>';
      }
    }

    // build stats HTML
    let statsHtml = '';
    if (stats.length > 0) {
      statsHtml += '<div class="stat-line">';
      for (let i = 0; i < stats.length; i++) {
        statsHtml += '<span class="stat-value">' + esc(stats[i].value) + '</span> <span>' + esc(stats[i].label) + '</span>';
      }
      statsHtml += '</div>';
    }

    // build logos HTML
    let logosHtml = '';
    if (logos.length > 0) {
      logosHtml += '<div class="client-logos">';
      for (let i = 0; i < logos.length; i++) {
        const l = logos[i];
        logosHtml += '<img src="' + (l.image || '') + '" alt="' + esc(l.name) + '" width="80">';
      }
      logosHtml += '</div>';
    }

    // build about text
    let aboutHtml = '';
    if (about) {
      aboutHtml += '<p style="font-size: 13px; line-height: 1.5; color: var(--muted);">' + esc(about) + '</p>';
    }
    if (clientsText) {
      aboutHtml += '<p style="font-size: 12px; color: var(--muted); margin-top: 6px;">' + esc(clientsText) + '</p>';
    }

    // build contact HTML
    let contactHtml = '';
    if (showContact) {
      contactHtml += '<section id="contact">';
      contactHtml += '<h2>Contact</h2>';
      contactHtml += '<div class="contact-row">';
      if (email) contactHtml += '<div><a class="btn btn-dark" href="mailto:' + esc(email) + '">Send Email</a><span style="margin-left: 6px;">' + esc(email) + '</span></div>';
      if (phone) contactHtml += '<div><a class="btn btn-outline" href="tel:' + tel + '">Phone</a><span style="margin-left: 6px;">' + esc(phone) + '</span></div>';
      if (safeWebsiteHref) contactHtml += '<div><a class="btn btn-outline" href="' + safeWebsiteHref + '" target="_blank" rel="noopener noreferrer">Website</a><span style="margin-left: 6px;">' + esc(website || '') + '</span></div>';
      contactHtml += '</div>';
      contactHtml += socialLinksHtml;
      if (phone && !showAvailable) {
        contactHtml += '<p style="font-size: 11px; color: var(--muted); margin-top: 8px;">Phone: ' + esc(phone) + '</p>';
      }
      contactHtml += '</section>';
    }

    // build full HTML
    const title = (name || 'Portfolio') + (headline ? ' - ' + headline : '');
    const html = '<!DOCTYPE html>' +
      '<html lang="en">' +
      '<head>' +
      '<meta charset="UTF-8">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1.0">' +
      '<title>' + esc(title) + '</title>' +
      (intro ? '<meta name="description" content="' + esc(intro) + '">' : '') +
      '<style>' +
      ':root { --bg: #0a0a0f; --bg-sub: #111118; --neon-cyan: #00FFFD; --neon-pink: #FF2D95; --neon-purple: #9B59B6; --muted: #AAAAAA; --line: #333344; --radius: 12px; --max: 1120px; }' +
      '* { box-sizing: border-box; }' +
      'html { scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }' +
      'body { margin: 0; background: var(--bg); color: var(--neon-cyan); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, "Noto Sans", "Liberation Sans", sans-serif; font-size: 15px; line-height: 1.6; -webkit-font-smoothing: antialiased; overflow-x: hidden; }' +
      'img { display: block; max-width: 100%; }' +
      'a { color: var(--neon-cyan); text-decoration: none; }' +
      'p, h1, h2, h3 { margin: 0; }' +
      'ul { margin: 0; padding: 0; list-style: none; }' +
      'section { scroll-margin-top: 80px; position: relative; }' +
      ':focus-visible { outline: 2px solid var(--neon-cyan); outline-offset: 2px; }' +
      'a:hover { outline: 2px solid var(--neon-pink); }' +
      '.topbar { position: sticky; top: 0; z-index: 99; background: rgba(10, 10, 15, 0.8); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); border-bottom: 1px solid var(--line); }' +
      '.topbar-inner { max-width: var(--max); margin: 0 auto; padding: 14px 20px; display: flex; align-items: center; gap: 18px; }' +
      '.brand { font-size: 15px; font-weight: 700; letter-spacing: -0.02em; text-decoration: none; background: linear-gradient(135deg, var(--neon-cyan), var(--neon-pink)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; max-width: 30vw; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }' +
      '.brand-mark { display: inline-block; width: 8px; height: 8px; margin-right: 7px; border-radius: 50%; background: var(--neon-pink); box-shadow: 0 0 10px var(--neon-pink); vertical-align: 1px; }' +
      '.nav-links { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; margin-left: auto; }' +
      '.nav-links a { font-size: 13px; color: var(--muted); text-decoration: none; white-space: nowrap; position: relative; }' +
      '.nav-links a::after { content: ""; position: absolute; bottom: -4px; left: 0; width: 0; height: 2px; background: var(--neon-cyan); transition: width 0.2s; }' +
      '.nav-links a:hover { color: var(--neon-cyan); }' +
      '.nav-links a:hover::after { width: 100%; }' +
      '.topbar-actions { display: flex; align-items: center; gap: 6px; }' +
      '.btn { display: inline-flex; align-items: center; justify-content: center; gap: 5px; min-height: 36px; padding: 6px 14px; border-radius: 999px; font-size: 12px; font-weight: 700; line-height: 1.1; text-align: center; text-decoration: none; border: 1px solid var(--neon-cyan); background: transparent; color: var(--neon-cyan); transition: all 0.15s; }' +
      '.btn:hover { background: var(--neon-cyan); color: var(--bg); box-shadow: 0 0 20px var(--neon-cyan); }' +
      '.btn-primary { background: var(--neon-pink); border-color: var(--neon-pink); color: var(--bg); }' +
      '.btn-primary:hover { box-shadow: 0 0 30px var(--neon-pink); }' +
      '.btn-cv { background: var(--neon-purple); border-color: var(--neon-purple); color: var(--bg); min-height: 34px; padding: 5px 12px; }' +
      '.btn-small { min-height: 32px; padding: 5px 10px; font-size: 11px; }' +
      '.mobile-menu { display: none; position: relative; }' +
      '.menu-button { list-style: none; width: 36px; height: 36px; display: grid; place-items: center; border-radius: 8px; border: 1px solid var(--line); background: var(--bg-sub); cursor: pointer; }' +
      '.menu-button::-webkit-details-marker { display: none; }' +
      '.menu-button svg { width: 16px; height: 16px; }' +
      '.mobile-nav { position: absolute; right: 0; top: calc(100% + 8px); min-width: 180px; padding: 10px; display: flex; flex-direction: column; gap: 2px; background: var(--bg-sub); border: 1px solid var(--line); border-radius: 10px; box-shadow: 0 0 25px rgba(0, 255, 253, 0.15); }' +
      '.mobile-nav a { padding: 7px 9px; border-radius: 6px; color: var(--neon-cyan); text-decoration: none; font-size: 12px; font-weight: 600; }' +
      '.mobile-nav a:hover { background: var(--neon-cyan); color: var(--bg); }' +
      '.mobile-nav .btn-cv { color: var(--bg); margin-top: 3px; }' +
      '.page { max-width: var(--max); margin: 0 auto; padding: 0 20px 50px; }' +
      '.hero { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) minmax(240px, 0.75fr); align-items: center; gap: 32px; padding: 48px 0 32px; }' +
      '.hero-copy { min-width: 0; }' +
      '.availability { display: inline-flex; align-items: center; gap: 5px; padding: 4px 8px; border-radius: 999px; background: var(--neon-pink); color: var(--bg); font-size: 11px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; margin-bottom: 12px; }' +
      '.hero-name { font-size: clamp(30px, 5vw, 48px); line-height: 0.9; letter-spacing: -0.02em; font-weight: 800; background: linear-gradient(135deg, var(--neon-cyan), var(--neon-pink)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; overflow-wrap: anywhere; text-wrap: balance; }' +
      '.hero-headline { margin-top: 12px; font-size: clamp(16px, 2vw, 20px); line-height: 1.3; font-weight: 600; color: var(--neon-purple); max-width: 500px; }' +
      '.hero-intro { margin-top: 8px; font-size: 13px; line-height: 1.5; color: var(--muted); white-space: pre-line; max-width: 500px; }' +
      '.hero-actions { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 16px; }' +
      '.social-row { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 20px; }' +
      '.social-link { width: 32px; height: 32px; display: inline-flex; align-items: center; justify-content: center; border-radius: 8px; background: var(--bg-sub); border: 1px solid var(--line); color: var(--neon-cyan); box-shadow: 0 0 15px rgba(0, 255, 253, 0.2); text-decoration: none; transition: box-shadow 0.15s, background 0.15s; }' +
      'a.social-link:hover { background: var(--neon-cyan); color: var(--bg); box-shadow: 0 0 30px var(--neon-cyan); }' +
      '.social-link svg { width: 16px; height: 16px; }' +
      '.skill-tag { display: inline-flex; align-items: center; gap: 3px; padding: 3px 6px; background: var(--bg-sub); border: 1px solid var(--line); border-radius: 6px; font-size: 11px; font-weight: 600; color: var(--neon-cyan); white-space: nowrap; }' +
      '.skill-tag-remove { margin-left: 3px; padding: 1px 4px; background: transparent; border: none; color: var(--muted); font-size: 10px; cursor: pointer; }' +
      '.section-divider { height: 1px; background: var(--line); margin: 32px 0; }' +
      '.stat-item { display: grid; grid-template-columns: 1fr auto; gap 12px; font-size: 13px; }' +
      '.stat-value { color: var(--neon-cyan); font-weight: 700; }' +
      '.service-item { margin-bottom: 16px; padding: 12px; background: var(--bg-sub); border-radius: var(--radius); border: 1px solid var(--line); }' +
      '.service-title { font-weight: 600; font-size: 14px; margin-bottom: 6px; display: block; }' +
      '.service-subtitle { font-size: 12px; color: var(--muted); margin-bottom: 4px; display: block; }' +
      '.service-items { margin-top: 4px; font-size: 12px; }' +
      '.service-items span { margin-right: 3px; }' +
      '.stat-line { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px; }' +
      '.cert-item { margin-bottom: 8px; }' +
      '.cert-title { font-weight: 600; font-size: 13px; color: var(--neon-cyan); }' +
      '.cert-issuer { font-size: 11px; color: var(--muted); margin-top: 3px; display: block; }' +
      '.cert-year { font-size: 10px; color: var(--muted); margin-top: 3px; display: block; }' +
      '.cert-desc { font-size: 11px; color: var(--muted); margin-top: 3px; display: block; max-width: 90%; }' +
      '.lang-item { margin-bottom: 10px; }' +
      '.lang-name { font-weight: 600; display: inline-block; min-width: 35%; }' +
      '.lang-level { font-size: 11px; color: var(--muted); margin-left: 3px; }' +
      '.proj-item { margin-bottom: 20px; padding: 16px; background: var(--bg-sub); border-radius: var(--radius); border: 1px solid var(--line); }' +
      '.proj-name { font-weight: 600; font-size: 14px; margin-bottom: 6px; display: block; }' +
      '.proj-desc { font-size: 13px; color: var(--muted); line-height: 1.4; margin-bottom: 8px; }' +
      '.proj-img { margin-bottom: 8px; border-radius: 6px; overflow: hidden; }' +
      '.proj-img img { width: 100%; height: auto; }' +
      '.proj-tags { margin-top: 6px; font-size: 11px; }' +
      '.proj-tag { display: inline-block; padding: 1px 5px; background: var(--neon-purple); border-radius: 4px; font-size: 10px; color: var(--bg); margin-right: 3px; margin-bottom: 3px; }' +
      '.proj-points { margin-top: 6px; font-size: 12px; }' +
      '.proj-point { display: inline-block; margin-right: 4px; }' +
      '.edu-item { margin-bottom: 12px; }' +
      '.edu-school { font-weight: 600; font-size: 13px; margin-bottom: 3px; display: block; }' +
      '.edu-degree { font-size: 12px; color: var(--muted); margin-bottom: 3px; display: block; }' +
      '.edu-period { font-size: 11px; color: var(--muted); display: block; }' +
      '.edu-grade { font-size: 11px; margin-top: 3px; }' +
      '.cert-card { margin-bottom: 8px; padding: 8px; background: var(--bg-sub); border-radius: 6px; border: 1px solid var(--line); }' +
      '.cert-card .cert-title { font-weight: 600; font-size: 13px; color: var(--neon-cyan); }' +
      '.cert-card .cert-issuer { font-size: 11px; color: var(--muted); margin-top: 2px; display: block; }' +
      '.cert-card .cert-year { font-size: 10px; color: var(--muted); margin-top: 2px; display: block; }' +
      '.cert-card .cert-desc { font-size: 11px; color: var(--muted); margin-top: 2px; display: block; }' +
      '.lang-card { margin-bottom: 8px; }' +
      '.lang-card .lang-name { font-weight: 600; display: inline-block; min-width: 40%; }' +
      '.lang-card .lang-level { font-size: 11px; color: var(--muted); margin-left: 3px; }' +
      '.client-logo { margin: 6px 0; text-align: center; }' +
      '.client-logo img { max-width: 100%; max-height: 40px; object-fit: contain; margin: 3px auto; }' +
      '.client-name { font-size: 11px; color: var(--muted); text-align: center; margin-top: 3px; }' +
      '.empty-state { text-align: center; color: var(--muted); padding: 30px 16px; }' +
      '.hero-photo { position: relative; }' +
      '.hero-photo img { border-radius: var(--radius); box-shadow: 0 0 30px rgba(0, 255, 253, 0.15); }' +
      '.hero-photo.initial-show::after { content: attr(data-initials); position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 40px; color: var(--neon-cyan); text-shadow: 0 0 20px var(--neon-cyan); pointer-events: none; }' +
      '.no-photo-initials { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 40px; color: var(--neon-cyan); background: var(--bg-sub); border-radius: var(--radius); }' +
      '.client-logos { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }' +
      '.client-logos img { max-width: 80px; max-height: 30px; object-fit: contain; border: 1px solid var(--line); padding: 2px; }' +
      '.footer { margin-top: 30px; padding: 16px 0; border-top: 1px solid var(--line); font-size: 10px; color: var(--muted); text-align: center; letter-spacing: 0.1em; text-transform: uppercase; }' +
      '</style>' +
      '</head>' +
      '<body>' +
      '<header class="topbar">' +
      '<div class="topbar-inner">' +
      '<a class="brand" href="#home"><span class="brand-mark"></span>' + esc(name || '') + '</a>' +
      '<div class="nav-links">' + navHtml + '</div>' +
      '<div class="topbar-actions">' + cvButton + emailLink + phoneLink + websiteLink + socialLinksHtml + '</div>' +
      '</div>' +
      '</header>' +
      '<main class="page">' +
      '<section class="hero' + (photo ? ' hero-photo' : '') + (photo ? ' initial-show' : '') + '">' +
      (photo ? '<img src="' + photo + '" alt="Profile photo of ' + esc(name || '') + '">' : '<div class="no-photo-initials" data-initials="' + getInitialsEsc(name) + '"></div>') +
      (!photo ? '<span class="hero-photo initials">' + getInitialsEsc(name) + '</span>' : '') +
      '</section>';

    // Helper to get initials as escaped HTML
    const getInitialsEsc = function(n) {
      const p = (n || "").trim().split(/\s+/).filter(Boolean);
      if (p.length === 0) return "Y";
      if (p.length === 1) return p[0].slice(0, 2).toUpperCase();
      return (p[0][0] + p[p.length - 1][0]).toUpperCase();
    };

    // Hero section (if showHero and has name/headline)
    if (showHero && (name || headline)) {
      html += '<div class="hero">' +
        '<div class="hero-copy">' +
        (headline ? '<h1 class="hero-headline">' + esc(headline) + '</h1>' : '') +
        (intro ? '<p class="hero-intro">' + esc(intro) + '</p>' : '') +
        (showAvailable ? '<div class="availability">Available for work</div>' : '') +
        (heroButtons.length ? heroButtons.map(function(b) { return '<a class="btn btn-primary" href="' + esc(b.url) + '">' + esc(b.label) + '</a>'; }).join('') : '') +
        '</div>' +
        '</div>';
    }

    // Skills
    if (showSkills) {
      html += '<section>' +
        '<h2 style="font-size: 18px; font-weight: 600; color: var(--neon-cyan); margin-bottom: 20px;">Skills</h2>' +
        skillsHtml +
        '</section>';
    }

    // Projects
    if (showProjects) {
      html += '<section>' +
        '<h2 style="font-size: 18px; font-weight: 600; color: var(--neon-cyan); margin-bottom: 20px;">Projects</h2>' +
        projectsHtml +
        '</section>';
    }

    // Education / Certificates
    if (showEducation) {
      html += '<section>' +
        eduHtml +
        '</section>';
    }

    // About
    if (showAbout) {
      html += '<section>' +
        aboutHtml +
        '</section>';
    }

    // Contact
    if (showContact) {
      contactHtml += '<section id="contact">';
      contactHtml += '<h2>Contact</h2>';
      contactHtml += '<div class="contact-row">';
      if (email) contactHtml += '<div><a class="btn btn-dark" href="mailto:' + esc(email) + '">Send Email</a><span style="margin-left: 6px;">' + esc(email) + '</span></div>';
      if (phone) contactHtml += '<div><a class="btn btn-outline" href="tel:' + tel + '">Phone</a><span style="margin-left: 6px;">' + esc(phone) + '</span></div>';
      if (safeWebsiteHref) contactHtml += '<div><a class="btn btn-outline" href="' + safeWebsiteHref + '" target="_blank" rel="noopener noreferrer">Website</a><span style="margin-left: 6px;">' + esc(website || '') + '</span></div>';
      contactHtml += '</div>';
      contactHtml += socialLinksHtml;
      if (phone && !showAvailable) {
        contactHtml += '<p style="font-size: 11px; color: var(--muted); margin-top: 8px;">Phone: ' + esc(phone) + '</p>';
      }
      contactHtml += '</section>';
    }

    html += '</main>' +
      '<footer class="footer">' +
      '<p style="color: var(--muted);">' + (cvHref ? '<a class="btn btn-cv" href="' + cvHref + '" download="' + esc(cvName) + '">Download CV</a>' : '') + '</p>' +
      '</footer>' +
      '</body>' +
      '</html>';

    // Add getInitials function at the end (before closing body script)
    const initScript = 'function getInitials(n){const p=(n||"").trim().split(/\\s+/).filter(Boolean);return p.length===0?"Y":p.length===1?p[0].slice(0,2).toUpperCase():(p[0][0]+p[p.length-1][0]).toUpperCase();}';

    return html + '<script>' + initScript + '</script>';
  }
};