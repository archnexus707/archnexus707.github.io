/* ============================================================
   DGM-707 // app.js
   Cyberpunk Red Team Portfolio
   ============================================================ */

const $  = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

/* -------- Tiny helpers -------- */
function toast(msg) {
  const t = $("#toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove("show"), 1400);
}
function fmtDate(iso) {
  try { return new Date(iso).toLocaleDateString(undefined, { year:"numeric", month:"short", day:"2-digit" }); }
  catch { return ""; }
}
function escapeHTML(s) {
  return String(s || "")
    .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
    .replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}

/* ============================================================
   BOOT SEQUENCE
   ============================================================ */
(function bootSequence() {
  const boot = $("#boot");
  if (!boot) return;

  // Skip boot if user has already seen it this session
  if (sessionStorage.getItem("dgm.booted") === "1") {
    boot.remove();
    return;
  }

  const lines = [
    "> <b>dgm-console</b> v5.0.0 loading…",
    "> handshake with <b>archnexus707</b> … <span class='ok'>[ OK ]</span>",
    "> clearance: <span class='warn'>RED TEAM</span> · scope: <span class='ok'>AUTHORIZED</span>",
    "> session <b>0xA1E7-CAFE-2026</b>",
    "> ready — welcome, operator.<span class='boot__cursor'></span>"
  ];

  const host = $("#bootLines");
  let i = 0;
  (function next() {
    if (i >= lines.length) {
      setTimeout(() => {
        boot.classList.add("is-done");
        setTimeout(() => boot.remove(), 300);
        sessionStorage.setItem("dgm.booted", "1");
      }, 300);
      return;
    }
    const el = document.createElement("div");
    el.className = "boot__line";
    el.innerHTML = lines[i++];
    host.appendChild(el);
    setTimeout(next, 100 + Math.random() * 80);
  })();

  $("#bootSkip")?.addEventListener("click", () => {
    boot.classList.add("is-done");
    setTimeout(() => boot.remove(), 300);
    sessionStorage.setItem("dgm.booted", "1");
  });
})();

/* ============================================================
   NAV — mobile burger + year
   ============================================================ */
$("#burger")?.addEventListener("click", () => {
  $("#tabs")?.classList.toggle("is-open");
});
const yearEl = $("#year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

/* ============================================================
   COPY BUTTONS
   ============================================================ */
$$("[data-copy]").forEach(btn => {
  btn.addEventListener("click", async (e) => {
    e.preventDefault();
    const val = btn.getAttribute("data-copy");
    try {
      await navigator.clipboard.writeText(val);
      toast("Copied to clipboard");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = val;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch {}
      ta.remove();
      toast("Copied");
    }
  });
});

/* ============================================================
   TYPEWRITER (hero status line)
   ============================================================ */
(function typer() {
  const el = $("#typed");
  if (!el) return;
  const phrases = [
    "Head of Cybersecurity online. Engagement authorized.",
    "Red team operator ready. MITRE ATT&CK mapping active.",
    "Responsible disclosure channel open. Coordinating fixes.",
    "Threat intel feed syncing … IOCs up to date."
  ];
  let p = 0, i = 0, deleting = false;
  const caret = '<span class="caret"></span>';

  function tick() {
    const full = phrases[p];
    if (!deleting) {
      i++;
      el.innerHTML = full.slice(0, i) + caret;
      if (i === full.length) { deleting = true; return setTimeout(tick, 1800); }
      return setTimeout(tick, 28 + Math.random() * 40);
    }
    i--;
    el.innerHTML = full.slice(0, i) + caret;
    if (i === 0) { deleting = false; p = (p + 1) % phrases.length; return setTimeout(tick, 500); }
    setTimeout(tick, 14);
  }
  setTimeout(tick, 900);
})();

/* ============================================================
   SKILL BARS (fill on scroll-in)
   ============================================================ */
(function skillBars() {
  const bars = $$(".bar__fill");
  if (!bars.length) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        const pct = en.target.dataset.pct || "80";
        en.target.style.right = `${100 - Number(pct)}%`;
        io.unobserve(en.target);
      }
    });
  }, { threshold: .4 });
  bars.forEach(b => io.observe(b));
})();

/* ============================================================
   COMMAND PALETTE (Ctrl/Cmd+K)
   ============================================================ */
(function cmdk() {
  const overlay = $("#cmdk");
  if (!overlay) return;
  const input = $("#cmdkInput");
  const list  = $("#cmdkList");

  const items = [
    { label: "Go to Profile",          href: "index.html",    icon: "user",   kbd: "g p" },
    { label: "Go to Skills / Arsenal", href: "skills.html",   icon: "zap",    kbd: "g s" },
    { label: "Go to Operations (projects)", href: "projects.html", icon: "folder", kbd: "g o" },
    { label: "Go to Secure Comms",     href: "contact.html",  icon: "radio",  kbd: "g c" },
    { label: "Open GitHub profile",    href: "https://github.com/archnexus707", ext: true, icon: "github" },
    { label: "Open LinkedIn",          href: "https://tz.linkedin.com/in/dickson-godwin-963114249", ext: true, icon: "link" },
    { label: "Copy email",             action: "copy-email",  icon: "mail" },
    { label: "Run: whoami",            action: "whoami",      icon: "terminal" },
    { label: "Run: nmap localhost",    action: "nmap",        icon: "radar" },
    { label: "Toggle scanlines",       action: "toggle-scan", icon: "grid" },
  ];

  const ICONS = {
    user:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/></svg>',
    zap:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>',
    folder:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
    radio:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="2"/><path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 15.5a5 5 0 0 0 0-7M5 5a9 9 0 0 0 0 14M19 19a9 9 0 0 0 0-14"/></svg>',
    github:  '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.8 10.9.6.1.8-.2.8-.6v-2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.1.1 1.7 1.2 1.7 1.2 1 1.7 2.7 1.2 3.3.9.1-.7.4-1.2.7-1.5-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.4-2.3 1.2-3.1-.1-.3-.5-1.5.1-3 0 0 1-.3 3.2 1.2.9-.3 1.9-.4 2.9-.4s2 .1 2.9.4c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.7.1 3 .7.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6 4.6-1.5 7.8-5.8 7.8-10.9C23.5 5.7 18.3.5 12 .5z"/></svg>',
    link:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M10 14l-1 1a4 4 0 0 1-5.7-5.7l3-3a4 4 0 0 1 5.7 0M14 10l1-1a4 4 0 0 1 5.7 5.7l-3 3a4 4 0 0 1-5.7 0"/></svg>',
    mail:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 7 9-7"/></svg>',
    terminal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/></svg>',
    radar:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l6-6"/></svg>',
    grid:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>',
  };

  let activeIndex = 0;

  function render(filter = "") {
    const q = filter.toLowerCase().trim();
    const filtered = items.filter(it => !q || it.label.toLowerCase().includes(q));
    list.innerHTML = filtered.map((it, i) => `
      <div class="cmdk__item ${i === activeIndex ? "is-active" : ""}" data-idx="${items.indexOf(it)}">
        ${ICONS[it.icon] || ""}
        <span>${escapeHTML(it.label)}</span>
        ${it.kbd ? `<kbd>${it.kbd}</kbd>` : ""}
      </div>
    `).join("") || `<div style="padding:16px;color:var(--fg-2);font-family:var(--mono);font-size:12px">no results</div>`;
    list._filtered = filtered;
  }

  function execItem(it) {
    if (!it) return;
    if (it.href) {
      if (it.ext) window.open(it.href, "_blank", "noopener");
      else location.href = it.href;
      close();
      return;
    }
    if (it.action === "copy-email") {
      navigator.clipboard?.writeText("dicksonmassawe707@gmail.com").then(() => toast("Email copied"));
    }
    if (it.action === "whoami") {
      toast("dgm-707 :: red-team operator");
    }
    if (it.action === "nmap") {
      toast("Scan complete — 1 host up, 4 ports open");
    }
    if (it.action === "toggle-scan") {
      document.body.classList.toggle("no-scan");
      const on = !document.body.classList.contains("no-scan");
      toast(`Scanlines ${on ? "on" : "off"}`);
      $(".bg-scan").style.display = on ? "" : "none";
    }
    close();
  }

  function open()  { overlay.classList.add("is-open"); activeIndex = 0; input.value = ""; render(); setTimeout(() => input.focus(), 30); }
  function close() { overlay.classList.remove("is-open"); }

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      overlay.classList.contains("is-open") ? close() : open();
      return;
    }
    if (!overlay.classList.contains("is-open")) return;
    if (e.key === "Escape") return close();
    if (e.key === "ArrowDown") { e.preventDefault(); activeIndex = Math.min((list._filtered?.length || 1) - 1, activeIndex + 1); render(input.value); }
    if (e.key === "ArrowUp")   { e.preventDefault(); activeIndex = Math.max(0, activeIndex - 1); render(input.value); }
    if (e.key === "Enter")     { e.preventDefault(); execItem(list._filtered?.[activeIndex]); }
  });

  $("#cmdkOpen")?.addEventListener("click", open);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
  input.addEventListener("input", () => { activeIndex = 0; render(input.value); });
  list.addEventListener("click", (e) => {
    const row = e.target.closest(".cmdk__item");
    if (!row) return;
    const idx = Number(row.dataset.idx);
    execItem(items[idx]);
  });
})();

/* ============================================================
   PROJECTS PAGE
   ============================================================ */
const FEATURED = [
  {
    name: "NUNGUNUNGU",
    url: "https://github.com/archnexus707/nungunungu",
    desc: "Windows C2 agent demonstrating LSA-based privilege escalation with multi-layer shellcode encryption and Defender evasion.",
    tags: [{t:"Go",c:"cyan"}, {t:"C2",c:"red"}, {t:"Research",c:"amber"}],
    threat: "CRITICAL"
  },
  {
    name: "EYE_OF_ZEUS",
    url: "https://github.com/archnexus707",
    desc: "Advanced network reconnaissance + MITM traffic analysis (ARP poisoning, HTTPS interception, credential capture).",
    tags: [{t:"Python",c:""}, {t:"Recon",c:"red"}, {t:"MITM",c:"amber"}]
  },
  {
    name: "NEONHUNTER",
    url: "https://github.com/archnexus707/NEONHUNTER",
    desc: "GUI-based bug bounty & web fuzzing framework — XSS, SQLi, SSTI, Open Redirect, HPP with blind-callback detection.",
    tags: [{t:"Python",c:""}, {t:"Fuzzer",c:"red"}, {t:"Bug-Bounty",c:"green"}]
  },
  {
    name: "M2TOOL",
    url: "https://github.com/archnexus707/M2TOOL",
    desc: "Python anti-malware + SOC monitoring node with VirusTotal multi-engine scans, heuristic analysis, automated alerting.",
    tags: [{t:"Python",c:""}, {t:"SOC",c:"cyan"}, {t:"Monitoring",c:""}]
  },
  {
    name: "TuFFSnatcher",
    url: "https://github.com/archnexus707",
    desc: "Credential extraction + password attack simulation research tool. Tkinter GUI, multi-threaded, controlled-lab only.",
    tags: [{t:"Python",c:""}, {t:"Research",c:"amber"}]
  },
  {
    name: "T_DOWN",
    url: "https://github.com/archnexus707",
    desc: "Educational PowerShell tool for Windows security configuration assessment — UAC bypass analysis, registry, persistence.",
    tags: [{t:"PowerShell",c:""}, {t:"Red-Team",c:"red"}]
  }
];

function repoFeaturedCard(p) {
  return `
    <a class="repo" href="${p.url}" target="_blank" rel="noreferrer">
      <span class="repo__featured-tag">FEATURED</span>
      <div class="repo__top">
        <div class="repo__name">${escapeHTML(p.name)}</div>
      </div>
      <div class="repo__desc">${escapeHTML(p.desc)}</div>
      <div class="repo__meta">
        ${p.tags.map(t => `<span class="badge ${t.c ? "badge--"+t.c : ""}">${escapeHTML(t.t)}</span>`).join("")}
        ${p.threat ? `<span class="badge badge--red">THREAT: ${p.threat}</span>` : ""}
      </div>
    </a>
  `;
}

(function featured() {
  const host = $("#featured");
  if (!host) return;
  host.innerHTML = FEATURED.map(repoFeaturedCard).join("");
})();

/* GitHub repo grid */
(function githubRepos() {
  const grid = $("#repoGrid");
  if (!grid) return;
  const status = $("#repoStatus");
  const qEl    = $("#q");
  const lEl    = $("#lang");
  let all = [];

  function card(r) {
    const lang = r.language || "—";
    const updated = r.updated_at ? fmtDate(r.updated_at) : "";
    const desc = escapeHTML(r.description || "No description provided.");
    return `
      <a class="repo" href="${r.html_url}" target="_blank" rel="noreferrer">
        <div class="repo__top">
          <div class="repo__name">${escapeHTML(r.name)}</div>
          <span class="badge badge--cyan">${escapeHTML(lang)}</span>
        </div>
        <div class="repo__desc">${desc}</div>
        <div class="repo__meta">
          <span class="badge">★ ${r.stargazers_count}</span>
          <span class="badge">⑂ ${r.forks_count}</span>
          <span class="badge">${updated}</span>
        </div>
      </a>
    `;
  }

  function apply() {
    const q = (qEl?.value || "").toLowerCase().trim();
    const lang = (lEl?.value || "");
    const filtered = all.filter(r => {
      const hay = `${r.name} ${r.description || ""}`.toLowerCase();
      return (!q || hay.includes(q)) && (!lang || (r.language || "") === lang);
    });
    grid.innerHTML = filtered.map(card).join("") || `<div class="muted mono small">no matching repositories.</div>`;
    if (status) status.innerHTML = `displaying <b>${filtered.length}</b> of <b>${all.length}</b> repositories`;
  }

  async function load() {
    if (status) status.textContent = "pulling repositories from github…";
    if (grid) grid.innerHTML = Array(6).fill('<div class="skeleton"></div>').join('');
    try {
      const res = await fetch("https://api.github.com/users/archnexus707/repos?per_page=100&sort=updated");
      if (!res.ok) throw new Error("api");
      const data = await res.json();
      all = data.sort((a,b) => new Date(b.updated_at) - new Date(a.updated_at));
      const langs = [...new Set(all.map(r => r.language).filter(Boolean))].sort();
      if (lEl) {
        lEl.innerHTML = `<option value="">ALL LANGUAGES</option>` + langs.map(l => `<option value="${escapeHTML(l)}">${escapeHTML(l)}</option>`).join("");
      }
      apply();
    } catch {
      if (status) status.textContent = "could not reach github api (rate limited / offline). featured modules still visible above.";
    }
  }

  qEl?.addEventListener("input", apply);
  lEl?.addEventListener("change", apply);
  load();
})();

/* ============================================================
   Hover spotlight fallback (already via CSS hover, this adds subtle parallax)
   ============================================================ */
$$(".idcard, .card, .module").forEach(card => {
  card.addEventListener("mousemove", (e) => {
    const r = card.getBoundingClientRect();
    const mx = ((e.clientX - r.left) / r.width - .5) * 2;
    const my = ((e.clientY - r.top) / r.height - .5) * 2;
    card.style.setProperty("--mx", (50 + mx * 20) + "%");
    card.style.setProperty("--my", (50 + my * 20) + "%");
  });
});

/* ============================================================
   GRAPHICAL UPGRADE v5.0 — 20 features
   ============================================================ */

/* #17 ASCII art in DevTools console */
console.log('%c' + [
  '  ____   ____ __  __       _____ ___  _____ ',
  ' |  _ \\ / ___|  \\/  |     |___  / _ \\|___  |',
  ' | | | | |  _| |\\/| |_____  / / | | |  / / ',
  ' | |_| | |_| | |  | |_____/ /| |_| | / /  ',
  ' |____/ \\____|_|  |_|    /_/  \\___/ /_/   ',
  '',
  ' archnexus707 // red team operator console',
  ' Looking for vulnerabilities? Check my disclosures.',
  '',
].join('\n'), 'color:#ff2b4a;font-family:monospace;font-size:11px');
console.log('%c[+] Engagement authorized. Session active.', 'color:#00ff9f;font-family:monospace');
console.log('%c[*] Respect the scope. Hack responsibly.', 'color:#00e5ff;font-family:monospace');

/* #1 Scroll-reveal observer */
(function scrollReveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('is-visible'); revealIO.unobserve(en.target); }
    });
  }, { threshold: .1, rootMargin: '0px 0px -50px 0px' });
  const targets = $$('.section, .matrix__cell, .trophy, .cert, .op, .hero__left, .hero__right, .disc-row, .card, .repo, .module, .channel');
  targets.forEach((el, i) => {
    el.classList.add('reveal');
    const parent = el.parentElement;
    if (parent) {
      const sameClass = el.className.split(' ')[0];
      const siblings = $$('.' + sameClass, parent);
      const idx = siblings.indexOf(el);
      if (idx > 0 && idx <= 6) el.classList.add('reveal-d' + idx);
    }
    revealIO.observe(el);
  });
})();

/* #2 Radial cursor spotlight on cards */
(function cardSpotlight() {
  $$('.matrix__cell, .trophy, .cert, .repo, .op, .card, .module, .idcard').forEach(el => {
    const glow = document.createElement('div');
    glow.className = 'spotlight-glow';
    glow.setAttribute('aria-hidden', 'true');
    el.appendChild(glow);
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      glow.style.background = `radial-gradient(250px circle at ${e.clientX-r.left}px ${e.clientY-r.top}px,rgba(255,43,74,.06),transparent)`;
      glow.style.opacity = '1';
    });
    el.addEventListener('mouseleave', () => { glow.style.opacity = '0'; });
  });
})();

/* #4 CRT/clean toggle button */
(function crtToggle() {
  const btn = document.createElement('button');
  btn.className = 'crt-toggle';
  btn.setAttribute('aria-label', 'Toggle CRT scanlines');
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/><path d="M6 8h.01M6 11h.01M6 14h.01" opacity=".5"/></svg>';
  document.body.appendChild(btn);
  if (localStorage.getItem('dgm.crt') === 'off') {
    document.body.classList.add('no-scan');
    const scan = $(".bg-scan");
    if (scan) scan.style.display = 'none';
  }
  btn.addEventListener('click', () => {
    document.body.classList.toggle('no-scan');
    const on = !document.body.classList.contains('no-scan');
    const scan = $(".bg-scan");
    if (scan) scan.style.display = on ? '' : 'none';
    localStorage.setItem('dgm.crt', on ? 'on' : 'off');
    toast('Scanlines ' + (on ? 'ON' : 'OFF'));
  });
})();

/* #5 Page transition */
(function pageTransition() {
  document.body.classList.add('page-enter');
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto') || a.target === '_blank') return;
    e.preventDefault();
    document.body.classList.add('page-leaving');
    setTimeout(() => { location.href = href; }, 200);
  });
})();

/* #6 Section entrance glow lines */
(function sectionGlow() {
  const heads = $$('.section__head');
  if (!heads.length) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('glow-active'); io.unobserve(en.target); }
    });
  }, { threshold: .3 });
  heads.forEach(h => io.observe(h));
})();

/* #8 Advisory severity color-coded borders */
(function discSeverity() {
  $$('.disc-row').forEach(row => {
    const tag = row.querySelector('.disc-tag');
    if (!tag) return;
    const t = tag.textContent.toUpperCase();
    if (t.includes('CRITICAL')) row.classList.add('sev-critical');
    else if (t.includes('HIGH')) row.classList.add('sev-high');
    else if (t.includes('MEDIUM')) row.classList.add('sev-medium');
    else if (t.includes('LOW')) row.classList.add('sev-low');
  });
})();

/* #9 Favicon PNG fallback */
(function faviconFallback() {
  try {
    const c = document.createElement('canvas');
    c.width = 32; c.height = 32;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#050507';
    ctx.beginPath(); ctx.roundRect(0, 0, 32, 32, 6); ctx.fill();
    ctx.strokeStyle = '#ff2b4a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(16, 16, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(16, 4); ctx.lineTo(16, 28);
    ctx.moveTo(4, 16); ctx.lineTo(28, 16);
    ctx.stroke();
    const link = document.createElement('link');
    link.rel = 'icon'; link.type = 'image/png'; link.href = c.toDataURL('image/png');
    document.head.appendChild(link);
  } catch {}
})();

/* #12 Canvas particle network */
(function particleNetwork() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const hero = $(".hero");
  if (!hero) return;
  hero.style.position = 'relative';
  const canvas = document.createElement('canvas');
  canvas.className = 'particle-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  hero.insertBefore(canvas, hero.firstChild);
  const ctx = canvas.getContext('2d');
  let w, h, particles = [], mouse = { x: -999, y: -999 };
  const COUNT = 35, CONNECT = 120, MOUSE_R = 150;
  function resize() { const r = hero.getBoundingClientRect(); w = canvas.width = r.width; h = canvas.height = r.height; }
  function spawn() { return { x: Math.random()*w, y: Math.random()*h, vx: (Math.random()-.5)*.3, vy: (Math.random()-.5)*.3, r: Math.random()*1.5+.5 }; }
  function init() { resize(); particles = []; for (let i = 0; i < COUNT; i++) particles.push(spawn()); }
  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      ctx.fillStyle = 'rgba(255,43,74,.35)'; ctx.fill();
      for (let j = i+1; j < particles.length; j++) {
        const q = particles[j], dx = p.x-q.x, dy = p.y-q.y, d = Math.sqrt(dx*dx+dy*dy);
        if (d < CONNECT) { ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y); ctx.strokeStyle = 'rgba(0,229,255,'+ (.12*(1-d/CONNECT)) +')'; ctx.lineWidth = .5; ctx.stroke(); }
      }
      const mdx = mouse.x-p.x, mdy = mouse.y-p.y, md = Math.sqrt(mdx*mdx+mdy*mdy);
      if (md < MOUSE_R && md > 0) { ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(mouse.x,mouse.y); ctx.strokeStyle = 'rgba(255,43,74,'+ (.15*(1-md/MOUSE_R)) +')'; ctx.lineWidth = .6; ctx.stroke(); }
    }
    requestAnimationFrame(draw);
  }
  hero.addEventListener('mousemove', e => { const r = hero.getBoundingClientRect(); mouse.x = e.clientX-r.left; mouse.y = e.clientY-r.top; });
  hero.addEventListener('mouseleave', () => { mouse.x = -999; mouse.y = -999; });
  window.addEventListener('resize', resize);
  init(); draw();
})();

/* #13 Animated stat counters */
(function statCounters() {
  const bolds = $$('.section__kicker b');
  if (!bolds.length) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target, target = parseInt(el.textContent, 10);
      if (isNaN(target)) return;
      io.unobserve(el);
      el.classList.add('stat-counter');
      const duration = 1200, start = performance.now();
      (function step(now) {
        const p = Math.min((now - start) / duration, 1);
        el.textContent = Math.round((1 - Math.pow(1 - p, 3)) * target);
        if (p < 1) requestAnimationFrame(step);
      })(start);
    });
  }, { threshold: .5 });
  bolds.forEach(c => { if (!isNaN(parseInt(c.textContent, 10))) io.observe(c); });
})();

/* #14 Scroll progress HUD bar */
(function scrollProgress() {
  const bar = document.createElement('div');
  bar.className = 'scroll-progress'; bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  function update() {
    const pct = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (pct > 0 ? (window.scrollY / pct) * 100 : 0) + '%';
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

/* #15 3D perspective tilt on cards */
(function tilt3D() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  $$('.matrix__cell, .trophy, .idcard').forEach(el => {
    el.classList.add('tilt-3d');
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      const rx = -(e.clientY - (r.top + r.height/2)) / (r.height/2) * 4;
      const ry = (e.clientX - (r.left + r.width/2)) / (r.width/2) * 4;
      el.style.transform = 'perspective(600px) rotateX('+rx+'deg) rotateY('+ry+'deg) translateY(-2px)';
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });
})();

/* #16 Radar ping in capability matrix */
(function radarPing() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const matrix = $(".matrix");
  if (!matrix) return;
  matrix.classList.add('radar-container');
  for (let i = 0; i < 3; i++) {
    const ring = document.createElement('div');
    ring.className = 'radar-ring'; ring.setAttribute('aria-hidden', 'true');
    matrix.appendChild(ring);
  }
})();

/* #18 Mouse cursor trail */
(function cursorTrail() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if ('ontouchstart' in window) return;
  const N = 12, dots = [], coords = [];
  for (let i = 0; i < N; i++) {
    const d = document.createElement('div');
    d.className = 'trail-dot'; d.setAttribute('aria-hidden', 'true');
    d.style.opacity = String(.5 - i * (.5 / N));
    d.style.width = d.style.height = Math.max(2, 4 - i * .3) + 'px';
    document.body.appendChild(d);
    dots.push(d); coords.push({ x: -100, y: -100 });
  }
  document.addEventListener('mousemove', e => { coords[0] = { x: e.clientX, y: e.clientY }; });
  (function animate() {
    for (let i = coords.length - 1; i > 0; i--) {
      coords[i].x += (coords[i-1].x - coords[i].x) * .35;
      coords[i].y += (coords[i-1].y - coords[i].y) * .35;
    }
    dots.forEach((d, i) => { d.style.left = coords[i].x - 2 + 'px'; d.style.top = coords[i].y - 2 + 'px'; });
    requestAnimationFrame(animate);
  })();
})();

/* #19 Day/night ambient shift */
(function dayNight() {
  const hour = new Date().getHours();
  let tint;
  if (hour >= 6 && hour < 12) tint = 'rgba(0,229,255,.025)';
  else if (hour >= 12 && hour < 18) tint = 'rgba(255,182,39,.02)';
  else if (hour >= 18 && hour < 22) tint = 'rgba(168,85,247,.035)';
  else tint = 'rgba(255,43,74,.03)';
  const overlay = document.createElement('div');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.style.cssText = 'position:fixed;inset:0;z-index:-11;background:' + tint + ';pointer-events:none';
  document.body.appendChild(overlay);
})();

/* #20 Konami code easter egg */
(function konamiCode() {
  const seq = [38,38,40,40,37,39,37,39,66,65];
  let idx = 0;
  const overlay = document.createElement('div');
  overlay.className = 'konami';
  overlay.innerHTML = '<div class="konami__badge">ACCESS GRANTED</div>'
    + '<div class="konami__sub">CLEARANCE ELEVATED TO L5 // FULL SPECTRUM</div>'
    + '<div class="konami__code">KONAMI PROTOCOL ACTIVATED</div>'
    + '<button class="konami__close">[ DISMISS ]</button>';
  document.body.appendChild(overlay);
  document.addEventListener('keydown', e => {
    if (e.keyCode === seq[idx]) { idx++; if (idx === seq.length) { overlay.classList.add('is-active'); toast('Secret protocol activated'); idx = 0; } }
    else idx = e.keyCode === seq[0] ? 1 : 0;
  });
  overlay.querySelector('.konami__close').addEventListener('click', () => overlay.classList.remove('is-active'));
  overlay.addEventListener('click', e => { if (e.target === overlay) overlay.classList.remove('is-active'); });
})();

/* #11 Interactive terminal emulator */
(function miniTerminal() {
  const footer = $(".footer");
  if (!footer) return;
  const commands = {
    help: 'Available commands:\n  <b>whoami</b>      operator identity\n  <b>skills</b>      capability summary\n  <b>cves</b>        CVE records\n  <b>contact</b>     secure channel info\n  <b>uname -a</b>    system info\n  <b>uptime</b>      session uptime\n  <b>nmap</b>        scan localhost\n  <b>cat flag.txt</b> capture the flag\n  <b>history</b>     command history\n  <b>clear</b>       clear terminal\n  <b>exit</b>        close terminal',
    whoami: '<b>DGM-707</b> // Dickson Godwin Massawe\nRole: Head of Cybersecurity @ Owntechs\nHandle: archnexus707\nStatus: <span style="color:var(--green)">ACTIVE</span>\nClearance: RED // L3',
    skills: 'Offensive: Web Pentest, Red Team / APT, API Hacking\nDefensive: SOC L1-L3, Threat Hunting, QRadar\nEngineering: Python, Bash, Go, C++\nCerts: CEH, CPTS, eJPTv2, AD RTS, WEB RTA',
    cves: '<b>CVE-2026-100410</b>  Chimera Scan (Stored XSS)\n<b>CVE-2026-145638</b>  Snipe-IT (Cross-company license bypass)\n<b>CVE-2026-149210</b>  Corteza (Missing authz on attachments)\n+ 51 published GitHub Security Advisories',
    contact: 'Email: dicksonmassawe707@gmail.com\nLinkedIn: tz.linkedin.com/in/dickson-godwin-963114249\nGitHub: github.com/archnexus707',
    'uname -a': 'DGM-OS 5.0.0-redteam SMP x86_64 GNU/Linux\nKernel: Custom (Kali-based)\nPlatform: archnexus707.github.io',
    uptime: () => { const s = Math.floor(performance.now()/1000), m = Math.floor(s/60); return 'up ' + m + 'm ' + (s%60) + 's, 1 user, load: 0.42, 0.37, 0.28'; },
    nmap: 'Starting Nmap 7.94 ( https://nmap.org )\nScan report for localhost (127.0.0.1)\nPORT     STATE  SERVICE\n<span style="color:var(--green)">22/tcp   open   ssh</span>\n<span style="color:var(--green)">80/tcp   open   http</span>\n<span style="color:var(--green)">443/tcp  open   https</span>\n<span style="color:var(--amber)">8080/tcp filtered http-proxy</span>\nNmap done: 1 host up, scanned in 0.42s',
    'cat flag.txt': '<span style="color:var(--green)">FLAG{y0u_f0und_th3_s3cr3t_0p3r4t0r}</span>\nNice work. You would make a good red teamer.',
    ls: 'flag.txt  about.txt  .ssh/  tools/  engagements/',
    'cat about.txt': 'Offensive security engineer, Dar es Salaam.\n3 CVEs, 51 published advisories.\nIf you are reading this, you have the right mindset.',
    pwd: '/home/dgm-707/portfolio',
    id: 'uid=707(dgm-707) gid=1337(redteam) groups=1337(redteam),0(root)',
    date: () => new Date().toUTCString(),
    ping: 'PING archnexus707.github.io (185.199.108.153): 56 bytes\n64 bytes: icmp_seq=0 ttl=56 time=42ms\n64 bytes: icmp_seq=1 ttl=56 time=38ms\n--- 3 packets transmitted, 3 received, 0% loss ---',
    sudo: '<span class="err">[sudo] permission denied. Nice try.</span>',
    'rm -rf': '<span class="err">Nice try. This terminal is sandboxed.</span>',
    'rm -rf /': '<span class="err">Nice try. This terminal is sandboxed.</span>',
  };
  const history = []; let histIdx = -1;
  const widget = document.createElement('div');
  widget.className = 'mini-terminal';
  widget.innerHTML = '<div class="mini-terminal__bar"><div class="mini-terminal__dots"><i></i><i></i><i></i></div><span>dgm-707@portfolio</span><span style="margin-left:auto;color:var(--green)">● connected</span></div>'
    + '<div class="mini-terminal__output" id="termOutput"><div class="res">Welcome to DGM-707 terminal. Type <b>help</b> for commands.</div></div>'
    + '<div class="mini-terminal__prompt"><input class="mini-terminal__input" id="termInput" placeholder="type a command..." autocomplete="off" spellcheck="false" /></div>';
  footer.parentNode.insertBefore(widget, footer);
  const output = widget.querySelector('#termOutput'), input = widget.querySelector('#termInput');
  function exec(cmd) {
    const t = cmd.trim(); if (!t) return;
    history.push(t); histIdx = history.length;
    const cmdDiv = document.createElement('div'); cmdDiv.className = 'cmd'; cmdDiv.textContent = t; output.appendChild(cmdDiv);
    if (t === 'clear') { output.innerHTML = ''; return; }
    if (t === 'exit') { widget.style.display = 'none'; toast('Terminal closed'); return; }
    if (t === 'history') { const r = document.createElement('div'); r.className = 'res'; r.innerHTML = history.map((h,i) => '  '+(i+1)+'  '+escapeHTML(h)).join('\n'); output.appendChild(r); output.scrollTop = output.scrollHeight; return; }
    if (t.startsWith('echo ')) { const r = document.createElement('div'); r.className = 'res'; r.textContent = t.slice(5); output.appendChild(r); output.scrollTop = output.scrollHeight; return; }
    const handler = commands[t] || commands[t.toLowerCase()];
    const r = document.createElement('div'); r.className = 'res';
    r.innerHTML = handler ? (typeof handler === 'function' ? handler() : handler) : '<span class="err">command not found: ' + escapeHTML(t) + '</span>\nType <b>help</b> for available commands.';
    output.appendChild(r); output.scrollTop = output.scrollHeight;
  }
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') { exec(input.value); input.value = ''; }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (histIdx > 0) { histIdx--; input.value = history[histIdx]; } }
    else if (e.key === 'ArrowDown') { e.preventDefault(); if (histIdx < history.length-1) { histIdx++; input.value = history[histIdx]; } else { histIdx = history.length; input.value = ''; } }
  });
})();
