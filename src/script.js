(() => {
  "use strict";
  /* The public page knows nothing personal. Everything private (words, photos,
     videos, the page markup itself) sits in an encrypted vault that only the
     passcode can open. See build.mjs. */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const pad = (n) => String(n).padStart(2, "0");
  const fmt = (s, k, v) => s.replace("{" + k + "}", v);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js");

  const ITER = 200000;           // must match build.mjs
  const WRONG = [
    "Hmm... tumhara boyfriend toh ye date neend mein bhi bol de. Phir se try karo \u{1F60F}",
    "Nahi! Socho, wo din jab duniya ki kismat khuli.",
    "Galat! Par mujhe pasand hai tum kitni koshish karti ho, meri baby.",
    "Format hai DD MM YYYY. Saal ka sabse best din, yaad hai na?",
    "Ab tum jaan-boojh ke wait kara rahi ho. Drama queen. Pasand hai mujhe."
  ];
  let vault = null, app = null;

  /* ================= canvases: background + particles ================= */
  const bg = $("#bg"), bctx = bg.getContext("2d");
  const fx = $("#fx"), fctx = fx.getContext("2d");
  let W = 0, H = 0, DPR = 1, mode = "stars", snowHook = null;

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    for (const c of [bg, fx]) { c.width = Math.round(W * DPR); c.height = Math.round(H * DPR); c.style.width = W + "px"; c.style.height = H + "px"; }
    bctx.setTransform(DPR, 0, 0, DPR, 0, 0); fctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (app && app.sizeSnow) app.sizeSnow();
  }
  addEventListener("resize", resize);

  const stars = Array.from({ length: 130 }, () => ({ x: Math.random(), y: Math.random(), r: rand(.4, 1.6), p: rand(0, 6.28), s: rand(.5, 1.8) }));
  const newPetal = (init) => ({ x: rand(0, W || 800), y: init ? rand(-(H || 600), H || 600) : -20, r: rand(5, 10), vy: rand(.5, 1.3), sw: rand(.5, 1.5), ph: rand(0, 6.28), rot: rand(0, 6.28), vr: rand(-.02, .02), c: pick(["#ff9db8", "#ffc2d1", "#f57a9d", "#ffd9e3"]) });
  let petals = [];

  function drawBg(t) {
    bctx.clearRect(0, 0, W, H);
    if (mode === "stars") {
      bctx.fillStyle = "#fff";
      for (const s of stars) {
        bctx.globalAlpha = .3 + .7 * Math.abs(Math.sin(t / 1000 * s.s + s.p));
        bctx.beginPath(); bctx.arc(s.x * W, s.y * H, s.r, 0, 6.283); bctx.fill();
      }
    } else {
      for (const p of petals) {
        p.y += p.vy; p.x += Math.sin(t / 900 + p.ph) * p.sw * .6; p.rot += p.vr;
        if (p.y > H + 20) Object.assign(p, newPetal(false));
        bctx.save(); bctx.translate(p.x, p.y); bctx.rotate(p.rot);
        bctx.globalAlpha = .55; bctx.fillStyle = p.c;
        bctx.beginPath(); bctx.ellipse(0, 0, p.r, p.r * .55, 0, 0, 6.283); bctx.fill(); bctx.restore();
      }
    }
    bctx.globalAlpha = 1;
  }

  const parts = [];
  const PAL = ["#ff9db8", "#f0c060", "#ffd9e3", "#ff5c8a", "#fff3e6"];
  function heart(ctx, s) {
    ctx.beginPath(); ctx.moveTo(0, s * .35);
    ctx.bezierCurveTo(-s * .1, s * .05, -s * .6, s * .05, -s * .6, s * .4);
    ctx.bezierCurveTo(-s * .6, s * .75, 0, s * .9, 0, s * 1.1);
    ctx.bezierCurveTo(0, s * .9, s * .6, s * .75, s * .6, s * .4);
    ctx.bezierCurveTo(s * .6, s * .05, s * .1, s * .05, 0, s * .35); ctx.closePath(); ctx.fill();
  }
  function star(ctx, s) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const r = i % 2 ? s * .18 : s * .6, a = i * Math.PI / 4; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.fill();
  }
  function burst(x, y, n, o = {}) {
    const { colors = PAL, shapes = ["heart", "circle", "star"], speed = 6, g = .12, size = [6, 12], life = [70, 120], angle = 0, spread = 6.283, drag = .985 } = o;
    if (reduce) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) {
      const a = angle + rand(-spread / 2, spread / 2), v = rand(.3, 1) * speed;
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g, drag, s: rand(size[0], size[1]), life: 0, max: rand(life[0], life[1]), c: pick(colors), shape: pick(shapes), rot: rand(0, 6.28), vr: rand(-.15, .15) });
    }
  }
  function confetti() {
    const n = reduce ? 40 : 170;
    for (let i = 0; i < n; i++) parts.push({ x: rand(0, W), y: rand(-H * .3, -10), vx: rand(-1.5, 1.5), vy: rand(2, 5), g: .04, drag: .995, s: rand(7, 13), life: 0, max: rand(160, 260), c: pick(PAL), shape: pick(["rect", "rect", "heart", "star"]), rot: rand(0, 6.28), vr: rand(-.2, .2) });
  }
  function firework(x, y) {
    const c = pick(["#f0c060", "#ff9db8", "#ffffff", "#ff5c8a"]);
    burst(x, y, reduce ? 20 : 70, { colors: [c, "#fff3e6"], shapes: ["circle", "star"], speed: 7, g: .07, size: [3, 6], life: [50, 90], drag: .97 });
  }
  function drawFx() {
    fctx.clearRect(0, 0, W, H);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      if (++p.life > p.max) { parts.splice(i, 1); continue; }
      p.vx *= p.drag; p.vy = p.vy * p.drag + p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      fctx.globalAlpha = Math.min(1, (1 - p.life / p.max) * 2.2);
      fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.rot); fctx.fillStyle = p.c;
      if (p.shape === "heart") heart(fctx, p.s);
      else if (p.shape === "rect") fctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      else if (p.shape === "star") star(fctx, p.s);
      else if (p.shape === "choc") {
        fctx.fillStyle = "#5b2a1a"; fctx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66);
        fctx.fillStyle = "#7d3d27"; fctx.fillRect(-p.s / 2 + 2, -p.s / 3 + 2, p.s / 2 - 3, p.s * .66 - 4); fctx.fillRect(1, -p.s / 3 + 2, p.s / 2 - 3, p.s * .66 - 4);
      } else if (p.shape === "chip") {
        fctx.fillStyle = "#3a160d"; fctx.beginPath(); fctx.moveTo(0, -p.s * .6); fctx.lineTo(p.s * .55, p.s * .5);
        fctx.quadraticCurveTo(0, p.s * .8, -p.s * .55, p.s * .5); fctx.closePath(); fctx.fill();
      } else { fctx.beginPath(); fctx.arc(0, 0, p.s / 2, 0, 6.283); fctx.fill(); }
      fctx.restore();
    }
    fctx.globalAlpha = 1;
  }
  function loop(t) { drawBg(t); drawFx(); if (snowHook) snowHook(); requestAnimationFrame(loop); }

  resize();
  petals = Array.from({ length: reduce ? 10 : 26 }, () => newPetal(true));
  requestAnimationFrame(loop);

  const centerOf = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  addEventListener("pointerdown", (e) => {
    if (document.body.classList.contains("locked")) return;
    if (e.target.closest("input, canvas.scratch-cv, .vid")) return;
    burst(e.clientX, e.clientY, 4, { shapes: ["heart"], speed: 2.6, g: -.02, size: [5, 9], life: [40, 70], angle: -Math.PI / 2, spread: 1.6 });
  });

  /* ================= music box (Web Audio, no files) ================= */
  const Music = (() => {
    let ctx, master, on = false, timer = null, started = false;
    const F = { G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
    const tune = [["G4", .75], ["G4", .25], ["A4", 1], ["G4", 1], ["C5", 1], ["B4", 2],
      ["G4", .75], ["G4", .25], ["A4", 1], ["G4", 1], ["D5", 1], ["C5", 2],
      ["G4", .75], ["G4", .25], ["G5", 1], ["E5", 1], ["C5", 1], ["B4", 1], ["A4", 1],
      ["F5", .75], ["F5", .25], ["E5", 1], ["C5", 1], ["D5", 1], ["C5", 2]];
    const beat = .72;
    function setup() {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = 0;
      const delay = ctx.createDelay(); delay.delayTime.value = .28;
      const fb = ctx.createGain(); fb.gain.value = .35; const wet = ctx.createGain(); wet.gain.value = .45;
      master.connect(ctx.destination); master.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(ctx.destination);
      return true;
    }
    function note(freq, when, dur) {
      for (const [m, g] of [[1, .22], [2, .07], [3, .03]]) {
        const o = ctx.createOscillator(), e = ctx.createGain();
        o.type = "sine"; o.frequency.value = freq * m;
        e.gain.setValueAtTime(0, when); e.gain.linearRampToValueAtTime(g, when + .008);
        e.gain.exponentialRampToValueAtTime(.0001, when + Math.max(dur, 1.4));
        o.connect(e); e.connect(master); o.start(when); o.stop(when + Math.max(dur, 1.4) + .1);
      }
    }
    function playLoop() {
      if (!on) return;
      let t = ctx.currentTime + .1;
      for (const [n, b] of tune) { note(F[n], t, b * beat); t += b * beat; }
      timer = setTimeout(playLoop, (t - ctx.currentTime + 2.2) * 1000);
    }
    function start() {
      if (started) return; started = true;
      if (!setup()) return;
      on = true; if (ctx.state === "suspended") ctx.resume();
      master.gain.linearRampToValueAtTime(.55, ctx.currentTime + 2); playLoop();
      const b = $("#music"); b.hidden = false; b.classList.remove("off");
    }
    function toggle() {
      if (!ctx) return;
      const b = $("#music");
      if (on) { on = false; clearTimeout(timer); master.gain.setTargetAtTime(0, ctx.currentTime, .15); b.classList.add("off"); }
      else { on = true; if (ctx.state === "suspended") ctx.resume(); master.gain.setTargetAtTime(.55, ctx.currentTime, .15); playLoop(); b.classList.remove("off"); }
    }
    function duck(down) { if (ctx && on) master.gain.setTargetAtTime(down ? .08 : .55, ctx.currentTime, .3); }
    return { start, toggle, duck };
  })();
  $("#music").addEventListener("click", Music.toggle);

  /* ================= vault: decrypt on passcode ================= */
  const vaultReq = fetch("v/vault.bin").then((r) => { if (!r.ok) throw new Error("vault"); return r.arrayBuffer(); }).catch(() => null);

  async function openVault(code) {
    if (!(window.crypto && crypto.subtle)) return { error: "secure" };
    const buf = await vaultReq; if (!buf) return { error: "net" };
    const u = new Uint8Array(buf), salt = u.slice(0, 16), iv = u.slice(16, 28), ct = u.slice(28);
    const km = await crypto.subtle.importKey("raw", new TextEncoder().encode(code), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: ITER, hash: "SHA-256" }, km, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    try {
      const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
      return { key, data: JSON.parse(new TextDecoder().decode(pt)) };
    } catch (e) { return null; }
  }
  const urlCache = new Map();
  function assetUrl(path) {
    if (urlCache.has(path)) return urlCache.get(path);
    const meta = vault.data.assets[path]; if (!meta) return Promise.resolve("");
    const p = fetch(meta.file).then((r) => r.arrayBuffer()).then(async (buf) => {
      const u = new Uint8Array(buf);
      const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(0, 12) }, vault.key, u.slice(12));
      return URL.createObjectURL(new Blob([pt], { type: meta.mime }));
    }).catch(() => "");
    urlCache.set(path, p); return p;
  }

  /* ================= passcode gate ================= */
  const gate = $("#gate"), dots = $$("#dots i"), gmsg = $("#gateMsg");
  let entered = "", wrong = 0, unlocked = false, busy = false;
  const syncDots = () => dots.forEach((d, i) => d.classList.toggle("on", i < entered.length));
  function press(k) {
    if (unlocked || busy) return;
    if (k === "del") { entered = entered.slice(0, -1); syncDots(); return; }
    if (entered.length >= 8) return;
    entered += k; syncDots();
    if (entered.length === 8) setTimeout(check, 180);
  }
  async function check() {
    busy = true; gmsg.textContent = "Ek second, jaan...";
    const r = await openVault(entered); busy = false;
    if (r && r.data) return unlock(r);
    if (r && r.error) {
      gmsg.textContent = r.error === "secure" ? "Is page ko https ya localhost se kholo, tab hi khulega." : "Kuch gadbad ho gayi. Refresh karke phir try karo.";
      entered = ""; syncDots(); return;
    }
    wrong++;
    gate.classList.remove("shake"); void gate.offsetWidth; gate.classList.add("shake");
    gmsg.textContent = WRONG[(wrong - 1) % WRONG.length];
    entered = ""; syncDots();
  }
  $$(".keypad button").forEach((b) => b.addEventListener("click", () => press(b.dataset.k)));
  addEventListener("keydown", (e) => {
    if (unlocked) return;
    if (/^\d$/.test(e.key)) press(e.key); else if (e.key === "Backspace") press("del");
  });

  function unlock(v) {
    unlocked = true; vault = v;
    $("#site").innerHTML = v.data.html;
    app = boot(v.data.config);
    gate.classList.add("open");
    gmsg.textContent = "Welcome home, meri jaan \u{1F451}";
    Music.start();
    const [x, y] = centerOf($(".lock"));
    burst(x, y, 90, { speed: 9, g: .1 }); setTimeout(() => burst(x, y, 60, { speed: 7 }), 300);
    setTimeout(() => {
      $("#site").hidden = false; document.body.classList.remove("locked"); window.scrollTo(0, 0);
      mode = "petals"; gate.classList.add("leave"); app.start();
      setTimeout(() => { gate.hidden = true; }, 1100);
    }, 1500);
  }

  /* ================= the private site ================= */
  function boot(C) {
    /* ---- build from config ---- */
    $("#timeline").append(...C.memories.map((m) => {
      const a = document.createElement("article"); a.className = "tl-item reveal";
      a.innerHTML = `<span class="tl-dot">♥</span><div class="tl-card"><small>${m.date}</small><h3>${m.title}</h3><p>${m.text}</p></div>`; return a;
    }));
    $("#decrees").append(...C.decrees.map((d, i) => {
      const li = document.createElement("li"); li.className = "decree"; li.style.setProperty("--i", i);
      li.innerHTML = `<b>${d.n}</b><span>${d.t}</span>`; return li;
    }));
    if (C.portrait) assetUrl(C.portrait).then((u) => { if (!u) return; const im = new Image(); im.src = u; im.alt = C.name; $(".portrait-in").replaceChildren(im); });

    // ASCII photo viewer: the photo turns into a cloud of dots, settles into coloured letters, and reacts to touch
    const lb = $("#lightbox"), lbCv = $("#asciiCv"), lbImg = $("#lbImg"), lbCap = $("#lbCap"), lbToggle = $("#lbToggle");
    const RAMP = " .,:;irsXA253hMHGS#9B&@";
    const V = { list: [], i: 0, raf: 0, token: 0 };
    function openViewer(list, i) { V.list = list; lb.hidden = false; document.body.classList.add("lb-open"); showAt(i); }
    function closeViewer() { V.token++; cancelAnimationFrame(V.raf); lb.hidden = true; document.body.classList.remove("lb-open"); lb.classList.remove("real"); }
    function showAt(i) {
      V.i = (i + V.list.length) % V.list.length; const it = V.list[V.i];
      lbCap.textContent = it.cap || ""; lbImg.src = it.url; lb.classList.remove("real"); lbToggle.textContent = "Asli photo dekho";
      const token = ++V.token; cancelAnimationFrame(V.raf);
      const img = new Image(); img.onload = () => { if (token === V.token) drawAscii(img, token); }; img.src = it.url;
    }
    function drawAscii(img, token) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const maxW = Math.min(innerWidth - 24, 720), maxH = Math.max(200, innerHeight - 190), ar = img.naturalWidth / img.naturalHeight;
      let fw = maxW, fh = fw / ar; if (fh > maxH) { fh = maxH; fw = fh * ar; }
      fw = Math.floor(fw); fh = Math.floor(fh);
      const cw0 = Math.max(4, Math.min(7, fw / 95)), cols = Math.floor(fw / cw0), rows = Math.floor(fh / (cw0 * 1.7));
      const gw = fw / cols, gh = fh / rows;
      for (const el of [lbCv, lbImg]) { el.style.width = fw + "px"; el.style.height = fh + "px"; }
      lbCv.width = Math.round(fw * dpr); lbCv.height = Math.round(fh * dpr);
      const ctx = lbCv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const sc = document.createElement("canvas"); sc.width = cols; sc.height = rows;
      const sx = sc.getContext("2d", { willReadFrequently: true }); sx.drawImage(img, 0, 0, cols, rows);
      const px = sx.getImageData(0, 0, cols, rows).data, cells = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const k = (r * cols + c) * 4, R = px[k], G = px[k + 1], B = px[k + 2], lum = (.299 * R + .587 * G + .114 * B) / 255;
        if (lum < .06) continue;
        const gi = Math.min(RAMP.length - 1, Math.floor(Math.pow(lum, .85) * RAMP.length));
        const f = 1.3, a = Math.random() * 6.283, d = Math.max(fw, fh) * rand(.05, .55);
        cells.push({ x: c * gw + gw / 2, y: r * gh + gh / 2, gi, col: `rgb(${Math.min(255, R * f | 0)},${Math.min(255, G * f | 0)},${Math.min(255, B * f | 0)})`,
          sx: fw / 2 + Math.cos(a) * d, sy: fh / 2 + Math.sin(a) * d, dl: rand(0, .5), du: rand(.9, 1.4) });
      }
      const gl = document.createElement("canvas"); gl.width = lbCv.width; gl.height = lbCv.height;
      const g = gl.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.font = `${gh}px "Courier New", ui-monospace, monospace`; g.textAlign = "center"; g.textBaseline = "middle";
      for (const c of cells) { g.fillStyle = c.col; g.fillText(RAMP[c.gi], c.x, c.y); }
      ctx.font = g.font; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      let ptr = null, ptrTimer = 0; const t0 = performance.now(), R = Math.max(44, Math.min(fw, fh) * .14);
      const setPtr = (e) => { const b = lbCv.getBoundingClientRect(); ptr = { x: (e.clientX - b.left) * fw / b.width, y: (e.clientY - b.top) * fh / b.height }; clearTimeout(ptrTimer); };
      lbCv.onpointermove = setPtr; lbCv.onpointerdown = (e) => { setPtr(e); try { lbCv.setPointerCapture(e.pointerId); } catch (_) {} };
      lbCv.onpointerup = lbCv.onpointercancel = lbCv.onpointerleave = () => { ptrTimer = setTimeout(() => { ptr = null; }, 350); };
      const ease = (t) => 1 - Math.pow(1 - t, 3);
      const frame = (now) => {
        if (token !== V.token) return;
        const t = reduce ? 9 : (now - t0) / 1000, a = Math.max(0, Math.min(1, (t - 1.7) / .6));
        ctx.clearRect(0, 0, fw, fh);
        if (a < 1) {
          ctx.globalAlpha = 1 - a; const s = Math.max(1.2, gw * .5);
          for (const c of cells) { const p = ease(Math.max(0, Math.min(1, (t - c.dl) / c.du))); ctx.fillStyle = c.col; ctx.fillRect(c.sx + (c.x - c.sx) * p - s / 2, c.sy + (c.y - c.sy) * p - s / 2, s, s); }
          ctx.globalAlpha = a;
        }
        ctx.drawImage(gl, 0, 0, fw, fh); ctx.globalAlpha = 1;
        if (a >= 1) {
          for (let n = 0; n < 40; n++) { // sparkle: a few letters flicker
            const c = cells[(Math.random() * cells.length) | 0]; if (!c) break;
            ctx.clearRect(c.x - gw / 2, c.y - gh / 2, gw, gh); ctx.fillStyle = c.col;
            ctx.fillText(RAMP[Math.max(1, Math.min(RAMP.length - 1, c.gi + ((Math.random() * 5) | 0) - 2))], c.x, c.y);
          }
          if (ptr) for (const c of cells) { // touch ripple: letters get pushed away
            const dx = c.x - ptr.x, dy = c.y - ptr.y, d = Math.hypot(dx, dy); if (d > R) continue;
            const f = 1 - d / R, push = f * f * 26, ux = d ? dx / d : 0, uy = d ? dy / d : 0;
            ctx.clearRect(c.x - gw / 2, c.y - gh / 2, gw, gh); ctx.fillStyle = f > .55 ? "#fff3e6" : c.col;
            ctx.fillText(f > .55 ? "+" : RAMP[c.gi], c.x + ux * push, c.y + uy * push);
          }
        }
        V.raf = requestAnimationFrame(frame);
      };
      V.raf = requestAnimationFrame(frame);
    }
    $("#lbClose").addEventListener("click", closeViewer);
    $("#lbPrev").addEventListener("click", () => showAt(V.i - 1)); $("#lbNext").addEventListener("click", () => showAt(V.i + 1));
    lbToggle.addEventListener("click", () => { lb.classList.toggle("real"); lbToggle.textContent = lb.classList.contains("real") ? "ASCII dekho" : "Asli photo dekho"; });
    lb.addEventListener("click", (e) => { if (e.target === lb) closeViewer(); });
    addEventListener("keydown", (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") closeViewer(); else if (e.key === "ArrowLeft") showAt(V.i - 1); else if (e.key === "ArrowRight") showAt(V.i + 1);
    });

    /* ================= dot show (full-screen, dots only) ================= */
    const SHOW = { photos: [], token: 0 };
    const Ambient = (() => {
      let ctx, master, lp, on = false, muted = false, timers = [], ci = 0;
      const chords = [[110, 220, 261.63, 329.63], [87.31, 174.61, 220, 261.63], [65.41, 130.81, 196, 261.63, 329.63], [98, 196, 246.94, 293.66]];
      const pent = [440, 523.25, 587.33, 659.25, 783.99, 880];
      function setup() {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
        ctx = new AC(); master = ctx.createGain(); master.gain.value = 0;
        lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1500; lp.connect(master);
        const d = ctx.createDelay(); d.delayTime.value = .42; const fb = ctx.createGain(); fb.gain.value = .5;
        const f2 = ctx.createBiquadFilter(); f2.type = "lowpass"; f2.frequency.value = 1800; const wet = ctx.createGain(); wet.gain.value = .55;
        master.connect(ctx.destination); master.connect(d); d.connect(f2); f2.connect(fb); fb.connect(d); f2.connect(wet); wet.connect(ctx.destination);
        return true;
      }
      function pad(ch, when, dur) {
        for (const f of ch) for (const [type, det, g] of [["sine", 0, .05], ["triangle", 6, .018]]) {
          const o = ctx.createOscillator(), e = ctx.createGain(); o.type = type; o.frequency.value = f; o.detune.value = det;
          e.gain.setValueAtTime(0, when); e.gain.linearRampToValueAtTime(g, when + 3); e.gain.setValueAtTime(g, when + dur - .5); e.gain.linearRampToValueAtTime(0, when + dur + 3.5);
          o.connect(e); e.connect(lp); o.start(when); o.stop(when + dur + 4);
        }
      }
      function bell(f, when) {
        for (const [m, g] of [[1, .07], [2, .018]]) {
          const o = ctx.createOscillator(), e = ctx.createGain(); o.type = "sine"; o.frequency.value = f * m;
          e.gain.setValueAtTime(0, when); e.gain.linearRampToValueAtTime(g, when + .012); e.gain.exponentialRampToValueAtTime(.0001, when + 3.4);
          o.connect(e); e.connect(master); o.start(when); o.stop(when + 3.5);
        }
      }
      function nextChord() { if (!on) return; pad(chords[ci++ % chords.length], ctx.currentTime + .05, 7.6); timers.push(setTimeout(nextChord, 7600)); }
      function nextBell() { if (!on) return; bell(pent[(Math.random() * pent.length) | 0], ctx.currentTime + .05); timers.push(setTimeout(nextBell, 1600 + Math.random() * 2600)); }
      function start() {
        if (!ctx && !setup()) return; if (ctx.state === "suspended") ctx.resume();
        on = true; master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(muted ? 0 : .65, ctx.currentTime, 1.2);
        nextChord(); timers.push(setTimeout(nextBell, 2500));
      }
      function pop() {
        if (!on || muted) return; const t0 = ctx.currentTime, len = Math.floor(ctx.sampleRate * .4), buf = ctx.createBuffer(1, len, ctx.sampleRate), ch = buf.getChannelData(0);
        for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
        const s = ctx.createBufferSource(); s.buffer = buf; const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 260; const g = ctx.createGain(); g.gain.value = .09;
        s.connect(f); f.connect(g); g.connect(master); s.start(t0);
      }
      function stop() {
        on = false; timers.forEach(clearTimeout); timers = [];
        if (ctx) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(0, ctx.currentTime, .35); const c = ctx; ctx = null; setTimeout(() => c.close().catch(() => {}), 2500); }
      }
      function mute() { muted = !muted; if (ctx) master.gain.setTargetAtTime(muted ? 0 : .65, ctx.currentTime, .2); return muted; }
      return { start, stop, pop, mute };
    })();

    const Show = (() => {
      const sh = $("#show"), cv = $("#showCv"), again = $("#showAgain"), snd = $("#showSnd"), g = cv.getContext("2d");
      const TAU = Math.PI * 2, F = 820, GOLD = [255, 214, 130], ROSE = [255, 138, 170], CREAM = [255, 240, 226], BLUSH = [255, 196, 206];
      const PALS = ["255,214,130", "255,140,175", "255,240,226", "200,170,255", "255,170,110"];
      let W = 0, H = 0, DPR = 1, N = 0, raf = 0, last = 0, t = 0, sphereR = 200;
      let X, Y, Z, VX, VY, VZ, TX, TY, TZ, R, G, B, TR, TG, TB, A, TA, SZ, TSZ, DL, PH, AM;
      let yaw = 0, yawT = 0, spin = 0, pitch = 0, pitchT = 0, shade = 0, shadeT = 0, pulseAmt = 0, pulseT = 0, jit = 0, sk = 8, sc = 4.5;
      let stars = [], sparks = [], fwOn = false, nextFw = 0, swT = 0;
      const cache = new Array(32768);
      const col = (r, gg, b) => { const k = ((r >> 3) << 10) | ((gg >> 3) << 5) | (b >> 3); return cache[k] || (cache[k] = `rgb(${(r >> 3) << 3},${(gg >> 3) << 3},${(b >> 3) << 3})`); };
      const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
      const setSpring = (k) => { sk = k; sc = 2 * .82 * Math.sqrt(k); };

      function setup() {
        W = innerWidth; H = innerHeight; DPR = Math.min(devicePixelRatio || 1, 2); N = W < 700 ? 9500 : 14000;
        cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
        const mk = () => new Float32Array(N);
        X = mk(); Y = mk(); Z = mk(); VX = mk(); VY = mk(); VZ = mk(); TX = mk(); TY = mk(); TZ = mk(); R = mk(); G = mk(); B = mk(); TR = mk(); TG = mk(); TB = mk();
        A = mk(); TA = mk(); SZ = mk(); TSZ = mk(); DL = mk(); PH = mk(); AM = new Uint8Array(N);
        for (let i = 0; i < N; i++) {
          const a = Math.random() * TAU, d = Math.max(W, H) * rand(.55, 1.2);
          X[i] = Math.cos(a) * d; Y[i] = Math.sin(a) * d * .8; Z[i] = rand(-500, 500);
          R[i] = TR[i] = 255; G[i] = TG[i] = 170; B[i] = TB[i] = 190; SZ[i] = TSZ[i] = 1.6; PH[i] = Math.random() * TAU;
        }
        stars = Array.from({ length: 70 }, () => ({ x: Math.random() * W, y: Math.random() * H, p: Math.random() * TAU, s: rand(.5, 1.3) }));
        yaw = yawT = 0; spin = 0; pitch = pitchT = .36; shade = shadeT = 0; pulseAmt = pulseT = 0; jit = 0; sparks = []; fwOn = false; nextFw = 3; t = 0;
      }

      // give every dot a target; dots keep their current position and velocity, so they always travel there
      function assign(pts, o = {}) {
        const perm = new Uint32Array(N); for (let i = 0; i < N; i++) perm[i] = i;
        for (let i = N - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0, x = perm[i]; perm[i] = perm[j]; perm[j] = x; }
        for (let i = pts.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0, x = pts[i]; pts[i] = pts[j]; pts[j] = x; }
        swT = 0; const spread = o.spread ?? .6, kick = o.kick ?? 0;
        for (let j = 0; j < N; j++) {
          const i = perm[j];
          if (kick) { const d = Math.hypot(X[i], Y[i], Z[i]) || 1, sp = rand(.25, 1) * kick; VX[i] += X[i] / d * sp + rand(-1, 1) * kick * .2; VY[i] += Y[i] / d * sp + rand(-1, 1) * kick * .2; VZ[i] += Z[i] / d * sp; }
          DL[i] = rand(0, spread);
          if (j < pts.length) { const p = pts[j]; TX[i] = p.x; TY[i] = p.y; TZ[i] = p.z || 0; TR[i] = p.r; TG[i] = p.g; TB[i] = p.b; TA[i] = 1; TSZ[i] = p.s || 2; AM[i] = 0; }
          else { const c = mix(GOLD, ROSE, Math.random()); TX[i] = rand(-W * .6, W * .6); TY[i] = rand(-H * .6, H * .6); TZ[i] = rand(-300, 300); TR[i] = c[0]; TG[i] = c[1]; TB[i] = c[2]; TA[i] = o.dim ?? .3; TSZ[i] = rand(1, 1.9); AM[i] = 1; }
        }
      }
      const flat = () => { spin = 0; yawT = Math.ceil(yaw / TAU) * TAU; pitchT = 0; shadeT = 0; pulseT = 0; jit = .9; };

      function sphere() {
        sphereR = Math.min(W, H) * (W < 700 ? .3 : .27); const pts = [], ns = Math.floor(N * .84), nr = Math.floor(N * .12), ga = Math.PI * (3 - Math.sqrt(5));
        for (let i = 0; i < ns; i++) {
          const y = 1 - 2 * (i + .5) / ns, r = Math.sqrt(1 - y * y), th = i * ga, c = mix(ROSE, GOLD, (y + 1) / 2);
          pts.push({ x: Math.cos(th) * r * sphereR, y: y * sphereR, z: Math.sin(th) * r * sphereR, r: c[0], g: c[1], b: c[2], s: 2.2 });
        }
        for (let i = 0; i < nr; i++) { const a = Math.random() * TAU, rr = sphereR * rand(1.5, 1.72); pts.push({ x: Math.cos(a) * rr, y: rand(-3, 3), z: Math.sin(a) * rr, r: 255, g: 232, b: 190, s: 1.8 }); }
        spin = .5; pitchT = .38; shadeT = 1; jit = 0; setSpring(6); assign(pts, { spread: 2, kick: 0 });
      }
      function photo(img) {
        flat(); fwOn = true;
        const ar = img.naturalWidth / img.naturalHeight; let w = Math.min(W * .88, 560), h = w / ar; if (h > H * .78) { h = H * .78; w = h * ar; }
        const step = Math.max(1.5, Math.sqrt(w * h / (N * 1.7))), cols = Math.max(8, Math.floor(w / step)), rows = Math.max(8, Math.floor(h / step));
        const c = document.createElement("canvas"); c.width = cols; c.height = rows; const q = c.getContext("2d", { willReadFrequently: true }); q.drawImage(img, 0, 0, cols, rows);
        const d = q.getImageData(0, 0, cols, rows).data, pts = [], gx = w / cols, gy = h / rows;
        for (let r = 0; r < rows; r++) for (let cc = 0; cc < cols; cc++) {
          const k = (r * cols + cc) * 4, lum = (.299 * d[k] + .587 * d[k + 1] + .114 * d[k + 2]) / 255;
          if (Math.random() > Math.min(1, Math.pow(Math.max(0, lum - .06) * 1.15, .75) * 1.25 + .04)) continue;
          pts.push({ x: (cc + .5) * gx - w / 2 + rand(-.4, .4) * gx, y: (r + .5) * gy - h / 2 + rand(-.4, .4) * gy, z: 0, r: Math.min(255, d[k] * 1.15), g: Math.min(255, d[k + 1] * 1.15), b: Math.min(255, d[k + 2] * 1.15), s: 1.5 + lum * 1.4 });
        }
        jit = .6; setSpring(7); assign(pts, { spread: 1.5, kick: 340 });
      }
      function textPts(text, o) {
        const c = document.createElement("canvas"); c.width = W; c.height = H; const q = c.getContext("2d", { willReadFrequently: true });
        const fam = o.fam, wt = o.wt, maxW = W * (o.mw || .86); let fs = o.fs, lines;
        const meas = (s, f) => { q.font = `${wt} ${f}px ${fam}`; return q.measureText(s).width; };
        if (Array.isArray(text)) { lines = text; const mw = Math.max(...lines.map((l) => meas(l, fs))); if (mw > maxW) fs *= maxW / mw; }
        else { lines = []; let cur = ""; for (const w of text.split(" ")) { const tt = cur ? cur + " " + w : w; if (cur && meas(tt, fs) > maxW) { lines.push(cur); cur = w; } else cur = tt; } lines.push(cur); }
        const lh = fs * (o.lh || 1.3); q.font = `${wt} ${fs}px ${fam}`; q.textAlign = "center"; q.textBaseline = "middle"; q.fillStyle = "#fff";
        const y0 = H / 2 - (lines.length - 1) * lh / 2; lines.forEach((l, k) => q.fillText(l, W / 2, y0 + k * lh));
        const d = q.getImageData(0, 0, W, H).data, st = o.step || 2, pts = [];
        for (let y = 0; y < H; y += st) for (let x = 0; x < W; x += st) if (d[(y * W + x) * 4 + 3] > 120) { const c2 = mix(o.c1, o.c2, x / W); pts.push({ x: x - W / 2, y: y - H / 2, z: rand(-6, 6), r: c2[0], g: c2[1], b: c2[2], s: o.s || 2.1 }); }
        const extra = Math.floor(Math.min(N * .9, pts.length * (o.dup || 2)) - pts.length), n0 = pts.length;
        for (let k = 0; k < extra && n0; k++) { const p = pts[(Math.random() * n0) | 0]; pts.push({ ...p, x: p.x + rand(-.6, .6), y: p.y + rand(-.6, .6), z: rand(-6, 6) }); }
        return pts;
      }
      const WORDS = () => ({ fam: '"Dancing Script", cursive', wt: 700, fs: W < 700 ? 110 : 160, c1: GOLD, c2: ROSE, step: 2, s: 2.2, lh: 1.12, dup: 1.5 });
      function words(lines, o) { flat(); jit = .3; setSpring(8); assign(textPts(lines, { ...WORDS(), ...o }), { spread: 1.3, kick: 300 }); }
      function quote(s) { flat(); jit = .25; setSpring(8); assign(textPts(s, { fam: 'Nunito, sans-serif', wt: 800, fs: W < 700 ? 42 : Math.min(76, W * .056), c1: CREAM, c2: BLUSH, step: 2, s: 2.2, lh: 1.38, mw: .84, dup: 1.6 }), { spread: 1.3, kick: 300 }); }
      function heart() {
        flat(); pulseT = 1; const pts = [], s = Math.min(W, H) * .2, n = Math.floor(N * .8);
        while (pts.length < n) { const x = rand(-1.3, 1.3), y = rand(-1.3, 1.3), a = x * x + y * y - 1; if (a * a * a - x * x * y * y * y < 0) { const c = mix([255, 60, 110], [255, 170, 190], (y + 1.3) / 2.6); pts.push({ x: x * s, y: -y * s * 1.05 + s * .1, z: rand(-10, 10), r: c[0], g: c[1], b: c[2], s: 2 }); } }
        setSpring(7); assign(pts, { spread: 1.4, kick: 320 });
      }
      function dissolve() { flat(); jit = 0; setSpring(3); assign([], { spread: 2.5, kick: 140, dim: .42 }); }

      const HP = ["255,140,175", "255,110,150", "255,200,215", "255,214,130", "255,170,190"];
      function launch(x, y) {
        const base = HP[(Math.random() * HP.length) | 0], u = W < 700 ? 5.2 : 9;
        if (Math.random() < .88) { // a heart that blooms outward and drifts
          for (const [ring, n, c] of [[1, 70, base], [.6, 40, "255,225,235"]]) for (let k = 0; k < n; k++) {
            const a = k / n * TAU, hx = 16 * Math.pow(Math.sin(a), 3), hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
            sparks.push({ x, y, vx: hx * u * ring * 1.05, vy: hy * u * ring * 1.05, l: rand(2.8, 3.6), m: 3.6, c, r: rand(1.1, 1.8) });
          }
        } else for (let k = 0; k < 60; k++) { const a = k / 60 * TAU, sp = rand(60, 130); sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, l: rand(2.4, 3.2), m: 3.2, c: base, r: rand(1, 1.6) }); }
        Ambient.pop();
      }
      const burstFw = (n) => { for (let k = 0; k < n; k++) setTimeout(() => { if (!sh.hidden) launch(rand(W * .2, W * .8), rand(H * .15, H * .42)); }, k * 650); };

      function frame(now) {
        raf = requestAnimationFrame(frame);
        const dt = Math.min(.045, (now - last) / 1000 || .016); last = now; t += dt;
        swT += dt; const sw = .9 * Math.exp(-swT * 1.3), ce = 1 - Math.exp(-dt * 3), ce2 = 1 - Math.exp(-dt * 1.6), damp = Math.exp(-dt * 2.4);
        yawT += spin * dt; yaw += (yawT - yaw) * (1 - Math.exp(-dt * (spin ? 6 : 1.7))); pitch += (pitchT - pitch) * ce2; shade += (shadeT - shade) * ce2; pulseAmt += (pulseT - pulseAmt) * ce2;
        for (let i = 0; i < N; i++) {
          let tx = TX[i], ty = TY[i];
          if (AM[i]) { tx += Math.sin(t * .35 + PH[i]) * 28; ty += Math.cos(t * .28 + PH[i] * 1.7) * 28; }
          else if (jit) { tx += Math.sin(t * 1.9 + PH[i]) * jit; ty += Math.cos(t * 1.5 + PH[i] * 1.3) * jit; }
          if (DL[i] > 0) { DL[i] -= dt; VX[i] *= damp; VY[i] *= damp; VZ[i] *= damp; }
          else { const dx = tx - X[i], dy = ty - Y[i]; VX[i] += (sk * (dx - sw * dy) - sc * VX[i]) * dt; VY[i] += (sk * (dy + sw * dx) - sc * VY[i]) * dt; VZ[i] += (sk * (TZ[i] - Z[i]) - sc * VZ[i]) * dt; }
          X[i] += VX[i] * dt; Y[i] += VY[i] * dt; Z[i] += VZ[i] * dt;
          R[i] += (TR[i] - R[i]) * ce; G[i] += (TG[i] - G[i]) * ce; B[i] += (TB[i] - B[i]) * ce; A[i] += (TA[i] - A[i]) * ce; SZ[i] += (TSZ[i] - SZ[i]) * ce;
        }
        g.setTransform(DPR, 0, 0, DPR, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.fillStyle = "#03010a"; g.fillRect(0, 0, W, H);
        const gr = g.createRadialGradient(W / 2, H * .55, 0, W / 2, H * .55, Math.max(W, H) * .7); gr.addColorStop(0, "rgba(70,20,60,.35)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
        g.fillStyle = "#fff"; for (const s of stars) { g.globalAlpha = .12 + .22 * (.5 + .5 * Math.sin(t * s.s + s.p)); g.fillRect(s.x, s.y, 1.4, 1.4); }
        if (fwOn && t > nextFw) { launch(rand(W * .12, W * .88), rand(H * .08, H * .38)); nextFw = t + rand(1.8, 3.2); }
        g.globalCompositeOperation = "lighter";
        for (let k = sparks.length - 1; k >= 0; k--) {
          const p = sparks[k]; p.l -= dt; if (p.l <= 0) { sparks.splice(k, 1); continue; }
          const dr = Math.exp(-dt * 1.15); p.vx *= dr; p.vy = p.vy * dr + 9 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          const a = p.l / p.m, e = a * a * (3 - 2 * a); g.fillStyle = `rgb(${p.c})`;
          g.globalAlpha = e * .14; g.beginPath(); g.arc(p.x, p.y, p.r * 3.6, 0, TAU); g.fill();
          g.globalAlpha = Math.min(1, e * 1.5) * .9; g.beginPath(); g.arc(p.x, p.y, p.r * (.6 + .4 * a), 0, TAU); g.fill();
        }
        g.globalCompositeOperation = "source-over";
        const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), ps = 1 + pulseAmt * .045 * Math.sin(t * 4.4);
        for (let i = 0; i < N; i++) {
          const x = X[i] * ps, y = Y[i] * ps, z = Z[i] * ps, x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp, s = F / (F + z2);
          if (s <= 0) continue;
          let al = A[i]; if (shade > .01) al *= 1 - shade * .6 * Math.min(1, Math.max(0, (z2 / sphereR + 1) / 2));
          if (al < .03) continue;
          const sx = W / 2 + x1 * s, sy2 = H / 2 + y2 * s, sz = Math.max(.8, SZ[i] * s);
          if (sx < -4 || sx > W + 4 || sy2 < -4 || sy2 > H + 4) continue;
          g.globalAlpha = al; g.fillStyle = col(R[i], G[i], B[i]); g.fillRect(sx - sz / 2, sy2 - sz / 2, sz, sz);
        }
        g.globalAlpha = 1;
      }

      const QUOTES = ["Tum saath ho toh har raasta ghar jaisa lagta hai.", "Meri duniya ka sabse khoobsurat mod, tumhari muskaan hai.", "Delhi mein ek chhota sa ghar, aur us ghar mein bas tum. Yahi sapna hai.", "Main har janam mein, bas tumhe hi chunoonga."];
      async function play(token, imgs) {
        const im = (k) => imgs[k % imgs.length];
        const plan = [
          () => { sphere(); return 9000; },
          () => { photo(im(0)); return 5800; },
          () => { words(["I love you"]); return 5200; },
          () => { photo(im(1)); return 5500; },
          () => { words(["Happy", "Birthday"]); burstFw(3); return 5000; },
          () => { photo(im(2)); return 5500; },
          () => { quote(QUOTES[0]); return 6200; },
          () => { photo(im(3)); return 5500; },
          () => { words(["Manisha"], { c1: [255, 232, 160], c2: [255, 200, 120] }); return 4600; },
          () => { photo(im(4)); return 5500; },
          () => { quote(QUOTES[1]); return 6200; },
          () => { words(["Meri Jaan", "Meri Baby"]); return 4600; },
          () => { heart(); return 5200; },
          () => { quote(QUOTES[2]); return 7200; },
          () => { quote(QUOTES[3]); return 6200; },
          () => { words(["Happy Birthday", "Meri Jaan"]); burstFw(4); return 5400; },
          () => { words(["Hamesha tumhara,", "Aditya ♥"], { c1: CREAM, c2: ROSE }); return 7000; },
          () => { dissolve(); return 3500; }
        ];
        for (const s of plan) { if (token !== SHOW.token) return; const ms = s(); await new Promise((r) => setTimeout(r, ms)); }
        if (token === SHOW.token) again.hidden = false;
      }
      async function start() {
        const token = ++SHOW.token; again.hidden = true; cancelAnimationFrame(raf); setup(); last = performance.now(); raf = requestAnimationFrame(frame);
        const imgs = (await Promise.all(SHOW.photos.map((p) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = p.url; })))).filter(Boolean);
        try { await Promise.all([document.fonts.load('700 80px "Dancing Script"'), document.fonts.load('800 30px Nunito')]); } catch (_) {}
        if (token !== SHOW.token || !imgs.length) return; play(token, imgs);
      }
      function open() {
        if (!SHOW.photos.length) return; sh.hidden = false; document.body.classList.add("lb-open"); Music.duck(true); Ambient.start(); start();
      }
      function close() { SHOW.token++; cancelAnimationFrame(raf); sh.hidden = true; document.body.classList.remove("lb-open"); Ambient.stop(); Music.duck(false); }
      $("#showClose").addEventListener("click", close);
      again.addEventListener("click", start);
      snd.addEventListener("click", () => { snd.classList.toggle("off", Ambient.mute()); });
      $("#playShow").addEventListener("click", open);
      addEventListener("keydown", (e) => { if (!sh.hidden && e.key === "Escape") close(); });
      let rw = innerWidth, rt = 0; addEventListener("resize", () => { if (sh.hidden || Math.abs(innerWidth - rw) < 60) return; rw = innerWidth; clearTimeout(rt); rt = setTimeout(start, 500); });
      return { open, close };
    })();

    // ring gallery (photos + video posters, interleaved)
    {
      const ph = (C.photos || []).map((p, i, a) => ({ k: (i + .5) / a.length, type: "photo", src: p.src, cap: p.caption }));
      const vd = (C.videos || []).map((v, i, a) => ({ k: (i + .5) / a.length, type: "video", src: v.poster, cap: v.caption }));
      const items = [...ph, ...vd].sort((x, y) => x.k - y.k), n = items.length, R = 39, ring = $("#ring"), spin = document.createElement("div"); spin.className = "ring-spin"; ring.prepend(spin);
      Promise.all(items.map((it) => assetUrl(it.src))).then((urls) => {
        const photoList = items.map((it2, k) => ({ url: urls[k], cap: it2.cap, type: it2.type })).filter((x) => x.type === "photo");
        SHOW.photos = photoList;
        items.forEach((it, i) => {
          const a = (i / n) * Math.PI * 2 - Math.PI / 2;
          const t = document.createElement("button"); t.type = "button"; t.className = "tile" + (it.type === "video" ? " is-video" : "");
          t.style.setProperty("--lx", (50 + Math.cos(a) * R).toFixed(2) + "%"); t.style.setProperty("--ly", (50 + Math.sin(a) * R).toFixed(2) + "%");
          t.style.setProperty("--tilt", ((i % 2 ? 1 : -1) * (9 + (i * 7) % 14)) + "deg"); t.style.setProperty("--d", (i * .09) + "s");
          t.setAttribute("aria-label", it.cap || "Photo");
          const inn = document.createElement("span"); inn.className = "tile-in"; inn.style.setProperty("--fd", (i * .55) + "s");
          const im = new Image(); im.src = urls[i]; im.alt = it.cap || ""; inn.appendChild(im);
          if (it.type === "video") { const b = document.createElement("i"); b.className = "tile-play"; b.textContent = "▶"; inn.appendChild(b); }
          t.appendChild(inn); spin.appendChild(t);
          t.addEventListener("click", () => { if (it.type === "video") $("#videos").scrollIntoView({ behavior: "smooth", block: "center" }); else openViewer(photoList, photoList.findIndex((p2) => p2.url === urls[i])); });
        });
      });
      // wheel: the ring turns with the page scroll, eased so it feels like a heavy smooth wheel
      let cur = 0, drift = 0, seen = false, lt = performance.now();
      new IntersectionObserver((e) => { seen = e[0].isIntersecting; }, { rootMargin: "250px" }).observe(ring);
      const spinLoop = (now) => {
        requestAnimationFrame(spinLoop);
        const dt = Math.min(.05, (now - lt) / 1000); lt = now;
        if (!seen) { cur = scrollY * .16 + drift; return; }
        if (!reduce) drift += dt * 2.5;
        cur += (scrollY * .16 + drift - cur) * (1 - Math.exp(-dt * 4));
        spin.style.transform = `rotate(${cur.toFixed(3)}deg)`; ring.style.setProperty("--rot", cur.toFixed(3) + "deg");
      };
      requestAnimationFrame(spinLoop);
    }

    // videos
    (C.videos || []).forEach((v) => {
      const d = document.createElement("div"); d.className = "vid";
      d.innerHTML = `<video playsinline preload="metadata"></video><button class="play" type="button" aria-label="Play clip"><span>▶</span></button><div class="cap"></div>`;
      $(".cap", d).textContent = v.caption || "";
      const vid = $("video", d), btn = $(".play", d);
      assetUrl(v.poster).then((u) => { if (u) vid.poster = u; }); assetUrl(v.src).then((u) => { if (u) vid.src = u; });
      const stopOthers = () => $$("#videos video").forEach((o) => { if (o !== vid) { o.pause(); o.parentElement.classList.remove("playing"); } });
      btn.addEventListener("click", () => { stopOthers(); vid.controls = true; vid.play(); d.classList.add("playing"); Music.duck(true); });
      vid.addEventListener("pause", () => { d.classList.remove("playing"); if (!$$("#videos video").some((o) => !o.paused)) Music.duck(false); });
      vid.addEventListener("ended", () => { vid.controls = false; vid.currentTime = 0; });
      $("#videos").appendChild(d);
    });
    if (!(C.videos || []).length) { $("#videos").hidden = true; $("#vidEyebrow").hidden = true; }

    // letter
    $("#paper").append(...C.letter.map((t, i) => { const p = document.createElement("p"); p.style.setProperty("--i", i); p.textContent = t; return p; }));
    { const s = document.createElement("p"); s.className = "sign"; s.style.setProperty("--i", C.letter.length); s.textContent = `Hamesha tumhara, ${C.from}`; $("#paper").appendChild(s); }

    // report card
    C.report.forEach((r) => {
      const d = document.createElement("div"); d.className = "rc-row" + (r.over ? " over" : "") + (r.neg ? " neg" : "") + (r.infinite ? " infinite" : "");
      const w = r.neg ? 0 : r.infinite ? 100 : Math.min(r.score, 100);
      d.innerHTML = `<div class="rc-top"><span>${r.label}</span><b>${r.display || r.score + "/100"}</b></div><div class="bar"><i style="--w:${w}%"></i></div><p>${r.note}</p>`;
      $("#report").appendChild(d);
    });
    { const f = document.createElement("p"); f.className = "rc-final"; f.textContent = C.reportFinal; $("#report").appendChild(f); }

    // reasons
    C.reasons.forEach((t) => {
      const d = document.createElement("div"); d.className = "scratch reveal";
      const p = document.createElement("p"); p.textContent = t;
      const cv = document.createElement("canvas"); cv.className = "scratch-cv"; d.append(p, cv); $("#reasons").appendChild(d);
    });
    // terms
    C.terms.forEach((t, i) => {
      const l = document.createElement("label"); l.className = "clause";
      l.innerHTML = `<input type="checkbox" id="cl${i}"><span class="box"></span><span></span>`; l.lastElementChild.textContent = t;
      $("#clauses").appendChild(l);
    });
    // future
    C.future.forEach((f, i) => {
      const d = document.createElement("div"); d.className = "fcard reveal"; d.style.setProperty("--d", (i * .12) + "s");
      d.innerHTML = `<span>${C.t.numbers[i] || i + 1}</span><h3></h3><p></p>`;
      $("h3", d).textContent = f.h; $("p", d).textContent = f.p; $("#fgrid").appendChild(d);
    });
    $("#finalLine").textContent = C.finalLine; $("#sigName").textContent = C.from;

    /* ---- snow ---- */
    const snowC = $("#snow"), sctx = snowC.getContext("2d"); let flakes = [], snowOn = false;
    function sizeSnow() {
      const r = snowC.parentElement.getBoundingClientRect(); if (!r.width) return;
      snowC.width = Math.round(r.width * DPR); snowC.height = Math.round(r.height * DPR); sctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      snowC._w = r.width; snowC._h = r.height;
      flakes = Array.from({ length: reduce ? 30 : 90 }, () => ({ x: rand(0, r.width), y: rand(0, r.height), r: rand(1, 3), v: rand(.3, 1), p: rand(0, 6.28) }));
    }
    function drawSnow() {
      if (!snowOn || !snowC._w) return;
      sctx.clearRect(0, 0, snowC._w, snowC._h); sctx.fillStyle = "#fff"; sctx.globalAlpha = .8;
      for (const f of flakes) {
        f.y += f.v; f.x += Math.sin(f.y / 30 + f.p) * .4;
        if (f.y > snowC._h + 4) { f.y = -4; f.x = rand(0, snowC._w); }
        sctx.beginPath(); sctx.arc(f.x, f.y, f.r, 0, 6.283); sctx.fill();
      }
      sctx.globalAlpha = 1;
    }
    snowHook = drawSnow;

    /* ---- reveal / progress / timeline ---- */
    let finaleSeen = false;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .15 });
    const sectionIO = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.target.id === "distance") snowOn = e.isIntersecting;
      if (e.target.id === "finale") finaleSeen = e.isIntersecting;
    }), { threshold: .1 });
    const tl = $("#timeline");
    function onScroll() {
      const max = document.documentElement.scrollHeight - innerHeight;
      $("#progress i").style.width = (max > 0 ? scrollY / max * 100 : 0) + "%";
      const r = tl.getBoundingClientRect();
      tl.style.setProperty("--p", Math.max(0, Math.min(1, (innerHeight * .7 - r.top) / r.height)).toFixed(3));
    }
    addEventListener("scroll", onScroll, { passive: true });

    /* ---- hero ---- */
    function typeText(el, text, speed) {
      el.textContent = ""; let i = 0;
      const t = setInterval(() => { el.textContent += text[i++]; if (i >= text.length) { clearInterval(t); el.classList.add("done"); } }, speed);
    }
    const bd = new Date(C.dob.y, C.dob.m - 1, C.dob.d);
    function tick() {
      const now = new Date(), ms = now - bd;
      $("#cDays").textContent = Math.floor(ms / 864e5).toLocaleString("en-IN");
      $("#cH").textContent = pad(Math.floor(ms / 36e5) % 24); $("#cM").textContent = pad(Math.floor(ms / 6e4) % 60); $("#cS").textContent = pad(Math.floor(ms / 1e3) % 60);
      const next = new Date(C.dob.y + C.age, C.dob.m - 1, C.dob.d), diff = next - now, el = $("#cdText");
      if (diff > 864e5) el.textContent = fmt(C.t.cd.many, "d", Math.ceil(diff / 864e5));
      else if (diff > 0) el.textContent = C.t.cd.tomorrow;
      else if (diff > -864e5) el.textContent = C.t.cd.today;
      else el.textContent = C.t.cd.after;
      if (C.togetherSince) {
        const days = Math.floor((now - new Date(C.togetherSince)) / 864e5), t = $("#together");
        if (days >= 0) { t.hidden = false; t.textContent = fmt(C.t.together, "d", days.toLocaleString("en-IN")); }
      }
    }
    setInterval(tick, 1000); tick();

    function startPets() {
      const el = $("#petname"), pets = C.pets; if (!pets || !pets.length) return; let i = 0; el.textContent = pets[0];
      setInterval(() => { el.classList.add("swap"); setTimeout(() => { i = (i + 1) % pets.length; el.textContent = pets[i]; el.classList.remove("swap"); }, 400); }, 2600);
    }

    let crownTaps = 0;
    $("#heroCrown").addEventListener("click", (e) => {
      crownTaps++; const [x, y] = centerOf(e.currentTarget);
      if (crownTaps >= 5) { crownTaps = 0; $("#kiss").classList.add("show"); burst(innerWidth / 2, innerHeight / 2, 80, { shapes: ["heart"], speed: 8 }); }
      else burst(x, y, 10, { shapes: ["star", "heart"], speed: 4 });
    });
    $("#kiss").addEventListener("click", () => $("#kiss").classList.remove("show"));

    /* ---- coronation ---- */
    $("#crownBtn").addEventListener("click", () => {
      $("#queenCrown").classList.add("worn"); $("#decrees").classList.add("show"); $("#crownBtn").classList.add("gone");
      setTimeout(() => { const [x, y] = centerOf($("#queenCrown")); burst(x, y, 90, { speed: 7 }); confetti(); }, 750);
    });

    /* ---- pastry corner (the only pastry section) ---- */
    let chips = 0, blown = false, lastMsg = "";
    const chipLines = C.t.chipLines, greedy = C.t.greedy;
    $("#pastry").addEventListener("click", (e) => {
      const p = $("#pastry"); p.classList.remove("jig"); void p.getBoundingClientRect(); p.classList.add("jig");
      chips++; $("#chipCount").textContent = Math.min(chips, 21);
      burst(e.clientX, e.clientY, 9, { shapes: ["chip"], speed: 5, g: .22, angle: -Math.PI / 2, spread: 2.2, size: [8, 14], life: [60, 90] });
      const msg = chips > 21 ? pick(greedy) : chipLines[chips];
      if (msg && msg !== lastMsg) { $("#chipMsg").textContent = msg; lastMsg = msg; }
      if (chips === 21) { confetti(); burst(e.clientX, e.clientY, 60, { speed: 8 }); }
    });
    function blow(e) {
      if (e) e.stopPropagation();
      if (blown) return; blown = true;
      $("#flame").classList.add("out"); $("#blowBtn").hidden = true;
      for (let i = 0; i < 4; i++) {
        const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        c.setAttribute("cx", 160 + rand(-5, 5)); c.setAttribute("cy", 60); c.setAttribute("r", 7); c.setAttribute("fill", "#fff"); c.setAttribute("class", "puff"); c.style.animationDelay = (i * .35) + "s";
        $("#smoke").appendChild(c);
      }
      const [x, y] = centerOf($("#pastry")); burst(x, y - 40, 70, { speed: 8 }); confetti();
      $("#chipMsg").textContent = C.t.blowMsg;
      $("#wishBox").classList.add("show");
      setTimeout(() => $("#wishInput").focus({ preventScroll: true }), 600);
    }
    $("#blowBtn").addEventListener("click", blow); $("#flame").addEventListener("click", blow);
    $("#wishForm").addEventListener("submit", (e) => {
      e.preventDefault(); const v = $("#wishInput").value.trim(); if (!v) return;
      $("#wishForm").hidden = true;
      const d = $("#wishDone"); d.hidden = false; d.textContent = fmt(C.t.wishDone, "v", v);
      const [x, y] = centerOf(d); burst(x, y, 50, { shapes: ["heart", "star"], speed: 6 });
    });

    /* ---- wishlist ---- */
    const ART = {
      travel: `<svg viewBox="0 0 220 110"><path id="tpath" d="M10 90 C60 90 70 30 120 40 S190 20 212 12" fill="none" stroke="#ffd9e3" stroke-width="2.5" stroke-dasharray="6 8" stroke-linecap="round"/><circle cx="26" cy="22" r="9" fill="#fff" opacity=".18"/><circle cx="40" cy="26" r="12" fill="#fff" opacity=".14"/><circle cx="170" cy="86" r="10" fill="#fff" opacity=".14"/><g><path d="M-18 -3 L12 -3 L22 0 L12 3 L-18 3 L-22 10 L-27 10 L-22 0 L-27 -10 L-22 -10 Z" fill="#fff3e6"/><path d="M-4 -3 L-12 -17 L-7 -17 L6 -3 Z M-4 3 L-12 17 L-7 17 L6 3 Z" fill="#ffd9e3"/><animateMotion dur="5s" repeatCount="indefinite" rotate="auto"><mpath href="#tpath"/></animateMotion></g></svg>`,
      pink: `<svg viewBox="0 0 120 150"><defs><linearGradient id="pinkG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9db8"/><stop offset="1" stop-color="#d94f7a"/></linearGradient></defs><path d="M76 24 C104 32 108 74 94 114" fill="none" stroke="#ffc2d1" stroke-width="5" stroke-linecap="round"/><path d="M44 20 Q60 10 76 20 L72 46 Q60 51 48 46 Z" fill="#ff7da0" stroke="#f0c060" stroke-width="1.5"/><rect x="46" y="46" width="28" height="6" rx="2" fill="#f0c060"/><g class="skirt"><path d="M46 52 L74 52 L106 132 Q60 146 14 132 Z" fill="url(#pinkG)"/><path d="M14 132 Q60 146 106 132" fill="none" stroke="#f0c060" stroke-width="5"/><path d="M26 100 Q60 112 94 100" fill="none" stroke="#f0c060" stroke-width="2" stroke-dasharray="3 4"/><g fill="#fff3e6"><circle cx="40" cy="118" r="2.6"/><circle cx="60" cy="124" r="2.6"/><circle cx="80" cy="118" r="2.6"/><circle cx="50" cy="86" r="2.2"/><circle cx="70" cy="86" r="2.2"/></g></g></svg>`,
      choc: `<svg viewBox="0 0 140 110"><g class="bar"><rect x="22" y="14" width="96" height="82" rx="10" fill="#5b2a1a"/><g fill="#7d3d27"><rect x="28" y="20" width="26" height="22" rx="4"/><rect x="57" y="20" width="26" height="22" rx="4"/><rect x="86" y="20" width="26" height="22" rx="4"/><rect x="28" y="46" width="26" height="22" rx="4"/><rect x="57" y="46" width="26" height="22" rx="4"/><rect x="86" y="46" width="26" height="22" rx="4"/></g><path d="M22 72 H118 V86 a10 10 0 0 1 -10 10 H32 a10 10 0 0 1 -10 -10 Z" fill="#f0c060"/><text x="70" y="88" text-anchor="middle" font-family="Dancing Script, cursive" font-weight="700" font-size="13" fill="#5b2a1a">for you</text></g></svg>`
    };
    C.wishes.forEach((w, i) => {
      const d = document.createElement("button"); d.type = "button"; d.className = "wcard reveal w-" + w.id; d.style.setProperty("--d", (i * .12) + "s");
      d.innerHTML = `<span class="w-art" aria-hidden="true">${ART[w.id] || ""}</span><h3></h3><p></p><em class="w-msg"></em><small class="w-tap">tap karo</small>`;
      $("h3", d).textContent = w.h; $("p", d).textContent = w.p; $(".w-msg", d).textContent = w.msg;
      d.addEventListener("click", () => {
        d.classList.remove("go"); void d.offsetWidth; d.classList.add("go", "opened");
        const [x, y] = centerOf($(".w-art", d));
        if (w.id === "choc") {
          for (let k = 0; k < (reduce ? 25 : 80); k++) parts.push({ x: rand(0, W), y: rand(-H * .4, -10), vx: rand(-.6, .6), vy: rand(2, 5), g: .05, drag: .998, s: rand(14, 22), life: 0, max: rand(150, 230), c: "#5b2a1a", shape: "choc", rot: rand(0, 6.28), vr: rand(-.08, .08) });
          burst(x, y, 20, { shapes: ["heart"], speed: 5 });
        } else if (w.id === "pink") {
          burst(x, y, 70, { colors: ["#ff9db8", "#ffc2d1", "#ff5c8a", "#fff3e6", "#f0c060"], shapes: ["heart", "circle", "star"], speed: 7, g: .08 });
        } else {
          burst(x, y, 30, { colors: ["#fff3e6", "#ffd9e3", "#f0c060"], shapes: ["star", "circle"], speed: 5, g: -.01, angle: -Math.PI / 4, spread: 1.6 });
        }
      });
      $("#wgrid").appendChild(d);
    });

    /* ---- letter ---- */
    $("#envelope").addEventListener("click", () => {
      const env = $("#envelope"); if (env.classList.contains("open")) return;
      env.classList.add("open"); $("#envWrap").classList.add("open"); $("#letterWrap").classList.add("open");
      const [x, y] = centerOf(env); burst(x, y, 30, { shapes: ["heart"], speed: 5, g: -.02 });
      setTimeout(() => $("#paper").scrollIntoView({ behavior: "smooth", block: "start" }), 1700);
    });

    /* ---- distance -> home ---- */
    $("#closeGap").addEventListener("click", () => {
      $("#scene").classList.add("home"); $("#closeGap").hidden = true;
      $("#sceneText").textContent = C.t.sceneHome;
      const [x, y] = centerOf($("#scene")); burst(x, y, 80, { shapes: ["heart", "star"], speed: 7 });
    });

    /* ---- scratch cards ---- */
    function initScratch() {
      $$(".scratch").forEach((card) => {
        const cv = $("canvas", card), r = card.getBoundingClientRect(); if (!r.width) return;
        cv.width = Math.round(r.width); cv.height = Math.round(r.height);
        const c = cv.getContext("2d");
        const g = c.createLinearGradient(0, 0, cv.width, cv.height); g.addColorStop(0, "#f7d98a"); g.addColorStop(.5, "#e9b44c"); g.addColorStop(1, "#c98f2c");
        c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height);
        c.fillStyle = "rgba(255,255,255,.18)"; for (let i = 0; i < 60; i++) c.fillRect(rand(0, cv.width), rand(0, cv.height), rand(8, 26), 2);
        c.fillStyle = "#6b3a0e"; c.font = "700 20px Nunito, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText("scratch karo \u{1F60F}", cv.width / 2, cv.height / 2);
        let down = false, moves = 0, done = false;
        const at = (e) => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * cv.width / b.width, (e.clientY - b.top) * cv.height / b.height]; };
        const scratch = (e) => {
          if (!down || done) return; const [x, y] = at(e);
          c.globalCompositeOperation = "destination-out"; c.beginPath(); c.arc(x, y, 22, 0, 6.283); c.fill();
          if (++moves % 6 === 0) {
            const d = c.getImageData(0, 0, cv.width, cv.height).data; let clear = 0, tot = 0;
            for (let i = 3; i < d.length; i += 64) { tot++; if (d[i] < 40) clear++; }
            if (clear / tot > .45) { done = true; card.classList.add("done"); const [cx, cy] = centerOf(card); burst(cx, cy, 24, { shapes: ["heart", "star"], speed: 5 }); }
          }
        };
        cv.addEventListener("pointerdown", (e) => { down = true; cv.setPointerCapture(e.pointerId); scratch(e); });
        cv.addEventListener("pointermove", scratch);
        cv.addEventListener("pointerup", () => { down = false; });
        cv.addEventListener("pointercancel", () => { down = false; });
      });
    }

    /* ---- terms ---- */
    const boxes = $$("#clauses input");
    boxes.forEach((b) => b.addEventListener("change", () => { $("#agree").disabled = !boxes.every((x) => x.checked); }));
    function runaway(btn, area, lines, onMove) {
      let n = 0;
      const flee = (e) => {
        if (e && e.cancelable) e.preventDefault();
        n++; const w = area.clientWidth / 2 - btn.offsetWidth / 2 - 10, h = Math.min(area.clientHeight / 2, 60);
        btn.style.transform = `translate(${rand(-w, w).toFixed(0)}px, ${rand(-h, h).toFixed(0)}px) rotate(${rand(-12, 12).toFixed(0)}deg)`;
        btn.textContent = lines[Math.min(n - 1, lines.length - 1)]; if (onMove) onMove(n);
      };
      btn.addEventListener("pointerenter", flee); btn.addEventListener("pointerdown", flee); btn.addEventListener("click", (e) => e.preventDefault());
    }
    runaway($("#decline"), $("#termsActions"), C.t.declineLines);
    $("#agree").addEventListener("click", () => {
      $("#termsActions").hidden = true; $("#signed").hidden = false;
      const [x, y] = centerOf($("#signed")); burst(x, y, 70, { shapes: ["heart", "star"], speed: 7 });
    });

    /* ---- the question ---- */
    runaway($("#no"), $("#answers"), C.t.noLines, (n) => {
      $("#yes").style.setProperty("--ys", Math.min(1 + n * .12, 1.9));
      $("#askQ").textContent = n < 3 ? C.t.ask : C.t.askPush;
    });
    let fwTimer = null;
    $("#yes").addEventListener("click", () => {
      $("#yes").disabled = true; $("#no").hidden = true;
      $("#askQ").textContent = C.t.askYes;
      const f = $("#finale"); f.hidden = false; sectionIO.observe(f); buildLanterns();
      const [x, y] = centerOf($("#yes")); burst(x, y, 120, { speed: 10 }); confetti();
      setTimeout(() => f.scrollIntoView({ behavior: "smooth" }), 700);
      clearInterval(fwTimer);
      fwTimer = setInterval(() => { if (finaleSeen) firework(rand(W * .12, W * .88), rand(H * .1, H * .5)); }, 650);
    });
    function buildLanterns() {
      const box = $("#lanterns"); if (box.children.length) return;
      for (let i = 0; i < 9; i++) {
        const l = document.createElement("span"); l.className = "lantern"; l.textContent = "♥";
        l.style.left = rand(4, 92) + "%"; l.style.setProperty("--t", rand(11, 18) + "s"); l.style.setProperty("--dl", rand(0, 8) + "s"); l.style.setProperty("--sw", rand(-40, 40) + "px");
        box.appendChild(l);
      }
    }

    return {
      sizeSnow,
      start() {
        $$(".reveal, .rc-row").forEach((n) => io.observe(n));
        sectionIO.observe($("#distance"));
        new ResizeObserver(sizeSnow).observe($("#distance"));
        sizeSnow(); initScratch(); onScroll(); startPets();
        typeText($("#heroLine"), C.t.heroLine, 70);
        setTimeout(confetti, 900);
      }
    };
  }
})();
