// Mobile menu
const toggle = document.querySelector(".menu-toggle");
const menu = document.querySelector(".menu");

// The dimmed area beside the drawer; tapping it closes the menu
const scrim = document.createElement("div");
scrim.className = "menu-scrim";
menu.after(scrim);

function setMenu(open) {
  menu.classList.toggle("open", open);
  scrim.classList.toggle("open", open);
  document.body.classList.toggle("menu-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  if (!open) closeDropdowns();
}

toggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
scrim.addEventListener("click", () => setMenu(false));
menu.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.classList.contains("open")) { setMenu(false); toggle.focus(); }
});
window.matchMedia("(min-width: 901px)").addEventListener("change", (event) => { if (event.matches) setMenu(false); });

// Header shadow on scroll
const header = document.querySelector(".site-header");
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 10);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// "Built for teams" accordion
const items = document.querySelectorAll(".accordion li");
items.forEach((item) => {
  item.querySelector("button").addEventListener("click", () => {
    items.forEach((other) => {
      const open = other === item;
      other.classList.toggle("open", open);
      other.querySelector("button").setAttribute("aria-expanded", String(open));
    });
  });
});

// Scale the embedded product screens to fit their frames
const fitScreen = new ResizeObserver((entries) => {
  entries.forEach(({ target }) => {
    const width = target.clientWidth;
    if (!width) return;
    // Small frames show the app's narrower layout, so the screen stays readable
    const screen = width < 560 ? 720 : 1440;
    target.style.setProperty("--w", `${screen}px`);
    target.style.setProperty("--h", `${Math.ceil(target.clientHeight * screen / width)}px`);
    target.style.setProperty("--s", width / screen);
  });
});
document.querySelectorAll(".ui").forEach((el) => fitScreen.observe(el));

// Pricing: monthly or yearly amounts
document.querySelectorAll("[data-period]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-period]").forEach((other) => other.classList.toggle("on", other === button));
    document.querySelectorAll("[data-monthly]").forEach((price) => { price.textContent = price.dataset[button.dataset.period]; });
  });
});

// Dropdowns behind the ▾ arrows
function closeDropdowns(except) {
  document.querySelectorAll(".dd.open").forEach((dd) => {
    if (dd === except) return;
    dd.classList.remove("open");
    dd.querySelector(".dd-btn").setAttribute("aria-expanded", "false");
  });
}
document.addEventListener("click", (event) => {
  const button = event.target.closest(".dd-btn");
  const dd = button && button.parentElement;
  closeDropdowns(dd);
  if (dd) button.setAttribute("aria-expanded", String(dd.classList.toggle("open")));
});
document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeDropdowns(); });

// "Best Days" card: sample figures for each channel
const insights = { All: [55, 18, 14, 8], Instagram: [52, 21, 13, 9], LinkedIn: [58, 17, 12, 8], X: [54, 19, 15, 7] };
document.querySelectorAll("[data-insight]").forEach((option) => {
  option.addEventListener("click", () => {
    const card = option.closest(".card");
    const [a, b, c, d] = insights[option.dataset.insight];
    const rest = 100 - a - b - c - d;
    const light = d + rest;
    card.querySelector(".pie").style.background = `conic-gradient(#dbeafe 0 ${light}%, #3b82f6 0 ${light + c}%, #1d4ed8 0 ${light + c + b}%, #0a1e3d 0)`;
    card.querySelectorAll(".pie b").forEach((label, i) => { label.textContent = [a, b, c, d][i] + "%"; });
    card.querySelector(".dd-btn").textContent = option.dataset.insight + " ▾";
  });
});


/* Letter wave hover: split button labels into letters (icons are left alone) */
(() => {
  const split = (button) => {
    if (button.classList.contains('btn-link') || button.querySelector('w-v')) return;
    const label = button.textContent.replace(/\s+/g, ' ').trim();
    if (!label) return;
    const named = button.closest('button, a') || button;
    if (!named.hasAttribute('aria-label') || named.dataset.autoLabel) {
      named.setAttribute('aria-label', label);
      named.dataset.autoLabel = '1';
    }
    let i = 0;
    const walker = document.createTreeWalker(button, NodeFilter.SHOW_TEXT);
    const texts = [];
    while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) texts.push(walker.currentNode);
    texts.forEach((text) => {
      const value = text.nodeValue.replace(/\s+/g, ' ');
      const word = document.createElement('w-v');
      word.setAttribute('aria-hidden', 'true');
      [...value.trim()].forEach((char) => {
        const letter = document.createElement('w-l');
        const inner = document.createElement('w-b');
        inner.textContent = char;
        inner.style.setProperty('--i', i++);
        letter.append(inner);
        word.append(letter);
      });
      text.replaceWith(value.startsWith(' ') ? ' ' : '', word, value.endsWith(' ') ? ' ' : '');
    });
  };
  document.querySelectorAll('.btn, .hbtn, .site-header .nav > a, .site-header .nav .dd-btn, .site-header .login, .top .pill-label').forEach((button) => {
    split(button);
    // Split again if a script replaces the text, such as Connect / Disconnect
    new MutationObserver(() => split(button)).observe(button, { childList: true });
  });
})();

/* Live post: give each feature card its "Post published" message */
(() => {
  const slots = ['Instagram · 7:00 PM', 'LinkedIn · 9:00 AM', 'X · 12:30 PM', 'Facebook · 6:15 PM', 'TikTok · 8:00 PM', 'Instagram · 11:30 AM'];
  document.querySelectorAll('.tool .ui').forEach((screen, i) => {
    const toast = document.createElement('div');
    toast.className = 'post-toast';
    toast.setAttribute('aria-hidden', 'true');
    toast.innerHTML = `<i>✓</i><span>Post published<small>${slots[i % slots.length]}</small></span>`;
    screen.append(toast);
  });
})();

/* Header menu: the Features dropdown opens when the mouse is over it (desktop widths) */
document.querySelectorAll('.site-header .nav .dd').forEach((dd) => {
  const button = dd.querySelector('.dd-btn');
  const wide = window.matchMedia('(min-width: 901px)');
  let timer;
  const set = (open) => {
    dd.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
  };
  dd.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse' || !wide.matches) return;
    clearTimeout(timer);
    dd.dataset.hover = '1';
    closeDropdowns(dd);
    set(true);
  });
  dd.addEventListener('pointerleave', () => {
    if (!dd.dataset.hover) return;
    delete dd.dataset.hover;
    timer = setTimeout(() => set(false), 200);
  });
  // A mouse click on an already hovered menu must not close it again
  button.addEventListener('click', (event) => {
    if (dd.dataset.hover && event.detail) { event.stopPropagation(); set(true); }
  });
});
