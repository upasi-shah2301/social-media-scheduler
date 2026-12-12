// GSAP animations for every page. If GSAP cannot load, the pages simply stay still.
(() => {
  // Skip inside the small product screens, and for people who ask for less motion
  if (!window.gsap || window.self !== window.top) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  const all = (selector) => gsap.utils.toArray(selector);
  const CLEAN = "transform,opacity,visibility,transition";
  gsap.defaults({ ease: "power3.out", duration: 0.7 });

  // Fade and slide elements in, then remove every inline style again
  function enter(targets, from = {}, delay = 0) {
    const list = typeof targets === "string" ? all(targets) : targets;
    if (!list.length) return;
    gsap.set(list, { transition: "none" });
    gsap.from(list, { autoAlpha: 0, y: 24, stagger: 0.07, delay, clearProps: CLEAN, ...from });
  }

  // Same, but when the element scrolls into view
  function reveal(selector) {
    const list = all(selector);
    if (!list.length || !window.ScrollTrigger) return;
    gsap.set(list, { autoAlpha: 0, y: 36, transition: "none" });
    ScrollTrigger.batch(list, {
      start: "top 96%",
      once: true,
      onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, stagger: 0.1, overwrite: true, clearProps: CLEAN }),
    });
  }

  // Numbers count up to the value written in the page
  function countUp(selector) {
    all(selector).forEach((el) => {
      const text = el.textContent.trim();
      const match = text.match(/^([^\d]*)(\d[\d,]*(?:\.\d+)?)(.*)$/);
      if (!match) return;
      const [, before, number, after] = match;
      const decimals = (number.split(".")[1] || "").length;
      const grouped = number.includes(",");
      const state = { value: 0 };
      gsap.to(state, {
        value: parseFloat(number.replace(/,/g, "")),
        duration: 1.4,
        ease: "power2.out",
        scrollTrigger: window.ScrollTrigger ? { trigger: el, start: "top 96%", once: true } : null,
        onUpdate: () => {
          const shown = state.value.toLocaleString("en-US", {
            minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: grouped,
          });
          el.textContent = before + shown + after;
        },
        onComplete: () => { el.textContent = text; },
      });
    });
  }

  // Lines draw themselves from left to right
  function draw(selector) {
    all(selector).forEach((line) => {
      const length = line.getTotalLength?.();
      if (!length) return;
      gsap.fromTo(line, { strokeDasharray: length, strokeDashoffset: length },
        { strokeDashoffset: 0, duration: 1.6, delay: 0.3, ease: "power2.inOut", clearProps: "strokeDasharray,strokeDashoffset" });
    });
  }

  // Bars grow from their base
  function grow(selector, from) {
    const list = all(selector);
    if (list.length) gsap.from(list, { ...from, duration: 1, delay: 0.3, stagger: 0.05, clearProps: "transform" });
  }

  // ---- Website pages ----
  enter(".site-header .brand, .site-header .nav > *, .site-header .actions > *", { y: -16, stagger: 0.05, duration: 0.5 });
  enter(".hero-copy > *, .price-head > *", { stagger: 0.12 }, 0.15);
  enter(".hero-stage > *", { y: 60, stagger: 0.15, duration: 0.9 }, 0.5);
  enter(".hills svg", { y: 80, stagger: 0.12, duration: 1.2 });
  reveal([
    ".logos h2", ".logo-row li", ".split > div", ".section-head:not(.price-head) > *", ".tool",
    ".testimonials-head > *", ".quote", ".cta > *", ".footer-cols > div", ".footer-bottom",
    ".billing", ".price", ".compare", ".pricing h2", ".faq details", ".audience",
    ".report-shot", ".report h2", ".report-cards > *",
  ].join(","));
  countUp(".kpis dd, .kpi-row b");
  grow(".platform .track span", { scaleX: 0, transformOrigin: "left center" });
  if (all(".pie").length) gsap.from(".pie", { rotation: -120, scale: 0.6, duration: 1.2, delay: 0.6, clearProps: "transform" });

  // Cards lift slightly under the mouse
  if (window.matchMedia("(hover: hover)").matches) {
    all(".quote, .price, .audience, .stat").forEach((card) => {
      card.addEventListener("mouseenter", () => gsap.to(card, { y: -6, duration: 0.25, overwrite: "auto" }));
      card.addEventListener("mouseleave", () => gsap.to(card, { y: 0, duration: 0.25, overwrite: "auto", clearProps: "transform" }));
    });
  }

  // ---- Login and signup ----
  enter(".auth form > *", { y: 18, stagger: 0.06, duration: 0.5 });
  enter(".aside > *", { x: 32, y: 0, stagger: 0.12 }, 0.2);

  // ---- App pages ----
  enter(".side > *:not(nav), .side nav a, .side li", { x: -18, y: 0, stagger: 0.025, duration: 0.4 });
  enter(".content > *:not(dialog), [data-panel]:not([hidden]) > *", { stagger: 0.08 }, 0.1);
  enter(".stat, .up li, .chlist li, .grid2 .post, .lines li, .states > *", { y: 16, stagger: 0.05 }, 0.25);
  enter(".week .day, .days button", { y: 10, scale: 0.96, stagger: 0.012, duration: 0.35 }, 0.3);
  enter("tbody tr", { x: -14, y: 0, stagger: 0.08 }, 0.5);
  countUp(".stat strong");
  draw(".spark path, .chart polyline:first-of-type");
  grow(".bar i", { scaleX: 0, transformOrigin: "left center" });
  grow(".bars i", { scaleY: 0, transformOrigin: "center bottom" });

  // ---- Interactions ----
  document.addEventListener("click", (event) => {
    const dropdown = event.target.closest(".dd-btn")?.parentElement;
    if (dropdown?.classList.contains("open")) {
      gsap.fromTo(dropdown.querySelector(".dd-list"), { autoAlpha: 0, y: -8 }, { autoAlpha: 1, y: 0, duration: 0.2, clearProps: CLEAN });
    }
    const tab = event.target.closest("[data-tab]");
    if (tab) enter(all(`[data-panel="${tab.dataset.tab}"] > *`), { y: 16, duration: 0.4 });
    if (event.target.closest(".days button")) enter(all("#day-posts > *"), { y: 12, duration: 0.3 });
    if (event.target.closest("[data-period]")) enter(all("[data-monthly]"), { y: 10, duration: 0.3 });
    if (event.target.closest("[data-delete]")) enter(all("dialog[open]"), { y: 20, scale: 0.94, duration: 0.3 });
  });

  // Toast messages slide in as they appear
  new MutationObserver((changes) => {
    changes.forEach((change) => change.addedNodes.forEach((node) => {
      if (node.nodeType !== 1) return;
      const toasts = node.matches(".toast") ? [node] : [...node.querySelectorAll(".toast")];
      if (toasts.length && !node.closest(".states")) enter(toasts, { x: 40, y: 0, duration: 0.35 });
    }));
  }).observe(document.body, { childList: true, subtree: true });
})();
