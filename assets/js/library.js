/* Library behaviour: viewport + variant controls, live markup view, index filter,
   carousel arrows. No HTML strings are injected: generated markup is shown via
   textContent only. */
(() => {
  "use strict";

  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const press = (group, btn) => $$("button", group).forEach(b => b.setAttribute("aria-pressed", String(b === btn)));

  /* ---- Stage: viewport width ------------------------------------------ */
  const ALLOWED_WIDTHS = new Set(["380", "768", "1024", "1400", "fill"]);
  $$("[data-viewport]").forEach(group => {
    const stage = group.closest(".stage");
    const frame = stage && stage.querySelector(".stage__frame");
    const label = stage && stage.querySelector(".stage__width");
    if (!frame) return;
    group.addEventListener("click", e => {
      const btn = e.target.closest("button[data-w]");
      if (!btn || !ALLOWED_WIDTHS.has(btn.dataset.w)) return;
      press(group, btn);
      if (btn.dataset.w === "fill") {
        frame.removeAttribute("data-w");
        frame.style.width = "";
      } else {
        frame.setAttribute("data-w", btn.dataset.w);
        frame.style.width = btn.dataset.w + "px";
      }
      if (label) label.textContent = btn.dataset.w === "fill" ? "Fill container" : btn.dataset.w + "px frame";
      refreshCode(stage);
    });
  });

  /* ---- Stage: variant toggles -----------------------------------------
     <div class="seg" data-variant data-target=".pick-card" data-classes="a b c">
       <button data-add="b">B</button>
     Classes are restricted to the group's whitelist. */
  $$("[data-variant]").forEach(group => {
    const stage = group.closest(".stage");
    const allowed = (group.dataset.classes || "").split(/\s+/).filter(Boolean);
    group.addEventListener("click", e => {
      const btn = e.target.closest("button");
      if (!btn || !stage) return;
      press(group, btn);
      const add = (btn.dataset.add || "").split(/\s+/).filter(c => allowed.includes(c));
      $$(group.dataset.target, stage).forEach(el => {
        allowed.forEach(c => el.classList.remove(c));
        add.forEach(c => el.classList.add(c));
      });
      // Optional: swap label text (textContent only)
      if (btn.dataset.text && group.dataset.textTarget) {
        $$(group.dataset.textTarget, stage).forEach(el => { el.textContent = btn.dataset.text; });
      }
      // Optional: swap which demo block is visible
      if (btn.dataset.show) {
        $$("[data-demo]", stage).forEach(d => { d.hidden = d.dataset.demo !== btn.dataset.show; });
      }
      refreshCode(stage);
    });
  });

  /* ---- Live markup ------------------------------------------------------ */
  function cleanMarkup(node) {
    const clone = node.cloneNode(true);
    $$("[hidden]", clone).forEach(n => n.remove());
    const html = clone.innerHTML
      .replace(/\s(aria-pressed|data-demo)="[^"]*"/g, "")
      .replace(/\n\s*\n/g, "\n");
    // Re-indent from the minimum common indentation
    const lines = html.split("\n").filter(l => l.trim().length);
    const indent = Math.min(...lines.map(l => l.match(/^\s*/)[0].length));
    return lines.map(l => l.slice(indent)).join("\n");
  }
  function refreshCode(stage) {
    if (!stage) return;
    const pre = stage.querySelector(".code pre");
    const src = stage.querySelector(".stage__frame");
    if (pre && src) pre.textContent = cleanMarkup(src);
  }
  $$(".stage").forEach(refreshCode);

  $$(".code__copy").forEach(btn => {
    btn.addEventListener("click", async () => {
      const pre = btn.closest(".code").querySelector("pre");
      try {
        await navigator.clipboard.writeText(pre.textContent);
        btn.textContent = "Copied";
      } catch {
        btn.textContent = "Copy failed";
      }
      setTimeout(() => { btn.textContent = "Copy"; }, 1600);
    });
  });

  /* ---- Index filter ----------------------------------------------------- */
  const filters = document.querySelector("[data-filter]");
  if (filters) {
    filters.addEventListener("click", e => {
      const btn = e.target.closest("button[data-group]");
      if (!btn) return;
      press(filters, btn);
      const g = btn.dataset.group;
      $$("[data-filter-item]").forEach(li => { li.hidden = g !== "all" && li.dataset.filterItem !== g; });
    });
  }

  /* ---- Carousel arrows (We Recommend, category rail) ------------------- */
  $$("[data-carousel]").forEach(root => {
    const track = root.querySelector("[data-track]");
    const prev = root.querySelector("[data-prev]");
    const next = root.querySelector("[data-next]");
    if (!track) return;
    // data-page: move one full slide (banners); otherwise 80% of the track
    const step = () => root.hasAttribute("data-page") ? track.clientWidth : track.clientWidth * 0.8;
    const sync = () => {
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    };
    prev && prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
    next && next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
    track.addEventListener("scroll", sync, { passive: true });
    new ResizeObserver(sync).observe(track);
    sync();
  });

  /* ---- Split Review: tall sticky panel ---------------------------------
     If the panel is taller than the viewport, use a negative top so it
     scrolls until its bottom (buy button) is visible, then sticks. */
  const STICKY_GAP = 24;
  const STICKY_TOP = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--sticky-top"), 10) || 24;
  const fitSticky = () => {
    $$(".split-review__panel").forEach(panel => {
      const h = panel.offsetHeight;
      const room = window.innerHeight - STICKY_TOP;
      panel.style.top = h > room ? `${window.innerHeight - h - STICKY_GAP}px` : "";
    });
  };
  if (document.querySelector(".split-review__panel")) {
    window.addEventListener("resize", fitSticky, { passive: true });
    const ro = new ResizeObserver(fitSticky);
    $$(".split-review__panel").forEach(p => ro.observe(p));
    fitSticky();
  }

  /* ---- Character limits: measure the Standalone sample ----------------
     Longest text for each field selector; flags anything over the max. */
  const allStages = $$(".stage");
  const sample = allStages.length ? allStages[allStages.length - 1].querySelector(".stage__frame") : null;
  $$("[data-field-sel]").forEach(row => {
    const cell = row.querySelector("[data-field-sample]");
    const max = parseInt(row.dataset.fieldMax, 10);
    let els = [];
    try { els = sample ? $$(row.dataset.fieldSel, sample) : []; } catch { els = []; }
    if (!els.length || !cell) return;
    const longest = Math.max(...els.map(el => el.textContent.replace(/\s+/g, " ").trim().length));
    cell.textContent = `${longest} (${els.length} on page)`;
    cell.classList.toggle("is-over", longest > max);
  });

  /* ---- Category filter chips (demo only: toggles pressed state) -------- */
  $$("[data-chips]").forEach(group => {
    group.addEventListener("click", e => {
      const btn = e.target.closest("button");
      if (btn) press(group, btn);
    });
  });
})();
