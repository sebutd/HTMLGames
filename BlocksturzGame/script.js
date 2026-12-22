"use strict";

/* ---------- Konstanten ---------- */
const COLS = 10;
const ROWS = 20;
const HIDDEN = 2;              // unsichtbare Reihen oberhalb des Feldes
const LOCK_DELAY = 0.5;        // Sekunden, bevor ein liegender Block festsitzt
const MAX_LOCK_RESETS = 15;    // so oft verlängert Bewegen die Wartezeit
const DAS = 0.16, ARR = 0.045; // Tastenwiederholung: Verzögerung und Takt
const STORAGE_KEY = "blocksturz-rekord";

// Sieben Formen aus je vier Feldern, jeweils in ihrer Startlage.
const SHAPES = {
  I: { color: "#38bdf8", cells: [[0, 1], [1, 1], [2, 1], [3, 1]], size: 4 },
  O: { color: "#ffcf4a", cells: [[1, 0], [2, 0], [1, 1], [2, 1]], size: 4 },
  T: { color: "#a78bfa", cells: [[1, 0], [0, 1], [1, 1], [2, 1]], size: 3 },
  S: { color: "#4ade80", cells: [[1, 0], [2, 0], [0, 1], [1, 1]], size: 3 },
  Z: { color: "#f87171", cells: [[0, 0], [1, 0], [1, 1], [2, 1]], size: 3 },
  J: { color: "#60a5fa", cells: [[0, 0], [0, 1], [1, 1], [2, 1]], size: 3 },
  L: { color: "#fb923c", cells: [[2, 0], [0, 1], [1, 1], [2, 1]], size: 3 }
};

// Ausweichversuche beim Drehen (dx, dy), damit Drehen an Wänden klappt.
const KICKS = [[0, 0], [-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1], [-2, 0], [2, 0], [0, 1]];

const LINE_POINTS = [0, 100, 300, 500, 800];

/* ---------- Zustand ---------- */
const $ = (id) => document.getElementById(id);
const boardCanvas = $("board");
const ctx = boardCanvas.getContext("2d");
const holdCtx = $("hold").getContext("2d");
const nextCtx = $("next").getContext("2d");

let grid, piece, bag, queue, holdType, holdUsed;
let score, lines, level, best = 0;
let fallTimer, lockTimer, lockResets;
let state = "intro"; // intro | play | pause | clearing | over
let clearing = null; // { rows, t }
let cell = 24;
let lastTime = 0;

try { best = Number(localStorage.getItem(STORAGE_KEY)) || 0; } catch (e) { /* ohne Speicher */ }

function rotateCells(cells, size, dir) {
  // dir = 1 im Uhrzeigersinn, -1 dagegen
  return cells.map(([x, y]) => (dir === 1 ? [size - 1 - y, x] : [y, size - 1 - x]));
}

function nextFromBag() {
  if (!bag.length) {
    bag = Object.keys(SHAPES);
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
  }
  return bag.pop();
}

function spawn(type) {
  const s = SHAPES[type];
  piece = { type, cells: s.cells.map((c) => c.slice()), x: Math.floor((COLS - s.size) / 2), y: HIDDEN - 1 };
  if (type === "I") piece.y = HIDDEN - 2;
  lockTimer = 0;
  lockResets = 0;
  fallTimer = 0;
  if (!fits(piece.cells, piece.x, piece.y)) gameOver();
}

function takeNext() {
  queue.push(nextFromBag());
  spawn(queue.shift());
  holdUsed = false;
  drawSide();
}

function fits(cells, px, py) {
  for (const [x, y] of cells) {
    const gx = px + x, gy = py + y;
    if (gx < 0 || gx >= COLS || gy >= ROWS + HIDDEN) return false;
    if (gy >= 0 && grid[gy][gx]) return false;
  }
  return true;
}

function onGround() {
  return !fits(piece.cells, piece.x, piece.y + 1);
}

function touched() {
  // Nach einer Bewegung am Boden: Wartezeit bis zum Festsitzen neu starten.
  if (onGround() && lockResets < MAX_LOCK_RESETS) {
    lockTimer = 0;
    lockResets++;
  }
}

function move(dx) {
  if (state !== "play") return false;
  if (!fits(piece.cells, piece.x + dx, piece.y)) return false;
  piece.x += dx;
  touched();
  return true;
}

function rotate(dir) {
  if (state !== "play" || piece.type === "O") return;
  const turned = rotateCells(piece.cells, SHAPES[piece.type].size, dir);
  for (const [kx, ky] of KICKS) {
    if (fits(turned, piece.x + kx, piece.y + ky)) {
      piece.cells = turned;
      piece.x += kx;
      piece.y += ky;
      touched();
      return;
    }
  }
}

function softDrop() {
  if (state !== "play") return;
  if (fits(piece.cells, piece.x, piece.y + 1)) {
    piece.y++;
    fallTimer = 0;
    addScore(1);
  }
}

function ghostY() {
  let y = piece.y;
  while (fits(piece.cells, piece.x, y + 1)) y++;
  return y;
}

function hardDrop() {
  if (state !== "play") return;
  const y = ghostY();
  addScore(2 * (y - piece.y));
  piece.y = y;
  lock();
}

function hold() {
  if (state !== "play" || holdUsed) return;
  const current = piece.type;
  if (holdType) spawn(holdType);
  else { queue.push(nextFromBag()); spawn(queue.shift()); }
  holdType = current;
  holdUsed = true;
  drawSide();
}

function lock() {
  let above = true;
  for (const [x, y] of piece.cells) {
    const gy = piece.y + y;
    if (gy >= HIDDEN) above = false;
    if (gy >= 0) grid[gy][piece.x + x] = piece.type;
  }
  if (above) return gameOver(); // ganz oberhalb des Feldes abgelegt

  const full = [];
  for (let r = 0; r < grid.length; r++) if (grid[r].every(Boolean)) full.push(r);
  if (full.length) {
    clearing = { rows: full, t: 0 };
    state = "clearing";
    piece = null;
  } else {
    takeNext();
  }
}

function finishClear() {
  for (const r of clearing.rows) {
    grid.splice(r, 1);
    grid.unshift(Array(COLS).fill(null));
  }
  const n = clearing.rows.length;
  addScore(LINE_POINTS[n] * level);
  lines += n;
  level = Math.floor(lines / 10) + 1;
  clearing = null;
  state = "play";
  takeNext();
}

function addScore(points) {
  score += points;
  if (score > best) {
    best = score;
    try { localStorage.setItem(STORAGE_KEY, String(best)); } catch (e) { /* ignorieren */ }
  }
}

function fallInterval() {
  // Sekunden pro Reihe: wird mit jedem Level schneller
  return Math.max(0.04, Math.pow(0.8 - (level - 1) * 0.007, level - 1));
}

/* ---------- Spielablauf ---------- */
function newGame() {
  grid = Array.from({ length: ROWS + HIDDEN }, () => Array(COLS).fill(null));
  bag = [];
  queue = [nextFromBag(), nextFromBag(), nextFromBag()];
  holdType = null;
  score = 0;
  lines = 0;
  level = 1;
  clearing = null;
  state = "play";
  $("overlay").classList.add("hidden");
  $("pause-btn").textContent = "⏸";
  takeNext();
}

function gameOver() {
  state = "over";
  piece = null;
  $("overlay-title").textContent = "Spiel vorbei";
  $("overlay-text").textContent =
    `${score} Punkte, ${lines} Reihen, Level ${level}.` + (score > 0 && score >= best ? " Neuer Rekord!" : "");
  $("overlay-btn").textContent = "Nochmal";
  $("overlay").classList.remove("hidden");
}

function togglePause() {
  if (state === "play") {
    state = "pause";
    $("pause-btn").textContent = "▶";
    $("overlay-title").textContent = "Pause";
    $("overlay-text").textContent = "Kurz durchatmen – weiter geht’s, wenn du bereit bist.";
    $("overlay-btn").textContent = "Weiter";
    $("overlay").classList.remove("hidden");
  } else if (state === "pause") {
    state = "play";
    $("pause-btn").textContent = "⏸";
    $("overlay").classList.add("hidden");
  }
}

function update(dt) {
  if (state === "clearing") {
    clearing.t += dt;
    if (clearing.t > 0.28) finishClear();
    return;
  }
  if (state !== "play") return;

  if (onGround()) {
    lockTimer += dt;
    if (lockTimer >= LOCK_DELAY) lock();
  } else {
    fallTimer += dt;
    const interval = fallInterval();
    while (fallTimer >= interval && !onGround()) {
      fallTimer -= interval;
      piece.y++;
    }
  }
}

/* ---------- Zeichnen ---------- */
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v) => Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f));
  return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}

function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function drawCell(c, x, y, size, color, alpha = 1) {
  const pad = Math.max(1, size * 0.06);
  const s = size - 2 * pad;
  c.globalAlpha = alpha;
  const grad = c.createLinearGradient(x, y, x, y + size);
  grad.addColorStop(0, shade(color, 0.25));
  grad.addColorStop(1, shade(color, -0.18));
  roundRect(c, x + pad, y + pad, s, s, s * 0.22);
  c.fillStyle = grad;
  c.fill();
  c.fillStyle = "rgba(255,255,255,0.3)";
  roundRect(c, x + pad + s * 0.15, y + pad + s * 0.12, s * 0.42, s * 0.16, s * 0.08);
  c.fill();
  c.globalAlpha = 1;
}

function drawGhost(x, y, size, color) {
  const pad = Math.max(1, size * 0.08);
  roundRect(ctx, x + pad, y + pad, size - 2 * pad, size - 2 * pad, size * 0.2);
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function draw() {
  const w = COLS * cell, h = ROWS * cell;
  ctx.clearRect(0, 0, w, h);

  // Hilfslinien
  ctx.strokeStyle = "rgba(255,255,255,0.05)";
  ctx.lineWidth = 1;
  for (let x = 1; x < COLS; x++) {
    ctx.beginPath(); ctx.moveTo(x * cell + 0.5, 0); ctx.lineTo(x * cell + 0.5, h); ctx.stroke();
  }
  for (let y = 1; y < ROWS; y++) {
    ctx.beginPath(); ctx.moveTo(0, y * cell + 0.5); ctx.lineTo(w, y * cell + 0.5); ctx.stroke();
  }
  if (!grid) return;

  // liegende Blöcke
  for (let r = HIDDEN; r < grid.length; r++) {
    for (let c = 0; c < COLS; c++) {
      const t = grid[r][c];
      if (t) drawCell(ctx, c * cell, (r - HIDDEN) * cell, cell, SHAPES[t].color);
    }
  }

  // aufblitzende volle Reihen
  if (clearing) {
    const p = clearing.t / 0.28;
    for (const r of clearing.rows) {
      ctx.fillStyle = `rgba(255,255,255,${0.85 * (1 - p)})`;
      const shrink = (w / 2) * p;
      ctx.fillRect(shrink, (r - HIDDEN) * cell, w - 2 * shrink, cell);
    }
  }

  if (piece) {
    const color = SHAPES[piece.type].color;
    const gy = ghostY();
    for (const [x, y] of piece.cells) {
      const ry = gy + y - HIDDEN;
      if (ry >= 0) drawGhost((piece.x + x) * cell, ry * cell, cell, color);
    }
    for (const [x, y] of piece.cells) {
      const ry = piece.y + y - HIDDEN;
      if (ry >= 0) drawCell(ctx, (piece.x + x) * cell, ry * cell, cell, color);
    }
  }

  $("score").textContent = score;
  $("lines").textContent = lines;
  $("level").textContent = level;
  $("best").textContent = best;
}

function drawPreview(c, type, cx, cy, size, alpha = 1) {
  const s = SHAPES[type];
  const xs = s.cells.map((p) => p[0]), ys = s.cells.map((p) => p[1]);
  const bw = Math.max(...xs) - Math.min(...xs) + 1;
  const bh = Math.max(...ys) - Math.min(...ys) + 1;
  for (const [x, y] of s.cells) {
    drawCell(c, cx + (x - Math.min(...xs) - bw / 2) * size, cy + (y - Math.min(...ys) - bh / 2) * size, size, s.color, alpha);
  }
}

function drawSide() {
  const dpr = window.devicePixelRatio || 1;
  for (const [canvas, c] of [[$("hold"), holdCtx], [$("next"), nextCtx]]) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
  }
  const hw = $("hold").clientWidth;
  if (holdType) drawPreview(holdCtx, holdType, hw / 2, hw / 2, hw / 5, holdUsed ? 0.35 : 1);
  const nw = $("next").clientWidth;
  (queue || []).forEach((t, i) => drawPreview(nextCtx, t, nw / 2, nw / 2 + i * nw * 0.9, nw / 5.2));
}

function resize() {
  const gameW = document.querySelector(".game").clientWidth - 20;
  const sides = 2 * (64 + 8);
  const touch = !matchMedia("(hover: hover) and (pointer: fine)").matches;
  const availH = window.innerHeight - (touch ? 312 : 190);
  cell = Math.floor(Math.max(14, Math.min((gameW - sides) / COLS, availH / ROWS, 32)));
  const dpr = window.devicePixelRatio || 1;
  boardCanvas.style.width = COLS * cell + "px";
  boardCanvas.style.height = ROWS * cell + "px";
  boardCanvas.width = COLS * cell * dpr;
  boardCanvas.height = ROWS * cell * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawSide();
}

function frame(time) {
  const dt = Math.min(0.05, (time - lastTime) / 1000 || 0);
  lastTime = time;
  repeatTick(dt);
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

/* ---------- Tastatur ---------- */
const held = { left: null, right: null, down: null }; // gedrückte Wiederhol-Aktionen

function startRepeat(action) {
  if (held[action]) return;
  if (action === "left") { held.right = null; move(-1); }
  if (action === "right") { held.left = null; move(1); }
  if (action === "down") softDrop();
  held[action] = { t: 0, phase: "das" };
}

function stopRepeat(action) { held[action] = null; }

function repeatTick(dt) {
  for (const action of ["left", "right", "down"]) {
    const h = held[action];
    if (!h) continue;
    h.t += dt;
    const wait = action === "down" ? ARR : (h.phase === "das" ? DAS : ARR);
    while (h.t >= wait) {
      h.t -= wait;
      h.phase = "arr";
      if (action === "left") move(-1);
      else if (action === "right") move(1);
      else softDrop();
      if (action !== "down") break;
    }
  }
}

const KEYMAP = {
  ArrowLeft: "left", ArrowRight: "right", ArrowDown: "down",
  ArrowUp: "rotate", x: "rotate", X: "rotate", z: "rotateBack", Z: "rotateBack", y: "rotateBack", Y: "rotateBack",
  " ": "drop", c: "hold", C: "hold", Shift: "hold", p: "pause", P: "pause", Escape: "pause"
};

function act(action) {
  if (action === "rotate") rotate(1);
  else if (action === "rotateBack") rotate(-1);
  else if (action === "drop") hardDrop();
  else if (action === "hold") hold();
  else if (action === "pause") togglePause();
}

document.addEventListener("keydown", (e) => {
  const action = KEYMAP[e.key];
  if (!action) {
    if (e.key === "Enter" && state !== "play") $("overlay-btn").click();
    return;
  }
  e.preventDefault();
  if (state === "intro" || state === "over") {
    if (action === "drop") newGame();
    return;
  }
  if (["left", "right", "down"].includes(action)) startRepeat(action);
  else if (!e.repeat) act(action);
});
document.addEventListener("keyup", (e) => {
  const action = KEYMAP[e.key];
  if (["left", "right", "down"].includes(action)) stopRepeat(action);
});
window.addEventListener("blur", () => {
  held.left = held.right = held.down = null;
  if (state === "play") togglePause();
});

/* ---------- Bildschirmknöpfe ---------- */
document.querySelectorAll(".ctl").forEach((btn) => {
  const action = btn.dataset.action;
  const repeat = ["left", "right", "down"].includes(action);
  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    btn.classList.add("is-down");
    if (repeat) startRepeat(action);
    else act(action);
  });
  const up = () => { btn.classList.remove("is-down"); if (repeat) stopRepeat(action); };
  btn.addEventListener("pointerup", up);
  btn.addEventListener("pointerleave", up);
  btn.addEventListener("pointercancel", up);
  btn.addEventListener("contextmenu", (e) => e.preventDefault());
});

/* ---------- Wischen auf dem Spielfeld ---------- */
let swipe = null;
boardCanvas.addEventListener("pointerdown", (e) => {
  swipe = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false, t: performance.now() };
  boardCanvas.setPointerCapture(e.pointerId);
});
boardCanvas.addEventListener("pointermove", (e) => {
  if (!swipe || state !== "play") return;
  const dx = e.clientX - swipe.x;
  if (Math.abs(dx) >= cell) {
    move(Math.sign(dx));
    swipe.x += Math.sign(dx) * cell;
    swipe.moved = true;
  }
  const dy = e.clientY - swipe.y;
  if (dy >= cell && Math.abs(e.clientX - swipe.sx) < cell) {
    softDrop();
    swipe.y += cell;
    swipe.moved = true;
  }
});
boardCanvas.addEventListener("pointerup", (e) => {
  if (!swipe) return;
  const dt = performance.now() - swipe.t;
  const dy = e.clientY - swipe.sy;
  const dx = e.clientX - swipe.sx;
  if (dy > cell * 2.5 && dt < 250 && Math.abs(dx) < cell * 1.5) hardDrop();
  else if (!swipe.moved && Math.hypot(dx, dy) < 10) rotate(1);
  swipe = null;
});

/* ---------- Knöpfe ---------- */
$("pause-btn").addEventListener("click", togglePause);
$("overlay-btn").addEventListener("click", () => {
  if (state === "pause") togglePause();
  else newGame();
});
window.addEventListener("resize", resize);

resize();
requestAnimationFrame(frame);
