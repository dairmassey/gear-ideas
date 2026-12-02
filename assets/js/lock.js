/* Passcode screen for the Outside Components prototype.
   NOT real security: this runs in the browser, so anyone who reads the files
   can get past it. It only keeps casual viewers out. For real access control,
   publish privately (sign-in based) instead.
   Only a SHA-256 hash of the passcode is stored here, never the passcode.
   Unlock lasts for the browser tab session (sessionStorage). */
(() => {
  "use strict";
  const HASH = "8535272ef473a04b97700aff09d66272b6fea6264920d4bf515be4ae2ad686be";
  const KEY = "oc-unlocked";

  let unlocked = false;
  try { unlocked = sessionStorage.getItem(KEY) === "1"; } catch { /* storage blocked: stay locked */ }
  if (unlocked) return;

  const root = document.documentElement;
  root.classList.add("oc-locked");
  const style = document.createElement("style");
  style.textContent = `
    html.oc-locked, html.oc-locked body { overflow: hidden !important; background: #12130f !important; }
    html.oc-locked body > *:not(.oc-gate) { visibility: hidden !important; }
    .oc-gate { position: fixed; inset: 0; z-index: 2147483647; display: grid; place-items: center; padding: 24px;
      background: #12130f; color: #f4f4f0;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
    .oc-gate__box { width: 100%; max-width: 360px; display: grid; gap: 8px; }
    .oc-gate__eyebrow { font-size: 11px; line-height: 16px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: #9a9b90; }
    .oc-gate h1 { margin: 0; font-size: 28px; line-height: 34px; font-weight: 800; letter-spacing: -.01em; color: #fff; }
    .oc-gate__text { margin: 0 0 12px; font-size: 13px; line-height: 20px; color: #b9bab0; }
    .oc-gate form { display: flex; gap: 8px; }
    .oc-gate input { flex: 1; min-width: 0; height: 40px; padding: 0 12px; border: 0; border-radius: 8px;
      background: #23241e; color: #fff; font: inherit; font-size: 14px; }
    .oc-gate input::placeholder { color: #7b7c72; }
    .oc-gate input:focus-visible, .oc-gate button:focus-visible { outline: 2px solid #f4f4f0; outline-offset: 2px; }
    .oc-gate button { height: 40px; padding: 0 18px; border: 0; border-radius: 8px; background: #f4f4f0; color: #222;
      font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
    .oc-gate button:hover { background: #fff; }
    .oc-gate__error { min-height: 18px; margin: 4px 0 0; font-size: 12px; line-height: 18px; color: #ff8a7a; }
    .oc-gate__foot { margin: 24px 0 0; font-size: 11px; line-height: 16px; color: #6f7066; }
    .oc-gate.is-wrong form { animation: oc-shake .3s; }
    @keyframes oc-shake { 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
    @media (prefers-reduced-motion: reduce) { .oc-gate.is-wrong form { animation: none; } }
  `;
  document.head.appendChild(style);

  const sha256 = async (text) => {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
  };

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };

  const build = () => {
    const gate = el("div", "oc-gate");
    gate.setAttribute("role", "dialog");
    gate.setAttribute("aria-modal", "true");
    gate.setAttribute("aria-labelledby", "oc-gate-title");

    const box = el("div", "oc-gate__box");
    const title = el("h1", null, "Outside Components");
    title.id = "oc-gate-title";
    const form = el("form");
    const input = el("input");
    input.type = "password";
    input.placeholder = "Passcode";
    input.setAttribute("aria-label", "Passcode");
    input.autocomplete = "off";
    input.maxLength = 64;
    const button = el("button", null, "Unlock");
    button.type = "submit";
    const error = el("p", "oc-gate__error");
    error.setAttribute("role", "alert");
    form.append(input, button);

    box.append(
      el("span", "oc-gate__eyebrow", "Outside · Gear"),
      title,
      el("p", "oc-gate__text", "Internal preview. Enter the passcode to continue."),
      form,
      error,
      el("p", "oc-gate__foot", "Work in progress, shared for review. Not for distribution.")
    );
    gate.append(box);
    document.body.append(gate);
    input.focus();

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const value = input.value.trim();
      if (!value) return;
      let ok = false;
      try { ok = (await sha256(value)) === HASH; } catch { ok = false; }
      if (ok) {
        try { sessionStorage.setItem(KEY, "1"); } catch { /* unlock just this page */ }
        gate.remove();
        style.remove();
        root.classList.remove("oc-locked");
        // Let sticky/scroll logic recalc now that the page is visible
        window.dispatchEvent(new Event("resize"));
      } else {
        error.textContent = "That passcode didn't work.";
        input.value = "";
        gate.classList.remove("is-wrong");
        void gate.offsetWidth;
        gate.classList.add("is-wrong");
        input.focus();
      }
    });
  };

  if (document.body) build();
  else document.addEventListener("DOMContentLoaded", build, { once: true });
})();
