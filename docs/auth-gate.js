/**
 * Shared 4-Tier RBAC Access Control Gate (Admin, Lecturer, TA/Assistant, Student),
 * Firebase First-Device Lock & Student Anti-Screenshot Protection (GitHub Pages)
 *
 * Default Static Passcodes (SHA-256 hashed below — used when docs/firebase-config.js has enabled: false):
 *   - Admin:              ADMIN-2026      (Full access + Staff/Role Management)
 *   - Lecturer:           LECTURER-2026   (or INSTRUCTOR-2026; Full course access + Student/Device/Score Mgmt)
 *   - Lecturer Assistant: TA-2026         (Course features + Solutions + Device Reset + Student Score CSV Download)
 *   - Per-Course Student: CSC817-2026, CSC723-2026, DMATH-2026, ML-2026, NLP-2026
 */
(function () {
  "use strict";

  const COURSE_LABELS = {
    csc817: "CSC 817 / CSC 815 — Internet Technologies",
    csc723: "CSC 723 — Data Structures & Algorithms Using Python",
    "discrete-math": "Discrete Mathematics for Computer Science",
    ml: "Introduction to Machine Learning Algorithms",
    nlp: "No-Code NLP Learning Platform",
    cpp: "COS 201 — Computer Programming I (C++17)",
    "env-ai": "ENV-AI 201 — Environmental Artificial Intelligence",
    "python-prog": "COS 202 — Computer Programming II (Python 3)",
    "stat-comp": "CSC 407 — Statistical Computing (Python 3)",
  };
  const ALL_COURSE_IDS = Object.keys(COURSE_LABELS);

  const AUTH_CONFIG = {
    courseCodeHashes: {
      csc817: ["fe5dcd24517ca0752d5d992d51d216c1517ce5daac73fec35453dbff4774a495"], // CSC817-2026
      csc723: ["704faee26f5b60d7fa746ff0c680243ca06428b847e8c8e3495ca72d877ffbd0"], // CSC723-2026
      "discrete-math": ["f4aa5065fbce81fa3aae2479575071e045890e1858a2aa9fb5dffdb96dbe4aa3"], // DMATH-2026
      ml: ["c2cb7e73869ca164a9fd14f480b17c4fc8dafb5b73ef9bd776fd85a3113e7bc5"], // ML-2026
      nlp: ["6aa861506776903986a219265ecad1a9ccdc6ebb64a82154f8069add0ed28bdd"], // NLP-2026
      cpp: ["03de24dbab976f8f26f557dfcaab69c21c499e762e426286373a25d47207599f"], // CPP-2026
      "env-ai": ["51d239f102ed9b7a8c630c831ec0a357efd0fad16aaaed199d103caa0d8ba492"], // ENVAI-2026
      "python-prog": ["2d11d1de79cfe402932d8bf8fc35a7fd6c68bbd9f6ff45ec77bae5d29eefb6ff"], // PY2-2026
      "stat-comp": ["d82fde8308ad7eb4e7e158947ef9f48c6d1fd8177860b8f18c60e9f46544f4bc"], // STAT-2026
    },
    // Admin Passcode SHA-256 ("ADMIN-2026")
    adminCodeHashes: [
      "ac1b697d502d7cdb8f5c0e1dbcb8fa62e347fdd187acc96d50f4585f5c0c9590",
    ],
    // Lecturer Passcode SHA-256 ("LECTURER-2026", "INSTRUCTOR-2026")
    lecturerCodeHashes: [
      "adf3cbbc99b8dd8b1f8458a102a96cb5e3d3e212a65d5ba8adbe99e0805d32cd",
      "426778e0e864be7c969e97c0e22dd7939d7aa55d60b62265e585190df60f24d5",
    ],
    // Lecturer Assistant / TA Passcode SHA-256 ("TA-2026")
    assistantCodeHashes: [
      "f2d6237859165846f040681778f174d3529aba9c1992ccf6984e3822922ec282",
    ],
    storageKey: "cs_portal_auth_v3",
    deviceKey: "cs_portal_device_id_v1",
  };

  const STAFF_ROLES = new Set(["admin", "lecturer", "assistant"]);

  const COURSE_PROGRESS_KEYS = [
    "csc723_dsa_interactive_lab_progress_v1",
    "csc817_interactive_lab_progress_v1",
    "discrete_math_pgd_progress_v1",
    "ml_algorithms_msc_progress_v1",
    "cos201_cpp_interactive_lab_progress_v1",
    "env_ai_interactive_lab_progress_v1",
  ];

  async function computeSha256(text) {
    const bytes = new TextEncoder().encode(String(text));
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest("SHA-256", bytes);
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
    throw new Error("Web Crypto API unavailable (HTTPS required).");
  }

  function getOrCreateDeviceId() {
    try {
      let id = window.localStorage.getItem(AUTH_CONFIG.deviceKey);
      if (id && id.length >= 8) return id;
      id =
        window.crypto && typeof window.crypto.randomUUID === "function"
          ? window.crypto.randomUUID()
          : "dev-" + Math.random().toString(36).slice(2) + "-" + Date.now().toString(36);
      window.localStorage.setItem(AUTH_CONFIG.deviceKey, id);
      return id;
    } catch {
      return "dev-ephemeral-" + Date.now().toString(36);
    }
  }

  function getDeviceLabel() {
    const ua = navigator.userAgent || "Unknown Browser";
    const os = /Windows/i.test(ua)
      ? "Windows"
      : /Mac OS/i.test(ua)
      ? "macOS"
      : /Android/i.test(ua)
      ? "Android"
      : /iPhone|iPad/i.test(ua)
      ? "iOS"
      : /Linux/i.test(ua)
      ? "Linux"
      : "Device";
    const browser = /Edg\//i.test(ua)
      ? "Edge"
      : /Chrome\//i.test(ua)
      ? "Chrome"
      : /Firefox\//i.test(ua)
      ? "Firefox"
      : /Safari\//i.test(ua)
      ? "Safari"
      : "Browser";
    return `${browser} on ${os}`;
  }

  function detectCourseId() {
    const p = window.location.pathname.toLowerCase();
    for (const id of ALL_COURSE_IDS) {
      if (p.includes(`/${id}/`) || p.endsWith(`/${id}`)) return id;
    }
    return null;
  }

  function resolvePortalBase() {
    const scriptEl = document.currentScript || document.querySelector('script[src*="auth-gate.js"]');
    const src = scriptEl ? scriptEl.getAttribute("src") || "./auth-gate.js" : "./auth-gate.js";
    return src.startsWith("../") ? "../" : "./";
  }

  const portalBase = resolvePortalBase();
  const currentCourseId = detectCourseId();
  const rawRequire = document.documentElement.getAttribute("data-require-role");
  const requireRole = rawRequire || (currentCourseId ? "course" : "public");

  let fbReadyPromise = null;
  async function loadFirebaseRuntime() {
    if (fbReadyPromise) return fbReadyPromise;
    fbReadyPromise = (async () => {
      if (!window.CS_FIREBASE_CONFIG) {
        await new Promise((resolve) => {
          const s = document.createElement("script");
          s.src = `${portalBase}firebase-config.js`;
          s.onload = () => resolve();
          s.onerror = () => resolve();
          document.head.appendChild(s);
        });
      }
      const cfg = window.CS_FIREBASE_CONFIG;
      if (!cfg || !cfg.enabled || !cfg.firebaseConfig?.apiKey || !cfg.firebaseConfig?.projectId) {
        return { enabled: false };
      }
      const base = "https://www.gstatic.com/firebasejs/11.3.1";
      try {
        const [appMod, authMod, fsMod] = await Promise.all([
          import(`${base}/firebase-app.js`),
          import(`${base}/firebase-auth.js`),
          import(`${base}/firebase-firestore.js`),
        ]);
        const app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(cfg.firebaseConfig);
        const auth = authMod.getAuth(app);
        const db = fsMod.getFirestore(app);
        return { enabled: true, app, auth, db, authMod, fsMod };
      } catch {
        // Offline resilience: allow already-authenticated device-bound students to study offline
        return { enabled: false, offline: true };
      }
    })();
    return fbReadyPromise;
  }

  function getSession() {
    try {
      const raw = window.localStorage.getItem(AUTH_CONFIG.storageKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && (parsed.role === "student" || STAFF_ROLES.has(parsed.role)) && parsed.name) {
        parsed.unlockedCourses = Array.isArray(parsed.unlockedCourses) ? parsed.unlockedCourses : [];
        return parsed;
      }
    } catch {
      // ignore
    }
    return null;
  }

  function saveSession(session) {
    try {
      window.localStorage.setItem(AUTH_CONFIG.storageKey, JSON.stringify(session));
    } catch {
      // ignore
    }
    syncIdentityToCourses(session.name, session.matricId);
  }

  async function signOut() {
    try {
      window.localStorage.removeItem(AUTH_CONFIG.storageKey);
    } catch {
      // ignore
    }
    const fb = await loadFirebaseRuntime();
    if (fb.enabled) await fb.authMod.signOut(fb.auth);
    window.location.reload();
  }

  function isStaff(session) {
    const s = session || getSession();
    return Boolean(s && STAFF_ROLES.has(s.role));
  }

  function syncIdentityToCourses(name, matricId) {
    if (!name) return;
    for (const key of COURSE_PROGRESS_KEYS) {
      try {
        const raw = window.localStorage.getItem(key);
        if (raw) {
          const obj = JSON.parse(raw);
          obj.studentName = name;
          if (matricId) obj.matricNumber = matricId;
          window.localStorage.setItem(key, JSON.stringify(obj));
        }
      } catch {
        // ignore
      }
    }
    try {
      window.localStorage.setItem(
        "nocode_nlp_student_profile_v1",
        JSON.stringify({ studentName: name, matricNumber: matricId || "CS-NLP-001" })
      );
    } catch {
      // ignore
    }
  }

  function showShieldToast(msg) {
    let toast = document.getElementById("cs-shield-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "cs-shield-toast";
      toast.style.cssText =
        "position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:100000;" +
        "padding:10px 16px;border-radius:10px;background:#be123c;color:#fff;" +
        "font:700 12px/1.4 system-ui,-apple-system,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,0.3);";
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.style.display = "block";
    clearTimeout(toast._t);
    toast._t = setTimeout(() => {
      toast.style.display = "none";
    }, 2500);
  }

  // ===== Anti-Screenshot & Print Protection (Enforced for Students on Course Pages) =====
  let shieldInstalled = false;
  function installCourseContentProtection() {
    if (!currentCourseId || shieldInstalled) return;
    shieldInstalled = true;

    if (!document.getElementById("cs-print-shield-style")) {
      const style = document.createElement("style");
      style.id = "cs-print-shield-style";
      style.textContent = `
        @media print {
          html, body { display: none !important; visibility: hidden !important; }
        }
      `;
      document.head.appendChild(style);
    }

    function isEditableTarget(el) {
      if (!el || !el.closest) return false;
      return Boolean(el.closest("input, textarea, [contenteditable='true'], .cm-editor"));
    }

    window.addEventListener(
      "keydown",
      (e) => {
        const key = (e.key || "").toLowerCase();
        const mod = e.ctrlKey || e.metaKey;
        if (e.key === "PrintScreen") {
          e.preventDefault();
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText("Screenshots are disabled on course pages.").catch(() => {});
          }
          showShieldToast("Screenshots (PrintScreen) are disabled on course pages.");
          return;
        }
        if (mod && (key === "p" || key === "s")) {
          e.preventDefault();
          showShieldToast(key === "p" ? "Printing course pages is disabled." : "Saving course pages is disabled.");
        }
      },
      true
    );

    document.addEventListener("contextmenu", (e) => {
      if (isEditableTarget(e.target)) return;
      e.preventDefault();
      showShieldToast("Right-click is disabled on course content.");
    });
  }

  window.CSPortalAuth = {
    COURSE_LABELS,
    ALL_COURSE_IDS,
    getSession,
    saveSession,
    signOut,
    isStaff,
    computeSha256,
    getOrCreateDeviceId,
    loadFirebaseRuntime,
    submitLabScore,
    flushScoreOutbox,
    portalBase,
    currentCourseId,
    assessmentMaterial,
    gradeNlpLab,
    submitAssessment,
    recordPublicPage,
    loadPublicVisits: (days) => portalRequest({ action: "visitsReport", days }),
  };

  function isDark() {
    return (
      document.documentElement.classList.contains("dark") ||
      document.documentElement.getAttribute("data-theme") === "dark" ||
      (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches)
    );
  }

  function roleBadgeMeta(role) {
    if (role === "admin") return { label: "Admin", bg: "#7c3aed" };
    if (role === "lecturer") return { label: "Lecturer", bg: "#4f46e5" };
    if (role === "assistant") return { label: "TA / Assistant", bg: "#0d9488" };
    return { label: "Student", bg: "#059669" };
  }

  function renderFloatingPill(session) {
    const existing = document.getElementById("cs-auth-pill-host");
    if (existing) existing.remove();
    if (!session) return;

    const host = document.createElement("div");
    host.id = "cs-auth-pill-host";
    host.style.cssText = "position:fixed;bottom:14px;right:14px;z-index:99990;";
    const shadow = host.attachShadow({ mode: "open" });

    const dark = isDark();
    const staff = STAFF_ROLES.has(session.role);
    const badge = roleBadgeMeta(session.role);
    const scopeLabel =
      session.role === "admin"
        ? "All 5 Courses"
        : `${session.unlockedCourses.length} course${session.unlockedCourses.length === 1 ? "" : "s"}`;

    shadow.innerHTML = `
      <style>
        .pill {
          display: flex; align-items: center; gap: 8px;
          padding: 7px 12px; border-radius: 999px;
          font-family: system-ui, -apple-system, sans-serif; font-size: 12px;
          background: ${dark ? "rgba(15,23,42,0.92)" : "rgba(255,255,255,0.95)"};
          color: ${dark ? "#e2e8f0" : "#0f172a"};
          border: 1px solid ${dark ? "rgba(148,163,184,0.3)" : "rgba(15,23,42,0.14)"};
          box-shadow: 0 8px 24px rgba(0,0,0,0.16);
          backdrop-filter: blur(8px);
        }
        .badge {
          font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em;
          padding: 2px 7px; border-radius: 999px;
          background: ${badge.bg}; color: #fff;
        }
        .name { font-weight: 600; max-width: 130px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .scope { font-size: 11px; opacity: 0.72; }
        a, button {
          font-family: inherit; font-size: 11px; font-weight: 700;
          padding: 3px 8px; border-radius: 7px; cursor: pointer; text-decoration: none;
          border: 1px solid ${dark ? "rgba(148,163,184,0.35)" : "rgba(15,23,42,0.16)"};
          background: transparent; color: inherit;
        }
        a.inst { background: ${badge.bg}; border-color: ${badge.bg}; color: #fff; }
        button:hover, a:hover { opacity: 0.85; }
      </style>
      <div class="pill" data-testid="auth-session-pill">
        <span class="badge">${badge.label}</span>
        <span class="name" title="${session.name} (${session.matricId || ""})">${session.name}</span>
        <span class="scope">${scopeLabel}</span>
        ${staff ? `<a class="inst" href="${portalBase}instructor.html">Console</a>` : ""}
        <button type="button" id="signout-btn">Sign Out</button>
      </div>
    `;
    shadow.getElementById("signout-btn").addEventListener("click", signOut);
    document.body.appendChild(host);
  }

  function renderAuthOverlay(existingSession, fbEnabled) {
    const existing = document.getElementById("cs-auth-gate-host");
    if (existing) existing.remove();

    const host = document.createElement("div");
    host.id = "cs-auth-gate-host";
    host.style.cssText = "position:fixed;inset:0;z-index:99999;";
    const shadow = host.attachShadow({ mode: "open" });

    const dark = isDark();
    const staffOnly = requireRole === "instructor" || requireRole === "staff";
    const courseLabel = currentCourseId ? COURSE_LABELS[currentCourseId] : "Course";
    let activeTab = staffOnly ? "staff" : "student";

    shadow.innerHTML = `
      <style>
        * { box-sizing: border-box; }
        .backdrop {
          position: fixed; inset: 0;
          display: flex; align-items: center; justify-content: center; padding: 16px;
          background: ${dark ? "rgba(2,6,23,0.92)" : "rgba(15,23,42,0.74)"};
          backdrop-filter: blur(10px);
          font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }
        .card {
          width: 100%; max-width: 470px; border-radius: 20px; padding: 26px;
          background: ${dark ? "#0f172a" : "#ffffff"};
          color: ${dark ? "#f8fafc" : "#0f172a"};
          border: 1px solid ${dark ? "#1e293b" : "#e2e8f0"};
          box-shadow: 0 24px 60px rgba(0,0,0,0.35);
        }
        .kicker {
          display: inline-block; font-size: 11px; font-weight: 800; text-transform: uppercase;
          letter-spacing: 0.06em; padding: 3px 10px; border-radius: 999px;
          background: ${dark ? "rgba(79,70,229,0.22)" : "#eef2ff"};
          color: ${dark ? "#a5b4fc" : "#4338ca"}; margin-bottom: 10px;
        }
        h2 { margin: 0 0 6px; font-size: 20px; font-weight: 800; letter-spacing: -0.02em; line-height: 1.3; }
        .sub { margin: 0 0 16px; font-size: 13px; color: ${dark ? "#94a3b8" : "#475569"}; line-height: 1.5; }
        .tabs {
          display: grid; grid-template-columns: 1fr 1fr; gap: 6px;
          padding: 4px; border-radius: 12px; margin-bottom: 16px;
          background: ${dark ? "#1e293b" : "#f1f5f9"};
        }
        .tab {
          padding: 8px 10px; border: none; border-radius: 9px; cursor: pointer;
          font-family: inherit; font-size: 12px; font-weight: 700;
          background: transparent; color: ${dark ? "#94a3b8" : "#475569"};
        }
        .tab.active {
          background: ${dark ? "#0f172a" : "#ffffff"};
          color: ${dark ? "#ffffff" : "#0f172a"};
          box-shadow: 0 1px 4px rgba(0,0,0,0.12);
        }
        .field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 12px; }
        label { font-size: 12px; font-weight: 700; color: ${dark ? "#cbd5e1" : "#334155"}; }
        input {
          width: 100%; padding: 10px 12px; border-radius: 10px; font-size: 13px;
          border: 1px solid ${dark ? "#334155" : "#cbd5e1"};
          background: ${dark ? "#020617" : "#f8fafc"};
          color: ${dark ? "#f8fafc" : "#0f172a"};
        }
        input:focus { outline: 2px solid #4f46e5; outline-offset: 1px; }
        .submit {
          width: 100%; padding: 11px 16px; border: none; border-radius: 11px; margin-top: 4px;
          background: #4f46e5; color: #fff; font-family: inherit; font-size: 14px; font-weight: 700;
          cursor: pointer;
        }
        .submit:hover { background: #4338ca; }
        .submit:disabled { opacity: 0.6; cursor: wait; }
        .err {
          display: none; margin-top: 10px; padding: 9px 11px; border-radius: 9px;
          font-size: 12px; font-weight: 600;
          background: ${dark ? "rgba(225,29,72,0.18)" : "#fff1f2"};
          color: ${dark ? "#fda4af" : "#be123c"};
          border: 1px solid ${dark ? "rgba(225,29,72,0.4)" : "#fecdd3"};
        }
        .foot {
          margin-top: 14px; font-size: 12px; color: ${dark ? "#94a3b8" : "#64748b"};
          display: flex; justify-content: space-between; align-items: center; gap: 8px;
        }
        .foot a { color: #6366f1; text-decoration: none; font-weight: 700; }
      </style>
      <div class="backdrop">
        <div class="card" role="dialog" aria-modal="true" aria-labelledby="auth-title">
          <span class="kicker">${staffOnly ? "Staff & Admin Access Required" : fbEnabled ? "1-Device Locked Course Access" : "4-Tier Course Access Control"}</span>
          <h2 id="auth-title">${staffOnly ? "Admin / Lecturer / TA Console" : `Unlock ${courseLabel}`}</h2>
          <p class="sub">
            ${
              staffOnly
                ? fbEnabled
                  ? "Sign in with your Admin, Lecturer, or Teaching Assistant Firebase email & password."
                  : "Enter your Admin, Lecturer, or Teaching Assistant (TA) Passcode to access the Staff Console."
                : fbEnabled
                ? "Enter your Matric ID and Personal Access Key (locks to first device), or switch to Staff Sign In for Admin / Lecturer / TA access."
                : "Enter this course's Student Access Code, or switch to Staff Sign In for Admin / Lecturer / TA access to all course features & solutions."
            }
          </p>

          ${
            staffOnly
              ? ""
              : `<div class="tabs">
                  <button type="button" class="tab active" data-tab="student">Enrolled Student</button>
                  <button type="button" class="tab" data-tab="staff">Admin / Lecturer / TA</button>
                </div>`
          }

          <form id="auth-form">
            <div class="field" id="name-field">
              <label for="auth-name" id="name-label">${fbEnabled && staffOnly ? "Staff Email" : "Full Name"}</label>
              <input id="auth-name" type="${fbEnabled && staffOnly ? "email" : "text"}" required placeholder="${fbEnabled && staffOnly ? "staff@university.edu" : "e.g., Ada Lovelace"}" value="${fbEnabled && staffOnly ? "" : existingSession?.name || ""}">
            </div>
            <div class="field" id="matric-field">
              <label for="auth-matric">Student / Matriculation ID</label>
              <input id="auth-matric" type="text" ${fbEnabled ? "required" : ""} placeholder="e.g., CS-2026-001" value="${existingSession?.matricId && !STAFF_ROLES.has(existingSession.role) ? existingSession.matricId : ""}">
            </div>
            <div class="field">
              <label for="auth-code" id="code-label">${staffOnly ? (fbEnabled ? "Staff Password" : "Admin / Lecturer / TA Passcode") : fbEnabled ? "Personal Student Access Key" : "Course Access Code"}</label>
              <input id="auth-code" type="password" required autocomplete="current-password" placeholder="${staffOnly ? "Enter staff passcode / password" : fbEnabled ? "e.g., K9X4-M2P7" : "Enter this course's access code"}">
            </div>
            <button type="submit" class="submit" id="submit-btn">${staffOnly ? "Unlock Staff Console" : "Unlock This Course"}</button>
            <div class="err" id="auth-err" role="alert"></div>
          </form>

          <div class="foot">
            <span>${fbEnabled ? "Firebase 4-Tier RBAC" : "4-Tier SHA-256 RBAC"}</span>
            <a href="${portalBase}index.html">← All Courses Portal</a>
          </div>
        </div>
      </div>
    `;

    const tabs = shadow.querySelectorAll(".tab");
    const nameField = shadow.getElementById("name-field");
    const nameLabel = shadow.getElementById("name-label");
    const nameInput = shadow.getElementById("auth-name");
    const matricField = shadow.getElementById("matric-field");
    const matricInput = shadow.getElementById("auth-matric");
    const codeLabel = shadow.getElementById("code-label");
    const submitBtn = shadow.getElementById("submit-btn");
    const errEl = shadow.getElementById("auth-err");

    if (staffOnly && matricField) {
      matricField.style.display = "none";
      matricInput.required = false;
    }
    if (fbEnabled && !staffOnly) {
      nameField.style.display = "none";
      nameInput.required = false;
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        activeTab = tab.dataset.tab;
        tabs.forEach((t) => t.classList.toggle("active", t.dataset.tab === activeTab));
        const isStaffTab = activeTab === "staff";
        if (matricField) {
          matricField.style.display = isStaffTab ? "none" : "flex";
          matricInput.required = fbEnabled && !isStaffTab;
        }
        if (fbEnabled) {
          nameField.style.display = isStaffTab ? "flex" : "none";
          nameInput.required = isStaffTab;
          nameLabel.textContent = "Staff Email";
          nameInput.type = "email";
          nameInput.placeholder = "staff@university.edu";
          codeLabel.textContent = isStaffTab ? "Staff Password" : "Personal Student Access Key";
        } else {
          codeLabel.textContent = isStaffTab ? "Admin / Lecturer / TA Passcode" : "Course Access Code";
        }
        if (errEl) errEl.style.display = "none";
      });
    });

    shadow.getElementById("auth-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      errEl.style.display = "none";
      submitBtn.disabled = true;

      const nameOrEmail = nameInput.value.trim();
      const matricId = matricInput.value.trim();
      const code = shadow.getElementById("auth-code").value.trim();

      try {
        if (fbEnabled) {
          const fb = await loadFirebaseRuntime();
          if (staffOnly || activeTab === "staff") {
            const cred = await fb.authMod.signInWithEmailAndPassword(fb.auth, nameOrEmail, code);
            let staffData = null;
            const staffSnap = await fb.fsMod.getDoc(fb.fsMod.doc(fb.db, "staff_accounts", cred.user.uid));
            if (staffSnap.exists()) {
              staffData = staffSnap.data();
            } else {
              // Backward-compatible fallback to legacy instructors/{uid}
              const legacySnap = await fb.fsMod.getDoc(fb.fsMod.doc(fb.db, "instructors", cred.user.uid));
              if (legacySnap.exists()) {
                const l = legacySnap.data();
                staffData = { name: l.name, email: l.email, role: "lecturer", assignedCourses: ALL_COURSE_IDS, active: true };
              }
            }
            if (!staffData || staffData.active === false || !STAFF_ROLES.has(staffData.role)) {
              await fb.authMod.signOut(fb.auth);
              throw new Error("Account is not an active Admin, Lecturer, or Teaching Assistant.");
            }
            const assigned =
              staffData.role === "admin"
                ? ALL_COURSE_IDS
                : Array.isArray(staffData.assignedCourses)
                ? staffData.assignedCourses
                : [];
            if (currentCourseId && !assigned.includes(currentCourseId)) {
              throw new Error(`Your ${staffData.role} account is not assigned to ${courseLabel}.`);
            }
            const session = {
              role: staffData.role,
              name: staffData.name || cred.user.email || "Staff",
              email: staffData.email || cred.user.email || nameOrEmail,
              uid: cred.user.uid,
              matricId: staffData.role.toUpperCase(),
              unlockedCourses: assigned,
              signedInAt: new Date().toISOString(),
            };
            saveSession(session);
            if (currentCourseId) { window.location.reload(); return; }
            host.remove();
            renderFloatingPill(session);
            window.dispatchEvent(new CustomEvent("cs-portal-auth-ready", { detail: session }));
            return;
          } else {
            if (!matricId || !code) throw new Error("Enter both your Matric ID and Personal Access Key.");
            const localDeviceId = getOrCreateDeviceId();
            const { token, ...identity } = await portalRequest({
              action: "signInStudent", matricId, code, courseId: currentCourseId,
              deviceId: localDeviceId, deviceInfo: getDeviceLabel(),
            });
            await fb.authMod.signInWithCustomToken(fb.auth, token);
            saveSession({ ...identity, role: "student", deviceId: localDeviceId, signedInAt: new Date().toISOString() });
            window.location.reload();
            return;
          }
        }

        // Fallback Static 4-Tier SHA-256 Gate
        const digest = await computeSha256(code);
        if (currentCourseId) throw new Error("Connect to the internet to sign in to a private course.");
        const isAdminCode = AUTH_CONFIG.adminCodeHashes.includes(digest);
        const isLecturerCode = AUTH_CONFIG.lecturerCodeHashes.includes(digest);
        const isAssistantCode = AUTH_CONFIG.assistantCodeHashes.includes(digest);
        const isAnyStaffCode = isAdminCode || isLecturerCode || isAssistantCode;
        const courseHashes = currentCourseId ? AUTH_CONFIG.courseCodeHashes[currentCourseId] || [] : [];
        const isCourseCode = !staffOnly && courseHashes.includes(digest);

        if (staffOnly || activeTab === "staff") {
          if (!isAnyStaffCode) {
            throw new Error("Invalid Admin, Lecturer, or TA Passcode.");
          }
        } else if (!isCourseCode && !isAnyStaffCode) {
          throw new Error(`Invalid access code for ${courseLabel}. Each course uses its own enrollment code.`);
        }

        const resolvedRole = isAdminCode
          ? "admin"
          : isLecturerCode
          ? "lecturer"
          : isAssistantCode
          ? "assistant"
          : "student";

        const prevUnlocked = existingSession?.unlockedCourses || [];
        const nextUnlocked = STAFF_ROLES.has(resolvedRole)
          ? ALL_COURSE_IDS
          : Array.from(new Set([...prevUnlocked, ...(currentCourseId ? [currentCourseId] : [])]));

        const session = {
          role: resolvedRole,
          name: nameOrEmail || existingSession?.name || "User",
          matricId: STAFF_ROLES.has(resolvedRole)
            ? resolvedRole.toUpperCase()
            : matricId || existingSession?.matricId || "CS-STUDENT",
          unlockedCourses: nextUnlocked,
          signedInAt: new Date().toISOString(),
        };
        saveSession(session);
        host.remove();
        renderFloatingPill(session);
        window.dispatchEvent(new CustomEvent("cs-portal-auth-ready", { detail: session }));
      } catch (err) {
        errEl.textContent = err instanceof Error ? err.message : String(err);
        errEl.style.display = "block";
      } finally {
        submitBtn.disabled = false;
      }
    });

    document.body.appendChild(host);
  }

  // --- Progressive Web App (Service Worker, Offline Caching & Install App Pill) ---
  function initPwaSupport() {
    if (!("serviceWorker" in navigator)) return;

    let deferredInstallPrompt = null;
    const host = document.createElement("div");
    host.id = "cs-pwa-pill-host";
    host.style.cssText = "position:fixed;bottom:14px;left:14px;z-index:99989;";
    const shadow = host.attachShadow({ mode: "open" });
    const dark = isDark();
    const targetCourse = currentCourseId || "all";
    const cacheLabel = currentCourseId ? "Save Course Offline" : "Save Portal Offline";

    shadow.innerHTML = `
      <style>
        .pwa-pill {
          display: flex; align-items: center; gap: 7px; flex-wrap: wrap;
          padding: 6px 11px; border-radius: 999px;
          font-family: system-ui, -apple-system, sans-serif; font-size: 11.5px;
          background: ${dark ? "rgba(15,23,42,0.92)" : "rgba(255,255,255,0.95)"};
          color: ${dark ? "#e2e8f0" : "#0f172a"};
          border: 1px solid ${dark ? "rgba(148,163,184,0.3)" : "rgba(15,23,42,0.14)"};
          box-shadow: 0 8px 24px rgba(0,0,0,0.14);
          backdrop-filter: blur(8px);
          max-width: calc(100vw - 28px);
        }
        .dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; background: #10b981; }
        .dot.offline { background: #f59e0b; }
        .status { font-weight: 700; }
        button {
          font-family: inherit; font-size: 11px; font-weight: 700;
          padding: 3px 8px; border-radius: 7px; cursor: pointer;
          border: 1px solid ${dark ? "rgba(148,163,184,0.35)" : "rgba(15,23,42,0.16)"};
          background: transparent; color: inherit;
        }
        button.primary { background: #4f46e5; border-color: #4f46e5; color: #fff; }
        button.ready { background: rgba(16,185,129,0.16); border-color: rgba(16,185,129,0.45); color: ${dark ? "#34d399" : "#047857"}; }
        button:disabled { opacity: 0.6; cursor: wait; }
        @media (max-width: 640px) {
          .pwa-pill { font-size: 11px; padding: 5px 9px; gap: 5px; }
        }
      </style>
      <div class="pwa-pill" data-testid="pwa-offline-pill">
        <span class="dot" id="net-dot"></span>
        <span class="status" id="net-status">Online</span>
        <button type="button" id="cache-btn">${cacheLabel}</button>
        ${currentCourseId ? `<button type="button" id="timeline-btn">Deadlines &amp; Rubric</button>` : ""}
        <button type="button" id="install-btn" class="primary" hidden>Install App</button>
      </div>
    `;
    document.body.appendChild(host);

    const dotEl = shadow.getElementById("net-dot");
    const statusEl = shadow.getElementById("net-status");
    const cacheBtn = shadow.getElementById("cache-btn");
    const timelineBtn = shadow.getElementById("timeline-btn");
    const installBtn = shadow.getElementById("install-btn");

    if (currentCourseId && timelineBtn) {
      initCourseTimelineModal(currentCourseId, timelineBtn);
    }

    function updateNetworkUI() {
      const online = navigator.onLine;
      dotEl.classList.toggle("offline", !online);
      statusEl.textContent = online ? "Online" : "Offline Mode";
    }
    updateNetworkUI();
    window.addEventListener("online", updateNetworkUI);
    window.addEventListener("offline", updateNetworkUI);

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      installBtn.hidden = false;
    });
    window.addEventListener("appinstalled", () => {
      deferredInstallPrompt = null;
      installBtn.hidden = true;
    });
    installBtn.addEventListener("click", async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      try { await deferredInstallPrompt.userChoice; } catch {}
      deferredInstallPrompt = null;
      installBtn.hidden = true;
    });

    navigator.serviceWorker.addEventListener("message", (event) => {
      const msg = event.data || {};
      if (msg.type === "CACHE_COURSE_DONE" && msg.courseId === targetCourse) {
        cacheBtn.disabled = false;
        cacheBtn.classList.add("ready");
        cacheBtn.textContent = "Offline Ready ✓";
      } else if (msg.type === "COURSE_CACHE_STATUS" && msg.courseId === targetCourse) {
        if (msg.cached) {
          cacheBtn.classList.add("ready");
          cacheBtn.textContent = "Offline Ready ✓";
        } else if (currentCourseId && navigator.onLine) {
          // Silently precache the current course in the background on first visit
          navigator.serviceWorker.ready.then((reg) => {
            if (reg.active) reg.active.postMessage({ type: "CACHE_COURSE", courseId: currentCourseId });
          }).catch(() => {});
        }
      }
    });

    cacheBtn.addEventListener("click", async () => {
      if (!navigator.onLine) {
        cacheBtn.textContent = "Connect to Cache";
        setTimeout(() => { cacheBtn.textContent = cacheLabel; }, 2200);
        return;
      }
      cacheBtn.disabled = true;
      cacheBtn.textContent = "Saving…";
      try {
        const reg = await navigator.serviceWorker.ready;
        if (reg.active) {
          reg.active.postMessage({ type: "CACHE_COURSE", courseId: targetCourse });
        } else {
          cacheBtn.disabled = false;
          cacheBtn.textContent = cacheLabel;
        }
      } catch {
        cacheBtn.disabled = false;
        cacheBtn.textContent = cacheLabel;
      }
    });

    navigator.serviceWorker
      .register(`${portalBase}sw.js`, { scope: portalBase })
      .then((reg) => {
        const checkReady = () => {
          const worker = reg.active || navigator.serviceWorker.controller;
          if (worker) {
            worker.postMessage({ type: "CHECK_COURSE_CACHED", courseId: targetCourse });
          }
        };
        if (reg.active) checkReady();
        else navigator.serviceWorker.ready.then(checkReady).catch(() => {});
      })
      .catch(() => {
        // SW unsupported in restricted preview panes — fail silently
      });
  }

  function initCourseTimelineModal(courseId, triggerBtn) {
    const cacheKey = `cs_portal_timeline_${courseId}`;
    let timelineData = null;
    try {
      const cached = window.localStorage.getItem(cacheKey);
      if (cached) timelineData = JSON.parse(cached);
    } catch {}

    function esc(s) {
      return String(s ?? "")
        .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function computeBadge(dueAt) {
      if (!dueAt) return { text: "TBA", bg: "rgba(148,163,184,0.2)", color: "#94a3b8" };
      const dueMs = Date.parse(dueAt);
      if (Number.isNaN(dueMs)) return { text: dueAt, bg: "rgba(148,163,184,0.2)", color: "#94a3b8" };
      const diffMs = dueMs - Date.now();
      const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      if (diffMs < 0) return { text: "Overdue", bg: "rgba(220,38,38,0.18)", color: "#ef4444" };
      if (diffDays <= 1) return { text: "Due Today", bg: "rgba(217,119,6,0.2)", color: "#f59e0b" };
      if (diffDays <= 7) return { text: `Due in ${diffDays}d`, bg: "rgba(217,119,6,0.16)", color: "#d97706" };
      return { text: `In ${diffDays}d`, bg: "rgba(5,150,105,0.16)", color: "#10b981" };
    }

    function updateTriggerLabel() {
      const items = Array.isArray(timelineData?.items) ? timelineData.items : [];
      const upcoming = items
        .map((it) => ({ it, ms: it.dueAt ? Date.parse(it.dueAt) : NaN }))
        .filter((x) => !Number.isNaN(x.ms) && x.ms >= Date.now())
        .sort((a, b) => a.ms - b.ms)[0];
      if (upcoming) {
        const d = Math.ceil((upcoming.ms - Date.now()) / (1000 * 60 * 60 * 24));
        if (d <= 7) {
          triggerBtn.textContent = d <= 1 ? "Deadlines (Due Today)" : `Deadlines (Due in ${d}d)`;
          return;
        }
      }
      triggerBtn.textContent = items.length ? `Deadlines (${items.length})` : "Deadlines & Rubric";
    }

    updateTriggerLabel();

    loadFirebaseRuntime()
      .then(async (fb) => {
        if (!fb.enabled) return;
        const snap = await fb.fsMod.getDoc(fb.fsMod.doc(fb.db, "course_timelines", courseId));
        if (snap.exists()) {
          const d = snap.data();
          timelineData = {
            gracePolicy: d.gracePolicy || "",
            items: Array.isArray(d.items) ? d.items : [],
          };
          try { window.localStorage.setItem(cacheKey, JSON.stringify(timelineData)); } catch {}
          updateTriggerLabel();
        }
      })
      .catch(() => {});

    triggerBtn.addEventListener("click", () => {
      const prev = document.getElementById("cs-timeline-modal-host");
      if (prev) { prev.remove(); return; }
      const modalHost = document.createElement("div");
      modalHost.id = "cs-timeline-modal-host";
      modalHost.style.cssText = "position:fixed;inset:0;z-index:2147483640;";
      const sh = modalHost.attachShadow({ mode: "open" });
      const dark = isDark();
      const items = (Array.isArray(timelineData?.items) ? timelineData.items : []).slice().sort((a, b) => {
        const am = a.dueAt ? Date.parse(a.dueAt) : Infinity;
        const bm = b.dueAt ? Date.parse(b.dueAt) : Infinity;
        return am - bm;
      });
      const courseTitle = COURSE_LABELS[courseId] || courseId;

      sh.innerHTML = `
        <style>
          .backdrop {
            position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:16px;
            background:${dark ? "rgba(2,6,23,0.82)" : "rgba(15,23,42,0.62)"};backdrop-filter:blur(6px);
            font-family:system-ui,-apple-system,sans-serif;
          }
          .panel {
            width:100%;max-width:560px;max-height:85vh;overflow-y:auto;border-radius:18px;padding:22px;
            background:${dark ? "#0f172a" : "#ffffff"};color:${dark ? "#f8fafc" : "#0f172a"};
            border:1px solid ${dark ? "#1e293b" : "#e2e8f0"};box-shadow:0 24px 60px rgba(0,0,0,0.35);
          }
          .hdr { display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px; }
          h2 { margin:0;font-size:18px;font-weight:800; }
          .sub { margin:3px 0 0;font-size:12.5px;color:${dark ? "#94a3b8" : "#475569"}; }
          .close {
            border:1px solid ${dark ? "#334155" : "#cbd5e1"};background:transparent;color:inherit;
            border-radius:8px;padding:5px 10px;font-size:12px;font-weight:700;cursor:pointer;
          }
          .rubric {
            display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:16px;
          }
          .rbox {
            padding:10px 8px;border-radius:10px;text-align:center;
            background:${dark ? "#1e293b" : "#f1f5f9"};border:1px solid ${dark ? "#334155" : "#e2e8f0"};
          }
          .rpct { font-size:16px;font-weight:900;color:${dark ? "#818cf8" : "#4f46e5"}; }
          .rlbl { font-size:10.5px;font-weight:700;color:${dark ? "#cbd5e1" : "#475569"};margin-top:2px; }
          .item {
            padding:11px 12px;border-radius:12px;margin-bottom:8px;
            background:${dark ? "#1e293b" : "#f8fafc"};border:1px solid ${dark ? "#334155" : "#e2e8f0"};
          }
          .row { display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap; }
          .badge { font-size:10.5px;font-weight:800;padding:2px 8px;border-radius:999px; }
          .meta { font-size:11.5px;color:${dark ? "#94a3b8" : "#475569"};margin-top:4px; }
          .grace {
            margin-top:12px;padding:10px 12px;border-radius:10px;font-size:12px;
            background:${dark ? "rgba(79,70,229,0.16)" : "#eef2ff"};color:${dark ? "#c7d2fe" : "#3730a3"};
          }
          @media (max-width:480px) { .rubric { grid-template-columns:repeat(2,1fr); } }
        </style>
        <div class="backdrop" id="tl-backdrop">
          <div class="panel" role="dialog" aria-modal="true" aria-label="Course Deadlines and Grading Rubric">
            <div class="hdr">
              <div>
                <h2>Assessment Deadlines &amp; Grading Rubric</h2>
                <p class="sub">${esc(courseTitle)}</p>
              </div>
              <button type="button" class="close" id="tl-close">Close</button>
            </div>
            <div class="rubric">
              <div class="rbox"><div class="rpct">12%</div><div class="rlbl">Labs</div></div>
              <div class="rbox"><div class="rpct">6%</div><div class="rlbl">Mid-Course</div></div>
              <div class="rbox"><div class="rpct">12%</div><div class="rlbl">Capstone</div></div>
              <div class="rbox"><div class="rpct">70%</div><div class="rlbl">Final Exam</div></div>
            </div>
            ${items.length ? items.map((it) => {
              const b = computeBadge(it.dueAt);
              const duePretty = it.dueAt && !Number.isNaN(Date.parse(it.dueAt))
                ? new Date(it.dueAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })
                : "Date TBA";
              return `
                <div class="item">
                  <div class="row">
                    <strong style="font-size:13.5px;">${esc(it.title)}</strong>
                    <span class="badge" style="background:${b.bg};color:${b.color};">${esc(b.text)}</span>
                  </div>
                  <div class="meta">${esc(it.category || "Assessment")} · Due: <strong>${esc(duePretty)}</strong></div>
                  ${it.note ? `<div class="meta">${esc(it.note)}</div>` : ""}
                </div>`;
            }).join("") : `<p class="sub" style="padding:12px 0;">No specific deadlines have been posted by your Lecturer or TA yet. Check back or contact your instructor.</p>`}
            ${timelineData?.gracePolicy ? `<div class="grace"><strong>Policy:</strong> ${esc(timelineData.gracePolicy)}</div>` : ""}
          </div>
        </div>
      `;
      document.body.appendChild(modalHost);
      sh.getElementById("tl-close").addEventListener("click", () => modalHost.remove());
      sh.getElementById("tl-backdrop").addEventListener("click", (e) => {
        if (e.target.id === "tl-backdrop") modalHost.remove();
      });
    });
  }

  // --- Cloud Lab Score Auto-Sync + Offline Retry Outbox ---
  const SCORE_OUTBOX_KEY = "cs_portal_score_outbox_v1";

  function readScoreOutbox() {
    try {
      const raw = window.localStorage.getItem(SCORE_OUTBOX_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function writeScoreOutbox(map) {
    try {
      window.localStorage.setItem(SCORE_OUTBOX_KEY, JSON.stringify(map));
    } catch {}
  }

  function sendToGradingWorker(data, authToken, keepalive = false) {
    const url = window.CS_FIREBASE_CONFIG?.gradingApiUrl;
    if (!url) throw new Error("The grading backend has not been configured.");
    return fetch(url, {
      method: "POST",
      credentials: "omit",
      cache: "no-store",
      keepalive,
      headers: authToken ? { Authorization: "Bearer " + authToken } : {},
      body: JSON.stringify(data),
    });
  }

  async function portalRequest(data) {
    const fb = await loadFirebaseRuntime();
    if (!fb.enabled) throw new Error("Connect to the internet to use graded activities.");
    let token;
    if (data.action !== "signInStudent") {
      await fb.auth.authStateReady();
      token = await fb.auth.currentUser?.getIdToken();
    }
    const response = await sendToGradingWorker(data, token);
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.data) {
      const code = result.error?.code || (response.status === 429 ? "resource-exhausted" : "unavailable");
      const message = result.error?.message || "The grading service is temporarily unavailable.";
      throw Object.assign(new Error(message), { code: "functions/" + code });
    }
    return result.data;
  }

  function assessmentMaterial(kind, unitId) {
    return portalRequest({ action: "material", courseId: currentCourseId, kind, unitId });
  }

  function submitAssessment(kind, unitId, answers) {
    return portalRequest({ action: "submit", courseId: currentCourseId, kind, unitId, answers });
  }

  function gradeNlpLab(unitId, topicCode, config, attemptMode) {
    return portalRequest({ action: "submit", courseId: currentCourseId, kind: "lab", unitId, topicCode, config, attemptMode });
  }

  let openMode = "private";
  let pendingPage = "";
  let lastPublicPage = "";
  let publicVisits = [];
  let visitTimer;
  function flushPublicVisits() {
    clearTimeout(visitTimer);
    visitTimer = undefined;
    if (!publicVisits.length || !window.CS_FIREBASE_CONFIG?.gradingApiUrl) return;
    const pages = publicVisits;
    publicVisits = [];
    sendToGradingWorker({ action: "visit", courseId: currentCourseId, pages }, undefined, true).catch(() => {});
  }
  window.addEventListener("pagehide", flushPublicVisits);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushPublicVisits();
  });
  function recordPublicPage(page) {
    if (page !== "course") pendingPage = page;
    if (openMode !== "public" || lastPublicPage === page) return;
    if (page === "course-home") {
      lastPublicPage = "";
      return;
    }
    lastPublicPage = page;
    if (!window.CS_FIREBASE_CONFIG?.gradingApiUrl) return;
    publicVisits.push(page);
    if (publicVisits.length === 12) flushPublicVisits();
    else visitTimer ??= setTimeout(flushPublicVisits, 3000);
  }

  async function pushScoreRecordToFirestore(payload) {
    if (payload.credHash !== getSession()?.credHash) return false;
    const { courseId, unitId, scorePct, sha256, attemptMode } = payload;
    const result = await portalRequest({ action: "submit", kind: "lab", courseId, unitId, scorePct, sha256, attemptMode });
    return result.saved === true;
  }

  async function submitLabScore(input) {
    try {
      const session = getSession();
      const courseId = String(input?.courseId || currentCourseId || "").trim();
      if (!ALL_COURSE_IDS.includes(courseId)) return { synced: false, reason: "invalid-course" };
      if (openMode === "public") return { synced: false, reason: "functions/failed-precondition" };
      if (isStaff(session)) {
        const access = await portalRequest({ action: "access", courseId });
        return access.mode === "private" ? { preview: true } :
          { synced: false, reason: "functions/failed-precondition" };
      }
      // Only sync for students with a valid 64-char Firestore credHash (staff testing does not pollute student gradebook)
      const credHash = session?.credHash || "";
      if (!/^[a-f0-9]{64}$/i.test(credHash)) {
        return { synced: false, reason: "functions/permission-denied" };
      }
      const unitId = String(input?.unitId || "").trim().slice(0, 60);
      const sha256 = String(input?.sha256 || "").trim().toLowerCase();
      if (!unitId || !/^[a-f0-9]{64}$/.test(sha256)) {
        return { synced: false, reason: "invalid-digest" };
      }
      const studentName = String(input?.studentName || session?.name || "Student").trim().slice(0, 120) || "Student";
      const matricNumber = String(input?.matricNumber || session?.matricId || "N/A").trim().slice(0, 60) || "N/A";
      const scorePct = Math.max(0, Math.min(100, Number(input?.scorePct ?? 0)));
      const attemptMode = input?.attemptMode === "guided" ? "guided" : "independent";

      const scoreId = `${courseId}__${unitId.replace(/[^a-zA-Z0-9_-]/g, "_")}__${credHash.slice(0, 16)}`;
      const payload = {
        courseId,
        unitId,
        studentName,
        matricNumber,
        credHash: credHash.toLowerCase(),
        scorePct,
        attemptMode,
        sha256,
      };

      if (navigator.onLine) {
        try {
          const ok = await pushScoreRecordToFirestore(payload);
          if (ok) {
            const box = readScoreOutbox();
            if (box[scoreId]) {
              delete box[scoreId];
              writeScoreOutbox(box);
            }
            showShieldToast(`Lab score (${scorePct}%) synced to cloud ✓`);
            return { synced: true };
          }
        } catch (error) {
          if (["functions/failed-precondition", "functions/permission-denied", "functions/invalid-argument",
               "functions/not-found", "functions/unauthenticated"].includes(error.code)) {
            showShieldToast(error.message);
            return { synced: false, reason: error.code };
          }
        }
      }

      const box = readScoreOutbox();
      box[scoreId] = payload;
      writeScoreOutbox(box);
      showShieldToast(`Lab score (${scorePct}%) queued offline — will auto-sync when online`);
      return { synced: false, queued: true };
    } catch {
      return { synced: false };
    }
  }

  async function flushScoreOutbox() {
    if (!navigator.onLine) return 0;
    const box = readScoreOutbox();
    const entries = Object.entries(box);
    if (!entries.length) return 0;
    let syncedCount = 0;
    for (const [scoreId, payload] of entries) {
      try {
        const ok = await pushScoreRecordToFirestore(payload);
        if (ok) {
          delete box[scoreId];
          syncedCount++;
        }
      } catch {
        // Keep in outbox for next retry
      }
    }
    writeScoreOutbox(box);
    if (syncedCount > 0) {
      showShieldToast(`Synced ${syncedCount} offline lab score${syncedCount === 1 ? "" : "s"} to cloud ✓`);
    }
    return syncedCount;
  }

  window.addEventListener("online", () => {
    flushScoreOutbox().catch(() => {});
  });

  async function initGate() {
    initPwaSupport();
    if (currentCourseId) document.documentElement.dataset.courseAccess = "checking";
    const fb = await loadFirebaseRuntime();
    const fbEnabled = Boolean(fb.enabled);
    const session = getSession();

    if (requireRole === "public") {
      if (session) renderFloatingPill(session);
      return;
    }
    if (requireRole === "instructor" || requireRole === "staff") {
      if (!session || !STAFF_ROLES.has(session.role)) {
        renderAuthOverlay(session, fbEnabled);
      } else {
        renderFloatingPill(session);
        window.dispatchEvent(new CustomEvent("cs-portal-auth-ready", { detail: session }));
      }
      return;
    }

    if (fbEnabled && currentCourseId) {
      const modeRef = fb.fsMod.doc(fb.db, "course_access", currentCourseId);
      try {
        const setting = await fb.fsMod.getDocFromServer(modeRef);
        openMode = setting.data()?.mode === "public" ? "public" : "private";
        fb.fsMod.onSnapshot(modeRef, { includeMetadataChanges: true }, (snapshot) => {
          if (snapshot.metadata.fromCache) return;
          const nextMode = snapshot.data()?.mode === "public" ? "public" : "private";
          if (nextMode !== openMode) window.location.reload();
        }, () => {});
        if (openMode === "public") {
          const notice = document.createElement("p");
          notice.setAttribute("role", "status");
          notice.style.cssText = "margin:0;padding:0.65rem 1rem;text-align:center;background:#1e3a5f;color:white;font:500 0.9rem system-ui;";
          notice.textContent = "Public course. Graded labs, quizzes and midterms are locked.";
          document.body.prepend(notice);
          const initialPage = pendingPage;
          recordPublicPage("course");
          if (initialPage) recordPublicPage(initialPage);
          delete document.documentElement.dataset.courseAccess;
          return;
        }
        if (session) await portalRequest({ action: "access", courseId: currentCourseId });
        else {
          renderAuthOverlay(null, true);
          return;
        }
      } catch (error) {
        if (navigator.onLine || !session?.credHash || !session.unlockedCourses.includes(currentCourseId)) {
          renderAuthOverlay(null, true);
          return;
        }
      }
    } else if (!session?.credHash || !session.unlockedCourses.includes(currentCourseId)) {
      renderAuthOverlay(null, fbEnabled || Boolean(currentCourseId));
      return;
    }
    delete document.documentElement.dataset.courseAccess;
    if (session.role === "student") {
      installCourseContentProtection();
      flushScoreOutbox().catch(() => {});
    }

    syncIdentityToCourses(session.name, session.matricId);
    renderFloatingPill(session);
  }

  if (currentCourseId) {
    document.documentElement.dataset.courseAccess = "checking";
    const gateStyle = document.createElement("style");
    gateStyle.textContent = 'html[data-course-access="checking"] body > :not(#cs-auth-gate-host) { visibility: hidden; }';
    document.head.appendChild(gateStyle);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGate);
  } else {
    initGate();
  }
})();
