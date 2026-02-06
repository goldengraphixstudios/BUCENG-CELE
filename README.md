# BU Civil Engineering Library & Board Exam Review

Modern, responsive exam review hub for Bicol University Civil Engineering students. It ships with local-first data, topic navigation, search + filters, and collapsible solutions.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Data Pipeline

Source data lives in `sample.docx`. To regenerate the JSON dataset and extract images:

```bash
python scripts/extract_docx.py
```

Outputs:
- `data/bu-ce-library.json`
- `public/media/*`

## Build

```bash
npm run build
npm run start
```

## GitHub Pages Deployment

This repo is configured to deploy automatically to GitHub Pages using
`.github/workflows/deploy.yml`.

Steps:
1. Push to the `main` branch.
2. GitHub Actions builds a static export and deploys it to Pages.

The site will be available at:
`https://goldengraphixstudios.github.io/BUCENG-CELE/`

If you ever change the repo name, update `NEXT_PUBLIC_BASE_PATH` in
`.github/workflows/deploy.yml` and the `basePath` in `next.config.ts`.

## Playwright Checks

Install browsers once:

```bash
npx playwright install
```

Run UI checks + screenshots:

```bash
npm run test:e2e
```

Artifacts are saved in `output/playwright`.

## Project Notes

- Dark mode is client-persisted via `localStorage` and respects system preferences.
- LaTeX rendering is handled with KaTeX (`react-katex`).
- Search and filters run entirely client-side for instant updates.
