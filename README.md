# Portfolio Maker

A simple, static **Portfolio Maker** website built with plain **HTML, CSS, and JavaScript**.

- No backend, no database, no sign-up
- All data stays in the browser (`localStorage`)
- Upload a CV (PDF/DOCX) or fill in details manually
- Choose a template, preview (desktop/mobile), and download a single self-contained HTML portfolio
- Works on GitHub Pages

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

## Project structure

```text
index.html      # App UI
styles.css      # App styles
app.js          # App logic (form, preview, export, localStorage)
cv-parser.js    # CV text extraction (PDF/DOCX) + simple prefill rules
templates/      # Portfolio templates (one file per template)
  sunny.js
  editorial.js
  playful.js
  minimal.js
  dark-developer.js
  creative.js
```

## Notes

- CV parsing runs in the browser using PDF.js (PDF) and Mammoth.js (DOCX), loaded from CDN when you upload a CV.
- Parsing is rule-based (no AI). Review and edit the pre-filled details before downloading.
- Downloaded portfolios are exported as a single standalone HTML file.
- Templates are standalone: `sunny`, `editorial`, `playful`, `minimal`, `dark-developer`, and `creative`.
- Optional fields are shared across templates: hero headline/intro, availability, custom buttons, CV, pronouns, stats, services, client logos, and project year/category. Empty sections are hidden, and only stats with both a label and value are shown.
- Client logos are resized and embedded in the exported file. Leave a field blank to hide the matching detail.
