/**
 * Shared Static Access Control Gate & Cross-Course Identity Sync (GitHub Pages)
 *
 * HOW TO CHANGE PASSCODES IN ONE LINE:
 *   1. Open the Instructor Console -> "Change Passcodes" tool (or run in terminal):
 *      node -e "console.log(require('crypto').createHash('sha256').update('YOUR-NEW-CODE').digest('hex'))"
 *   2. Replace the matching SHA-256 hash in AUTH_CONFIG below and push to GitHub Pages.
 */
(function () {
  "use strict";

  const AUTH_CONFIG = {
    // Default Student Cohort Code: "CS-2026"
    studentCodeHashes: [
      "5cbb0381b72e124e39e37e4c16fe3ae5a38cdc30159e85d021dfcb7fd6292473",
    ],
    // Default Instructor Passcode: "INSTRUCTOR-2026"
    instructorCodeHashes: [
      "426778e0e864be7c969e97c0e22dd7939d7aa55d60b62265e585190df60f24d5",
    ],
    storageKey: "cs_portal_auth_v1",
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

  function getSession() {
    try {
      const raw = window.localStorage.getItem(AUTH_CONFIG.storageKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && (parsed.role === "student" || parsed.role === "instructor") && parsed.name) {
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
    // Sync React course progress stores if present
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
    // Sync No-Code NLP student profile
    try {
      window.localStorage.setItem(
        "nocode_nlp_student_profile_v1",
        JSON.stringify({ studentName: name, matricNumber: matricId || "CS-NLP-001" })
      );
    } catch {
      // ignore
    }
  }

  function resolvePortalBase() {
    const scriptEl = document.currentScript || document.querySelector('script[src*="auth-gate.js"]');
    const src = scriptEl ? scriptEl.getAttribute("src") || "./auth-gate.js" : "./auth-gate.js";
    return src.startsWith("../") ? "../" : "./";
  }

  const portalBase = resolvePortalBase();
  const requireRole = document.documentElement.getAttribute("data-require-role") || "any";

  window.CSPortalAuth = {
    getSession,
    signOut,
    computeSha256,
    portalBase,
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

    const host = document.createElement("div");
    host.id = "cs-auth-pill-host";
    host.style.cssText = "position:fixed;bottom:14px;right:14px;z-index:99990;";
    const shadow = host.attachShadow({ mode: "open" });

    const dark = isDark();
    const isInst = session.role === "instructor";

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
        .name { font-weight: 600; max-width: 140px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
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
        ${isInst ? `<a class="inst" href="${portalBase}instructor.html">Console</a>` : ""}
        <button type="button" id="signout-btn">Sign Out</button>
      </div>
    `;
    shadow.getElementById("signout-btn").addEventListener("click", signOut);
    document.body.appendChild(host);
  }

  function renderAuthOverlay(existingSession) {
    const existing = document.getElementById("cs-auth-gate-host");
    if (existing) existing.remove();

    const host = document.createElement("div");
    host.id = "cs-auth-gate-host";
    host.style.cssText = "position:fixed;inset:0;z-index:99999;";
    const shadow = host.attachShadow({ mode: "open" });

    const dark = isDark();
    const instructorOnly = requireRole === "instructor";
    let activeRole = instructorOnly ? "instructor" : "student";

    shadow.innerHTML = `
      <style>
        * { box-sizing: border-box; }
        .backdrop {
          position: fixed; inset: 0;
          display: flex; align-items: center; justify-content: center; padding: 16px;
          background: ${dark ? "rgba(2,6,23,0.92)" : "rgba(15,23,42,0.72)"};
          backdrop-filter: blur(10px);
          font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }
        .card {
          width: 100%; max-width: 440px; border-radius: 20px; padding: 26px;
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
        h2 { margin: 0 0 6px; font-size: 21px; font-weight: 800; letter-spacing: -0.02em; }
        .sub { margin: 0 0 18px; font-size: 13px; color: ${dark ? "#94a3b8" : "#475569"}; line-height: 1.5; }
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
        .err {
          display: none; margin-top: 10px; padding: 9px 11px; border-radius: 9px;
          font-size: 12px; font-weight: 600;
          background: ${dark ? "rgba(225,29,72,0.18)" : "#fff1f2"};
          color: ${dark ? "#fda4af" : "#be123c"};
          border: 1px solid ${dark ? "rgba(225,29,72,0.4)" : "#fecdd3"};
        }
        .foot {
          margin-top: 14px; font-size: 11px; color: ${dark ? "#64748b" : "#64748b"};
          display: flex; justify-content: space-between; align-items: center; gap: 8px;
        }
        .foot a { color: #6366f1; text-decoration: none; font-weight: 600; }
      </style>
      <div class="backdrop">
        <div class="card" role="dialog" aria-modal="true" aria-labelledby="auth-title">
          <span class="kicker">${instructorOnly ? "Instructor Access Required" : "Interactive CS Portal Access"}</span>
          <h2 id="auth-title">${instructorOnly ? "Instructor Console Sign In" : "Sign In to Interactive Labs"}</h2>
          <p class="sub">
            ${
              instructorOnly
                ? "Enter the Instructor Passcode to verify student SHA-256 lab receipts and export class gradebooks."
                : "Sign in once to unlock all 5 interactive courses and automatically sync your identity onto graded lab receipts."
            }
          </p>

          ${
            instructorOnly
              ? ""
              : `<div class="tabs">
                  <button type="button" class="tab active" data-role="student">Student Access</button>
                  <button type="button" class="tab" data-role="instructor">Instructor Access</button>
                </div>`
          }

          <form id="auth-form">
            <div class="field">
              <label for="auth-name">Full Name</label>
              <input id="auth-name" type="text" required placeholder="e.g., Ada Lovelace" value="${existingSession?.name || ""}">
            </div>
            <div class="field" id="matric-field">
              <label for="auth-matric">Student / Matriculation ID</label>
              <input id="auth-matric" type="text" placeholder="e.g., CS-2026-001" value="${existingSession?.matricId || ""}">
            </div>
            <div class="field">
              <label for="auth-code" id="code-label">${instructorOnly ? "Instructor Passcode" : "Cohort Access Code"}</label>
              <input id="auth-code" type="password" required autocomplete="current-password" placeholder="Enter access code">
            </div>
            <button type="submit" class="submit" id="submit-btn">Unlock Portal</button>
            <div class="err" id="auth-err" role="alert"></div>
          </form>

          <div class="foot">
            <span>SHA-256 Verified Access Gate</span>
            ${instructorOnly ? `<a href="${portalBase}index.html">← Back to Portal</a>` : ""}
          </div>
        </div>
      </div>
    `;

    const tabs = shadow.querySelectorAll(".tab");
    const matricField = shadow.getElementById("matric-field");
    const codeLabel = shadow.getElementById("code-label");
    const errEl = shadow.getElementById("auth-err");

    if (instructorOnly && matricField) matricField.style.display = "none";

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        activeRole = tab.dataset.role;
        tabs.forEach((t) => t.classList.toggle("active", t.dataset.role === activeRole));
        if (matricField) matricField.style.display = activeRole === "instructor" ? "none" : "flex";
        if (codeLabel) codeLabel.textContent = activeRole === "instructor" ? "Instructor Passcode" : "Cohort Access Code";
        if (errEl) errEl.style.display = "none";
      });
    });

    shadow.getElementById("auth-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = shadow.getElementById("auth-name").value.trim();
      const matricId = shadow.getElementById("auth-matric").value.trim();
      const code = shadow.getElementById("auth-code").value.trim();
      if (!name || !code) return;

      try {
        const digest = await computeSha256(code);
        const validHashes =
          activeRole === "instructor"
            ? AUTH_CONFIG.instructorCodeHashes
            : [...AUTH_CONFIG.studentCodeHashes, ...AUTH_CONFIG.instructorCodeHashes];

        if (!validHashes.includes(digest)) {
          errEl.textContent =
            activeRole === "instructor"
              ? "Invalid Instructor Passcode. Please check with the course coordinator."
              : "Invalid Cohort Access Code. Please check with your instructor.";
          errEl.style.display = "block";
          return;
        }

        const resolvedRole = AUTH_CONFIG.instructorCodeHashes.includes(digest) ? "instructor" : "student";
        const session = {
          role: resolvedRole,
          name,
          matricId: resolvedRole === "instructor" ? "INSTRUCTOR" : matricId || "CS-STUDENT",
          signedInAt: new Date().toISOString(),
        };
        saveSession(session);
        host.remove();
        renderFloatingPill(session);
        if (instructorOnly) {
          window.dispatchEvent(new CustomEvent("cs-portal-auth-ready", { detail: session }));
        }
      } catch (err) {
        errEl.textContent = err instanceof Error ? err.message : String(err);
        errEl.style.display = "block";
      }
    });

    document.body.appendChild(host);
  }

  function initGate() {
    const session = getSession();
    if (!session || (requireRole === "instructor" && session.role !== "instructor")) {
      renderAuthOverlay(session);
    } else {
      syncIdentityToCourses(session.name, session.matricId);
      renderFloatingPill(session);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGate);
  } else {
    initGate();
  }
})();
