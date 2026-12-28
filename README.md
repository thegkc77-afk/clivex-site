# CLIVEX

CLIVEX is a short-form video clipping studio based in India. This site presents selected edits, services, campaign work, and contact details for brands and creators.

## Stack

- React 19 and Vite
- Framer Motion for interface and scroll animations
- Three.js for the animated hero visual
- `vite-plugin-singlefile` to bundle the app into one HTML file for GitHub Pages

## Run locally

```sh
cd app
npm install
npm run dev
```

Open the local URL printed by Vite. To preview a production build locally, run `npm run build` and then `npm run preview` from `app/`.

## Build

```sh
cd app
npm install
npm run build
```

Vite writes the single-file build to `app/dist/index.html`. Copy it to the repository root, replacing the existing built `index.html`. Keep the root images and site metadata files alongside it because the page uses those relative assets.

## Repository layout

- `app/src/App.jsx` - page sections and Framer Motion behavior
- `app/src/HeroScene.jsx` - Three.js hero scene
- `app/src/data.js` - work, services, process, and campaign content
- `app/src/styles.css` - app styles
- `app/index.html` - source HTML template and page metadata
- `app/package.json`, `app/vite.config.js` - scripts, dependencies, and single-file build config
- `index.html` at the repository root - generated, self-contained site output served by GitHub Pages
- `01.jpg` through `12.jpg`, `icon-180.png`, `icon-512.png`, `og-image.jpg`, `robots.txt`, `sitemap.xml` - root site assets and metadata
- `app/README.md` - source-folder build notes

## Deploy

Build from `app/`, copy `app/dist/index.html` over the root `index.html`, then commit and push the updated root file to `main`. GitHub Pages is configured to deploy from `main` / (root), so the root build is the published site. Check the Pages deployment status in the repository's Actions tab after pushing.
