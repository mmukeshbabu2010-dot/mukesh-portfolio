import { createInkTheme, bindToggle } from "./inkbleed.js";

(() => {
  const root = document.documentElement;
  if (document.body) document.body.classList.add("site-intro");
  const meta = document.querySelector('meta[name="theme-color"]');

  const updateUI = (themeName) => {
    root.dataset.theme = themeName;
    if (meta) meta.setAttribute("content", themeName === "dark" ? "#18283B" : "#F7F6F1");
    const button = document.querySelector(".theme-toggle");
    if (!button) return;
    const dark = themeName === "dark";
    button.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    button.setAttribute("aria-pressed", String(dark));
    button.querySelector(".theme-label").textContent = dark ? "DARK" : "LIGHT";
    button.querySelector(".theme-icon").textContent = dark ? "☾" : "☼";
  };

  const theme = createInkTheme({
    attribute: "data-theme",
    storageKey: "mb-portfolio-theme",
    duration: 1150,
    roughness: 0.56,
    scale: 3.2,
    edge: 0.09,
    onChange: updateUI
  });

  const mount = () => {
    const nav = document.querySelector(".nav");
    const museumBar = document.querySelector(".top > div");
    const host = nav || museumBar;
    if (!host || document.querySelector(".theme-toggle")) return;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "theme-toggle";
    button.innerHTML = '<span class="theme-icon" aria-hidden="true">☼</span><span class="theme-label">LIGHT</span><span class="theme-toggle-track" aria-hidden="true"></span>';
    bindToggle(button, theme);

    const cta = host.querySelector(".nav-cta") || host.querySelector(".exit");
    if (cta) cta.insertAdjacentElement("afterend", button);
    else host.append(button);
    updateUI(theme.get());
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount, { once: true });
  } else {
    mount();
  }
})();
