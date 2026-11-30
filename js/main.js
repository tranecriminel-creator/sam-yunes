document.querySelectorAll(".filters button").forEach(btn => {
  btn.addEventListener("click", () => {
    const f = btn.dataset.filter;
    document.querySelectorAll(".filters button").forEach(b => b.setAttribute("aria-pressed", b === btn));
    document.querySelectorAll(".card").forEach(c => { c.hidden = f !== "all" && c.dataset.cat !== f; });
  });
});

// Header background once the page scrolls
const header = document.getElementById("header");
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 20);
onScroll();
window.addEventListener("scroll", onScroll, {passive:true});

// Video editing players: one plays at a time, native controls appear once started
const edits = document.querySelectorAll(".edit video");
edits.forEach(v => {
  const fig = v.closest(".edit");
  fig.querySelector(".play")?.addEventListener("click", () => { v.controls = true; v.play(); });
  v.addEventListener("play", () => {
    fig.classList.add("playing");
    edits.forEach(o => { if (o !== v) o.pause(); });
  });
});

// Fade sections in as they enter the viewport, cards with a small stagger per row
document.querySelectorAll(".grid .card").forEach((c, i) => c.style.setProperty("--d", (i % 3) * 60 + "ms"));
document.querySelectorAll(".edits .edit").forEach((c, i) => c.style.setProperty("--d", (i % 4) * 60 + "ms"));
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), {threshold:.12, rootMargin:"0px 0px -40px 0px"});
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));
} else {
  document.querySelectorAll(".reveal").forEach(el => el.classList.add("in"));
}

document.getElementById("year").textContent = new Date().getFullYear();

// Phone sticky "Let's talk": appears after the first screen, steps aside once the contact panel or footer is in view
const sticky = document.querySelector(".sticky-cta");
if (sticky) {
  let pastHero = false, nearContact = false;
  const update = () => sticky.classList.toggle("show", pastHero && !nearContact);
  const onStickyScroll = () => { pastHero = window.scrollY > window.innerHeight * 0.6; update(); };
  window.addEventListener("scroll", onStickyScroll, {passive:true});
  onStickyScroll();
  if ("IntersectionObserver" in window) {
    const seen = new Set();
    const watch = new IntersectionObserver(entries => {
      entries.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
      nearContact = seen.size > 0; update();
    });
    document.querySelectorAll("#contact, footer").forEach(el => watch.observe(el));
  }
}

/* Background: a designer's artboard at night. Vector constructions draw themselves in
   electric blue, hold, and fade: pen-tool Bézier paths with anchors and handles,
   golden-ratio construction circles, and selected shapes with bounding-box handles
   and a dimension label. Smart guides follow the cursor with live x/y readouts. */
(function () {
  const cv = document.getElementById("bg");
  const ctx = cv.getContext("2d");
  if (!ctx) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SIG = "124,196,255", ACC = "47,91,255", BG = "#060B18";
  const PHI = 1.6180339;
  const MONO = '500 11px "JetBrains Mono", ui-monospace, monospace';
  const DRAW = 2.4, HOLD = 7.5, FADE = 1.8;
  let W, H, dpr, guides = [], items = [], maxItems = 4, clock = 0, last = 0, raf = 0;
  const ptr = {x: 0, y: 0, tx: 0, ty: 0, on: false, a: 0};

  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = t => 1 - Math.pow(1 - t, 3);

  function cubic(p0, c1, c2, p1, t) {
    const u = 1 - t;
    return [u*u*u*p0[0] + 3*u*u*t*c1[0] + 3*u*t*t*c2[0] + t*t*t*p1[0],
            u*u*u*p0[1] + 3*u*u*t*c1[1] + 3*u*t*t*c2[1] + t*t*t*p1[1]];
  }
  // A polyline with cumulative lengths, so any shape can be drawn to a fraction of its length
  function poly(pts, closed) {
    if (closed) pts = pts.concat([pts[0]]);
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return {pts, len, total: len[len.length - 1]};
  }
  function strokePartial(pl, f) {
    const L = pl.total * f, p = pl.pts, l = pl.len;
    ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length; i++) {
      if (l[i] <= L) { ctx.lineTo(p[i][0], p[i][1]); continue; }
      const s = (L - l[i - 1]) / ((l[i] - l[i - 1]) || 1);
      ctx.lineTo(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * s, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * s);
      break;
    }
    ctx.stroke();
  }
  // Two passes: a soft wide stroke under a crisp one, for the electric look
  function glowStroke(pl, f, alpha, color) {
    ctx.lineWidth = 5; ctx.strokeStyle = "rgba(" + (color || SIG) + "," + (alpha * .12) + ")"; strokePartial(pl, f);
    ctx.lineWidth = 1.25; ctx.strokeStyle = "rgba(" + (color || SIG) + "," + alpha + ")"; strokePartial(pl, f);
  }
  function anchor(x, y, a, filled) {
    ctx.fillStyle = filled ? "rgba(" + SIG + "," + a + ")" : BG;
    ctx.strokeStyle = "rgba(" + SIG + "," + a + ")"; ctx.lineWidth = 1;
    ctx.fillRect(x - 3, y - 3, 6, 6); ctx.strokeRect(x - 3, y - 3, 6, 6);
  }
  function handle(ax, ay, hx, hy, a) {
    ctx.strokeStyle = "rgba(" + SIG + "," + (a * .5) + ")"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = "rgba(" + SIG + "," + a + ")";
    ctx.beginPath(); ctx.arc(hx, hy, 2.5, 0, Math.PI * 2); ctx.fill();
  }

  /* ---------- Item factories ---------- */
  function makePath(cx, cy) {
    const n = 3 + Math.floor(Math.random() * 2), span = rand(220, 400), ang = rand(0, Math.PI * 2);
    const dx = Math.cos(ang), dy = Math.sin(ang), step = span / (n - 1);
    const P = [];
    for (let i = 0; i < n; i++) {
      const off = (Math.random() - .5) * step * 1.1;
      P.push([cx - dx * span / 2 + dx * step * i - dy * off, cy - dy * span / 2 + dy * step * i + dx * off]);
    }
    const T = P.map((p, i) => {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], k = (i === 0 || i === n - 1) ? .45 : .28;
      return [(b[0] - a[0]) * k, (b[1] - a[1]) * k];
    });
    const pts = [P[0]], marks = [0];
    for (let i = 0; i < n - 1; i++) {
      const c1 = [P[i][0] + T[i][0], P[i][1] + T[i][1]], c2 = [P[i + 1][0] - T[i + 1][0], P[i + 1][1] - T[i + 1][1]];
      for (let k = 1; k <= 28; k++) pts.push(cubic(P[i], c1, c2, P[i + 1], k / 28));
      marks.push(pts.length - 1);
    }
    const pl = poly(pts);
    return {type: "path", r: span / 2 + 40, cx, cy, P, T, pl, at: marks.map(m => pl.len[m] / pl.total)};
  }

  function makeGolden(cx, cy) {
    const r = rand(70, 140), ang = rand(0, Math.PI * 2), dx = Math.cos(ang), dy = Math.sin(ang);
    const circles = [0, 1, 2].map(k => {
      const rk = r / Math.pow(PHI, k);
      const pts = [], a0 = ang + Math.PI;
      for (let i = 0; i <= 72; i++) { const a = a0 + i / 72 * Math.PI * 2; pts.push([cx + dx * (r - rk) + Math.cos(a) * rk, cy + dy * (r - rk) + Math.sin(a) * rk]); }
      return {x: cx + dx * (r - rk), y: cy + dy * (r - rk), r: rk, pl: poly(pts)};
    });
    return {type: "golden", r: r * 1.4, cx, cy, R: r, circles};
  }

  function makeSelect(cx, cy) {
    const w = Math.round(rand(110, 230) / 2) * 2, h = Math.round(rand(90, 200) / 2) * 2;
    const kind = Math.random() < .5 ? "ellipse" : "rrect";
    const pts = [];
    if (kind === "ellipse") {
      for (let i = 0; i < 72; i++) { const a = -Math.PI / 2 + i / 72 * Math.PI * 2; pts.push([cx + Math.cos(a) * w / 2, cy + Math.sin(a) * h / 2]); }
    } else {
      const rr = Math.min(w, h) * .22, x0 = cx - w / 2, y0 = cy - h / 2;
      const corners = [[x0 + w - rr, y0 + rr, -Math.PI / 2], [x0 + w - rr, y0 + h - rr, 0], [x0 + rr, y0 + h - rr, Math.PI / 2], [x0 + rr, y0 + rr, Math.PI]];
      for (const [ccx, ccy, a0] of corners) for (let i = 0; i <= 12; i++) { const a = a0 + i / 12 * Math.PI / 2; pts.push([ccx + Math.cos(a) * rr, ccy + Math.sin(a) * rr]); }
    }
    return {type: "select", r: Math.max(w, h) / 2 + 50, cx, cy, w, h, pl: poly(pts, true)};
  }

  /* ---------- Item drawing ---------- */
  function drawPath(it, t, f) {
    const prog = ease(clamp(t / DRAW));
    glowStroke(it.pl, prog, .6 * f);
    let latest = 0;
    it.at.forEach((m, i) => { if (prog >= m - .001) latest = i; });
    it.P.forEach((p, i) => {
      if (prog < it.at[i] - .001) return;
      // Only the anchor being placed shows its handles, like a pen-tool drag
      const T = it.T[i];
      if (i === latest && prog < 1) {
        const ha = .7 * f;
        if (i > 0) handle(p[0], p[1], p[0] - T[0], p[1] - T[1], ha);
        if (i < it.P.length - 1) handle(p[0], p[1], p[0] + T[0], p[1] + T[1], ha);
      }
      anchor(p[0], p[1], .9 * f, i === latest && prog < 1);
    });
  }

  function drawGolden(it, t, f) {
    const ga = clamp(t / .6) * f;
    ctx.setLineDash([3, 5]); ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(" + SIG + "," + (.22 * ga) + ")";
    const c = it.circles[0], e = it.R * 1.35;
    ctx.beginPath(); ctx.moveTo(c.x - e, c.y); ctx.lineTo(c.x + e, c.y); ctx.moveTo(c.x, c.y - e); ctx.lineTo(c.x, c.y + e); ctx.stroke();
    ctx.setLineDash([]);
    it.circles.forEach((ci, k) => {
      const p = ease(clamp((t - k * .25) / 1.1));
      if (p <= 0) return;
      glowStroke(ci.pl, p, (k === 0 ? .5 : .38) * f);
    });
  }

  function drawSelect(it, t, f) {
    const sp = ease(clamp(t / 1.2));
    glowStroke(it.pl, sp, .55 * f);
    const ba = clamp((t - 1.0) / .35) * f;
    if (ba <= 0) return;
    const x0 = it.cx - it.w / 2, y0 = it.cy - it.h / 2;
    ctx.strokeStyle = "rgba(" + ACC + "," + ba + ")"; ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(x0) + .5, Math.round(y0) + .5, it.w, it.h);
    const hp = clamp((t - 1.25) / .3) * f;
    if (hp > 0) {
      const hs = 7 * (.6 + .4 * hp);
      for (const [hx, hy] of [[0,0],[1,0],[1,1],[0,1]]) {
        const x = x0 + it.w * hx, y = y0 + it.h * hy;
        ctx.fillStyle = "rgba(255,255,255," + hp + ")"; ctx.fillRect(x - hs / 2, y - hs / 2, hs, hs);
        ctx.strokeStyle = "rgba(" + ACC + "," + hp + ")"; ctx.strokeRect(x - hs / 2, y - hs / 2, hs, hs);
      }
    }
  }

  /* ---------- Scene ---------- */
  function place(nearCursor) {
    const kinds = [makePath, makePath, makeGolden, makeSelect];
    const make = kinds[Math.floor(Math.random() * kinds.length)];
    for (let tries = 0; tries < 14; tries++) {
      let x, y;
      if (nearCursor) { const a = rand(0, Math.PI * 2), d = rand(160, 300); x = ptr.x + Math.cos(a) * d; y = ptr.y + Math.sin(a) * d; }
      else { x = rand(60, W - 60); y = rand(60, H - 60); }
      const it = make(x, y);
      if (x - it.r * .5 < 0 || x + it.r * .5 > W || y - it.r * .5 < 0 || y + it.r * .5 > H) continue;
      if (items.some(o => Math.hypot(o.cx - x, o.cy - y) < (o.r + it.r) * .85)) continue;
      return it;
    }
    return null;
  }

  function build() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    // A few ruler guides, snapped to 8px, like guides dragged out of the rulers
    guides = [];
    guides.push({v: true, at: Math.round(rand(.55, .9) * W / 8) * 8 + .5});
    guides.push({v: false, at: Math.round(rand(.6, .85) * H / 8) * 8 + .5});
    maxItems = Math.max(1, Math.min(3, Math.round(W * H / 500000)));
    items = [];
    for (let i = 0; i < maxItems; i++) {
      const it = place(false);
      if (it) { it.t = reduce ? DRAW + 1 : rand(0, HOLD); items.push(it); }
    }
    if (reduce) render(0);
  }

  function render(dt) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round"; ctx.lineJoin = "round";

    ctx.lineWidth = 1; ctx.strokeStyle = "rgba(" + SIG + ",.045)";
    ctx.beginPath();
    for (const g of guides) { if (g.v) { ctx.moveTo(g.at, 0); ctx.lineTo(g.at, H); } else { ctx.moveTo(0, g.at); ctx.lineTo(W, g.at); } }
    ctx.stroke();

    ctx.globalAlpha = .75;
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.t += dt;
      if (it.t > HOLD + FADE) { items.splice(i, 1); continue; }
      const f = it.t < HOLD ? 1 : 1 - (it.t - HOLD) / FADE;
      if (it.type === "path") drawPath(it, it.t, f);
      else if (it.type === "golden") drawGolden(it, it.t, f);
      else drawSelect(it, it.t, f);
    }

    ctx.globalAlpha = 1;

    // Smart guides: short crosshair arms around the cursor that fade out at the ends
    ptr.x += (ptr.tx - ptr.x) * .25; ptr.y += (ptr.ty - ptr.y) * .25;
    ptr.a += ((ptr.on ? 1 : 0) - ptr.a) * .08;
    if (ptr.a > .01) {
      const L = 96, x = Math.round(ptr.x) + .5, y = Math.round(ptr.y) + .5;
      const gh = ctx.createLinearGradient(x - L, 0, x + L, 0), gv = ctx.createLinearGradient(0, y - L, 0, y + L);
      for (const g of [gh, gv]) { g.addColorStop(0, "rgba(" + SIG + ",0)"); g.addColorStop(.5, "rgba(" + SIG + "," + (.22 * ptr.a) + ")"); g.addColorStop(1, "rgba(" + SIG + ",0)"); }
      ctx.lineWidth = 1;
      ctx.strokeStyle = gh; ctx.beginPath(); ctx.moveTo(x - L, y); ctx.lineTo(x - 10, y); ctx.moveTo(x + 10, y); ctx.lineTo(x + L, y); ctx.stroke();
      ctx.strokeStyle = gv; ctx.beginPath(); ctx.moveTo(x, y - L); ctx.lineTo(x, y - 10); ctx.moveTo(x, y + 10); ctx.lineTo(x, y + L); ctx.stroke();
    }
  }

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    clock += dt;
    if (clock > 2.4 && items.length < maxItems) {
      clock = 0;
      const it = place(ptr.on && Math.random() < .5) || place(false);
      if (it) { it.t = 0; items.push(it); }
    }
    render(dt);
    raf = requestAnimationFrame(frame);
  }

  build();
  let rt;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(build, 150); });
  if (reduce) return;
  addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    if (ptr.a < .02) { ptr.x = e.clientX; ptr.y = e.clientY; }
    ptr.tx = e.clientX; ptr.ty = e.clientY; ptr.on = true;
  }, {passive:true});
  document.addEventListener("pointerleave", () => { ptr.on = false; });
  document.addEventListener("visibilitychange", () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
  });
  // Canvas text needs the mono font loaded before the first labels draw
  (document.fonts ? document.fonts.load(MONO) : Promise.resolve()).finally(() => { last = performance.now(); raf = requestAnimationFrame(frame); });
})();
