/**
 * ============================================================
 *  Faculty Curriculum Management System — Application Logic
 * ============================================================
 *  Plain JavaScript, no libraries. Every page loads config.js
 *  then this file; <body data-page="..."> chooses which page
 *  initialiser runs.
 *
 *  Data flow:
 *    materials/academic-index.json   → list of all subjects
 *    <subject path>/subject.json     → subject details + modules
 *    <subject path>/materials.json   → learning materials
 *
 *  Nothing here needs editing to add years, branches, semesters,
 *  subjects, modules or materials.
 * ============================================================
 */
(function () {
  "use strict";

  const CFG = window.FACULTY_CONFIG || {};
  const FAC = CFG.faculty || {};
  const COL = CFG.college || {};
  const INDEX_URL = "materials/academic-index.json";
  const CONTENT_ROOT = "materials/";

  /* ============================================================
     1. Small DOM helpers
     ============================================================ */

  /**
   * Create an element. Text children are inserted as text nodes,
   * so dynamic data is never interpreted as HTML.
   */
  function h(tag, attrs, ...children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [key, value] of Object.entries(attrs)) {
        if (value === null || value === undefined || value === false) continue;
        if (key === "class") node.className = value;
        else if (key === "dataset") Object.assign(node.dataset, value);
        else if (key.startsWith("on") && typeof value === "function") node.addEventListener(key.slice(2), value);
        else if (value === true) node.setAttribute(key, "");
        else node.setAttribute(key, String(value));
      }
    }
    appendChildren(node, children);
    return node;
  }
  function appendChildren(node, children) {
    for (const child of children.flat(Infinity)) {
      if (child === null || child === undefined || child === false) continue;
      node.appendChild(child instanceof Node ? child : document.createTextNode(String(child)));
    }
  }
  const $ = (sel, root = document) => root.querySelector(sel);
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); return node; }
  function isFilled(v) { return Array.isArray(v) ? v.some(isFilled) : (typeof v === "string" ? v.trim() !== "" : v != null && v !== false); }
  function list(v) { return (Array.isArray(v) ? v : []).filter(isFilled); }

  /* ---------- Icons (static, trusted SVG markup) ---------- */
  const ICON_PATHS = {
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    archive: '<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8M10 12h4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    layers: '<path d="M12 2l10 5-10 5L2 7z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>',
    branch: '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="8" r="2.5"/><path d="M6 8.5v7M18 10.5c0 4-6 3-11 6"/>',
    chevron: '<path d="M6 9l6 6 6-6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    eye: '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    external: '<path d="M14 3h7v7M10 14L21 3M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
    code: '<path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M8.2 13.4L7 22l5-3 5 3-1.2-8.6"/>',
    grad: '<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    star: '<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    flask: '<path d="M9 3h6M10 3v6L4 20a1 1 0 0 0 .9 1.5h14.2A1 1 0 0 0 20 20L14 9V3"/>',
    clipboard: '<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4V2h6v2M9 11h6M9 15h6"/>',
    slides: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
    paper: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>'
  };
  function icon(name, cls) {
    const span = document.createElement("span");
    span.innerHTML = `<svg class="icon ${cls || ""}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICON_PATHS[name] || ICON_PATHS.file}</svg>`;
    return span.firstChild;
  }

  /** Image with a fallback used when the configured file is missing. */
  function img(src, fallback, alt, cls) {
    const el = h("img", { src: src || fallback, alt: alt || "", class: cls, loading: "lazy", decoding: "async" });
    el.addEventListener("error", function onErr() {
      el.removeEventListener("error", onErr);
      if (fallback && el.getAttribute("src") !== fallback) el.src = fallback;
    });
    return el;
  }

  /* ============================================================
     2. Validation & path safety
     ============================================================ */

  const ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,119}$/;

  /** True if a relative path contains nothing that could escape its folder. */
  function isSafeRelative(path) {
    if (typeof path !== "string" || !path.trim()) return false;
    if (path.length > 400) return false;
    if (/^[a-z][a-z0-9+.-]*:/i.test(path)) return false; // http:, javascript:, data: …
    if (path.startsWith("/") || path.includes("\\")) return false;
    if (/[\u0000-\u001f]/.test(path)) return false;
    return path.split("/").every((seg) => seg !== ".." && seg !== ".");
  }

  /** Subject folders must live inside materials/. Returns a normalised path ending in "/" or null. */
  function safeSubjectPath(path) {
    if (!isSafeRelative(path)) return null;
    let p = path.replace(/\/{2,}/g, "/");
    if (!p.startsWith(CONTENT_ROOT)) return null;
    if (!p.endsWith("/")) p += "/";
    return p;
  }

  /** Encode each path segment so spaces, #, ?, % etc. in filenames work. */
  function encodePath(path) {
    return path.split("/").map((seg) => encodeURIComponent(seg)).join("/");
  }

  /** Full, encoded URL for a material file, or null if the path is unsafe. */
  function materialUrl(subjectPath, file) {
    if (!isSafeRelative(file)) return null;
    return encodePath(subjectPath + file.replace(/\/{2,}/g, "/"));
  }

  /* ============================================================
     3. Data loading
     ============================================================ */

  const cache = new Map();
  function fetchJSON(url) {
    if (!cache.has(url)) {
      cache.set(url, fetch(url, { cache: "no-cache" }).then((res) => {
        if (!res.ok) throw new Error(`Could not load ${url} (HTTP ${res.status})`);
        return res.json();
      }).catch((err) => {
        cache.delete(url);
        if (location.protocol === "file:") {
          throw new Error("This site must be opened through a web server (http://), not directly from the file system. See README.md → Running locally.");
        }
        throw err;
      }));
    }
    return cache.get(url);
  }

  /** Load and validate the academic index. Invalid entries are skipped with a console warning. */
  async function loadIndex() {
    const data = await fetchJSON(INDEX_URL);
    const seen = new Set();
    const subjects = [];
    for (const s of (data && Array.isArray(data.subjects) ? data.subjects : [])) {
      const path = s && safeSubjectPath(s.path);
      if (!s || !ID_RE.test(s.id || "") || !path || seen.has(s.id)) {
        console.warn("Skipping invalid or duplicate subject entry in academic-index.json:", s);
        continue;
      }
      seen.add(s.id);
      subjects.push({
        id: s.id,
        academicYear: String(s.academicYear || "Unspecified"),
        branch: String(s.branch || "General"),
        semester: String(s.semester || "—"),
        subjectName: String(s.subjectName || "Untitled subject"),
        subjectCode: String(s.subjectCode || ""),
        path
      });
    }
    return subjects;
  }

  /** Load subject.json; falls back to index data if fields are missing. */
  async function loadSubject(entry) {
    const meta = await fetchJSON(entry.path + "subject.json");
    const modules = (Array.isArray(meta.modules) ? meta.modules : [])
      .filter((m) => m && typeof m.id === "string")
      .map((m, i) => ({ id: m.id, name: isFilled(m.name) ? String(m.name) : `Module ${i + 1}` }));
    return {
      ...entry,
      subjectName: meta.subjectName || entry.subjectName,
      subjectCode: meta.subjectCode || entry.subjectCode,
      academicYear: meta.academicYear || entry.academicYear,
      branch: meta.branch || entry.branch,
      semester: meta.semester || entry.semester,
      scheme: meta.scheme || "",
      description: meta.description || "",
      modules
    };
  }

  /** Load materials.json; returns only entries with a safe file path. */
  async function loadMaterials(entry) {
    const data = await fetchJSON(entry.path + "materials.json");
    return (Array.isArray(data.materials) ? data.materials : [])
      .filter((m) => {
        const ok = m && isSafeRelative(m.file);
        if (!ok) console.warn("Skipping material with missing or unsafe file path:", m);
        return ok;
      })
      .map((m) => ({
        title: String(m.title || fileName(m.file)),
        category: String(m.category || "additional-resources").toLowerCase(),
        module: m.module ? String(m.module) : "",
        type: m.type ? String(m.type) : "",
        file: m.file,
        description: m.description ? String(m.description) : "",
        url: materialUrl(entry.path, m.file)
      }));
  }

  /** Resource count for subject cards (cached; shows "—" on failure). */
  function materialCount(entry) {
    return loadMaterials(entry).then((m) => m.length, () => null);
  }

  /* ============================================================
     4. Academic helpers
     ============================================================ */

  function yearStart(y) { const m = String(y).match(/\d{4}/); return m ? parseInt(m[0], 10) : NaN; }
  const CURRENT_YEAR = CFG.currentAcademicYear || "";
  const isCurrent = (s) => s.academicYear === CURRENT_YEAR;
  const isArchived = (s) => {
    const a = yearStart(s.academicYear), c = yearStart(CURRENT_YEAR);
    return !isNaN(a) && !isNaN(c) && a < c;
  };
  const byYearDesc = (a, b) => (yearStart(b) || 0) - (yearStart(a) || 0) || String(b).localeCompare(String(a));
  const naturalSort = (a, b) => String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
  const unique = (arr) => [...new Set(arr)];
  function semLabel(s) { return /^s\d+$/i.test(s) ? `Semester ${s.slice(1)}` : s; }
  function fileName(path) { return String(path || "").split("/").pop(); }
  function subjectLink(id) { return `subject.html?id=${encodeURIComponent(id)}`; }

  /* ============================================================
     5. File types
     ============================================================ */

  const FILE_TYPES = {
    pdf: { group: "pdf", preview: "pdf" },
    doc: { group: "doc" }, docx: { group: "doc" }, odt: { group: "doc" }, rtf: { group: "doc" },
    ppt: { group: "ppt" }, pptx: { group: "ppt" }, odp: { group: "ppt" },
    xls: { group: "xls" }, xlsx: { group: "xls" }, csv: { group: "xls", preview: "text" }, ods: { group: "xls" },
    txt: { group: "txt", preview: "text" }, md: { group: "txt", preview: "markdown" }, markdown: { group: "txt", preview: "markdown" },
    jpg: { group: "img", preview: "image" }, jpeg: { group: "img", preview: "image" }, png: { group: "img", preview: "image" },
    webp: { group: "img", preview: "image" }, gif: { group: "img", preview: "image" }, svg: { group: "img", preview: "image" },
    py: { group: "code", preview: "code" }, c: { group: "code", preview: "code" }, h: { group: "code", preview: "code" },
    cpp: { group: "code", preview: "code" }, cc: { group: "code", preview: "code" }, hpp: { group: "code", preview: "code" },
    java: { group: "code", preview: "code" }, js: { group: "code", preview: "code" }, ts: { group: "code", preview: "code" },
    sql: { group: "code", preview: "code" }, dart: { group: "code", preview: "code" }, php: { group: "code", preview: "code" },
    html: { group: "code", preview: "code" }, css: { group: "code", preview: "code" }, json: { group: "code", preview: "code" },
    xml: { group: "code", preview: "code" }, sh: { group: "code", preview: "code" }, kt: { group: "code", preview: "code" },
    zip: { group: "zip" }, rar: { group: "zip" }, "7z": { group: "zip" }, gz: { group: "zip" }
  };
  const GROUP_ICON = { pdf: "file", doc: "file", ppt: "slides", xls: "file", txt: "file", img: "image", code: "code", zip: "archive", other: "file" };
  function extOf(file) { const m = fileName(file).match(/\.([A-Za-z0-9]+)$/); return m ? m[1].toLowerCase() : ""; }
  function fileInfo(file) { const ext = extOf(file); return { ext, ...(FILE_TYPES[ext] || { group: "other" }) }; }

  /* ============================================================
     6. Categories
     ============================================================ */

  /** Standard sections shown on the subject page (in order). Unknown categories are appended automatically. */
  const SECTIONS = [
    { key: "presentations", title: "Presentations", icon: "slides", match: (m) => m.category === "presentations" || /presentation|slides?/i.test(m.type) },
    { key: "assignments", title: "Assignments", icon: "clipboard", match: (m) => m.category === "assignments" },
    { key: "lab-materials", title: "Lab Manuals", icon: "flask", match: (m) => m.category === "lab-materials" || m.category === "lab-manuals" },
    { key: "sample-programs", title: "Sample Programs", icon: "code", match: (m) => m.category === "sample-programs" },
    { key: "question-papers", title: "Question Papers", icon: "paper", match: (m) => ["question-papers", "internal-examinations", "previous-university-papers"].includes(m.category) || m.category.startsWith("question-papers/") },
    { key: "references", title: "Reference Materials", icon: "book", match: (m) => m.category === "references" },
    { key: "additional-resources", title: "Additional Resources", icon: "plus", match: (m) => m.category === "additional-resources" }
  ];
  const KNOWN_CATS = new Set(["syllabus", "modules", "presentations", "assignments", "lab-materials", "lab-manuals", "sample-programs",
    "question-papers", "internal-examinations", "previous-university-papers", "references", "additional-resources"]);
  function titleCase(s) { return String(s).replace(/[-_/]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()); }
  function categoryLabel(m) {
    if (m.category === "internal-examinations" || /internal/.test(m.file)) return "Internal Examination";
    if (m.category === "previous-university-papers" || /previous-university/.test(m.file)) return "Previous University Paper";
    if (m.category === "modules") return "Module Material";
    const s = SECTIONS.find((x) => x.key === m.category);
    return s ? s.title : titleCase(m.category);
  }

  /* ============================================================
     7. Shared UI: header, footer, theme, states
     ============================================================ */

  const NAV = [
    { href: "index.html", label: "Home", page: "home" },
    { href: "subjects.html", label: "Subjects", page: "subjects" },
    { href: "archive.html", label: "Academic Archive", page: "archive" },
    { href: "profile.html", label: "Faculty Profile", page: "profile" },
    { href: "profile.html#contact", label: "Contact", page: "contact" }
  ];

  function hexToRgb(hex) {
    const m = String(hex || "").trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (!m) return null;
    let v = m[1]; if (v.length === 3) v = v.split("").map((c) => c + c).join("");
    const n = parseInt(v, 16);
    return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
  }

  function applyTheme() {
    const t = CFG.theme || {}, root = document.documentElement.style;
    const p = hexToRgb(t.primary), a = hexToRgb(t.accent);
    if (p) { root.setProperty("--primary", t.primary); root.setProperty("--primary-rgb", p); }
    if (a) { root.setProperty("--accent", t.accent); root.setProperty("--accent-rgb", a); }
    let mode = null;
    try { mode = localStorage.getItem("fcms-theme"); } catch (e) { /* storage blocked */ }
    if (!mode) {
      mode = t.defaultMode === "dark" ? "dark"
        : t.defaultMode === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    document.documentElement.dataset.theme = mode;
  }

  function renderHeader(page) {
    const header = $("#site-header");
    if (!header) return;
    const links = h("ul", { class: "nav-links", id: "nav-links" },
      NAV.map((n) => h("li", null, h("a", { href: n.href, "aria-current": n.page === page ? "page" : null }, n.label))));
    const themeBtn = h("button", { class: "icon-btn", type: "button", "aria-label": "Toggle dark mode" });
    const setThemeIcon = () => { clear(themeBtn).appendChild(icon(document.documentElement.dataset.theme === "dark" ? "sun" : "moon")); };
    setThemeIcon();
    themeBtn.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem("fcms-theme", next); } catch (e) { /* ignore */ }
      setThemeIcon();
    });
    const menuBtn = h("button", { class: "icon-btn menu-toggle", type: "button", "aria-label": "Open menu", "aria-expanded": "false", "aria-controls": "nav-links" }, icon("menu"));
    menuBtn.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      clear(menuBtn).appendChild(icon(open ? "close" : "menu"));
    });
    links.addEventListener("click", (e) => { if (e.target.closest("a") && links.classList.contains("open")) menuBtn.click(); });

    clear(header).appendChild(h("nav", { class: "container nav", "aria-label": "Main" },
      h("a", { class: "brand", href: "index.html" },
        img(COL.logo, COL.logoFallback, `${COL.shortName || COL.name || "College"} logo`),
        h("span", { class: "brand-text" },
          h("span", { class: "brand-name" }, FAC.name || "Faculty Portal"),
          h("span", { class: "brand-sub" }, [COL.shortName, "Learning Resources"].filter(Boolean).join(" · ")))),
      links,
      h("div", { class: "nav-actions" }, themeBtn, menuBtn)));
  }

  function renderFooter() {
    const footer = $("#site-footer");
    if (!footer) return;
    const c = FAC.contact || {};
    clear(footer).appendChild(h("div", { class: "container" },
      h("div", { class: "footer-grid" },
        h("div", null,
          h("h4", null, FAC.name || ""),
          h("p", { style: "margin:0" }, [FAC.designation, FAC.departmentShort || FAC.department].filter(isFilled).join(", ")),
          h("p", { style: "margin:4px 0 0" }, COL.name || ""),
          h("p", { style: "margin:12px 0 0; font-size:.82rem; opacity:.7" },
            "An individual faculty resource portal. This is not the official website of the college.")),
        h("div", null, h("h4", null, "Explore"),
          h("ul", null, NAV.slice(0, 4).map((n) => h("li", null, h("a", { href: n.href }, n.label))))),
        h("div", null, h("h4", null, "Contact"),
          h("ul", null,
            isFilled(c.email) && h("li", null, h("a", { href: `mailto:${c.email}` }, c.email)),
            isFilled(c.phone) && h("li", null, h("a", { href: `tel:${String(c.phone).replace(/[^\d+]/g, "")}` }, c.phone)),
            isFilled(COL.website) && h("li", null, h("a", { href: COL.website, target: "_blank", rel: "noopener" }, `${COL.shortName || "College"} official website ↗`))))),
      h("div", { class: "footer-bottom" },
        h("span", null, `© ${new Date().getFullYear()} ${FAC.name || ""}. Teaching materials for educational use.`),
        h("span", null, CURRENT_YEAR ? `Academic Year ${CURRENT_YEAR}` : ""))));
  }

  function loadingState(msg) { return h("div", { class: "state", role: "status" }, h("div", { class: "spinner" }), h("p", null, msg || "Loading…")); }
  function emptyState(title, msg, iconName) { return h("div", { class: "state" }, icon(iconName || "inbox"), h("h3", null, title), msg ? h("p", null, msg) : null); }
  function errorState(err) {
    return h("div", { class: "state state-error", role: "alert" }, icon("alert"),
      h("h3", null, "Something went wrong"), h("p", null, err && err.message ? err.message : String(err)));
  }
  function setTitle(name) { document.title = name ? `${name} — ${CFG.siteTitle || FAC.name || ""}` : (CFG.siteTitle || FAC.name || "Faculty Portal"); }

  /* ============================================================
     8. Subject cards & cascading filters (Subjects + Archive)
     ============================================================ */

  function subjectCard(s) {
    const countEl = h("b", null, "…");
    materialCount(s).then((n) => { countEl.textContent = n === null ? "—" : String(n); });
    const modCountEl = h("b", null, "…");
    loadSubject(s).then((d) => { modCountEl.textContent = String(d.modules.length); }, () => { modCountEl.textContent = "—"; });
    return h("article", { class: "card subject-card fade-in" },
      h("div", { class: "subject-code" }, s.subjectCode),
      h("h3", null, s.subjectName),
      h("div", { class: "meta" },
        h("span", null, icon("calendar"), s.academicYear),
        h("span", null, icon("branch"), s.branch),
        h("span", null, icon("layers"), semLabel(s.semester))),
      h("div", { class: "stats" },
        h("div", { class: "stat" }, modCountEl, h("small", null, "Modules")),
        h("div", { class: "stat" }, countEl, h("small", null, "Resources"))),
      h("a", { class: "btn btn-primary btn-sm", href: subjectLink(s.id), "aria-label": `View subject ${s.subjectName}` }, "View Subject", icon("arrow")));
  }

  function fillSelect(select, values, labelFn, allLabel, selected) {
    clear(select);
    select.appendChild(h("option", { value: "" }, allLabel));
    values.forEach((v) => select.appendChild(h("option", { value: v }, labelFn ? labelFn(v) : v)));
    select.value = values.includes(selected) ? selected : "";
    select.disabled = values.length === 0;
  }

  /**
   * Wires Year → Branch → Semester selects + search box to a card grid.
   * The filter state is mirrored into the URL so it can be shared.
   */
  function setupCatalog(subjects, opts) {
    const yearSel = $("#filter-year"), branchSel = $("#filter-branch"), semSel = $("#filter-semester");
    const search = $("#filter-search"), grid = $("#subject-grid"), count = $("#result-count");
    const params = new URLSearchParams(location.search);
    const state = {
      year: params.get("year") || opts.defaultYear || "",
      branch: params.get("branch") || "",
      semester: params.get("semester") || "",
      q: params.get("q") || ""
    };
    search.value = state.q;

    function refreshOptions() {
      const years = unique(subjects.map((s) => s.academicYear)).sort(byYearDesc);
      fillSelect(yearSel, years, null, opts.allYearsLabel || "All years", state.year);
      state.year = yearSel.value;
      const inYear = subjects.filter((s) => !state.year || s.academicYear === state.year);
      fillSelect(branchSel, unique(inYear.map((s) => s.branch)).sort(naturalSort), null, "All branches", state.branch);
      state.branch = branchSel.value;
      const inBranch = inYear.filter((s) => !state.branch || s.branch === state.branch);
      fillSelect(semSel, unique(inBranch.map((s) => s.semester)).sort(naturalSort), semLabel, "All semesters", state.semester);
      state.semester = semSel.value;
    }

    function render() {
      const q = state.q.trim().toLowerCase();
      const results = subjects.filter((s) =>
        (!state.year || s.academicYear === state.year) &&
        (!state.branch || s.branch === state.branch) &&
        (!state.semester || s.semester === state.semester) &&
        (!q || s.subjectName.toLowerCase().includes(q) || s.subjectCode.toLowerCase().includes(q)))
        .sort((a, b) => byYearDesc(a.academicYear, b.academicYear) || naturalSort(a.semester, b.semester) || naturalSort(a.subjectName, b.subjectName));
      clear(grid);
      if (results.length === 0) {
        grid.appendChild(emptyState("No subjects found", "Try a different academic year, branch, semester or search term.", "search"));
        grid.classList.remove("cards");
      } else {
        grid.classList.add("cards");
        results.forEach((s) => grid.appendChild(subjectCard(s)));
      }
      count.textContent = `${results.length} subject${results.length === 1 ? "" : "s"} found`;
      const p = new URLSearchParams();
      if (state.year) p.set("year", state.year);
      if (state.branch) p.set("branch", state.branch);
      if (state.semester) p.set("semester", state.semester);
      if (state.q) p.set("q", state.q);
      const qs = p.toString();
      history.replaceState(null, "", location.pathname + (qs ? "?" + qs : ""));
    }

    yearSel.addEventListener("change", () => { state.year = yearSel.value; state.branch = ""; state.semester = ""; refreshOptions(); render(); });
    branchSel.addEventListener("change", () => { state.branch = branchSel.value; state.semester = ""; refreshOptions(); render(); });
    semSel.addEventListener("change", () => { state.semester = semSel.value; render(); });
    let t;
    search.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { state.q = search.value; render(); }, 150); });

    refreshOptions();
    render();
  }

  /* ============================================================
     9. Pages
     ============================================================ */

  /* ---------- Home ---------- */
  async function initHome() {
    setTitle("");
    const hero = $("#hero");
    clear(hero).appendChild(h("div", { class: "container hero-inner" },
      h("div", null,
        h("div", { class: "eyebrow" }, icon("grad"), COL.name || ""),
        h("h1", null, FAC.name || ""),
        h("p", { class: "role" }, [FAC.designation, FAC.department].filter(isFilled).join(" · ")),
        isFilled(CFG.welcomeMessage) && h("p", { class: "welcome" }, CFG.welcomeMessage),
        h("div", { class: "hero-actions" },
          h("a", { class: "btn btn-accent", href: "subjects.html" }, icon("book"), "Browse Learning Materials"),
          h("a", { class: "btn btn-light", href: "profile.html" }, icon("user"), "Faculty Profile"))),
      h("div", { class: "hero-card" },
        img(FAC.photo, FAC.photoFallback, `Photograph of ${FAC.name || "the faculty member"}`),
        CURRENT_YEAR && h("div", { class: "year-pill" }, icon("calendar"), `Academic Year ${CURRENT_YEAR}`),
        list(FAC.expertise).length > 0 && h("div", { class: "chip-row" }, list(FAC.expertise).map((e) => h("span", { class: "chip" }, e))))));

    const intro = $("#intro");
    clear(intro).appendChild(h("div", { class: "grid grid-2" },
      h("div", { class: "card" },
        h("h2", { style: "font-size:1.3rem" }, "About"),
        isFilled(FAC.biography) && h("p", null, FAC.biography),
        h("a", { href: "profile.html" }, "Read full profile →")),
      h("div", { class: "card" },
        h("h2", { style: "font-size:1.3rem" }, "Areas of Expertise"),
        list(FAC.expertise).length
          ? h("div", { class: "chip-row" }, list(FAC.expertise).map((e) => h("span", { class: "chip chip-accent" }, icon("star"), e)))
          : h("p", { class: "muted" }, "—"),
        list(FAC.researchInterests).length > 0 && h("div", { style: "margin-top:18px" },
          h("h3", { style: "font-size:1rem" }, "Research Interests"),
          h("div", { class: "chip-row" }, list(FAC.researchInterests).map((e) => h("span", { class: "chip" }, e)))))));

    const quick = $("#quick-links");
    const q = (href, ic, title, text, ext) => h("a", { class: "card quick", href, target: ext ? "_blank" : null, rel: ext ? "noopener" : null },
      h("span", { class: "quick-icon" }, icon(ic)), h("div", null, h("h3", null, title), h("p", null, text)));
    clear(quick).append(
      q("subjects.html", "book", "All Subjects", "Filter by year, branch and semester."),
      q("archive.html", "archive", "Academic Archive", "Materials from previous academic years."),
      q("profile.html", "user", "Faculty Profile", "Qualifications, interests and contact."),
      isFilled(COL.website) ? q(COL.website, "globe", `${COL.shortName || "College"} Website`, "Visit the official college website.", true) : "");

    const grid = $("#current-subjects");
    grid.appendChild(loadingState("Loading subjects…"));
    try {
      const subjects = (await loadIndex()).filter(isCurrent).sort((a, b) => naturalSort(a.semester, b.semester));
      clear(grid);
      if (subjects.length === 0) grid.appendChild(emptyState("No subjects for the current academic year yet", "Check the Academic Archive for earlier materials."));
      else { grid.classList.add("cards"); subjects.forEach((s) => grid.appendChild(subjectCard(s))); }
    } catch (err) { clear(grid).appendChild(errorState(err)); }
  }

  /* ---------- Subjects ---------- */
  async function initSubjects() {
    setTitle("Subjects");
    const grid = $("#subject-grid");
    grid.appendChild(loadingState("Loading subjects…"));
    try {
      const subjects = await loadIndex();
      const hasCurrent = subjects.some(isCurrent);
      setupCatalog(subjects, { defaultYear: hasCurrent ? CURRENT_YEAR : "" });
    } catch (err) { clear(grid).appendChild(errorState(err)); }
  }

  /* ---------- Archive ---------- */
  async function initArchive() {
    setTitle("Academic Archive");
    const grid = $("#subject-grid");
    grid.appendChild(loadingState("Loading archive…"));
    try {
      const archived = (await loadIndex()).filter(isArchived);
      if (archived.length === 0) {
        $("#archive-filters").hidden = true;
        clear(grid).appendChild(emptyState("The archive is empty", `There are no subjects from academic years before ${CURRENT_YEAR}.`, "archive"));
        return;
      }
      setupCatalog(archived, { allYearsLabel: "All previous years" });
    } catch (err) { clear(grid).appendChild(errorState(err)); }
  }

  /* ---------- Subject details ---------- */
  async function initSubject() {
    const main = $("#subject-root");
    const head = $("#subject-head");
    const id = new URLSearchParams(location.search).get("id") || "";
    main.appendChild(loadingState("Loading subject…"));

    if (!ID_RE.test(id)) {
      setTitle("Subject not found");
      clear(head).appendChild(h("div", { class: "container" }, h("h1", null, "Subject not found")));
      clear(main).appendChild(h("div", { class: "card" }, emptyState("No subject selected", "Choose a subject from the catalogue.", "search"),
        h("p", { style: "text-align:center" }, h("a", { class: "btn btn-primary", href: "subjects.html" }, "Browse subjects"))));
      return;
    }

    try {
      const entry = (await loadIndex()).find((s) => s.id === id);
      if (!entry) {
        setTitle("Subject not found");
        clear(head).appendChild(h("div", { class: "container" }, h("h1", null, "Subject not found")));
        clear(main).appendChild(h("div", { class: "card" }, emptyState("This subject does not exist", "The link may be outdated, or the subject was removed from academic-index.json.", "search"),
          h("p", { style: "text-align:center" }, h("a", { class: "btn btn-primary", href: "subjects.html" }, "Browse subjects"))));
        return;
      }
      const subject = await loadSubject(entry);
      let materials = [], materialsError = null;
      try { materials = await loadMaterials(entry); } catch (err) { materialsError = err; }
      renderSubject(subject, materials, materialsError);
    } catch (err) {
      setTitle("Error");
      clear(head).appendChild(h("div", { class: "container" }, h("h1", null, "Unable to load subject")));
      clear(main).appendChild(errorState(err));
    }
  }

  function renderSubject(s, materials, materialsError) {
    setTitle(`${s.subjectName} (${s.subjectCode})`);
    const qs = (o) => "subjects.html?" + new URLSearchParams(o).toString();
    const archived = isArchived(s);

    clear($("#subject-head")).appendChild(h("div", { class: "container" },
      h("nav", { "aria-label": "Breadcrumb" },
        h("ol", { class: "breadcrumb" },
          h("li", null, h("a", { href: qs({ year: s.academicYear }) }, s.academicYear)),
          h("li", null, h("a", { href: qs({ year: s.academicYear, branch: s.branch }) }, s.branch)),
          h("li", null, h("a", { href: qs({ year: s.academicYear, branch: s.branch, semester: s.semester }) }, semLabel(s.semester))),
          h("li", null, h("span", { "aria-current": "page" }, s.subjectName)))),
      h("div", { class: "subject-code", style: "color:var(--accent)" }, s.subjectCode),
      h("h1", null, s.subjectName),
      isFilled(s.description) && h("p", null, s.description)));

    const root = clear($("#subject-root"));

    /* --- Material row --- */
    function materialRow(m, showModuleTag) {
      const info = fileInfo(m.file);
      const mod = showModuleTag && m.module ? s.modules.find((x) => x.id === m.module) : null;
      const row = h("li", { class: "material", dataset: { search: [m.title, m.description, m.type, m.category, fileName(m.file)].join(" ").toLowerCase() } },
        h("span", { class: `file-icon ft-${info.group}`, "aria-hidden": "true" }, icon(GROUP_ICON[info.group]), h("span", null, (info.ext || "file").toUpperCase().slice(0, 4))),
        h("div", null,
          h("h4", null, m.title),
          isFilled(m.description) && h("p", null, m.description),
          h("div", { class: "tags" },
            m.type && h("span", { class: "tag" }, m.type),
            h("span", { class: "tag" }, categoryLabel(m)),
            mod && h("span", { class: "tag" }, `Module ${s.modules.indexOf(mod) + 1}`),
            h("span", { class: "tag" }, "." + (info.ext || "?")))),
        h("div", { class: "material-actions" },
          info.preview && m.url && h("button", { class: "btn btn-ghost btn-sm", type: "button", onclick: () => openPreview(m, info) }, icon("eye"), "Preview"),
          !info.preview && m.url && h("a", { class: "btn btn-ghost btn-sm", href: m.url, target: "_blank", rel: "noopener" }, icon("external"), "Open"),
          m.url && h("a", { class: "btn btn-primary btn-sm", href: m.url, download: fileName(m.file) }, icon("download"), "Download")));
      return row;
    }
    function materialList(items, showModuleTag, emptyMsg) {
      if (items.length === 0) return h("p", { class: "muted empty-msg", style: "margin:0;color:var(--muted);font-size:.9rem" }, emptyMsg || "No materials have been added yet.");
      return h("ul", { class: "materials-list" }, items.map((m) => materialRow(m, showModuleTag)));
    }

    /* --- Sidebar --- */
    const tocItems = [["syllabus", "Syllabus"], ["modules", "Modules"]];
    const extraCats = unique(materials.map((m) => m.category)).filter((c) => !KNOWN_CATS.has(c) && !SECTIONS.some((sec) => sec.match({ ...materials.find((m) => m.category === c) })));
    const sections = [...SECTIONS, ...extraCats.map((c) => ({ key: `cat-${c}`, title: titleCase(c), icon: "file", match: (m) => m.category === c }))];
    sections.forEach((sec) => tocItems.push([sec.key, sec.title]));

    const aside = h("aside", { class: "subject-aside" },
      h("div", { class: "card" },
        h("h3", { style: "font-size:1rem" }, "Subject Information"),
        h("ul", { class: "info-list" },
          h("li", null, h("span", null, "Code"), h("b", null, s.subjectCode)),
          h("li", null, h("span", null, "Academic Year"), h("b", null, s.academicYear)),
          h("li", null, h("span", null, "Branch"), h("b", null, s.branch)),
          h("li", null, h("span", null, "Semester"), h("b", null, semLabel(s.semester))),
          isFilled(s.scheme) && h("li", null, h("span", null, "Scheme"), h("b", null, s.scheme)),
          h("li", null, h("span", null, "Modules"), h("b", null, String(s.modules.length))),
          h("li", null, h("span", null, "Resources"), h("b", null, String(materials.length)))),
        archived && h("p", { class: "notice", style: "margin:14px 0 0" }, "Archived subject from a previous academic year.")),
      h("nav", { class: "card", "aria-label": "On this page" },
        h("h3", { style: "font-size:1rem" }, "On this page"),
        h("ul", { class: "toc" }, tocItems.map(([k, t]) => h("li", null, h("a", { href: `#${k}` }, t))))));

    /* --- Search --- */
    const searchInput = h("input", { class: "input", type: "search", id: "material-search", placeholder: "Search materials in this subject…", autocomplete: "off" });
    const searchInfo = h("p", { class: "result-count", "aria-live": "polite", style: "margin:8px 0 0" });

    /* --- Syllabus --- */
    const syllabusMats = materials.filter((m) => m.category === "syllabus");
    const syllabus = h("section", { class: "card", id: "syllabus" },
      h("h2", { style: "font-size:1.25rem; display:flex; gap:10px; align-items:center" }, icon("bookmark"), "Syllabus"),
      s.modules.length
        ? h("ol", { class: "syllabus-list", style: "margin-bottom:16px" }, s.modules.map((m) => h("li", null, h("span", null, m.name))))
        : h("p", { style: "color:var(--muted)" }, "Module details have not been added yet."),
      syllabusMats.length ? materialList(syllabusMats, false) : h("p", { style: "margin:0;color:var(--muted);font-size:.9rem" }, "The official syllabus document has not been uploaded yet."));

    /* --- Modules (expandable) --- */
    const moduleBlocks = s.modules.map((mod, i) => {
      const items = materials.filter((m) => m.module === mod.id);
      const bodyId = `mod-body-${i}`;
      const btn = h("button", { class: "module-head", type: "button", "aria-expanded": i === 0 ? "true" : "false", "aria-controls": bodyId },
        h("span", { class: "module-num" }, String(i + 1).padStart(2, "0")),
        h("span", { class: "module-title" }, h("b", null, mod.name), h("small", null, `${items.length} resource${items.length === 1 ? "" : "s"}`)),
        icon("chevron", "chev"));
      const body = h("div", { class: "module-body", id: bodyId, hidden: i !== 0 }, materialList(items, false, "No materials have been added for this module yet."));
      btn.addEventListener("click", () => {
        const open = btn.getAttribute("aria-expanded") !== "true";
        btn.setAttribute("aria-expanded", String(open));
        body.hidden = !open;
      });
      return h("div", { class: "module", dataset: { module: mod.id } }, btn, body);
    });
    const unassigned = materials.filter((m) => m.category === "modules" && (!m.module || !s.modules.some((x) => x.id === m.module)));
    const expandAll = h("button", { class: "btn btn-ghost btn-sm", type: "button" }, "Expand all");
    expandAll.addEventListener("click", () => {
      const anyClosed = moduleBlocks.some((b) => $(".module-head", b).getAttribute("aria-expanded") !== "true");
      moduleBlocks.forEach((b) => { $(".module-head", b).setAttribute("aria-expanded", String(anyClosed)); $(".module-body", b).hidden = !anyClosed; });
      expandAll.textContent = anyClosed ? "Collapse all" : "Expand all";
    });
    const modulesSection = h("section", { id: "modules", style: "margin-top:28px" },
      h("div", { class: "section-title", style: "margin-bottom:14px" },
        h("div", null, h("h2", { style: "font-size:1.25rem" }, "Module-wise Learning Materials"), h("p", null, "Lecture notes, presentations and resources for each module.")),
        s.modules.length > 1 && expandAll),
      moduleBlocks.length ? moduleBlocks : h("div", { class: "card" }, emptyState("No modules defined", "Add modules to subject.json.")),
      unassigned.length > 0 && h("div", { class: "card", style: "margin-top:14px" }, h("h3", { style: "font-size:1rem" }, "Other module materials"), materialList(unassigned, false)));

    /* --- Category sections --- */
    const categorySections = sections.map((sec) => {
      const items = materials.filter((m) => sec.match(m));
      let content;
      if (sec.key === "question-papers" && items.length) {
        const groups = {};
        items.forEach((m) => { const g = categoryLabel(m) === "Question Papers" ? (m.type || "Question Papers") : categoryLabel(m); (groups[g] = groups[g] || []).push(m); });
        content = Object.entries(groups).map(([g, arr]) => h("div", { class: "category-block" }, h("h3", null, g), materialList(arr, true)));
      } else {
        content = materialList(items, true);
      }
      return h("section", { class: "card", id: sec.key, style: "margin-top:20px", dataset: { section: "1" } },
        h("h2", { style: "font-size:1.15rem; display:flex; gap:10px; align-items:center" }, icon(sec.icon), sec.title,
          h("span", { class: "tag", style: "margin-left:auto" }, String(items.length))),
        content);
    });

    const noMatch = h("div", { class: "card", hidden: true, style: "margin-top:20px" }, emptyState("No matching materials", "Try another search term.", "search"));

    const content = h("div", null,
      h("div", { class: "card", style: "margin-bottom:22px" },
        h("label", { for: "material-search", class: "sr-only" }, "Search materials"),
        h("div", { class: "search-wrap" }, icon("search"), searchInput),
        searchInfo),
      materialsError && h("div", { class: "card state-error", role: "alert", style: "margin-bottom:20px" }, `Learning materials could not be loaded: ${materialsError.message}`),
      syllabus, modulesSection, categorySections, noMatch);

    root.appendChild(h("div", { class: "subject-layout" }, content, aside));

    /* Search behaviour: hide non-matching rows, open modules that contain matches. */
    let timer;
    searchInput.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const q = searchInput.value.trim().toLowerCase();
        const rows = content.querySelectorAll(".material");
        let shown = 0;
        rows.forEach((r) => { const ok = !q || r.dataset.search.includes(q); r.hidden = !ok; if (ok) shown++; });
        moduleBlocks.forEach((b, i) => {
          const has = [...b.querySelectorAll(".material")].some((r) => !r.hidden);
          if (q) { b.hidden = !has; $(".module-head", b).setAttribute("aria-expanded", String(has)); $(".module-body", b).hidden = !has; }
          else { b.hidden = false; $(".module-head", b).setAttribute("aria-expanded", String(i === 0)); $(".module-body", b).hidden = i !== 0; }
        });
        content.querySelectorAll("[data-section]").forEach((sec) => { sec.hidden = !!q && ![...sec.querySelectorAll(".material")].some((r) => !r.hidden); });
        syllabus.hidden = !!q && ![...syllabus.querySelectorAll(".material")].some((r) => !r.hidden);
        content.querySelectorAll(".empty-msg").forEach((e) => { e.hidden = !!q; });
        noMatch.hidden = !q || shown > 0;
        searchInfo.textContent = q ? `${shown} matching material${shown === 1 ? "" : "s"}` : "";
      }, 120);
    });
  }

  /* ---------- Profile ---------- */
  function initProfile() {
    setTitle("Faculty Profile");
    const c = FAC.contact || {}, links = FAC.links || {};
    const contactItems = [
      isFilled(c.email) && h("li", null, h("a", { href: `mailto:${c.email}` }, icon("mail"), c.email)),
      isFilled(c.phone) && h("li", null, h("a", { href: `tel:${String(c.phone).replace(/[^\d+]/g, "")}` }, icon("phone"), c.phone))
    ].filter(Boolean);
    const linkItems = [
      isFilled(links.linkedin) && h("li", null, h("a", { href: links.linkedin, target: "_blank", rel: "noopener" }, icon("link"), "LinkedIn")),
      isFilled(links.googleScholar) && h("li", null, h("a", { href: links.googleScholar, target: "_blank", rel: "noopener" }, icon("link"), "Google Scholar"))
    ].filter(Boolean);

    const card = h("aside", { class: "card profile-card" },
      img(FAC.photo, FAC.photoFallback, `Photograph of ${FAC.name || "the faculty member"}`),
      h("h2", null, FAC.name || ""),
      h("p", { class: "muted", style: "margin:0" }, FAC.designation || ""),
      h("p", { class: "muted", style: "margin:0" }, FAC.department || ""),
      h("p", { class: "muted", style: "margin:6px 0 0" }, COL.name || ""),
      contactItems.length > 0 && h("div", { id: "contact" }, h("h3", { style: "font-size:.95rem; margin:20px 0 0; text-align:left" }, "Contact"), h("ul", { class: "contact-list" }, contactItems)),
      linkItems.length > 0 && h("div", null, h("h3", { style: "font-size:.95rem; margin:20px 0 0; text-align:left" }, "Professional Profiles"), h("ul", { class: "contact-list" }, linkItems)));

    const section = (title, ic, body) => h("section", { class: "card profile-section" }, h("h3", null, icon(ic), title), body);
    const bullets = (arr) => h("ul", null, arr.map((x) => h("li", null, x)));
    const pubs = list(FAC.publications).map((p) => typeof p === "string" ? { title: p } : p).filter((p) => p && isFilled(p.title));
    const safeHttp = (u) => typeof u === "string" && /^https?:\/\//i.test(u) ? u : null;

    const main = h("div", null,
      isFilled(FAC.biography) && section("Professional Biography", "user", h("p", { style: "margin:0" }, FAC.biography)),
      list(FAC.qualifications).length > 0 && section("Educational Qualifications", "grad", bullets(list(FAC.qualifications))),
      isFilled(FAC.teachingExperience) && section("Teaching Experience", "clock", h("p", { style: "margin:0" }, FAC.teachingExperience)),
      list(FAC.expertise).length > 0 && section("Areas of Expertise", "star", h("div", { class: "chip-row" }, list(FAC.expertise).map((e) => h("span", { class: "chip chip-accent" }, e)))),
      list(FAC.researchInterests).length > 0 && section("Research Interests", "flask", h("div", { class: "chip-row" }, list(FAC.researchInterests).map((e) => h("span", { class: "chip" }, e)))),
      pubs.length > 0 && section("Research Publications", "paper", h("ol", { style: "margin:0; padding-left:1.2em" }, pubs.map((p) => h("li", null,
        safeHttp(p.url) ? h("a", { href: p.url, target: "_blank", rel: "noopener" }, p.title) : p.title,
        [p.venue, p.year].filter(isFilled).length ? h("span", { style: "color:var(--muted)" }, " — " + [p.venue, p.year].filter(isFilled).join(", ")) : null)))),
      list(FAC.achievements).length > 0 && section("Professional Achievements", "award", bullets(list(FAC.achievements))));

    const root = $("#profile-root");
    clear(root).appendChild(h("div", { class: "profile-layout" }, card, main));
    if (location.hash === "#contact") { const el = $("#contact"); if (el) el.scrollIntoView(); }
  }

  /* ============================================================
     10. File preview dialog
     ============================================================ */

  const MAX_PREVIEW_BYTES = 2 * 1024 * 1024;
  let dialog;
  function ensureDialog() {
    if (dialog) return dialog;
    const title = h("h2", { id: "preview-title" });
    const dl = h("a", { class: "btn btn-primary btn-sm" }, icon("download"), "Download");
    const open = h("a", { class: "btn btn-ghost btn-sm", target: "_blank", rel: "noopener" }, icon("external"), "Open");
    const closeBtn = h("button", { class: "icon-btn", type: "button", "aria-label": "Close preview" }, icon("close"));
    const body = h("div", { class: "preview-body" });
    dialog = h("dialog", { class: "preview-dialog", "aria-labelledby": "preview-title" },
      h("div", { class: "preview-head" }, title, open, dl, closeBtn), body);
    closeBtn.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("close", () => clear(body));
    dialog._parts = { title, dl, open, body };
    document.body.appendChild(dialog);
    return dialog;
  }

  async function openPreview(m, info) {
    const d = ensureDialog(), { title, dl, open, body } = d._parts;
    title.textContent = m.title;
    dl.href = m.url; dl.setAttribute("download", fileName(m.file));
    open.href = m.url;
    clear(body).appendChild(loadingState("Loading preview…"));
    if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");

    try {
      if (info.preview === "pdf") {
        clear(body).appendChild(h("iframe", { src: m.url, title: `Preview of ${m.title}` }));
      } else if (info.preview === "image") {
        const im = h("img", { src: m.url, alt: m.title });
        im.addEventListener("error", () => clear(body).appendChild(errorState(new Error("The image could not be loaded. Check that the file exists."))));
        clear(body).appendChild(h("div", { class: "img-wrap" }, im));
      } else {
        const res = await fetch(m.url, { cache: "no-cache" });
        if (!res.ok) throw new Error(`The file could not be loaded (HTTP ${res.status}). Check that it exists and that the path in materials.json is correct.`);
        const len = Number(res.headers.get("content-length") || 0);
        if (len > MAX_PREVIEW_BYTES) throw new Error("This file is too large to preview. Please download it instead.");
        const text = await res.text();
        clear(body);
        if (info.preview === "markdown") {
          const wrap = h("div", { class: "md" });
          wrap.innerHTML = renderMarkdown(text); // renderMarkdown escapes all input first
          body.appendChild(wrap);
        } else {
          // Source code and plain text are shown as inert text — never executed.
          body.appendChild(h("pre", { class: info.preview === "text" ? "wrap" : "" }, h("code", null, text)));
        }
      }
    } catch (err) {
      clear(body).appendChild(errorState(err));
    }
  }

  /* ---------- Minimal, safe Markdown renderer ---------- */
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
  function inline(s) {
    // s is already HTML-escaped.
    const codes = [];
    s = s.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>")
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text, url) => {
        const raw = url.replace(/&amp;/g, "&");
        const ok = /^https?:\/\//i.test(raw) || (isSafeRelative(raw) && !raw.includes(":"));
        return ok ? `<a href="${url}" target="_blank" rel="noopener">${text}</a>` : text;
      });
    return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[i]}</code>`);
  }
  function renderMarkdown(src) {
    const lines = esc(src.replace(/\r\n?/g, "\n")).split("\n");
    const out = [];
    let i = 0;
    const isTableSep = (l) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l);
    const cells = (l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => inline(c.trim()));
    while (i < lines.length) {
      const line = lines[i];
      if (/^\s*```/.test(line)) {
        const buf = []; i++;
        while (i < lines.length && !/^\s*```/.test(lines[i])) buf.push(lines[i++]);
        i++; out.push(`<pre><code>${buf.join("\n")}</code></pre>`); continue;
      }
      let m;
      if ((m = line.match(/^(#{1,6})\s+(.*)$/))) { out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`); i++; continue; }
      if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) { out.push("<hr>"); i++; continue; }
      if (/^&gt;\s?/.test(line)) {
        const buf = [];
        while (i < lines.length && /^&gt;\s?/.test(lines[i])) buf.push(lines[i++].replace(/^&gt;\s?/, ""));
        out.push(`<blockquote><p>${inline(buf.join(" "))}</p></blockquote>`); continue;
      }
      if (line.includes("|") && i + 1 < lines.length && isTableSep(lines[i + 1])) {
        const head = cells(line); i += 2;
        const rows = [];
        while (i < lines.length && lines[i].includes("|") && lines[i].trim()) rows.push(cells(lines[i++]));
        out.push(`<table><thead><tr>${head.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`);
        continue;
      }
      if (/^\s*[-*+]\s+/.test(line)) {
        const buf = [];
        while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) buf.push(`<li>${inline(lines[i++].replace(/^\s*[-*+]\s+/, ""))}</li>`);
        out.push(`<ul>${buf.join("")}</ul>`); continue;
      }
      if (/^\s*\d+[.)]\s+/.test(line)) {
        const buf = [];
        while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) buf.push(`<li>${inline(lines[i++].replace(/^\s*\d+[.)]\s+/, ""))}</li>`);
        out.push(`<ol>${buf.join("")}</ol>`); continue;
      }
      if (!line.trim()) { i++; continue; }
      const buf = [];
      while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|\s*```|&gt;|\s*[-*+]\s|\s*\d+[.)]\s)/.test(lines[i])) buf.push(lines[i++]);
      if (buf.length === 0) buf.push(lines[i++]);
      out.push(`<p>${inline(buf.join(" "))}</p>`);
    }
    return out.join("\n");
  }

  /* ============================================================
     11. Boot
     ============================================================ */
  applyTheme();
  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page;
    renderHeader(page);
    renderFooter();
    const init = { home: initHome, subjects: initSubjects, subject: initSubject, archive: initArchive, profile: initProfile }[page];
    if (init) init();
  });
})();
