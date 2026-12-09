# OpenNotes Atelier — Showcase Website

Official product showcase site for **OpenNotes** (`v0.18.0`), an offline-first digital handwriting, Active Recall Study Tape, voice-synced ink, and smart study Android studio.

## Structure
- `index.html` — Semantic product page with interactive ink canvas, tabbed feature walkthrough, screenshot lightbox, and v0.18.0 APK release links
- `styles.css` — Atelier dark-surface styling, compositor animations, scroll-driven reveals, and accessible tabs/top-layer dialog transitions
- `app.js` — Interactive HTML5 canvas drawing & Study Tape peeling demo, 3D ruler preview, offline equation solver, and lightbox controller
- `assets/` — Tablet showcase screenshots
- `vercel.json` — Static headers and clean URLs for instant Vercel deployment

## Local Preview
```bash
python -m http.server 8181 --bind 127.0.0.1
```

## Deploy to Vercel
Import this repository in [Vercel](https://vercel.com/new) with Framework Preset **Other**, Build Command empty, and Output Directory `.` (default).
