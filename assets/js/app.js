// Shared interactive behavior for Queuora app and auth pages.
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const on = (s, event, fn) => $$(s).forEach((el) => el.addEventListener(event, fn));
const only = (list, chosen, cls = "on") => list.forEach((el) => el.classList.toggle(cls, el === chosen));

// Theme (light / dark screens from the design)
const root = document.documentElement;
on("[data-theme-toggle]", "click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try { localStorage.setItem("theme", next); } catch (e) {}
});

// Mobile sidebar
on(".menu-btn, .scrim", "click", () => document.body.classList.toggle("nav-open"));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") document.body.classList.remove("nav-open");
});

// Toasts
function toast(message, type = "") {
  let box = $(".toasts");
  if (!box) { box = document.body.appendChild(document.createElement("div")); box.className = "toasts"; box.setAttribute("role", "status"); }
  const el = document.createElement("div");
  el.className = "toast " + type;
  el.innerHTML = "<p></p><button type='button' aria-label='Dismiss'>✕</button>";
  el.firstChild.textContent = message;
  el.lastChild.onclick = () => el.remove();
  box.appendChild(el);
  if (box.children.length > 4) box.firstChild.remove();
  setTimeout(() => el.remove(), 6000);
}
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-toast]");
  if (el) toast(el.dataset.toast, el.dataset.type);
});

// Segmented controls
on(".seg button", "click", (e) => only($$("button", e.target.parentElement), e.target));

// Delete a post, with confirmation
const confirmBox = $("#confirm");
let doomed;
document.addEventListener("click", (e) => {
  const del = e.target.closest("[data-delete]");
  if (del) { doomed = del.closest(".post"); confirmBox.showModal(); }
  const copy = e.target.closest("[data-copy]");
  if (copy) { const post = copy.closest(".slot") || copy.closest(".post"); post.after(post.cloneNode(true)); toast("Post duplicated"); }
});
confirmBox?.addEventListener("close", () => {
  if (confirmBox.returnValue !== "delete" || !doomed) return;
  (doomed.closest(".slot") || doomed).remove();
  toast("Post deleted");
});

// Queue tabs
on("[data-tab]", "click", (e) => {
  const tab = e.currentTarget;
  only($$("[data-tab]"), tab);
  $$("[data-panel]").forEach((p) => (p.hidden = p.dataset.panel !== tab.dataset.tab));
});

// Drafts search
$("#draft-search")?.addEventListener("input", (e) => {
  const q = e.target.value.toLowerCase();
  $$(".grid2 .post").forEach((p) => (p.hidden = !p.textContent.toLowerCase().includes(q)));
});

// Composer
const text = $("#post-text");
if (text) {
  const update = () => {
    const n = [...text.value].length;
    const over = n - 280;
    $("#count-x").textContent = `X  ${n} / 280`;
    $("#count-x").classList.toggle("over", over > 0);
    $("#count-ig").textContent = `Instagram  ${n} / 2,200`;
    $("#warning").hidden = over <= 0 || !$('[data-net="x"][aria-pressed="true"]');
    $("#over").textContent = over;
    $("#preview-text").textContent = text.value;
  };
  text.addEventListener("input", update);
  on(".chip", "click", (e) => {
    const c = e.currentTarget;
    c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") !== "true");
    update();
  });
  on(".media button", "click", (e) => e.target.closest(".media").remove());
  update();
}

// Calendar day panel
on(".days button", "click", (e) => {
  const day = e.currentTarget;
  only($$(".days button"), day, "sel");
  const events = $$(".ev", day);
  $("#day-title").textContent = day.dataset.label;
  $("#day-count").textContent = `${events.length} post${events.length === 1 ? "" : "s"} scheduled`;
  $("#day-posts").replaceChildren(...events.map((ev) => {
    const p = document.createElement("p");
    p.className = "card post";
    p.textContent = ev.textContent;
    return p;
  }));
});

// Sortable analytics table
on("th[data-sort]", "click", (e) => {
  const col = e.currentTarget.cellIndex;
  const body = $("tbody", e.currentTarget.closest("table"));
  const num = (row) => parseFloat(row.cells[col].textContent.replace(/[,%]/g, ""));
  body.append(...[...body.rows].sort((a, b) => num(b) - num(a)));
});

// Settings toggles for channels
on("[data-connect]", "click", (e) => {
  const b = e.target;
  const connected = b.textContent === "Disconnect";
  b.textContent = connected ? "Connect" : "Disconnect";
  b.className = "btn " + (connected ? "btn-primary" : "btn-ghost");
  toast(connected ? "Channel disconnected" : "Channel connected");
});

// Billing toggle (design shows the yearly prices)
on(".billing button", "click", (e) => {
  only($$(".billing button"), e.currentTarget);
  const monthly = e.currentTarget.dataset.period === "monthly";
  $$("[data-monthly]").forEach((el) => (el.textContent = monthly ? el.dataset.monthly : el.dataset.yearly));
});

// Form navigation
function go(url, message) {
  try { if (message) sessionStorage.setItem("message", message); } catch (e) {}
  location.href = url;
}
on("form[data-next]", "submit", (e) => {
  e.preventDefault();
  go(e.currentTarget.dataset.next, e.currentTarget.dataset.msg);
});

// Buttons that lead to another page
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-href]");
  if (el) go(el.dataset.href, el.dataset.msg);
});

// Confirmation carried over from the previous page
try {
  const message = sessionStorage.getItem("message");
  if (message) { sessionStorage.removeItem("message"); toast(message); }
} catch (e) {}
on("form[data-saved]", "submit", (e) => {
  e.preventDefault();
  toast(e.currentTarget.dataset.saved);
});

// Scale the embedded product screens to fit their frames
const fitScreen = new ResizeObserver((entries) => {
  entries.forEach(({ target }) => target.style.setProperty("--s", target.clientWidth / 1440));
});
document.querySelectorAll(".ui").forEach((el) => fitScreen.observe(el));

// Site header menu (marketing pages, small screens)
const navToggle = $(".nav-toggle");
navToggle?.addEventListener("click", () => {
  navToggle.setAttribute("aria-expanded", String($(".site-nav").classList.toggle("open")));
});

// Inline form errors, as drawn on the sign-up screen
$$("[data-error]").forEach((input) => {
  const note = document.createElement("small");
  note.className = "error";
  note.textContent = input.dataset.error;
  note.hidden = true;
  input.after(note);
  input.addEventListener("invalid", () => { note.hidden = false; input.setAttribute("aria-invalid", "true"); });
  input.addEventListener("input", () => { if (input.validity.valid) { note.hidden = true; input.removeAttribute("aria-invalid"); } });
});

// Dropdowns: channel switcher and account menu
function closeDropdowns(except) {
  $$(".dd.open").forEach((dd) => {
    if (dd === except) return;
    dd.classList.remove("open");
    $(".dd-btn", dd).setAttribute("aria-expanded", "false");
  });
}
document.addEventListener("click", (e) => {
  const button = e.target.closest(".dd-btn");
  const dd = button?.parentElement;
  closeDropdowns(dd);
  if (dd) button.setAttribute("aria-expanded", String(dd.classList.toggle("open")));
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDropdowns(); });

// Show one channel's posts
on("[data-filter]", "click", (e) => {
  const net = e.currentTarget.dataset.filter;
  const name = e.currentTarget.textContent.replace(/^(IG|in|X|f|♪)(?=.)/, "").trim();
  $(".pill-label").textContent = net ? name : "All channels";
  const items = $$(".up li, [data-panel='queue'] .slot, .grid2 .post, #day-posts .post");
  items.forEach((item) => { item.style.display = !net || $(".ch." + net, item) ? "" : "none"; });
  if (!items.length) toast(net ? `Channel set to ${name}` : "Showing all channels");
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
