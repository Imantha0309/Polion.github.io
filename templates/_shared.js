/* ===========================================
   Portfolio Maker - Shared template data helper
   Normalizes the editor data into one shape that every template can use.
   Exposes: window.PortfolioData(data)
   =========================================== */
(function () {
  'use strict';

  function str(v) { return typeof v === 'string' ? v.trim() : (typeof v === 'number' ? String(v).trim() : ''); }
  function has(v) { return str(v).length > 0; }
  function list(v) {
    if (Array.isArray(v)) return v.map(x => str(x)).filter(Boolean);
    if (typeof v === 'string') return v.split(/[\n,]+/).map(x => x.trim()).filter(Boolean);
    return [];
  }
  function safeHref(url) {
    const raw = str(url);
    if (!raw) return '';
    if (/^(https?:\/\/|mailto:|tel:)/i.test(raw)) return raw;
    if (/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(raw)) return 'mailto:' + raw;
    if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(raw)) return 'https://' + raw;
    return '';
  }
  function safeDataUrl(value, allowedTypes) {
    const raw = str(value);
    if (!/^data:/i.test(raw)) return '';
    const m = raw.match(/^data:([^;,]+)(?:;[^,]*)?,/i);
    if (!m) return '';
    const type = m[1].toLowerCase();
    return allowedTypes.map(t => String(t).toLowerCase()).includes(type) ? raw : '';
  }
  const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
  const CV_TYPES = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

  function normalize(d) {
    d = d || {};
    const contact = (d.contact && typeof d.contact === 'object') ? d.contact : {};
    const socialsObj = (d.socials && typeof d.socials === 'object' && !Array.isArray(d.socials)) ? d.socials : {};

    // socials: accept array or object
    let socials = [];
    const rawSocials = Array.isArray(d.socialsList) ? d.socialsList
      : Array.isArray(d.socialLinks) ? d.socialLinks
      : Array.isArray(d.socials) ? d.socials : null;
    if (rawSocials) {
      socials = rawSocials.map(s => {
        if (!s || typeof s !== 'object') return null;
        const url = safeHref(s.url);
        if (!url) return null;
        return { label: str(s.label) || str(s.url), url };
      }).filter(Boolean);
    } else {
      [['LinkedIn', socialsObj.linkedin], ['GitHub', socialsObj.github], ['Instagram', socialsObj.instagram],
       ['Telegram', socialsObj.telegram], ['Website', socialsObj.website]].forEach(([label, url]) => {
        const href = safeHref(url);
        if (href) socials.push({ label, url: href });
      });
    }
    const socialUrl = key => {
      const found = socials.find(s => new RegExp(key, 'i').test(s.label + ' ' + s.url));
      return found ? found.url : '';
    };

    const email = str(contact.email) || str(d.email);
    const phone = str(contact.phone) || str(d.phone);
    const address = str(contact.address);
    const location = str(d.location) || str(contact.location);
    const website = safeHref(contact.website) || safeHref(socialsObj.website) || socialUrl('website');

    // skills: accept strings or {name, level}
    const rawSkills = Array.isArray(d.skills) ? d.skills
      : Array.isArray(d.skillItems) ? d.skillItems
      : Array.isArray(d.skillNames) ? d.skillNames
      : Array.isArray(d.skillsList) ? d.skillsList : [];
    const skills = rawSkills.map(s => {
      if (typeof s === 'string') return { name: s.trim(), level: null };
      if (s && typeof s === 'object') {
        const lvl = Number(s.level);
        return { name: str(s.name), level: Number.isFinite(lvl) ? lvl : null };
      }
      return null;
    }).filter(s => s && s.name);

    // experience
    const experience = (Array.isArray(d.experience) ? d.experience : []).map(x => {
      if (!x || typeof x !== 'object') return null;
      const points = Array.isArray(x.details) ? x.details.map(str).filter(Boolean)
        : Array.isArray(x.points) ? x.points.map(str).filter(Boolean)
        : list(x.details || x.description);
      return {
        role: str(x.role), company: str(x.company), start: str(x.start), end: str(x.end),
        points, description: points.join('\n')
      };
    }).filter(x => x && (x.role || x.company || x.points.length || x.start || x.end));

    // education + certificates (some data mixes certificates into education)
    const education = [];
    const certifications = [];
    (Array.isArray(d.education) ? d.education : []).forEach(x => {
      if (!x || typeof x !== 'object') return;
      const kind = str(x.kind).toLowerCase();
      if (kind === 'certificate') {
        certifications.push({ title: str(x.degree || x.title), issuer: str(x.school || x.issuer), year: str(x.year || x.end || x.start), description: str(x.description) });
        return;
      }
      const entry = {
        school: str(x.school), degree: str(x.degree), start: str(x.start), end: str(x.end),
        grade: str(x.grade || x.gpa), description: str(x.description)
      };
      if (entry.school || entry.degree || entry.start || entry.end || entry.grade || entry.description) education.push(entry);
    });
    (Array.isArray(d.certifications) ? d.certifications : []).forEach(x => {
      if (!x || typeof x !== 'object') return;
      const entry = { title: str(x.title || x.name || x.degree), issuer: str(x.issuer || x.school), year: str(x.year || x.end || x.start), description: str(x.description) };
      if (entry.title || entry.issuer || entry.year || entry.description) certifications.push(entry);
    });

    // languages
    const languages = (Array.isArray(d.languages) ? d.languages : []).map(x => {
      if (!x || typeof x !== 'object') return null;
      const entry = { name: str(x.name), level: str(x.level) };
      return (entry.name || entry.level) ? entry : null;
    }).filter(Boolean);

    // projects
    const projects = (Array.isArray(d.projects) ? d.projects : []).map(x => {
      if (!x || typeof x !== 'object') return null;
      const demo = safeHref(x.demo || x.link);
      const code = safeHref(x.code || x.codeLink);
      const entry = {
        name: str(x.title || x.name), description: str(x.description),
        image: safeDataUrl(x.image, IMAGE_TYPES),
        tags: list(x.tags), points: list(x.points),
        category: str(x.category), year: str(x.year),
        demo, code
      };
      return (entry.name || entry.description || entry.image || entry.tags.length || entry.points.length || entry.category || entry.year || entry.demo || entry.code) ? entry : null;
    }).filter(Boolean);

    // services
    const services = (Array.isArray(d.services) ? d.services : []).map(x => {
      if (!x || typeof x !== 'object') return null;
      const items = list(x.items);
      const description = str(x.description) || items.join(', ');
      const entry = { title: str(x.title), subtitle: str(x.subtitle), items, price: str(x.price), description };
      return (entry.title || entry.subtitle || entry.items.length || entry.price || entry.description) ? entry : null;
    }).filter(Boolean);

    // stats
    const stats = (Array.isArray(d.stats) ? d.stats : []).map(x => {
      if (!x || typeof x !== 'object') return null;
      const entry = { value: str(x.value), label: str(x.label) };
      return (entry.value && entry.label) ? entry : null;
    }).filter(Boolean);

    // logos
    const rawLogos = Array.isArray(d.logos) ? d.logos : (Array.isArray(d.clientLogos) ? d.clientLogos : []);
    const logos = rawLogos.map(x => {
      if (!x || typeof x !== 'object') return null;
      const entry = { name: str(x.name), image: safeDataUrl(x.image, IMAGE_TYPES) };
      return (entry.name || entry.image) ? entry : null;
    }).filter(Boolean);

    // cv
    let cvHref = '';
    let cvName = 'cv';
    if (typeof d.cv === 'string') cvHref = safeDataUrl(d.cv, CV_TYPES);
    const cvObj = (d.cv && typeof d.cv === 'object') ? d.cv : (d.cvFile && typeof d.cvFile === 'object') ? d.cvFile : (d.cvObject && typeof d.cvObject === 'object') ? d.cvObject : null;
    if (cvObj) {
      const data = safeDataUrl(cvObj.data, CV_TYPES);
      if (data && (cvObj.included === undefined || cvObj.included)) cvHref = data;
      if (str(cvObj.name)) cvName = str(cvObj.name);
    }

    // hero buttons
    const heroButtons = (Array.isArray(d.heroButtons) ? d.heroButtons : []).map(b => {
      if (!b || typeof b !== 'object') return null;
      const url = safeHref(b.url);
      const label = str(b.label);
      return (label && url) ? { label, url } : null;
    }).filter(Boolean).slice(0, 2);

    const roles = list(d.roles);
    const position = str(d.position) || roles[0] || '';
    const available = !!d.available;
    const availability = str(d.availability) || (available ? 'Available for work' : '');
    const age = str(d.age);

    return {
      name: str(d.name), handle: str(d.handle), pronouns: str(d.pronouns),
      age, position, roles, headline: str(d.headline) || position,
      intro: str(d.intro), about: str(d.about), location, available, availability,
      photo: safeDataUrl(d.photo, IMAGE_TYPES) || str(d.photo),
      cvHref, cvName,
      email, phone, address, website,
      socials,
      skills, experience, education, certifications, languages, projects,
      services, stats, logos,
      clientsText: str(d.clientsText),
      heroButtons
    };
  }

  window.PortfolioData = normalize;
})();
