/**
 * Shared Per-Course Access Control Gate, Firebase First-Device Lock & Anti-Screenshot Layer
 *
 * - When `docs/firebase-config.js` has `enabled: true`: enforces cloud-backed per-student
 *   credentials, per-course enrollment, first-device binding, and 1-click Instructor device reset.
 * - When `enabled: false`: enforces per-course SHA-256 enrollment codes + Instructor passcode.
 * - On all 5 course pages: enables PrintScreen / Ctrl+P / Ctrl+S / right-click / @media print protection.
 */
(function () {
  "use strict";

  const COURSE_LABELS = {
    csc817: "CSC 817 / CSC 815 — Internet Technologies",
    csc723: "CSC 723 — Data Structures & Algorithms Using Python",
    "discrete-math": "Discrete Mathematics for Computer Science",
    ml: "Introduction to Machine Learning Algorithms",
    nlp: "No-Code NLP Learning Platform",
  };

  const AUTH_CONFIG = {
    // Fallback Per-Course Student Access Code SHA-256 hashes (used when Firebase is disabled)
    courseCodeHashes: {
      // Default: "CSC817-2026"
      csc817: ["fe5dcd24517ca0752d5d992d51d216c1517ce5daac73fec35453dbff4774a495"],
      // Default: "CSC723-2026"
      csc723: ["704faee26f5b60d7fa746ff0c680243ca06428b847e8c8e3495ca72d877ffbd0"],
      // Default: "DMATH-2026"
      "discrete-math": ["f4aa5065fbce81fa3aae2479575071e045890e1858a2aa9fb5dffdb96dbe4aa3"],
      // Default: "ML-2026"
      ml: ["c2cb7e73869ca164a9fd14f480b17c4fc8dafb5b73ef9bd776fd85a3113e7bc5"],
      // Default: "NLP-2026"
      nlp: ["6aa861506776903986a219265ecad1a9ccdc6ebb64a82154f8069add0ed28bdd"],
    },
    // Fallback Instructor Master Passcode SHA-256 hash ("INSTRUCTOR-2026")
    instructorCodeHashes: [
      "426778e0e864be7c969e97c0e22dd7939d7aa55d60b62265e585190df60f24d5",
    ],
    storageKey: "cs_portal_auth_v2",
    deviceKey: "cs_portal_device_id_v1",
  };

  const COURSE_PROGRESS_KEYS = [
    "csc723_dsa_interactive_lab_progress_v1",
    "csc817_interactive_lab_progress_v1",
    "discrete_math_pgd_progress_v1",
    "ml_algorithms_msc_progress_v1",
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
    for (const id of Object.keys(COURSE_LABELS)) {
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
  const requireRole =
    document.documentElement.getAttribute("data-require-role") || (currentCourseId ? "course" : "public");

  // Lazy Firebase SDK loader (only executes if docs/firebase-config.js has enabled: true)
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
      const [appMod, authMod, fsMod] = await Promise.all([
        import(`${base}/firebase-app.js`),
        import(`${base}/firebase-auth.js`),
        import(`${base}/firebase-firestore.js`),
      ]);
      const app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(cfg.firebaseConfig);
      const auth = authMod.getAuth(app);
      const db = fsMod.getFirestore(app);
      return { enabled: true, app, auth, db, authMod, fsMod };
    })();
    return fbReadyPromise;
  }

  function getSession() {
    try {
      const raw = window.localStorage.getItem(AUTH_CONFIG.storageKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && (parsed.role === "student" || parsed.role === "instructor") && parsed.name) {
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

  function signOut() {
    try {
      window.localStorage.removeItem(AUTH_CONFIG.storageKey);
    } catch {
      // ignore
    }
    window.location.reload();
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

  // ===== Anti-Screenshot & Print Protection (Course Pages) =====
  function installCourseContentProtection() {
    if (!currentCourseId) return;

    // 1. @media print blocker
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

    function isEditableTarget(el) {
      if (!el || !el.closest) return false;
      return Boolean(el.closest("input, textarea, [contenteditable='true'], .cm-editor"));
    }

    // 2. Block PrintScreen, Ctrl+P / Cmd+P, Ctrl+S / Cmd+S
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

    // 3. Block right-click context menu outside code editors & form inputs
    document.addEventListener("contextmenu", (e) => {
      if (isEditableTarget(e.target)) return;
      e.preventDefault();
      showShieldToast("Right-click is disabled on course content.");
    });
  }

  window.CSPortalAuth = {
    COURSE_LABELS,
    getSession,
    saveSession,
    signOut,
    computeSha256,
    getOrCreateDeviceId,
    loadFirebaseRuntime,
    portalBase,
    currentCourseId,
  };

  function isDark() {
    return (
      document.documentElement.classList.contains("dark") ||
      document.documentElement.getAttribute("data-theme") === "dark" ||
      (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches)
    );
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
    const isInst = session.role === "instructor";
    const scopeLabel = isInst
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
          background: ${isInst ? "#4f46e5" : "#059669"}; color: #fff;
        }
        .name { font-weight: 600; max-width: 130px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .scope { font-size: 11px; opacity: 0.72; }
        a, button {
          font-family: inherit; font-size: 11px; font-weight: 700;
          padding: 3px 8px; border-radius: 7px; cursor: pointer; text-decoration: none;
          border: 1px solid ${dark ? "rgba(148,163,184,0.35)" : "rgba(15,23,42,0.16)"};
          background: transparent; color: inherit;
        }
        a.inst { background: #4f46e5; border-color: #4f46e5; color: #fff; }
        button:hover, a:hover { opacity: 0.85; }
      </style>
      <div class="pill" data-testid="auth-session-pill">
        <span class="badge">${isInst ? "Instructor" : "Student"}</span>
        <span class="name" title="${session.name} (${session.matricId || ""})">${session.name}</span>
        <span class="scope">${scopeLabel}</span>
        ${isInst ? `<a class="inst" href="${portalBase}instructor.html">Console</a>` : ""}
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
    const instructorOnly = requireRole === "instructor";
    const courseLabel = currentCourseId ? COURSE_LABELS[currentCourseId] : "Course";
    let activeRole = instructorOnly ? "instructor" : "student";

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
          width: 100%; max-width: 460px; border-radius: 20px; padding: 26px;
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
          <span class="kicker">${instructorOnly ? "Instructor Access Required" : fbEnabled ? "1-Device Locked Course Access" : "Course Enrollment Access"}</span>
          <h2 id="auth-title">${instructorOnly ? "Instructor Console Sign In" : `Unlock ${courseLabel}`}</h2>
          <p class="sub">
            ${
              instructorOnly
                ? fbEnabled
                  ? "Sign in with your Instructor Firebase email & password to create student credentials, reset student devices, and verify SHA-256 receipts."
                  : "Enter the Instructor Master Passcode to verify student SHA-256 lab receipts and manage passcodes."
                : fbEnabled
                ? "Enter your Matric ID and Personal Access Key issued by your lecturer. Your credential automatically locks to this first device."
                : "Enter the specific Student Access Code issued for this course (or the Instructor Master Passcode for all courses)."
            }
          </p>

          ${
            instructorOnly
              ? ""
              : `<div class="tabs">
                  <button type="button" class="tab active" data-role="student">Enrolled Student</button>
                  <button type="button" class="tab" data-role="instructor">Instructor (All Courses)</button>
                </div>`
          }

          <form id="auth-form">
            <div class="field" id="name-field">
              <label for="auth-name" id="name-label">${fbEnabled && instructorOnly ? "Instructor Email" : "Full Name"}</label>
              <input id="auth-name" type="${fbEnabled && instructorOnly ? "email" : "text"}" required placeholder="${fbEnabled && instructorOnly ? "instructor@university.edu" : "e.g., Ada Lovelace"}" value="${fbEnabled && instructorOnly ? "" : existingSession?.name || ""}">
            </div>
            <div class="field" id="matric-field">
              <label for="auth-matric">Student / Matriculation ID</label>
              <input id="auth-matric" type="text" ${fbEnabled ? "required" : ""} placeholder="e.g., CS-2026-001" value="${existingSession?.matricId && existingSession.matricId !== "INSTRUCTOR" ? existingSession.matricId : ""}">
            </div>
            <div class="field">
              <label for="auth-code" id="code-label">${instructorOnly ? (fbEnabled ? "Instructor Password" : "Instructor Passcode") : fbEnabled ? "Personal Student Access Key" : "Course Access Code"}</label>
              <input id="auth-code" type="password" required autocomplete="current-password" placeholder="${instructorOnly ? "Enter password / passcode" : fbEnabled ? "e.g., K9X4-M2P7" : "Enter this course's access code"}">
            </div>
            <button type="submit" class="submit" id="submit-btn">${instructorOnly ? "Unlock Console" : "Unlock This Course"}</button>
            <div class="err" id="auth-err" role="alert"></div>
          </form>

          <div class="foot">
            <span>${fbEnabled ? "Firebase Device-Bound Auth" : "Per-Course SHA-256 Gate"}</span>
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

    if (instructorOnly && matricField) {
      matricField.style.display = "none";
      matricInput.required = false;
    }
    if (fbEnabled && !instructorOnly) {
      // In Firebase student mode, studentName comes from Firestore doc; hide Full Name on Student tab
      nameField.style.display = "none";
      nameInput.required = false;
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        activeRole = tab.dataset.role;
        tabs.forEach((t) => t.classList.toggle("active", t.dataset.role === activeRole));
        const isInstTab = activeRole === "instructor";
        if (matricField) {
          matricField.style.display = isInstTab ? "none" : "flex";
          matricInput.required = fbEnabled && !isInstTab;
        }
        if (fbEnabled) {
          nameField.style.display = isInstTab ? "flex" : "none";
          nameInput.required = isInstTab;
          nameLabel.textContent = "Instructor Email";
          nameInput.type = "email";
          nameInput.placeholder = "instructor@university.edu";
          codeLabel.textContent = isInstTab ? "Instructor Password" : "Personal Student Access Key";
        } else {
          codeLabel.textContent = isInstTab ? "Instructor Master Passcode" : "Course Access Code";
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
          if (instructorOnly || activeRole === "instructor") {
            const cred = await fb.authMod.signInWithEmailAndPassword(fb.auth, nameOrEmail, code);
            const instRef = fb.fsMod.doc(fb.db, "instructors", cred.user.uid);
            const instSnap = await fb.fsMod.getDoc(instRef);
            if (!instSnap.exists()) {
              await fb.authMod.signOut(fb.auth);
              throw new Error("This account is not authorized as an Instructor in Firestore.");
            }
            const instData = instSnap.data();
            const session = {
              role: "instructor",
              name: instData.name || cred.user.email || "Instructor",
              email: cred.user.email || nameOrEmail,
              uid: cred.user.uid,
              matricId: "INSTRUCTOR",
              unlockedCourses: Object.keys(COURSE_LABELS),
              signedInAt: new Date().toISOString(),
            };
            saveSession(session);
            host.remove();
            renderFloatingPill(session);
            window.dispatchEvent(new CustomEvent("cs-portal-auth-ready", { detail: session }));
            return;
          } else {
            // Firebase Student Per-Credential + First-Device Lock
            if (!matricId || !code) throw new Error("Enter both your Matric ID and Personal Access Key.");
            const credHash = await computeSha256(`${matricId.toLowerCase()}:${code}`);
            const credRef = fb.fsMod.doc(fb.db, "student_credentials", credHash);
            const snap = await fb.fsMod.getDoc(credRef);
            if (!snap.exists()) {
              throw new Error("Invalid Matric ID or Personal Access Key.");
            }
            const data = snap.data();
            if (!data.active) {
              throw new Error("This student credential has been revoked by your instructor.");
            }
            const allowed = Array.isArray(data.allowedCourses) ? data.allowedCourses : [];
            if (currentCourseId && !allowed.includes(currentCourseId)) {
              throw new Error(`Your credential is not enrolled in ${courseLabel}.`);
            }
            const localDeviceId = getOrCreateDeviceId();
            if (!data.boundDeviceId) {
              // First login ever (or after instructor reset): bind to this device atomically!
              await fb.fsMod.updateDoc(credRef, {
                boundDeviceId: localDeviceId,
                boundDeviceInfo: getDeviceLabel(),
                boundAt: fb.fsMod.serverTimestamp(),
              });
            } else if (data.boundDeviceId !== localDeviceId) {
              throw new Error(
                "This credential is already locked to another device. Please ask your instructor to reset your device binding."
              );
            }
            const session = {
              role: "student",
              name: data.studentName || matricId,
              matricId: data.matricNumber || matricId,
              credHash,
              deviceId: localDeviceId,
              unlockedCourses: allowed,
              signedInAt: new Date().toISOString(),
            };
            saveSession(session);
            host.remove();
            renderFloatingPill(session);
            return;
          }
        }

        // Fallback Static Per-Course SHA-256 Gate (when Firebase is not yet configured)
        const digest = await computeSha256(code);
        const isInstructorCode = AUTH_CONFIG.instructorCodeHashes.includes(digest);
        const courseHashes = currentCourseId ? AUTH_CONFIG.courseCodeHashes[currentCourseId] || [] : [];
        const isCourseCode = !instructorOnly && courseHashes.includes(digest);

        if (instructorOnly || activeRole === "instructor") {
          if (!isInstructorCode) {
            throw new Error("Invalid Instructor Passcode. Please check with the course coordinator.");
          }
        } else if (!isCourseCode && !isInstructorCode) {
          throw new Error(`Invalid access code for ${courseLabel}. Each course uses its own enrollment code.`);
        }

        const resolvedRole = isInstructorCode ? "instructor" : "student";
        const prevUnlocked = existingSession?.unlockedCourses || [];
        const nextUnlocked =
          resolvedRole === "instructor"
            ? Object.keys(COURSE_LABELS)
            : Array.from(new Set([...prevUnlocked, ...(currentCourseId ? [currentCourseId] : [])]));

        const session = {
          role: resolvedRole,
          name: nameOrEmail || existingSession?.name || "Student",
          matricId: resolvedRole === "instructor" ? "INSTRUCTOR" : matricId || existingSession?.matricId || "CS-STUDENT",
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

  async function initGate() {
    installCourseContentProtection();
    const fb = await loadFirebaseRuntime();
    const fbEnabled = Boolean(fb.enabled);
    const session = getSession();

    if (requireRole === "public") {
      if (session) renderFloatingPill(session);
      return;
    }
    if (requireRole === "instructor") {
      if (!session || session.role !== "instructor") {
        renderAuthOverlay(session, fbEnabled);
      } else {
        renderFloatingPill(session);
        window.dispatchEvent(new CustomEvent("cs-portal-auth-ready", { detail: session }));
      }
      return;
    }

    // Per-course check (and if Firebase enabled + student session, re-verify device lock live!)
    const hasLocalAccess =
      session &&
      (session.role === "instructor" ||
        (currentCourseId && session.unlockedCourses.includes(currentCourseId)));

    if (!hasLocalAccess) {
      renderAuthOverlay(session, fbEnabled);
      return;
    }

    if (fbEnabled && session.role === "student" && session.credHash) {
      try {
        const snap = await fb.fsMod.getDoc(fb.fsMod.doc(fb.db, "student_credentials", session.credHash));
        const d = snap.exists() ? snap.data() : null;
        const localDeviceId = getOrCreateDeviceId();
        if (
          !d ||
          !d.active ||
          !(d.allowedCourses || []).includes(currentCourseId) ||
          (d.boundDeviceId && d.boundDeviceId !== localDeviceId)
        ) {
          renderAuthOverlay(null, fbEnabled);
          return;
        }
      } catch {
        // Offline resilience: allow already-verified local session if temporarily offline
      }
    }

    syncIdentityToCourses(session.name, session.matricId);
    renderFloatingPill(session);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGate);
  } else {
    initGate();
  }
})();
