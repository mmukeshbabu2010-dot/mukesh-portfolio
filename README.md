# Mukesh Babu — AI, Technology & Open-Source Portfolio

Personal portfolio for an ISC student exploring AI tools, technology, website management and open-source projects.

**Live portfolio:** https://mmukeshbabu2010-dot.github.io/mukesh-portfolio/  
**LinkedIn:** https://linkedin.com/in/mmukesh-babu

## Separate pages

- `index.html` — Primary immersive 3D-first portfolio entry
- `experience.html` — Independent initiatives
- `projects.html` — Selected projects and existing repository links
- `ai-lab.html` — AI tool explorations, learning workflows and responsible-use principles\n- `world.html` — Direct route to the interactive 3D portfolio museum
- `home-2d.html` — Preserved editorial 2D homepage and accessible lightweight alternative
- `education.html` — Academic journey
- `about.html` — About and areas of interest
- `contact.html` — Contact details and profile links
- `privacy.html` / `terms.html` — Existing policy pages

## Shared assets

- `assets/css/style.css` — Shared luxury graphite and champagne-gold design, responsive layouts, CSS 3D artwork and motion
- `assets/js/main.js` — Reveal animations, accessible mobile navigation, cursor glow and lightweight pointer parallax\n- `assets/css/world.css` / `assets/js/world.js` — Isolated 3D museum presentation and interaction layer (Three.js + GSAP via CDN)
- `favicon.svg` — Existing site icon
- `images/` — Existing project imagery

## Design and performance

The immersive 3D experience is the primary entry at `index.html`. The previous editorial homepage is preserved at `home-2d.html`; the multi-page 2D pages remain available as a lightweight alternative. The museum loads Three.js and GSAP on demand from a CDN and builds its book, gallery, globe and AI core from procedural geometry, so no large model assets or build step are required. Motion respects `prefers-reduced-motion`; the museum supports mouse, touch and keyboard controls, and a fallback links visitors to the standard pages when WebGL is unavailable.

## Run locally

Open `index.html` in a browser using a local static server for module support to enter the immersive portfolio. Open `home-2d.html` for the preserved 2D homepage; it needs a network connection to load Three.js and GSAP from the CDN. Keep the `assets/`, `images/`, and policy pages alongside the HTML files.

## Profile and project links

- [LinkedIn](https://linkedin.com/in/mmukesh-babu)
- [Personal GitHub](https://github.com/mmukeshbabu2010-dot)
- [Vruntime Labs](https://github.com/vruntime-labs)
- [PhantomX OS](https://github.com/vruntime-labs/phantomx-os)
- [Oqerun Store](https://github.com/vruntime-labs/oqerun-store)
- [Vruntime Ink Theme](https://github.com/vruntime-labs/vruntime-ink-theme)

Project descriptions are intentionally concise; visit each repository for current scope and development status. The AI Lab describes ongoing exploration rather than claiming production AI engineering experience.
