"use strict";
// ===== Rumjagt – Stav Rigtigt =====
const $ = (id) => document.getElementById(id);
const cv = $("cv"), ctx = cv.getContext("2d");
const rand = (a, b) => a + Math.random() * (b - a);
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const label = (e) => (e === "" ? "ingen" : "-" + e);

// ---------- Gemte data ----------
const SAVE_KEY = "rumjagt-v1";
const FALL_SPEED_PRESETS = [
  { id: "slow", label: "langsom", mult: 0.8 },
  { id: "normal", label: "normal", mult: 1 },
  { id: "fast", label: "hurtig", mult: 1.25 },
];
const save = Object.assign({ unlocked: 0, stars: {}, sound: true, voice: true, fallSpeed: "normal" }, JSON.parse(localStorage.getItem(SAVE_KEY) || "{}"));
const persist = () => localStorage.setItem(SAVE_KEY, JSON.stringify(save));
if (!FALL_SPEED_PRESETS.some((p) => p.id === save.fallSpeed)) save.fallSpeed = "normal";
const getFallSpeedPreset = () => FALL_SPEED_PRESETS.find((p) => p.id === save.fallSpeed) || FALL_SPEED_PRESETS[1];

// ---------- Lyd (syntetiseret, ingen filer) ----------
let ac = null;
function audio() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } }
  if (ac && ac.state === "suspended") ac.resume();
  return ac;
}
function tone(freq, dur, type = "square", vol = 0.08, slideTo = null, delay = 0) {
  if (!save.sound || !audio()) return;
  const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol = 0.25, delay = 0) {
  if (!save.sound || !audio()) return;
  const t = ac.currentTime + delay, len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
  const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
  f.type = "lowpass"; f.frequency.value = 1200;
  s.buffer = buf; g.gain.value = vol; s.connect(f).connect(g).connect(ac.destination); s.start(t);
}
const sfx = {
  laser: () => tone(1200, 0.12, "square", 0.05, 300),
  boom: () => { noise(0.5, 0.35); tone(160, 0.4, "sine", 0.2, 40); },
  good: () => [523, 659, 784].forEach((f, i) => tone(f, 0.15, "triangle", 0.12, null, i * 0.07)),
  bad: () => { tone(200, 0.35, "sawtooth", 0.1, 80); noise(0.25, 0.2); },
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.2, "triangle", 0.13, null, i * 0.12)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, "triangle", 0.12, null, i * 0.18)),
  click: () => tone(660, 0.06, "triangle", 0.08),
};

// ---------- Oplæsning (dansk stemme) ----------
let daVoice = null;
function pickVoice() {
  const vs = window.speechSynthesis ? speechSynthesis.getVoices() : [];
  daVoice = vs.find((v) => /^da/i.test(v.lang)) || null;
}
if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function speak(text) {
  if (!save.voice || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/<[^>]+>/g, ""));
  u.lang = "da-DK"; if (daVoice) u.voice = daVoice; u.rate = 0.9;
  speechSynthesis.speak(u);
}

// ---------- Skærmstørrelse ----------
let W = 0, H = 0, DPR = 1, safeBottom = 0, playTop = 140;
const probe = document.createElement("div");
probe.style.cssText = "position:fixed;bottom:0;height:0;padding-bottom:env(safe-area-inset-bottom);visibility:hidden";
document.body.appendChild(probe);
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  cv.width = W * DPR; cv.height = H * DPR;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  safeBottom = probe.offsetHeight || 0;
  ship.y = H - safeBottom - Math.max(70, H * 0.09);
  ship.x = Math.min(Math.max(ship.x || W / 2, 60), W - 60); ship.tx = ship.x;
  measureTop();
  initStars();
}
function measureTop() {
  const hud = $("hud");
  playTop = hud.classList.contains("hidden") ? 0 : hud.getBoundingClientRect().bottom + 4;
}

// ---------- Baggrund ----------
let stars = [];
function initStars() {
  stars = [];
  const n = Math.floor((W * H) / 5000);
  for (let i = 0; i < n; i++) stars.push({ x: rand(0, W), y: rand(0, H), z: Math.random() });
}
function drawBackground(dt) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#0b0f2e"); g.addColorStop(0.6, "#16124a"); g.addColorStop(1, "#2a0f4a");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // tåge
  ctx.globalAlpha = 0.18;
  const n1 = ctx.createRadialGradient(W * 0.2, H * 0.35, 0, W * 0.2, H * 0.35, W * 0.4);
  n1.addColorStop(0, "#4fe3ff"); n1.addColorStop(1, "transparent");
  ctx.fillStyle = n1; ctx.fillRect(0, 0, W, H);
  const n2 = ctx.createRadialGradient(W * 0.85, H * 0.7, 0, W * 0.85, H * 0.7, W * 0.35);
  n2.addColorStop(0, "#ff4fd8"); n2.addColorStop(1, "transparent");
  ctx.fillStyle = n2; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#fff";
  for (const s of stars) {
    s.y += (20 + s.z * 120) * dt;
    if (s.y > H) { s.y = -2; s.x = rand(0, W); }
    ctx.globalAlpha = 0.3 + s.z * 0.7;
    ctx.fillRect(s.x, s.y, 1 + s.z * 2, 1 + s.z * 2);
  }
  ctx.globalAlpha = 1;
}

// ---------- Spillets tilstand ----------
const ship = { x: 0, y: 0, tx: 0, angle: 0, flash: 0, cooldown: 0 };
let mode = "menu"; // menu | play | resolve | overlay
let level = null, levelIndex = 0, queue = [], item = null, meteors = [], bolts = [], parts = [], floats = [];
let hearts = 5, score = 0, combo = 0, correct = 0, needed = 10, shake = 0, resolveTimer = 0, boss = null, time = 0;
const MAX_HEARTS = 5;

function buildQueue() {
  if (level.boss) {
    const all = [];
    LEVELS.forEach((L) => L.items && L.items.forEach((it) => all.push({ it, options: L.options })));
    return shuffle(all);
  }
  return shuffle(level.items.map((it) => ({ it, options: level.options })));
}

function startLevel(i) {
  levelIndex = i; level = LEVELS[i];
  queue = buildQueue(); hearts = MAX_HEARTS; score = 0; combo = 0; correct = 0;
  needed = level.boss ? 12 : 10;
  boss = level.boss ? { hp: needed, max: needed, x: W / 2, flash: 0, dead: false } : null;
  meteors = []; bolts = []; parts = []; floats = [];
  show(null); $("hud").classList.remove("hidden");
  updateHud(); newWave();
}

function newWave() {
  if (!queue.length) queue = buildQueue();
  const q = queue.shift();
  item = { pre: q.it[0], stem: q.it[1], answer: q.it[2], post: q.it[3], options: q.options };
  renderSentence(false);
  requestAnimationFrame(measureTop);
  measureTop();
  let opts = shuffle(item.options.filter((o) => o !== item.answer)).slice(0, 3);
  opts = shuffle([item.answer, ...opts]);
  const n = opts.length, margin = Math.max(30, W * 0.05), lw = (W - margin * 2) / n;
  const r = Math.min(lw * 0.36, H * 0.085, 78);
  const secs = level.boss ? 7.5 : Math.max(7, 11 - levelIndex * 0.6);
  const top = level.boss ? playTop + 95 : playTop;
  const speed = ((ship.y - top) / secs) * getFallSpeedPreset().mult;
  meteors = opts.map((o, i) => ({
    x: margin + lw * (i + 0.5) + rand(-lw * 0.08, lw * 0.08),
    y: top - r * 0.4 - rand(0, r * 1.6),
    r, ending: o, correct: o === item.answer,
    vy: speed * rand(0.92, 1.08), rot: rand(0, 6.28), spin: rand(-0.8, 0.8),
    shape: Array.from({ length: 11 }, () => rand(0.82, 1.08)),
    craters: Array.from({ length: 3 }, () => [rand(-0.45, 0.45), rand(-0.45, 0.45), rand(0.1, 0.2)]),
    alive: true, fade: 1, hit: 0,
  }));
  mode = "play";
}

function fullSentence(html) {
  const w = item.stem + item.answer;
  return item.pre + (html ? "<b>" + w + "</b>" : w) + item.post;
}
function renderSentence(done) {
  const el = $("sentence");
  if (done) { el.innerHTML = fullSentence(true); el.classList.add("flash"); }
  else {
    el.classList.remove("flash");
    el.innerHTML = item.pre + `<span class="stem">${item.stem}</span><span class="blank">?</span>` + item.post;
  }
}

function updateHud() {
  $("hearts").innerHTML = "♥".repeat(hearts) + `<span class="off">${"♥".repeat(MAX_HEARTS - hearts)}</span>`;
  $("score").textContent = score;
  $("progressFill").style.width = (100 * correct) / needed + "%";
  const words = ["", "", "FEDT!", "SEJT!", "MEGA!", "EPISK!", "LEGENDARISK!"];
  $("combo").textContent = combo >= 2 ? `${words[Math.min(combo, 6)]}  x${Math.min(combo, 5)}` : "";
}

// ---------- Skud og træffere ----------
function fire(tx, ty) {
  if (mode !== "play" || ship.cooldown > 0) return;
  ship.cooldown = 0.22;
  const sx = ship.x, sy = ship.y - 34;
  let dx = tx - sx, dy = ty - sy;
  if (dy > -20) dy = -20;
  const len = Math.hypot(dx, dy);
  ship.angle = Math.atan2(dx, -dy);
  bolts.push({ x: sx, y: sy, vx: (dx / len) * 1500, vy: (dy / len) * 1500 });
  sfx.laser();
}

function explode(x, y, colors, n, power) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, 6.28), v = rand(0.2, 1) * power;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.4, 1), max: 1, c: colors[i % colors.length], s: rand(2, 6) });
  }
}
function floatText(x, y, text, c) { floats.push({ x, y, text, c, life: 1.2 }); }

function hitMeteor(m) {
  if (m.correct) {
    m.alive = false;
    combo++; correct++;
    const mult = Math.min(combo, 5), pts = 100 * mult;
    score += pts;
    explode(m.x, m.y, ["#ffd54f", "#ff8f1f", "#fff", "#4fe3ff"], 60, 520);
    floatText(m.x, m.y, "+" + pts, "#ffd54f");
    shake = 10; sfx.boom(); sfx.good();
    if (boss) { boss.hp--; boss.flash = 0.4; bolts.push({ x: m.x, y: m.y, vx: (boss.x - m.x) * 3, vy: (playTop + 60 - m.y) * 3, boss: true }); }
    meteors.forEach((o) => { if (o !== m) o.alive = false, explode(o.x, o.y, ["#888", "#bbb"], 14, 160); });
    renderSentence(true);
    speak(fullSentence(false));
    updateHud();
    mode = "resolve"; resolveTimer = 1.5;
  } else {
    m.alive = false; m.hit = 1;
    explode(m.x, m.y, ["#ff5a6a", "#ff9aa4", "#fff"], 30, 300);
    floatText(m.x, m.y, "-" + (m.ending || "ingen") + " ✗", "#ff5a6a");
    mistake("UPS!", `Du skød <b class="bad">${label(m.ending)}</b> → "${item.stem + m.ending}". Det rigtige er <b>${label(item.answer)}</b> → "${item.stem + item.answer}".`);
  }
}

function mistake(kicker, why) {
  hearts--; combo = 0; shake = 18; ship.flash = 0.6; sfx.bad();
  queue.splice(Math.min(3, queue.length), 0, { it: [item.pre, item.stem, item.answer, item.post], options: item.options }); // øv igen snart
  updateHud();
  mode = "overlay";
  setTimeout(() => {
    $("oopsKicker").textContent = kicker;
    $("oopsSentence").innerHTML = fullSentence(true);
    $("oopsWhy").innerHTML = why + (level.tip ? "<br><br>Huskeregel: " + level.tip : "");
    show("oops");
    speak("Det hedder: " + fullSentence(false));
  }, 450);
}

// ---------- Opdatering ----------
function update(dt) {
  time += dt;
  ship.cooldown = Math.max(0, ship.cooldown - dt);
  ship.flash = Math.max(0, ship.flash - dt);
  ship.x += (ship.tx - ship.x) * Math.min(1, dt * 12);
  ship.angle *= Math.pow(0.02, dt);
  shake = Math.max(0, shake - dt * 40);
  if (keys.left) ship.tx = Math.max(50, ship.tx - 700 * dt);
  if (keys.right) ship.tx = Math.min(W - 50, ship.tx + 700 * dt);

  if (mode === "play") {
    for (const m of meteors) {
      if (!m.alive) continue;
      m.y += m.vy * dt; m.rot += m.spin * dt;
      if (m.correct && m.y > ship.y - 20) {
        m.alive = false;
        explode(m.x, m.y, ["#ffd54f", "#fff"], 20, 200);
        meteors.forEach((o) => (o.alive = false));
        mistake("DEN SLAP FORBI!", `Den rigtige meteor var <b>${label(item.answer)}</b>. Skyd den, før den når raketten.`);
        break;
      }
    }
  }
  if (mode === "resolve") {
    resolveTimer -= dt;
    if (resolveTimer <= 0) {
      if (correct >= needed) finishLevel(true);
      else newWave();
    }
  }
  for (const b of bolts) {
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.boss) { if (b.y < playTop + 70) b.dead = true; continue; }
    if (mode === "play") for (const m of meteors) {
      if (m.alive && Math.hypot(b.x - m.x, b.y - m.y) < m.r) { b.dead = true; hitMeteor(m); break; }
    }
    if (b.y < playTop - 20 || b.x < -20 || b.x > W + 20) b.dead = true;
  }
  bolts = bolts.filter((b) => !b.dead);
  for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.97; p.vy *= 0.97; p.life -= dt; }
  parts = parts.filter((p) => p.life > 0);
  for (const f of floats) { f.y -= 60 * dt; f.life -= dt; }
  floats = floats.filter((f) => f.life > 0);
  if (boss) { boss.flash = Math.max(0, boss.flash - dt); boss.x = W / 2 + Math.sin(time * 0.7) * W * 0.25; }
}

// ---------- Tegning ----------
function drawMeteor(m) {
  ctx.save(); ctx.translate(m.x, m.y);
  ctx.save(); ctx.rotate(m.rot);
  ctx.beginPath();
  m.shape.forEach((k, i) => { const a = (i / m.shape.length) * Math.PI * 2; ctx.lineTo(Math.cos(a) * m.r * k, Math.sin(a) * m.r * k); });
  ctx.closePath();
  const g = ctx.createRadialGradient(-m.r * 0.3, -m.r * 0.3, m.r * 0.1, 0, 0, m.r);
  g.addColorStop(0, "#b08a6a"); g.addColorStop(1, "#4a3428");
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = "#ffb45a"; ctx.shadowColor = "#ff8f1f"; ctx.shadowBlur = 18; ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#00000033";
  for (const [cx, cy, cr] of m.craters) { ctx.beginPath(); ctx.arc(cx * m.r, cy * m.r, cr * m.r, 0, 6.28); ctx.fill(); }
  ctx.restore();
  const txt = label(m.ending);
  let fs = m.r * 0.62; ctx.font = `900 ${fs}px "Avenir Next","Trebuchet MS",sans-serif`;
  const w = ctx.measureText(txt).width; if (w > m.r * 1.7) { fs *= (m.r * 1.7) / w; ctx.font = `900 ${fs}px "Avenir Next","Trebuchet MS",sans-serif`; }
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.lineWidth = 7; ctx.strokeStyle = "#1a0f2e"; ctx.strokeText(txt, 0, 2);
  ctx.fillStyle = "#fff"; ctx.fillText(txt, 0, 2);
  ctx.restore();
}

function drawShip() {
  const s = Math.min(1.5, Math.max(0.9, Math.min(W, H) / 650));
  ctx.save(); ctx.translate(ship.x, ship.y); ctx.scale(s, s);
  ctx.rotate(ship.angle * 0.5);
  // flamme
  const fl = 22 + Math.sin(time * 40) * 6;
  const fg = ctx.createLinearGradient(0, 26, 0, 26 + fl);
  fg.addColorStop(0, "#fff"); fg.addColorStop(0.3, "#ffd54f"); fg.addColorStop(1, "#ff3d0000");
  ctx.fillStyle = fg;
  ctx.beginPath(); ctx.moveTo(-12, 24); ctx.lineTo(0, 26 + fl + 10); ctx.lineTo(12, 24); ctx.fill();
  // vinger
  ctx.fillStyle = "#e0384f";
  ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-40, 28); ctx.lineTo(-14, 22); ctx.fill();
  ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(40, 28); ctx.lineTo(14, 22); ctx.fill();
  // krop
  const bg = ctx.createLinearGradient(-18, 0, 18, 0);
  bg.addColorStop(0, "#9fb4d8"); bg.addColorStop(0.5, "#ffffff"); bg.addColorStop(1, "#7f93b8");
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.moveTo(0, -46); ctx.bezierCurveTo(22, -24, 18, 10, 14, 26); ctx.lineTo(-14, 26); ctx.bezierCurveTo(-18, 10, -22, -24, 0, -46); ctx.fill();
  // næse
  ctx.fillStyle = "#e0384f";
  ctx.beginPath(); ctx.moveTo(0, -46); ctx.bezierCurveTo(10, -36, 13, -30, 14, -26); ctx.lineTo(-14, -26); ctx.bezierCurveTo(-13, -30, -10, -36, 0, -46); ctx.fill();
  // cockpit
  ctx.fillStyle = "#4fe3ff"; ctx.shadowColor = "#4fe3ff"; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(0, -8, 8, 0, 6.28); ctx.fill(); ctx.shadowBlur = 0;
  if (ship.flash > 0) {
    ctx.globalAlpha = ship.flash; ctx.strokeStyle = "#ff5a6a"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, -6, 56, 0, 6.28); ctx.stroke(); ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawBoss() {
  const y = playTop + 50, x = boss.x;
  ctx.save(); ctx.translate(x, y);
  if (boss.flash > 0) ctx.filter = "brightness(2)";
  ctx.fillStyle = "#7a3cff"; ctx.shadowColor = "#ff4fd8"; ctx.shadowBlur = 30;
  ctx.beginPath(); ctx.ellipse(0, 0, 110, 30, 0, 0, 6.28); ctx.fill();
  ctx.shadowBlur = 0; ctx.fillStyle = "#4fe3ffaa";
  ctx.beginPath(); ctx.ellipse(0, -18, 46, 32, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#5be37a"; ctx.beginPath(); ctx.arc(0, -26, 14, 0, 6.28); ctx.fill();
  ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(-5, -28, 3.5, 0, 6.28); ctx.arc(5, -28, 3.5, 0, 6.28); ctx.fill();
  for (let i = -3; i <= 3; i++) { ctx.fillStyle = (Math.floor(time * 6) + i) % 2 ? "#ffd54f" : "#ff4fd8"; ctx.beginPath(); ctx.arc(i * 28, 8, 6, 0, 6.28); ctx.fill(); }
  ctx.filter = "none";
  ctx.fillStyle = "#ffffff33"; ctx.fillRect(-100, 40, 200, 12);
  ctx.fillStyle = "#ff4f6d"; ctx.fillRect(-100, 40, (200 * boss.hp) / boss.max, 12);
  ctx.restore();
}

function draw(dt) {
  ctx.save();
  if (shake > 0) ctx.translate(rand(-shake, shake), rand(-shake, shake));
  drawBackground(dt);
  if (mode === "menu") { ship.tx = W / 2 + Math.sin(time * 0.8) * W * 0.3; }
  if (mode !== "menu" && level) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, playTop, W, H); ctx.clip();
    if (boss && boss.hp > 0) drawBoss();
    for (const m of meteors) if (m.alive) drawMeteor(m);
    ctx.restore();
    // laser
    ctx.lineCap = "round";
    for (const b of bolts) {
      ctx.strokeStyle = b.boss ? "#ff4fd8" : "#4fe3ff"; ctx.lineWidth = 6; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx * 0.02, b.y - b.vy * 0.02); ctx.stroke();
    }
    ctx.shadowBlur = 0;
    // farezone
    ctx.strokeStyle = "#ff5a6a44"; ctx.setLineDash([12, 12]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, ship.y - 20); ctx.lineTo(W, ship.y - 20); ctx.stroke(); ctx.setLineDash([]);
    drawShip();
  } else if (mode === "menu") { ship.angle = Math.sin(time * 0.8) * 0.4; drawShip(); }
  for (const p of parts) { ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.c; ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); }
  ctx.globalAlpha = 1;
  ctx.textAlign = "center"; ctx.font = '900 34px "Avenir Next","Trebuchet MS",sans-serif';
  for (const f of floats) { ctx.globalAlpha = Math.min(1, f.life); ctx.fillStyle = f.c; ctx.fillText(f.text, f.x, f.y); }
  ctx.globalAlpha = 1;
  ctx.restore();
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (mode !== "overlay" && mode !== "paused") update(dt);
  draw(mode === "overlay" || mode === "paused" ? 0 : dt);
  requestAnimationFrame(loop);
}

// ---------- Input ----------
let dragging = false;
cv.addEventListener("pointerdown", (e) => {
  audio();
  if (mode !== "play" && mode !== "resolve") return;
  if (e.clientY > ship.y - 70 && Math.abs(e.clientX - ship.x) < 110) { dragging = true; ship.tx = e.clientX; return; }
  fire(e.clientX, e.clientY);
});
cv.addEventListener("pointermove", (e) => { if (dragging) ship.tx = Math.min(Math.max(e.clientX, 50), W - 50); });
addEventListener("pointerup", () => (dragging = false));
addEventListener("pointercancel", () => (dragging = false));
const keys = { left: false, right: false };
addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") keys.left = true;
  if (e.key === "ArrowRight") keys.right = true;
  if (e.key === " ") fire(ship.x, 0);
});
addEventListener("keyup", (e) => { if (e.key === "ArrowLeft") keys.left = false; if (e.key === "ArrowRight") keys.right = false; });

// ---------- Skærme ----------
const SCREENS = ["menu", "map", "brief", "oops", "pause", "done", "help"];
function show(id) { SCREENS.forEach((s) => $(s).classList.toggle("hidden", s !== id)); }
function toMenu() {
  mode = "menu"; level = null; $("hud").classList.add("hidden"); measureTop();
  const done = Object.keys(save.stars).length;
  $("rank").textContent = "Rang: " + RANKS[Math.min(done, RANKS.length - 1)];
  show("menu");
}
function toMap() {
  mode = "menu"; level = null; $("hud").classList.add("hidden"); measureTop();
  const box = $("planets"); box.innerHTML = "";
  LEVELS.forEach((L, i) => {
    const locked = i > save.unlocked, st = save.stars[L.id] || 0;
    const b = document.createElement("button");
    b.className = "planet" + (locked ? " locked" : "");
    b.style.setProperty("--pc", L.planet);
    b.innerHTML = `<div class="ball">${locked ? "🔒" : i + 1}</div><div class="name">${L.title}</div><div class="pst">${locked ? "" : "★".repeat(st) + "☆".repeat(3 - st)}</div>`;
    b.onclick = () => { sfx.click(); if (locked) { b.animate([{ transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "none" }], 250); return; } toBrief(i); };
    box.appendChild(b);
  });
  show("map");
}
function toBrief(i) {
  const L = LEVELS[i]; levelIndex = i;
  $("briefTitle").textContent = `Planet ${i + 1}: ${L.title}`;
  $("briefRule").innerHTML = L.rule;
  $("briefEx").innerHTML = L.examples.map((x) => `<li>${x}</li>`).join("");
  $("briefTip").textContent = "Tip: " + L.tip;
  show("brief");
}
function finishLevel(won) {
  mode = "overlay";
  if (won) {
    const st = hearts >= 5 ? 3 : hearts >= 3 ? 2 : 1;
    save.stars[level.id] = Math.max(save.stars[level.id] || 0, st);
    save.unlocked = Math.max(save.unlocked, Math.min(levelIndex + 1, LEVELS.length - 1));
    persist(); sfx.win();
    if (boss) { explode(boss.x, playTop + 50, ["#ff4fd8", "#ffd54f", "#4fe3ff", "#fff"], 160, 800); shake = 25; sfx.boom(); }
    $("doneKicker").textContent = "MISSION FULDFØRT";
    $("doneTitle").textContent = boss ? "Du besejrede Rum-bossen!" : `${level.title} klaret!`;
    $("doneStars").innerHTML = "★".repeat(st) + `<span class="off">${"★".repeat(3 - st)}</span>`;
    $("doneText").textContent = `Point: ${score}` + (st < 3 ? " · Klar banen uden fejl for 3 stjerner." : " · Perfekt!");
    $("doneNext").classList.toggle("hidden", levelIndex >= LEVELS.length - 1);
    speak(boss ? "Fantastisk! Du besejrede rum-bossen!" : "Godt klaret!");
  } else {
    sfx.lose();
    $("doneKicker").textContent = "RAKETTEN ER RAMT";
    $("doneTitle").textContent = "Prøv igen, pilot!";
    $("doneStars").innerHTML = "";
    $("doneText").textContent = `Du ramte ${correct} af ${needed}. Læs huskereglen og prøv igen.`;
    $("doneNext").classList.add("hidden");
  }
  setTimeout(() => show("done"), won && boss ? 1200 : 300);
}

$("playBtn").onclick = () => { audio(); sfx.click(); toMap(); };
$("mapBack").onclick = () => { sfx.click(); toMenu(); };
$("helpBtn").onclick = () => { sfx.click(); show("help"); };
$("helpBack").onclick = () => { sfx.click(); toMenu(); };
$("briefBack").onclick = () => { sfx.click(); toMap(); };
$("briefGo").onclick = () => { audio(); sfx.click(); startLevel(levelIndex); };
$("oopsGo").onclick = () => {
  sfx.click(); if (window.speechSynthesis) speechSynthesis.cancel();
  if (hearts <= 0) { show(null); finishLevel(false); } else { show(null); newWave(); }
};
$("pauseBtn").onclick = () => { if (mode !== "play" && mode !== "resolve") return; sfx.click(); pausedFrom = mode; mode = "paused"; show("pause"); };
let pausedFrom = "play";
$("resumeBtn").onclick = () => { sfx.click(); show(null); mode = pausedFrom; };
$("quitBtn").onclick = () => { sfx.click(); toMap(); };
$("doneNext").onclick = () => { sfx.click(); toBrief(levelIndex + 1); };
$("doneRetry").onclick = () => { sfx.click(); startLevel(levelIndex); };
$("doneMap").onclick = () => { sfx.click(); toMap(); };
function refreshToggles() {
  $("soundBtn").textContent = "Lyd: " + (save.sound ? "til" : "fra");
  $("voiceBtn").textContent = "Oplæsning: " + (save.voice ? "til" : "fra");
  const speedText = "Hastighed: " + getFallSpeedPreset().label;
  $("speedBtn").textContent = speedText;
  const pauseSpeedBtn = $("speedPauseBtn");
  if (pauseSpeedBtn) pauseSpeedBtn.textContent = speedText;
}
function cycleFallSpeed() {
  const i = FALL_SPEED_PRESETS.findIndex((p) => p.id === save.fallSpeed);
  save.fallSpeed = FALL_SPEED_PRESETS[(i + 1) % FALL_SPEED_PRESETS.length].id;
  persist();
  refreshToggles();
  sfx.click();
}
$("soundBtn").onclick = () => { save.sound = !save.sound; persist(); refreshToggles(); sfx.click(); };
$("voiceBtn").onclick = () => { save.voice = !save.voice; persist(); refreshToggles(); sfx.click(); };
$("speedBtn").onclick = cycleFallSpeed;
$("speedPauseBtn").onclick = cycleFallSpeed;
document.addEventListener("visibilitychange", () => { if (document.hidden && (mode === "play" || mode === "resolve")) $("pauseBtn").onclick(); });

addEventListener("resize", resize);
resize(); refreshToggles(); toMenu();
requestAnimationFrame(loop);
// Til test
window.__game = { get mode() { return mode; }, get meteors() { return meteors; }, fire, get hearts() { return hearts; }, get correct() { return correct; }, startLevel };
