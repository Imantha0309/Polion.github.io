/* ===========================================
   CV Parser (Stage 3)
   Extracts text from PDF/DOCX in the browser and
   pre-fills the portfolio form using simple rules.
   Exposes: window.PortfolioCVParser.parseFile(file)
   =========================================== */
(function () {
  'use strict';

  window.PortfolioCVParser = window.PortfolioCVParser || {};

  const PDFJS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  const PDFJS_WORKER_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const MAMMOTH_URL = 'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js';

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const existing = Array.from(document.scripts).find(s => s.src === src);
      if (existing) {
        if (existing.dataset.loaded === 'true') return resolve();
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error('Failed to load ' + src)), { once: true });
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => { s.dataset.loaded = 'true'; resolve(); };
      s.onerror = () => reject(new Error('Failed to load script: ' + src));
      document.head.appendChild(s);
    });
  }

  async function ensurePdfJs() {
    if (window.pdfjsLib) return window.pdfjsLib;
    await loadScript(PDFJS_URL);
    if (!window.pdfjsLib) throw new Error('PDF reader could not be loaded. Check your internet connection and try again.');
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;
    return window.pdfjsLib;
  }

  async function ensureMammoth() {
    if (window.mammoth) return window.mammoth;
    await loadScript(MAMMOTH_URL);
    if (!window.mammoth) throw new Error('DOCX reader could not be loaded. Check your internet connection and try again.');
    return window.mammoth;
  }

  function readFileAsArrayBuffer(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Could not read the file.'));
      reader.readAsArrayBuffer(file);
    });
  }

  async function extractPdfText(file) {
    const pdfjsLib = await ensurePdfJs();
    const data = await readFileAsArrayBuffer(file);
    const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(data) });
    const pdf = await loadingTask.promise;
    const pages = [];
    const maxPages = Math.min(pdf.numPages, 20); // safety cap
    for (let i = 1; i <= maxPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const strings = content.items.map(item => (item && item.str) ? item.str : '');
      // Join with spaces but preserve line-ish breaks based on large gaps not available; simple join
      pages.push(strings.join(' '));
    }
    return pages.join('\n');
  }

  async function extractDocxText(file) {
    const mammoth = await ensureMammoth();
    const data = await readFileAsArrayBuffer(file);
    const result = await mammoth.extractRawText({ arrayBuffer: data });
    return (result && result.value) ? result.value : '';
  }

  // --------------------------------------------------
  // PARSING HELPERS
  // --------------------------------------------------
  function normalizeText(text) {
    return String(text || '')
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .replace(/\u00A0/g, ' ')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function improveLineBreaks(text) {
    const t = String(text || '');
    const newlineCount = (t.match(/\n/g) || []).length;
    if (newlineCount > 15) return t;
    // Some PDFs extract as a single block; add breaks before common headings.
    return t.replace(/\s{2,}(?=(ABOUT ME|ABOUT|SUMMARY|PROFESSIONAL SUMMARY|PROFILE|OBJECTIVE|EXPERIENCE|WORK EXPERIENCE|EMPLOYMENT HISTORY|EMPLOYMENT|EDUCATION|SKILLS|TECHNICAL SKILLS|PROJECTS|PERSONAL PROJECTS|CONTACT|CERTIFICATIONS|QUALIFICATIONS)\b)/gi, '\n')
            .replace(/\s+(?=(ABOUT ME|ABOUT|SUMMARY|PROFESSIONAL SUMMARY|PROFILE|OBJECTIVE|EXPERIENCE|WORK EXPERIENCE|EMPLOYMENT HISTORY|EDUCATION|SKILLS|TECHNICAL SKILLS|PROJECTS|CONTACT|CERTIFICATIONS)\s*:)/gi, '\n');
  }

  function linesFromText(text) {
    return normalizeText(text)
      .split('\n')
      .map(l => l.trim())
      .filter(Boolean);
  }

  function findEmail(text) {
    const m = String(text).match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    return m ? m[0] : '';
  }

  function findPhone(text) {
    // Simple international/local phone-ish pattern
    const m = String(text).match(/(?:\+?\d[\d\s().-]{7,}\d)/);
    if (!m) return '';
    const cleaned = m[0].trim();
    // Avoid picking years/ranges
    const digits = cleaned.replace(/\D/g, '');
    if (digits.length < 8 || digits.length > 15) return '';
    return cleaned;
  }

  function findUrls(text) {
    const urls = [];
    const re = /((?:https?:\/\/|www\.)[^\s,)]+)|(?:\b(?:linkedin\.com|github\.com|behance\.net|dribbble\.com|twitter\.com|x\.com)\/[^\s,)]+)/gi;
    let m;
    while ((m = re.exec(String(text))) !== null) {
      let url = m[0].replace(/[.,;:]+$/, '');
      if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
      if (!urls.includes(url)) urls.push(url);
    }
    return urls;
  }

  function findLocation(lines) {
    // Look for a line that looks like "City, Country" near top
    const top = lines.slice(0, 12);
    for (const line of top) {
      if (line.length > 60) continue;
      if (/@/.test(line) || /https?:|www\./i.test(line)) continue;
      if (/\b[A-Z][a-zA-Z.-]+,\s*[A-Z][a-zA-Z.\s-]{2,}\b/.test(line) && !/\b(experience|education|skills|project|summary|profile)\b/i.test(line)) {
        return line;
      }
    }
    return '';
  }

  const SECTION_ALIASES = {
    about: ['about', 'about me', 'summary', 'professional summary', 'profile', 'personal profile', 'objective', 'career objective'],
    skills: ['skills', 'technical skills', 'core skills', 'key skills', 'competencies', 'technologies', 'tools'],
    experience: ['experience', 'work experience', 'employment', 'employment history', 'work history', 'professional experience'],
    education: ['education', 'academic background', 'academics', 'qualifications', 'certifications', 'education and training'],
    projects: ['projects', 'personal projects', 'selected projects', 'project experience'],
    contact: ['contact', 'contact information', 'contact details', 'personal details']
  };

  function matchSection(line) {
    const cleaned = line.toLowerCase().replace(/[^a-z\s]/g, '').trim();
    if (!cleaned || cleaned.length > 40) return null;
    for (const [key, aliases] of Object.entries(SECTION_ALIASES)) {
      for (const alias of aliases) {
        if (cleaned === alias) return key;
      }
    }
    return null;
  }

  function splitIntoSections(text) {
    const lines = String(text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
    const sections = { header: [] };
    let current = 'header';

    for (const raw of lines) {
      const line = raw.trim();
      if (!line) {
        if (sections[current] && sections[current].length) sections[current].push('');
        continue;
      }
      const matched = matchSection(line);
      if (matched) {
        current = matched;
        if (!sections[current]) sections[current] = [];
        continue;
      }
      if (!sections[current]) sections[current] = [];
      sections[current].push(line);
    }

    // clean empties
    Object.keys(sections).forEach(k => {
      sections[k] = sections[k]
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    });
    return sections;
  }

  function pickNameAndPosition(headerText) {
    const lines = linesFromText(headerText).filter(l => !isContactLine(l));
    if (!lines.length) return { name: '', position: '' };

    // First line is often the name
    let name = '';
    let position = '';

    for (let i = 0; i < Math.min(lines.length, 4); i++) {
      const l = lines[i];
      if (looksLikeName(l) && !name) { name = l; continue; }
    }
    if (!name) name = lines[0] || '';

    // Position: next non-contact short line
    for (let i = 0; i < Math.min(lines.length, 6); i++) {
      const l = lines[i];
      if (l === name) continue;
      if (isContactLine(l)) continue;
      if (looksLikePosition(l)) { position = l; break; }
    }
    // fallback: second line
    if (!position && lines.length > 1) {
      const cand = lines.find((l, idx) => idx > 0 && l !== name && !isContactLine(l) && l.length <= 60);
      if (cand) position = cand;
    }

    // Clean name if it accidentally grabbed a heading
    if (name.length > 50) name = name.split(/\s[-|•]\s/)[0].trim();
    return { name: name.slice(0, 70), position: position.slice(0, 80) };
  }

  function isContactLine(line) {
    return /@/.test(line) || /(?:\+?\d[\d\s().-]{7,}\d)/.test(line) || /https?:|www\.|linkedin\.com|github\.com/i.test(line) || /^(email|phone|tel|address|location|website)\b/i.test(line);
  }

  function looksLikeName(line) {
    if (!line || line.length < 2 || line.length > 50) return false;
    if (isContactLine(line)) return false;
    if (/[,:;]/.test(line)) return false;
    if (/\b(resume|curriculum|cv|portfolio)\b/i.test(line)) return false;
    const words = line.split(/\s+/).filter(Boolean);
    if (words.length < 1 || words.length > 5) return false;
    // Mostly letters
    const letters = (line.match(/[A-Za-zÀ-ÿ]/g) || []).length;
    return letters >= Math.max(3, line.length * 0.6);
  }

  function looksLikePosition(line) {
    if (!line || line.length < 3 || line.length > 60) return false;
    if (isContactLine(line)) return false;
    return /\b(developer|engineer|designer|manager|analyst|consultant|specialist|architect|intern|student|teacher|marketer|writer|editor|photographer|accountant|administrator|coordinator|director|lead|founder|freelance)\b/i.test(line) || (line.split(/\s+/).length <= 6 && !/\d{4}/.test(line));
  }

  function parseSkills(text) {
    if (!text) return [];
    // Split by bullets, commas, pipes, newlines
    const raw = text
      .replace(/[•●▪◦–—]/g, '\n')
      .split(/\n|,|\||\/|;|\t/)
      .map(s => s.replace(/^[-*•\s]+/, '').trim())
      .filter(Boolean);

    const skills = [];
    for (let s of raw) {
      s = s.replace(/\s+/g, ' ').trim();
      if (!s) continue;
      if (s.length > 40) continue; // probably a sentence
      if (/^(skills|technical skills|core skills)$/i.test(s)) continue;
      if (!skills.find(x => x.toLowerCase() === s.toLowerCase())) skills.push(s);
      if (skills.length >= 20) break;
    }
    return skills;
  }

  function parseDateRange(line) {
    // Find patterns like 2020 - 2023, Jan 2020 – Present, 2019–2021
    const m = line.match(/((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+)?(19|20)\d{2}\s*(?:-|–|to)\s*((?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+)?(?:19|20)\d{2}|Present|Current|Now)/i);
    if (m) {
      const full = m[0];
      const parts = full.split(/\s*(?:-|–|to)\s*/i);
      return { start: (parts[0] || '').trim(), end: (parts[1] || '').trim(), raw: full };
    }
    // Single year
    const y = line.match(/\b(19|20)\d{2}\b/);
    if (y) return { start: y[0], end: '', raw: y[0] };
    return null;
  }

  function parseExperience(text) {
    if (!text) return [];
    const blocks = splitBlocks(text);
    const items = [];
    for (const block of blocks) {
      if (items.length >= 6) break;
      const lines = block.split('\n').map(s => s.trim()).filter(Boolean);
      if (!lines.length) continue;
      const item = { role: '', company: '', start: '', end: '', description: '' };

      // Try to find a date line
      for (let i = 0; i < lines.length; i++) {
        const dr = parseDateRange(lines[i]);
        if (dr) {
          item.start = dr.start;
          item.end = dr.end;
          // remove date from line
          lines[i] = lines[i].replace(dr.raw, '').replace(/[|•·]/g, ' ').trim();
          if (!lines[i]) lines.splice(i, 1);
          break;
        }
      }

      if (lines.length === 0) continue;
      // Heuristic: first line = role, second = company, rest = description
      item.role = lines[0] || '';
      // If role contains " at " or " - " split
      const atMatch = item.role.match(/^(.+?)\s+(?:at|@)\s+(.+)$/i);
      const dashMatch = item.role.match(/^(.+?)\s+[–|—-]\s+(.+)$/);
      if (atMatch) { item.role = atMatch[1].trim(); item.company = atMatch[2].trim(); }
      else if (dashMatch && !parseDateRange(item.role)) { item.role = dashMatch[1].trim(); item.company = dashMatch[2].trim(); }

      if (!item.company && lines.length > 1) {
        // second line might be company or company + location
        const second = lines[1];
        if (second.length <= 70 && !/^[-•]/.test(second)) {
          item.company = second.replace(/[|•·]/g, ' ').replace(/\s{2,}/g, ' ').trim();
          lines.splice(1, 1);
        }
      }

      const descLines = lines.slice(1).filter(l => l !== item.company);
      item.description = descLines
        .map(l => l.replace(/^[-•●▪◦]\s*/, '• ').trim())
        .join('\n')
        .trim();

      // Clean company from trailing location/date leftovers
      item.company = item.company.replace(/\s*[|•·]\s*$/, '').trim();

      if (item.role || item.company || item.description) items.push(item);
    }
    return items;
  }

  function parseEducation(text) {
    if (!text) return [];
    const blocks = splitBlocks(text);
    const items = [];
    for (const block of blocks) {
      if (items.length >= 6) break;
      const lines = block.split('\n').map(s => s.trim()).filter(Boolean);
      if (!lines.length) continue;
      const item = { degree: '', school: '', start: '', end: '', description: '' };

      for (let i = 0; i < lines.length; i++) {
        const dr = parseDateRange(lines[i]);
        if (dr) {
          item.start = dr.start;
          item.end = dr.end;
          lines[i] = lines[i].replace(dr.raw, '').replace(/[|•·]/g, ' ').trim();
          if (!lines[i]) lines.splice(i, 1);
          break;
        }
      }
      if (lines.length === 0) continue;
      item.degree = lines[0] || '';
      if (lines.length > 1) {
        item.school = lines[1].replace(/[|•·]/g, ' ').trim();
      }
      const descLines = lines.slice(item.school ? 2 : 1);
      item.description = descLines.map(l => l.replace(/^[-•●▪◦]\s*/, '• ').trim()).join('\n').trim();
      if (item.degree || item.school) items.push(item);
    }
    return items;
  }

  function parseProjects(text) {
    if (!text) return [];
    const blocks = splitBlocks(text);
    const items = [];
    for (const block of blocks) {
      if (items.length >= 6) break;
      const lines = block.split('\n').map(s => s.trim()).filter(Boolean);
      if (!lines.length) continue;
      const item = { name: '', description: '', link: '' };

      // Extract URL if present
      for (let i = 0; i < lines.length; i++) {
        const urlMatch = lines[i].match(/https?:\/\/[^\s)]+/i);
        if (urlMatch && !item.link) {
          item.link = urlMatch[0].replace(/[.,;:]+$/, '');
          lines[i] = lines[i].replace(urlMatch[0], '').replace(/[|•·\-–]/g, ' ').trim();
          if (!lines[i]) { lines.splice(i, 1); i--; }
        }
      }

      if (!lines.length) continue;
      item.name = lines[0].replace(/^[-•●▪◦]\s*/, '').trim();
      // If name is very long, treat as description
      if (item.name.length > 70) {
        item.description = item.name;
        item.name = item.description.split(/[.:-]/)[0].slice(0, 60).trim() || 'Project';
      } else {
        item.description = lines.slice(1).map(l => l.replace(/^[-•●▪◦]\s*/, '• ').trim()).join('\n').trim();
      }

      if (item.name || item.description || item.link) items.push(item);
    }
    return items;
  }

  function splitBlocks(text) {
    // Split by blank lines; if none, split by lines that look like headings/entries (date lines or short title lines)
    const normalized = String(text || '').replace(/\r\n/g, '\n').trim();
    if (!normalized) return [];
    let blocks = normalized.split(/\n\s*\n+/).map(b => b.trim()).filter(Boolean);

    if (blocks.length === 1) {
      // Try to split by bullet-start lines or date-containing lines as new entries
      const lines = normalized.split('\n').map(l => l.trim()).filter(Boolean);
      const grouped = [];
      let current = [];
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const isDateLine = !!parseDateRange(line);
        const isBullet = /^[-•●▪◦]/.test(line);
        const looksTitle = !isBullet && line.length <= 70 && i > 0 && (isDateLine || looksLikeEntryTitle(line));
        if (looksTitle && current.length > 0) {
          grouped.push(current.join('\n'));
          current = [line];
        } else {
          current.push(line);
        }
      }
      if (current.length) grouped.push(current.join('\n'));
      if (grouped.length > 1) blocks = grouped;
    }
    return blocks;
  }

  function looksLikeEntryTitle(line) {
    // A short line with no ending period that looks like a role/degree/project name
    if (line.length > 70) return false;
    if (/[.!?]$/.test(line)) return false;
    if (/^[-•●▪◦]/.test(line)) return false;
    // starts with capital or has capitalized words
    return /^[A-Z]/.test(line);
  }

  function parseAbout(text) {
    if (!text) return '';
    const cleaned = String(text).replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim();
    // Limit length
    return cleaned.slice(0, 800);
  }

  // --------------------------------------------------
  // MAIN
  // --------------------------------------------------
  async function parseFile(file) {
    if (!file) throw new Error('Please choose a file first.');

    const name = file.name.toLowerCase();
    const ext = name.split('.').pop();
    let text = '';

    if (ext === 'pdf' || file.type === 'application/pdf') {
      text = await extractPdfText(file);
    } else if (ext === 'docx' || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      text = await extractDocxText(file);
    } else {
      throw new Error('Unsupported file type. Please upload a PDF or DOCX file.');
    }

    text = normalizeText(improveLineBreaks(text));
    if (!text || text.length < 20) {
      throw new Error('We could not find readable text in this file. Try a different file, or fill in the form manually.');
    }

    const sections = splitIntoSections(text);
    const headerText = sections.header || '';
    const allText = text;

    const { name: personName, position } = pickNameAndPosition(headerText);
    const email = findEmail(allText);
    const phone = findPhone(allText);
    const urls = findUrls(allText);
    const location = findLocation(linesFromText(headerText + '\n' + (sections.contact || '')));

    // Separate website from social URLs
    let website = '';
    const socials = [];
    for (const url of urls) {
      if (/linkedin\.com|github\.com|behance\.net|dribbble\.com|twitter\.com|x\.com|instagram\.com|facebook\.com|youtube\.com|medium\.com/i.test(url)) {
        socials.push({ label: labelForUrl(url), url });
      } else if (!website) {
        website = url;
      } else {
        socials.push({ label: labelForUrl(url), url });
      }
    }

    const about = parseAbout(sections.about || '');
    const skills = parseSkills(sections.skills || '');
    const experience = parseExperience(sections.experience || '');
    const education = parseEducation(sections.education || '');
    const projects = parseProjects(sections.projects || '');

    // If no sections were detected, try to at least fill basics from header
    const result = {
      name: personName || '',
      position: position || '',
      age: '',
      about: about || '',
      skills,
      experience,
      education,
      projects,
      contact: {
        email: email || '',
        phone: phone || '',
        location: location || '',
        website: website || ''
      },
      socials
    };

    // If we got almost nothing, be honest
    const hasSomething = result.name || result.email || result.skills.length || result.experience.length || result.education.length;
    if (!hasSomething) {
      throw new Error('We could read the file, but could not confidently extract details. Please fill in the form manually.');
    }

    return result;
  }

  function labelForUrl(url) {
    if (/linkedin\.com/i.test(url)) return 'LinkedIn';
    if (/github\.com/i.test(url)) return 'GitHub';
    if (/behance\.net/i.test(url)) return 'Behance';
    if (/dribbble\.com/i.test(url)) return 'Dribbble';
    if (/twitter\.com|x\.com/i.test(url)) return 'Twitter';
    if (/instagram\.com/i.test(url)) return 'Instagram';
    if (/youtube\.com/i.test(url)) return 'YouTube';
    if (/medium\.com/i.test(url)) return 'Medium';
    try {
      const u = new URL(url);
      return u.hostname.replace(/^www\./, '');
    } catch (e) {
      return 'Website';
    }
  }

  window.PortfolioCVParser.parseFile = parseFile;

})();
