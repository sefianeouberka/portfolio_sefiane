# Zero-Budget GitHub Pages Architecture & Deployment Guide

This portfolio is engineered to cost **$0/month** to host, run, and maintain on **GitHub Pages**.

---

## 1. Architecture Overview

- **Static Frontend Bundle:** React + TypeScript + Vite + Bootstrap 5 + Tailwind CSS compiled to static HTML/CSS/JS inside `dist/`.
- **Relative Asset & Data Paths (`base: './'`):** Configured in `vite.config.ts` so every asset (`./assets/...`, `./src/assets/images/...`) and JSON data file (`./data/*.json`) resolves properly whether hosted at `https://sefianeouberka.github.io/` or a repository subpath like `https://sefianeouberka.github.io/portfolio/`.
- **Repository-Managed JSON Content (`public/data/`):**
  - `public/data/projects.json` — Curated projects (validated against `public/data/projects.schema.json`).
  - `public/data/skills.json` — Technical skill domains.
  - `public/data/education.json` — Academic degrees and dates.
  - `public/data/experience.json` — Starts empty (`[]`) so nothing is fabricated; add entries with `"published": true` whenever you have real internships or roles, and the Experience section activates automatically.
- **Live Public GitHub REST API (`src/services/github.ts`):**
  - Queries `https://api.github.com/users/sefianeouberka`, `/repos`, and `/events/public` directly from the browser with zero embedded tokens.
  - Caches responses in `localStorage` for 15 minutes and handles loading, empty, error, and HTTP 403/429 rate-limit states cleanly.

---

## 2. Honest Limitations of Free GitHub Pages

1. **No Backend Database or Live Admin Dashboard:** GitHub Pages only serves static files. There is no server-side database or login portal—instead, you manage projects securely through Git commits (or directly in GitHub's web editor) on `public/data/projects.json`.
2. **GitHub REST API Unauthenticated Limit (60 requests/hour per visitor IP):** Because private tokens must never be embedded in frontend code, the site uses unauthenticated requests with 15-minute client caching and displays a clear reset countdown if a visitor hits the limit.
3. **Public Contribution Graph & Private Repos:** GitHub's full contribution heatmap requires authenticated GraphQL calls, so only public repositories and the rolling 90-day public events API are rendered on-site, with a direct link to your GitHub profile.
4. **Contact Form Delivery:** Without a backend server, the contact composer validates fields locally and prepares a pre-filled `mailto:` email draft (plus one-click copy) rather than saving messages to a database.
5. **Public Repository Requirement:** On a free GitHub account, GitHub Pages requires the repository to be public (never commit secrets or API keys).

---

## 3. Managing Curated Projects Without a Database

Edit `public/data/projects.json` (either locally or using GitHub's built-in file editor) and commit to `main`:

- **Add a project:** Append a new JSON object to `"projects"`.
- **Feature / unfeature:** Set `"featured": true` for the visual 2-column showcase or `false` for the compact editorial list.
- **Reorder:** Adjust the integer `"order"` field (`1`, `2`, `3`, ...).
- **Publish / hide as draft:** Toggle `"published": true` or `false`.
- **Add custom project images:** Place optimized `.jpg` or `.webp` files in `public/assets/projects/` and set `"image": "./assets/projects/your-image.jpg"`.

---

## 4. Step-by-Step GitHub Pages Deployment

### Option A — Personal Root Site (`https://sefianeouberka.github.io/`)
1. Create a **public** repository on GitHub named **`sefianeouberka.github.io`** (must match your exact GitHub username).
2. Push this project to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial portfolio release"
   git branch -M main
   git remote add origin https://github.com/sefianeouberka/sefianeouberka.github.io.git
   git push -u origin main
   ```
3. On GitHub, open **Settings → Pages**.
4. Under **Build and deployment → Source**, choose **GitHub Actions**.
5. The included `.github/workflows/deploy-pages.yml` workflow will run automatically, build `dist/`, and publish your site to `https://sefianeouberka.github.io/` in ~1–2 minutes.

### Option B — Project Subpath Site (`https://sefianeouberka.github.io/portfolio/`)
1. Create any **public** repository (e.g. `portfolio`) and push to `main`.
2. In **Settings → Pages → Source**, select **GitHub Actions**.
3. Because Vite is configured with `base: './'` and all data/image URLs are relative (`./data/...`, `./assets/...`), the site works on a subpath with zero code changes.
