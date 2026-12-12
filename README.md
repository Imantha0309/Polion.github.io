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
  minimal.js
  dark-developer.js
  creative.js
```

## Notes

- CV parsing runs in the browser using PDF.js (PDF) and Mammoth.js (DOCX), loaded from CDN when you upload a CV.
- Parsing is rule-based (no AI). Review and edit the pre-filled details before downloading.
- Downloaded portfolios are exported as a single standalone HTML file.
