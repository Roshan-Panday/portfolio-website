<div align="center">
  <img src=".github/rp-header-wave.svg" alt="Roshan Panday — System Architect & Full-Stack Developer" width="100%" />

  <p>
    <a href="https://roshan-panday.github.io/portfolio-website/"><strong>Live Portfolio</strong></a>
    &nbsp;·&nbsp;
    <a href="https://roshan-panday.github.io/portfolio-website/#/work"><strong>Work Showcase (51 Demos)</strong></a>
    &nbsp;·&nbsp;
    <a href="https://roshan-panday.github.io/portfolio-website/#/playground"><strong>Playground (43 Widgets)</strong></a>
    &nbsp;·&nbsp;
    <a href="https://roshan-panday.github.io/portfolio-website/#/studio"><strong>Asset Studio (67 Thumbnails)</strong></a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-18.2-61DAFB?style=flat-square&logo=react&logoColor=040710" alt="React 18" />
    <img src="https://img.shields.io/badge/Vite-5.1-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 5" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v3" />
    <img src="https://img.shields.io/badge/Three.js-WebGL-000000?style=flat-square&logo=threedotjs&logoColor=white" alt="Three.js" />
    <img src="https://img.shields.io/badge/GSAP-ScrollTrigger-88CE02?style=flat-square&logo=greensock&logoColor=040710" alt="GSAP" />
    <img src="https://img.shields.io/badge/License-MIT-A855F7?style=flat-square" alt="MIT License" />
  </p>
</div>

---

## Overview

Personal portfolio and interactive systems showcase of **Roshan Panday** — System Architect & Full-Stack Developer based in **New Delhi, India**. Built with an editorial dual-view architecture that lets visitors toggle seamlessly between the flagship **Editorial Portfolio** (with 4 live themes) and **4 Classic Interaction Modes**, alongside interactive WebGL scenes, a Matter.js physics pit, a context-aware AI concierge (**ROSA AI**), a live service quote builder, and dedicated sub-routes for demos, widgets, and studio artwork.

---

## Key Highlights & Verified Counts

| Module | What's Inside | Verified Count |
| :--- | :--- | :--- |
| **Editorial Themes** | `Midnight Ice`, `Cyber Aurora`, `Solar Obsidian`, `Velvet Prism` (`ThemePaletteProvider.jsx`) | **4** live themes |
| **Classic Modes** | `Aurora Protocol`, `Prism Radiance`, `Void.exe`, `ROSA AI` (`useThemeStore.js`) | **4** interaction modes |
| **Work Showcase (`/work`)** | Interactive React mini-sites (`30`) + HTML/iframe demos (`21`) (`showcaseData.js`) | **51** showcase demos |
| **Playground (`/playground`)** | Games & Simulation (`19`), Physics & Particles (`8`), Data Viz (`8`), Creative UI & Audio (`8`) (`InteractivePlayground.jsx`) + 51 website templates | **43** live widgets (**94** total catalog) |
| **Asset Studio (`/studio`)** | `mediaManifest.json` indexed gallery (`67` thumbnails + `7` project/studio logos = `74` indexed assets; `85` total `.webp` files incl. `8` certificates, `profile`, `profile-cutout`, `camp`) | **67** thumbnails / **74** assets |
| **AI Concierge (ROSA)** | Context-aware portfolio assistant with navigation, theme switching & quote prefill (`AuraConcierge.jsx` + `rosaBrain.js`) | **1** unified concierge |
| **Booking & Quotes** | Live INR/USD estimator, printable summaries & WhatsApp/Apps Script booking (`OrderBookingModal.jsx`, `orderFormatter.js`, `google-apps-script-booking.gs`) | **1** end-to-end pipeline |
| **Open Source Grid** | Live GitHub repo fetcher with curated fallback (`GitHubOpenSourceGrid.jsx`) & editorial gallery lightbox (`EditorialLightbox.jsx`) | **6** curated repos |

---

## Tech Stack

- **Core:** React 18, Vite 5, React Router DOM v7 (`HashRouter`), Zustand
- **Styling:** Tailwind CSS v3, custom editorial CSS tokens (`src/redesign/styles/editorial.css`)
- **3D & Physics:** Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, Matter.js
- **Motion & Smooth Scroll:** GSAP + ScrollTrigger, Framer Motion, Lenis
- **Icons & Tooling:** Lucide React (`lucide-react`), Sharp (`scripts/optimize-images.mjs` for WebP pipeline)

---

## Project Structure

```text
├── .github/workflows/
│   └── deploy.yml                  # Automated GitHub Pages build & deploy workflow
├── public/
│   ├── .well-known/security.txt    # RFC 9116 security contact metadata
│   ├── assets/img/                 # Optimized .webp thumbnails, logos, certificates & portraits
│   ├── demos/                      # Static HTML/CSS/JS interactive showcase templates
│   ├── 404.html                    # Branded GitHub Pages 404 fallback
│   ├── favicon.svg / favicon.png   # RP monogram favicon pack
│   ├── humans.txt                  # Author & stack credits
│   ├── llms.txt                    # AI-readable site & route summary
│   ├── portfolioData.json          # Structured portfolio content & metadata
│   ├── robots.txt                  # Search engine crawl directives
│   ├── site.webmanifest            # Web app manifest
│   └── sitemap.xml                 # Canonical sitemap
├── scripts/
│   ├── google-apps-script-booking.gs # Optional Google Sheets + Email + Calendar webhook
│   ├── optimize-images.mjs         # Sharp WebP optimizer & mediaManifest generator
│   └── verify-dist.mjs             # Production dist/ integrity & SEO verification script
├── src/
│   ├── components/                 # Classic views, ROSA AI concierge, 43 playground widgets & 51 showcase demos
│   ├── data/                       # showcaseData.js & modeContent.js
│   ├── redesign/                   # Editorial portfolio, 4 live themes, OrderBookingModal, Lightbox & mediaManifest
│   ├── routes/                     # CorePortfolioRoute, WorkShowcaseRoute, PlaygroundRoute, StudioRoute
│   ├── store/                      # Zustand stores (usePortfolioStore, useThemeStore)
│   └── utils/                      # Asset resolvers, formatters & fallbacks
├── .env.example                    # Optional VITE_BOOKING_WEBHOOK_URL template
├── index.html                      # Entry HTML with OG, Twitter & JSON-LD @graph metadata
├── LICENSE                         # MIT License (code & scripts)
├── NOTICE.md                       # All Rights Reserved notice (media, likeness & client marks)
└── vite.config.js                  # Vite config (base: '/portfolio-website/')
```

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start local dev server
npm run dev

# 3. Build for production
npm run build

# 4. Verify production output & SEO files
node scripts/verify-dist.mjs

# 5. Preview the production build locally
npm run preview
```

---

## Optional Booking Webhook Setup (`VITE_BOOKING_WEBHOOK_URL`)

The Service Builder & `OrderBookingModal` work out of the box with WhatsApp and `mailto:` fallbacks. To enable automated booking emails, Google Sheet logging, and Google Calendar events:

1. Open Google Sheets → **Extensions → Apps Script** and paste [`scripts/google-apps-script-booking.gs`](./scripts/google-apps-script-booking.gs).
2. Deploy as a **Web App** (`Execute as: Me`, `Who has access: Anyone`) and copy the `/exec` URL.
3. For local builds, copy `.env.example` to `.env` and set:
   ```env
   VITE_BOOKING_WEBHOOK_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
   ```
4. For GitHub Actions CI/CD, add `VITE_BOOKING_WEBHOOK_URL` under **Repository Settings → Secrets and variables → Actions**.

---

## GitHub Pages Deployment

This project is pre-configured with `base: '/portfolio-website/'` in `vite.config.js` and deploys automatically via [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml):

1. In your GitHub repository, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Push to `main` (or trigger **Deploy to GitHub Pages** manually via `workflow_dispatch`).
3. Alternatively, deploy manually from local `dist/` using `npm run deploy` (`gh-pages -d dist`).

---

## License & Rights

- **Source Code & Scripts:** Licensed under the [MIT License](./LICENSE) (`Copyright (c) 2026 Roshan Panday`).
- **Personal Media, Identity & Client Assets:** Protected under [NOTICE.md](./NOTICE.md) (**All Rights Reserved**).

## Contact

- **Location:** New Delhi, India
- **Email:** [pandayroshan99@gmail.com](mailto:pandayroshan99@gmail.com)
- **GitHub:** [@Roshan-Panday](https://github.com/Roshan-Panday)
