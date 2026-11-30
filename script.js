(() => {
  "use strict";
  const C = window.CONFIG;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const pad = (n) => String(n).padStart(2, "0");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js");

  /* ================= canvases: background + particles ================= */
  const bg = $("#bg"), bctx = bg.getContext("2d");
  const fx = $("#fx"), fctx = fx.getContext("2d");
  const snowC = $("#snow"), sctx = snowC.getContext("2d");
  let W = 0, H = 0, DPR = 1, mode = "stars", snowOn = false, flakes = [];

  function sizeSnow() {
    const r = snowC.parentElement.getBoundingClientRect();
    if (!r.width) return;
    snowC.width = Math.round(r.width * DPR); snowC.height = Math.round(r.height * DPR);
    sctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    snowC._w = r.width; snowC._h = r.height;
    flakes = Array.from({ length: reduce ? 30 : 90 }, () => ({ x: rand(0, r.width), y: rand(0, r.height), r: rand(1, 3), v: rand(.3, 1), p: rand(0, 6.28) }));
  }
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    for (const c of [bg, fx]) { c.width = Math.round(W * DPR); c.height = Math.round(H * DPR); c.style.width = W + "px"; c.style.height = H + "px"; }
    bctx.setTransform(DPR, 0, 0, DPR, 0, 0); fctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    sizeSnow();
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
  function drawSnow() {
    if (!snowC._w) return;
    sctx.clearRect(0, 0, snowC._w, snowC._h); sctx.fillStyle = "#fff"; sctx.globalAlpha = .8;
    for (const f of flakes) {
      f.y += f.v; f.x += Math.sin(f.y / 30 + f.p) * .4;
      if (f.y > snowC._h + 4) { f.y = -4; f.x = rand(0, snowC._w); }
      sctx.beginPath(); sctx.arc(f.x, f.y, f.r, 0, 6.283); sctx.fill();
    }
    sctx.globalAlpha = 1;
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
      else if (p.shape === "chip") {
        fctx.fillStyle = "#3a160d"; fctx.beginPath(); fctx.moveTo(0, -p.s * .6); fctx.lineTo(p.s * .55, p.s * .5);
        fctx.quadraticCurveTo(0, p.s * .8, -p.s * .55, p.s * .5); fctx.closePath(); fctx.fill();
      } else { fctx.beginPath(); fctx.arc(0, 0, p.s / 2, 0, 6.283); fctx.fill(); }
      fctx.restore();
    }
    fctx.globalAlpha = 1;
  }
  function loop(t) { drawBg(t); drawFx(); if (snowOn) drawSnow(); requestAnimationFrame(loop); }

  resize();
  petals = Array.from({ length: reduce ? 10 : 26 }, () => newPetal(true));
  requestAnimationFrame(loop);

  const centerOf = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  /* tap anywhere: a few little hearts float up */
  addEventListener("pointerdown", (e) => {
    if (document.body.classList.contains("locked")) return;
    if (e.target.closest("input, canvas.scratch-cv, .vid")) return;
    burst(e.clientX, e.clientY, 4, { shapes: ["heart"], speed: 2.6, g: -.02, size: [5, 9], life: [40, 70], angle: -Math.PI / 2, spread: 1.6 });
  });

  /* ================= music box (Web Audio, no files needed) ================= */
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

  /* ================= passcode gate ================= */
  const gate = $("#gate"), dots = $$("#dots i"), gmsg = $("#gateMsg");
  let entered = "", wrong = 0, unlocked = false;
  const syncDots = () => dots.forEach((d, i) => d.classList.toggle("on", i < entered.length));
  function press(k) {
    if (unlocked) return;
    if (k === "del") { entered = entered.slice(0, -1); syncDots(); return; }
    if (entered.length >= 8) return;
    entered += k; syncDots();
    if (entered.length === 8) setTimeout(check, 220);
  }
  function check() {
    if (entered === C.passcode) return unlock();
    wrong++;
    gate.classList.remove("shake"); void gate.offsetWidth; gate.classList.add("shake");
    gmsg.textContent = C.wrongMessages[(wrong - 1) % C.wrongMessages.length];
    entered = ""; syncDots();
  }
  $$(".keypad button").forEach((b) => b.addEventListener("click", () => press(b.dataset.k)));
  addEventListener("keydown", (e) => {
    if (unlocked) return;
    if (/^\d$/.test(e.key)) press(e.key); else if (e.key === "Backspace") press("del");
  });

  function unlock() {
    unlocked = true; gate.classList.add("open");
    gmsg.textContent = "Welcome home, my Queen \u{1F451}";
    Music.start();
    const [x, y] = centerOf($(".lock"));
    burst(x, y, 90, { speed: 9, g: .1 }); setTimeout(() => burst(x, y, 60, { speed: 7 }), 300);
    setTimeout(() => {
      $("#site").hidden = false; document.body.classList.remove("locked"); window.scrollTo(0, 0);
      mode = "petals"; gate.classList.add("leave"); initAfterShow();
      setTimeout(() => { gate.hidden = true; }, 1100);
    }, 1500);
  }

  /* ================= build content from CONFIG ================= */
  // timeline
  C.memories.forEach((m) => {
    const a = document.createElement("article"); a.className = "tl-item reveal";
    a.innerHTML = `<span class="tl-dot">♥</span><div class="tl-card"><small>${m.date}</small><h3>${m.title}</h3><p>${m.text}</p></div>`;
    $("#timeline").appendChild(a);
  });
  // decrees
  C.decrees.forEach((d, i) => {
    const li = document.createElement("li"); li.className = "decree"; li.style.setProperty("--i", i);
    li.innerHTML = `<b>${d.n}</b><span>${d.t}</span>`; $("#decrees").appendChild(li);
  });
  // portrait
  if (C.portrait) { const im = new Image(); im.src = C.portrait; im.alt = C.name; $(".portrait-in").replaceChildren(im); }
  // polaroids
  (C.photos || []).forEach((p, i) => {
    const f = document.createElement("figure"); f.className = "polaroid"; f.style.setProperty("--r", ((i % 2 ? 1 : -1) * rand(1, 3.2)).toFixed(1) + "deg");
    const im = new Image(); im.src = p.src; im.alt = p.caption || ""; im.loading = "lazy";
    const cap = document.createElement("figcaption"); cap.textContent = p.caption || "";
    f.append(im, cap); $("#polaroids").appendChild(f);
    f.addEventListener("click", () => { const [x, y] = centerOf(f); burst(x, y, 16, { shapes: ["heart"], speed: 4, g: -.03, angle: -Math.PI / 2, spread: 2.4 }); });
  });
  // videos
  (C.videos || []).forEach((v) => {
    const d = document.createElement("div"); d.className = "vid";
    d.innerHTML = `<video playsinline preload="metadata" poster="${v.poster || ""}" src="${v.src}"></video><button class="play" type="button" aria-label="Play clip"><span>▶</span></button><div class="cap"></div>`;
    $(".cap", d).textContent = v.caption || "";
    const vid = $("video", d), btn = $(".play", d);
    const stopOthers = () => $$("#videos video").forEach((o) => { if (o !== vid) { o.pause(); o.parentElement.classList.remove("playing"); } });
    btn.addEventListener("click", () => { stopOthers(); vid.controls = true; vid.play(); d.classList.add("playing"); Music.duck(true); });
    vid.addEventListener("pause", () => { d.classList.remove("playing"); if (!$$("#videos video").some((o) => !o.paused)) Music.duck(false); });
    vid.addEventListener("ended", () => { vid.controls = false; vid.currentTime = 0; });
    $("#videos").appendChild(d);
  });
  if (!(C.photos || []).length) $("#polaroids").hidden = true;
  if (!(C.videos || []).length) { $("#videos").hidden = true; $(".vid-eyebrow").hidden = true; }
  // letter
  C.letter.forEach((t, i) => { const p = document.createElement("p"); p.style.setProperty("--i", i); p.textContent = t; $("#paper").appendChild(p); });
  { const s = document.createElement("p"); s.className = "sign"; s.style.setProperty("--i", C.letter.length); s.textContent = `Forever yours, ${C.from}`; $("#paper").appendChild(s); }
  // report card
  C.report.forEach((r) => {
    const d = document.createElement("div"); d.className = "rc-row" + (r.over ? " over" : "");
    d.innerHTML = `<div class="rc-top"><span>${r.label}</span><b>${r.score}/100</b></div><div class="bar"><i style="--w:${Math.min(r.score, 100)}%"></i></div><p>${r.note}</p>`;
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
    d.innerHTML = `<span>${["one", "two", "three", "four"][i] || i + 1}</span><h3></h3><p></p>`;
    $("h3", d).textContent = f.h; $("p", d).textContent = f.p; $("#fgrid").appendChild(d);
  });
  $("#finalLine").textContent = C.finalLine; $("#sigName").textContent = C.from;

  /* ================= reveal / progress / timeline fill ================= */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .15 });
  const sectionIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.target.id === "distance") snowOn = e.isIntersecting;
    if (e.target.id === "finale") finaleSeen = e.isIntersecting;
  }), { threshold: .1 });
  let finaleSeen = false;
  const tl = $("#timeline");
  function onScroll() {
    const h = document.documentElement; const max = h.scrollHeight - innerHeight;
    $("#progress i").style.width = (max > 0 ? scrollY / max * 100 : 0) + "%";
    const r = tl.getBoundingClientRect();
    tl.style.setProperty("--p", Math.max(0, Math.min(1, (innerHeight * .7 - r.top) / r.height)).toFixed(3));
  }
  addEventListener("scroll", onScroll, { passive: true });

  /* ================= hero ================= */
  function typeText(el, text, speed) {
    el.textContent = ""; let i = 0;
    const t = setInterval(() => { el.textContent += text[i++]; if (i >= text.length) { clearInterval(t); el.classList.add("done"); } }, speed);
  }
  const bd = new Date(C.birthday.y, C.birthday.m - 1, C.birthday.d);
  function tick() {
    const now = new Date(), ms = now - bd;
    $("#cDays").textContent = Math.floor(ms / 864e5).toLocaleString("en-IN");
    $("#cH").textContent = pad(Math.floor(ms / 36e5) % 24); $("#cM").textContent = pad(Math.floor(ms / 6e4) % 60); $("#cS").textContent = pad(Math.floor(ms / 1e3) % 60);
    const next = new Date(C.birthday.y + 21, C.birthday.m - 1, C.birthday.d), diff = next - now, el = $("#cdText");
    if (diff > 864e5) { const d = Math.ceil(diff / 864e5); el.textContent = `${d} sleeps until the Queen officially turns 21. I'm counting every one.`; }
    else if (diff > 0) el.textContent = "Tomorrow the Queen turns 21. Rest well, birthday girl.";
    else if (diff > -864e5) el.textContent = "It's today. Happy birthday, my Queen.";
    else el.textContent = "You're 21 and still unfairly gorgeous.";
    if (C.togetherSince) {
      const days = Math.floor((now - new Date(C.togetherSince)) / 864e5), t = $("#together");
      if (days >= 0) { t.hidden = false; t.textContent = `${days.toLocaleString("en-IN")} days of being yours, and I'd do every one again.`; }
    }
  }
  setInterval(tick, 1000); tick();

  let crownTaps = 0;
  $("#heroCrown").addEventListener("click", (e) => {
    crownTaps++; const [x, y] = centerOf(e.currentTarget);
    if (crownTaps >= 5) { crownTaps = 0; $("#kiss").classList.add("show"); burst(innerWidth / 2, innerHeight / 2, 80, { shapes: ["heart"], speed: 8 }); }
    else burst(x, y, 10, { shapes: ["star", "heart"], speed: 4 });
  });
  $("#kiss").addEventListener("click", () => $("#kiss").classList.remove("show"));

  /* ================= coronation ================= */
  $("#crownBtn").addEventListener("click", () => {
    $("#queenCrown").classList.add("worn"); $("#decrees").classList.add("show"); $("#crownBtn").classList.add("gone");
    setTimeout(() => { const [x, y] = centerOf($("#queenCrown")); burst(x, y, 90, { speed: 7 }); confetti(); }, 750);
  });

  /* ================= pastry + candle ================= */
  let chips = 0, blown = false, lastMsg = "";
  const chipLines = { 1: "First chip! The Queen has excellent taste.", 3: "Careful. That's technically my share.", 7: "Seven! Lucky number, lucky me.", 11: "Eleven chips. You are unstoppable and I am unbothered.", 15: "Fifteen. I'm starting to fear for the pastry.", 18: "Almost there, greedy Queen. Don't stop now.", 21: "21 chips for 21 years. You've earned every single one." };
  const greedy = ["Okay, greedy Queen. Fine. Take more.", "I'd say stop, but who am I to argue with royalty?", "The pastry has filed a complaint. I rejected it.", "At this point the chips are paying YOU rent."];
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
    $("#chipMsg").textContent = "Wish time. Make it a good one. Make it about us.";
    $("#wishBox").classList.add("show");
    setTimeout(() => $("#wishInput").focus({ preventScroll: true }), 600);
  }
  $("#blowBtn").addEventListener("click", blow); $("#flame").addEventListener("click", blow);
  $("#wishForm").addEventListener("submit", (e) => {
    e.preventDefault(); const v = $("#wishInput").value.trim(); if (!v) return;
    $("#wishForm").hidden = true;
    const d = $("#wishDone"); d.hidden = false;
    d.textContent = `“${v}”  Sealed with a kiss. I'm already working on it. (If it's pastry, that's easy.)`;
    const [x, y] = centerOf(d); burst(x, y, 50, { shapes: ["heart", "star"], speed: 6 });
  });

  /* ================= letter ================= */
  $("#envelope").addEventListener("click", () => {
    const env = $("#envelope"); if (env.classList.contains("open")) return;
    env.classList.add("open"); $("#envWrap").classList.add("open"); $("#letterWrap").classList.add("open");
    const [x, y] = centerOf(env); burst(x, y, 30, { shapes: ["heart"], speed: 5, g: -.02 });
    setTimeout(() => $("#letterWrap").scrollIntoView({ behavior: "smooth", block: "center" }), 1700);
  });

  /* ================= distance -> home ================= */
  $("#closeGap").addEventListener("click", () => {
    $("#scene").classList.add("home"); $("#closeGap").hidden = true;
    $("#sceneText").textContent = "One day soon there's no line to follow. Just a door, a light left on, and you walking in.";
    const [x, y] = centerOf($("#scene")); burst(x, y, 80, { shapes: ["heart", "star"], speed: 7 });
  });

  /* ================= report-card bars: use .in on rows ================= */
  /* (rows are not .reveal, so observe them separately) */
  function observeRows() { $$(".rc-row").forEach((r) => io.observe(r)); }

  /* ================= scratch cards ================= */
  function initScratch() {
    $$(".scratch").forEach((card) => {
      const cv = $("canvas", card), r = card.getBoundingClientRect(); if (!r.width) return;
      cv.width = Math.round(r.width); cv.height = Math.round(r.height);
      const c = cv.getContext("2d");
      const g = c.createLinearGradient(0, 0, cv.width, cv.height); g.addColorStop(0, "#f7d98a"); g.addColorStop(.5, "#e9b44c"); g.addColorStop(1, "#c98f2c");
      c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height);
      c.fillStyle = "rgba(255,255,255,.18)"; for (let i = 0; i < 60; i++) c.fillRect(rand(0, cv.width), rand(0, cv.height), rand(8, 26), 2);
      c.fillStyle = "#6b3a0e"; c.font = "700 20px Nunito, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("scratch me \u{1F60F}", cv.width / 2, cv.height / 2);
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

  /* ================= terms ================= */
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
  runaway($("#decline"), $("#termsActions"), ["Nice try", "Too slow", "Not an option", "Still no", "Give up, Queen", "Ha. No."]);
  $("#agree").addEventListener("click", () => {
    $("#termsActions").hidden = true; $("#signed").hidden = false;
    const [x, y] = centerOf($("#signed")); burst(x, y, 70, { shapes: ["heart", "star"], speed: 7 });
  });

  /* ================= the question ================= */
  runaway($("#no"), $("#answers"), ["Are you sure?", "Think again, Queen", "Wrong button", "Tap the other one", "It's right there ->", "Okay that one's cute but no"], (n) => {
    $("#yes").parentElement.style.setProperty("--ys", Math.min(1 + n * .12, 1.9)); $("#yes").style.setProperty("--ys", Math.min(1 + n * .12, 1.9));
    $("#askQ").textContent = n < 3 ? "Manisha, will you keep choosing me, forever?" : "There's only one right answer, my Queen.";
  });
  let fwTimer = null;
  $("#yes").addEventListener("click", () => {
    $("#yes").disabled = true; $("#no").hidden = true;
    $("#askQ").textContent = "She said yes. I'm the luckiest.";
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

  /* ================= after the site is shown ================= */
  function initAfterShow() {
    $$(".reveal").forEach((n) => io.observe(n)); observeRows();
    sectionIO.observe($("#distance"));
    new ResizeObserver(sizeSnow).observe($("#distance"));
    sizeSnow(); initScratch(); onScroll();
    typeText($("#heroLine"), "Happy 21st Birthday, my Queen", 70);
    setTimeout(confetti, 900);
  }
})();
