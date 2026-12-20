# Mukesh Babu — Personal Portfolio

<div align="center">

  **A learning-first portfolio documenting projects, experiments and an ongoing journey through technology.**

  <a href="https://mmukeshbabu2010-dot.github.io/mukesh-portfolio/"><strong>Visit the live portfolio ↗</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/mmukeshbabu2010-dot"><strong>GitHub profile ↗</strong></a>

  <br><br>

  <img src="https://img.shields.io/badge/status-personal%20project-9BCF00?style=flat-square" alt="Personal project">
  <img src="https://img.shields.io/badge/interface-responsive-202020?style=flat-square" alt="Responsive interface">
  <img src="https://img.shields.io/badge/3D-interactive-202020?style=flat-square" alt="Interactive 3D">

</div>

---

## Overview

This is my personal portfolio: a place to introduce myself, share selected projects, document independent initiatives and show what I'm learning.

The site uses a dark editorial visual style with a bright lime accent, responsive layouts, motion details and interactive 3D elements. It is built as a lightweight multi-page website rather than a framework-heavy application.

## Explore the site

| Page | What you'll find |
| --- | --- |
| [Home](index.html) | Introduction, featured directions and navigation through the portfolio. |
| [Projects](projects.html) | Selected software, hardware and education-related projects. |
| [Experience](experience.html) | Independent initiatives and responsibilities. |
| [AI Lab](ai-lab.html) | Explorations with AI tools, workflows and responsible-use principles. |
| [3D World](world.html) | An optional interactive 3D experience. |
| [Education](education.html) | Academic journey. |
| [About](about.html) | Background, interests and areas of exploration. |
| [Contact](contact.html) | Contact and profile links. |

The repository also includes [Privacy](privacy.html) and [Terms](terms.html) pages.

## Selected projects

- **[JEE Tracker](https://github.com/mmukeshbabu2010-dot/jee-tracker)** — an offline-first study tracker with web and standalone mini-app clients.
- **[Universal Admin Dashboard](https://github.com/mmukeshbabu2010-dot/Admin-dashboard)** — a standalone dashboard project exploring reusable, site-scoped management through server-side adapters.
- **[RigCraft 3D](https://github.com/mmukeshbabu2010-dot/rigcraft-3d)** — a browser-based 3D PC configurator with a sample parts catalogue and compatibility checks.
- **[Oqerun OS](https://github.com/vruntime-labs/oqerun-os)** — a browser-native OS-style project with a cloud backend.
- **[PhantomX OS](https://github.com/vruntime-labs/phantomx-os)** — a browser-based cyberdeck launcher.
- **[Oqerun Store](https://github.com/vruntime-labs/oqerun-store)** — an app catalogue and client; the native installation bridge is still in progress.

The portfolio's project page may include additional experiments and community work. Each linked repository is the source of truth for its current scope and status.

## Design & implementation

- **Structure:** separate HTML pages with shared navigation and footer.
- **Styling:** shared CSS, responsive layouts, visual effects and reduced-motion considerations.
- **Interaction:** lightweight JavaScript for navigation, reveal effects and pointer interactions.
- **3D:** a Three.js-powered hero visual and an optional 3D experience in `world.html`.
- **Animation:** GSAP is loaded by the 3D experience where used.
- **Assets:** local styles, scripts, favicon and project imagery.

### Repository map

```text
.
├── index.html
├── about.html
├── experience.html
├── projects.html
├── ai-lab.html
├── world.html
├── education.html
├── contact.html
├── privacy.html
├── terms.html
├── favicon.svg
├── assets/
│   ├── css/
│   │   ├── style.css
│   │   └── world.css
│   └── js/
│       ├── main.js
│       ├── hero3d.js
│       └── world.js
└── images/
    └── project imagery
```

## Run locally

You can use any static HTTP server from the repository root.

**Python**

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

**Node.js (if you already have a static server installed)**

```bash
npx serve .
```

Opening the files directly may work for basic pages, but a local HTTP server is recommended for consistent asset loading and module behaviour. The 3D experience may need an internet connection for its externally loaded libraries.

## Performance & accessibility notes

- The standard pages are the primary way to explore the portfolio; the 3D page is an optional experience.
- Motion-sensitive visitors should have a reduced-motion preference available through their operating system or browser.
- 3D rendering depends on browser and device graphics support. If WebGL is unavailable, use the standard portfolio pages.
- Interactive 3D effects are progressive enhancements, not required to read the site's content.

## Separate initiatives

**Quantora Digital** and **Vruntime Labs** are distinct initiatives and are presented separately throughout the portfolio.

## Contact

- [GitHub](https://github.com/mmukeshbabu2010-dot)
- [LinkedIn](https://www.linkedin.com/in/mukesh-babu/)
- [Instagram](https://www.instagram.com/mukesh._2010/)
- [Email](mailto:mmukeshbabu.2010@gmail.com)

---

<div align="center">
  <sub>Built and maintained as a personal learning and project showcase.</sub>
</div>
