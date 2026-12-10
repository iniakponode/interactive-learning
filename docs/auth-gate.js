/**
 * Shared Per-Course Static Access Control Gate & Cross-Course Identity Sync (GitHub Pages)
 *
 * HOW TO CHANGE ANY COURSE CODE OR INSTRUCTOR PASSCODE IN ONE LINE:
 *   1. Open Instructor Console -> "Change Portal Passcodes" (or run in terminal):
 *      node -e "console.log(require('crypto').createHash('sha256').update('YOUR-NEW-CODE').digest('hex'))"
 *   2. Replace the matching SHA-256 hash in AUTH_CONFIG.courseCodeHashes.<courseId>
 *      or AUTH_CONFIG.instructorCodeHashes below and push to GitHub Pages.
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
    // Per-course Student Access Code SHA-256 hashes (each code unlocks ONLY that course)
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
    // Instructor Master Passcode SHA-256 hash (unlocks ALL 5 courses + Instructor Console)
    // Default: "INSTRUCTOR-2026"
    instructorCodeHashes: [
      "426778e0e864be7c969e97c0e22dd7939d7aa55d60b62265e585190df60f24d5",
    ],
    storageKey: "cs_portal_auth_v2",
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

  function detectCourseId() {
    const p = window.location.pathname.toLowerCase();
    for (const id of Object.keys(COURSE_LABELS)) {
      if (p.includes(`/${id}/`) || p.endsWith(`/${id}`)) {
        return id;
      }
    }
    return null;
  }

  function resolvePortalBase() {
    const scriptEl = document.currentScript || document.querySelector('script[src*="auth-gate.js"]');
    const src = scriptEl ? scriptEl.getAttribute("src") || "./auth-gate.js" : "./auth-gate.js";
    return src.startsWith("../") ? "../" : "./";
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

  const portalBase = resolvePortalBase();
  const currentCourseId = detectCourseId();
  const requireRole = document.documentElement.getAttribute("data-require-role") || (currentCourseId ? "course" : "public");

  window.CSPortalAuth = {
    getSession,
    signOut,
    computeSha256,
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

  function renderAuthOverlay(existingSession) {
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
          <span class="kicker">${instructorOnly ? "Instructor Access Required" : "Course Enrollment Access"}</span>
          <h2 id="auth-title">${instructorOnly ? "Instructor Console Sign In" : `Unlock ${courseLabel}`}</h2>
          <p class="sub">
            ${
              instructorOnly
                ? "Enter the Instructor Master Passcode to verify student SHA-256 lab receipts and export class gradebooks."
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
            <div class="field">
              <label for="auth-name">Full Name</label>
              <input id="auth-name" type="text" required placeholder="e.g., Ada Lovelace" value="${existingSession?.name || ""}">
            </div>
            <div class="field" id="matric-field">
              <label for="auth-matric">Student / Matriculation ID</label>
              <input id="auth-matric" type="text" placeholder="e.g., CS-2026-001" value="${existingSession?.matricId && existingSession.matricId !== "INSTRUCTOR" ? existingSession.matricId : ""}">
            </div>
            <div class="field">
              <label for="auth-code" id="code-label">${instructorOnly ? "Instructor Passcode" : "Course Access Code"}</label>
              <input id="auth-code" type="password" required autocomplete="current-password" placeholder="${instructorOnly ? "Enter instructor passcode" : "Enter this course's access code"}">
            </div>
            <button type="submit" class="submit" id="submit-btn">${instructorOnly ? "Unlock Console" : "Unlock This Course"}</button>
            <div class="err" id="auth-err" role="alert"></div>
          </form>

          <div class="foot">
            <span>Per-Course SHA-256 Gate</span>
            <a href="${portalBase}index.html">← All Courses Portal</a>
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
        if (codeLabel) codeLabel.textContent = activeRole === "instructor" ? "Instructor Master Passcode" : "Course Access Code";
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
        const isInstructorCode = AUTH_CONFIG.instructorCodeHashes.includes(digest);
        const courseHashes = currentCourseId ? (AUTH_CONFIG.courseCodeHashes[currentCourseId] || []) : [];
        const isCourseCode = !instructorOnly && courseHashes.includes(digest);

        if (instructorOnly || activeRole === "instructor") {
          if (!isInstructorCode) {
            errEl.textContent = "Invalid Instructor Passcode. Please check with the course coordinator.";
            errEl.style.display = "block";
            return;
          }
        } else if (!isCourseCode && !isInstructorCode) {
          errEl.textContent = `Invalid access code for ${courseLabel}. Each course uses its own enrollment code.`;
          errEl.style.display = "block";
          return;
        }

        const resolvedRole = isInstructorCode ? "instructor" : "student";
        const prevUnlocked = existingSession?.unlockedCourses || [];
        const nextUnlocked = resolvedRole === "instructor"
          ? Object.keys(COURSE_LABELS)
          : Array.from(new Set([...prevUnlocked, ...(currentCourseId ? [currentCourseId] : [])]));

        const session = {
          role: resolvedRole,
          name,
          matricId: resolvedRole === "instructor" ? "INSTRUCTOR" : matricId || existingSession?.matricId || "CS-STUDENT",
          unlockedCourses: nextUnlocked,
          signedInAt: new Date().toISOString(),
        };
        saveSession(session);
        host.remove();
        renderFloatingPill(session);
      } catch (err) {
        errEl.textContent = err instanceof Error ? err.message : String(err);
        errEl.style.display = "block";
      }
    });

    document.body.appendChild(host);
  }

  function initGate() {
    const session = getSession();
    if (requireRole === "public") {
      // Portal landing page stays open to browse the catalog; show pill if signed in
      if (session) renderFloatingPill(session);
      return;
    }
    if (requireRole === "instructor") {
      if (!session || session.role !== "instructor") {
        renderAuthOverlay(session);
      } else {
        renderFloatingPill(session);
      }
      return;
    }
    // Per-course enforcement
    const hasAccess =
      session &&
      (session.role === "instructor" ||
        (currentCourseId && session.unlockedCourses.includes(currentCourseId)));

    if (!hasAccess) {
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
