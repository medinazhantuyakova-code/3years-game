// ---------- DOM ----------
const screen1 = document.getElementById("screen1");
const screen2 = document.getElementById("screen2");
const gameScreen = document.getElementById("gameScreen");
const quizScreen = document.getElementById("quizScreen");
const finalScreen = document.getElementById("finalScreen");

const typeTextEl = document.getElementById("typeText");
const playBtn = document.getElementById("playBtn");
const backBtn = document.getElementById("backBtn");
const menuBtn = document.getElementById("menuBtn");
const restartBtn = document.getElementById("restartBtn");
const soundBtn = document.getElementById("soundBtn");
const finalMenuBtn = document.getElementById("finalMenuBtn");

const hudEl = document.getElementById("hud");
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// ===== QUIZ DOM =====
const quizProgress = document.getElementById("quizProgress");
const quizQuestion = document.getElementById("quizQuestion");
const quizAnswers = document.getElementById("quizAnswers");
const quizResult = document.getElementById("quizResult");
const quizRestartBtn = document.getElementById("quizRestartBtn");
const quizToMenuBtn = document.getElementById("quizToMenuBtn");

// ===== FACES =====
let meImg = new Image();
meImg.src = "./assets/medina.png";
let himImg = new Image();
himImg.src = "./assets/dimash.png";

// ---------- CONFIG ----------
const Settings = {
  targetCatch: 10,
  youName: "Любимую Димаша",
  himName: "Димаш",
};

// paths
const PATH_MENU_MUSIC = "./assets/music.mp3/musicmenu.mp3";
const PATH_GAME_MUSIC = "./assets/music.mp3/music.mp3";
const PATH_SCORE_SFX  = "./assets/score.wav/score.wav";
const PATH_HIT_SFX    = "./assets/hit.wav/hit.wav";

const INTRO_TEXT =
`Привет, жаным. Я создала эту игру
для нас в честь 3 лет наших
отношений. Я очень старалась и
думаю, что тебе понравится :)
Много писать не буду, приятного
времяпровождения!`;

// ---------- Screens ----------
function show(which) {
  [screen1, screen2, gameScreen, quizScreen, finalScreen]
    .filter(Boolean)
    .forEach(el => {
      const on = el === which;
      el.classList.toggle("hidden", !on);
      el.setAttribute("aria-hidden", String(!on));
    });
}

// ---------- Typewriter ----------
function typewriter(text, speedMs = 16) {
  typeTextEl.textContent = "";
  playBtn.classList.add("isHidden");

  let i = 0;
  const timer = setInterval(() => {
    typeTextEl.textContent += text[i] ?? "";
    i++;
    if (i >= text.length) {
      clearInterval(timer);
      playBtn.classList.remove("isHidden");
    }
  }, speedMs);
}

// =======================================================
// AUDIO
// =======================================================
const AudioMgr = (() => {
  const menu = new Audio(PATH_MENU_MUSIC);
  menu.loop = true;
  menu.volume = 0.35;

  const game = new Audio(PATH_GAME_MUSIC);
  game.loop = true;
  game.volume = 0.30;

  const score = new Audio(PATH_SCORE_SFX);
  score.volume = 0.50;

  const hit = new Audio(PATH_HIT_SFX);
  hit.volume = 0.60;

  let unlocked = false;
  let aCtx = null;

  async function unlock() {
    if (unlocked) return true;

    try {
      aCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (aCtx.state === "suspended") await aCtx.resume();
    } catch {}

    try {
      await menu.play();
      menu.pause();
      menu.currentTime = 0;
      unlocked = true;
      return true;
    } catch {
      return false;
    }
  }

  async function playMenu() {
    const ok = await unlock();
    if (!ok) return false;
    try { game.pause(); game.currentTime = 0; } catch {}
    try { await menu.play(); } catch {}
    return true;
  }

  async function playGame() {
    const ok = await unlock();
    if (!ok) return false;
    try { menu.pause(); menu.currentTime = 0; } catch {}
    try { await game.play(); } catch {}
    return true;
  }

  function sfxScore() {
    try { score.currentTime = 0; score.play(); } catch {}
  }
  function sfxHit() {
    try { hit.currentTime = 0; hit.play(); } catch {}
  }

  return { unlock, playMenu, playGame, sfxScore, sfxHit };
})();

// ---------- Menu events ----------
soundBtn?.addEventListener("click", async (e) => {
  e.stopPropagation();
  const ok = await AudioMgr.unlock();
  if (ok) {
    soundBtn.textContent = "✅ Звук включён";
    setTimeout(() => soundBtn.remove(), 600);
    AudioMgr.playMenu();
  } else {
    soundBtn.textContent = "⚠️ Нажми ещё раз";
  }
});

screen1?.addEventListener("click", async () => {
  await AudioMgr.playMenu();
  show(screen2);
  typewriter(INTRO_TEXT, 14);
});

backBtn?.addEventListener("click", (e) => {
  e.stopPropagation();
  show(screen1);
});

playBtn?.addEventListener("click", async () => {
  await AudioMgr.playGame();
  show(gameScreen);
  startGame();
});

menuBtn?.addEventListener("click", async () => {
  stopGame?.();
  await AudioMgr.playMenu();
  show(screen1);
});

restartBtn?.addEventListener("click", () => startGame());

finalMenuBtn?.addEventListener("click", async () => {
  await AudioMgr.playMenu();
  show(screen1);
});

// старт
show(screen1);

// =======================================================
// QUIZ (correct можно писать 1..4 как “по-человечески”)
// =======================================================
const QUIZ = [
  { q: "Во сколько я согласилась встречаться? ❤️", a: ["15:15", "03:23", "03:03", "23:03"], correct: 3 },
  { q: "Когда был первый поцелуй?", a: ["06.03", "07.03", "08.03", "03.03"], correct: 2 },
  { q: "Какой был первый подарок Димашу от Медины?", a: ["Открыточка", "Книга", "Ее любовь", "Футболка"], correct: 1 },
  { q: "На каком этаже мы чаще всего сидели?", a: ["2", "3", "4", "10"], correct: 4 },
  { q: "Главный приз за победу? 💋", a: ["Обнимашки", "Поцелуй", "Кое-что еще", "Всё сразу 😏"], correct: 4 },
  { q: "Какой был первый фильм, на который мы пошли?", a: ["Крид 3", "Аватар", "Дастур", "Бизнес по-казахский"], correct: 1 },
  { q: "Какая любимая команда твоей любимой?", a: ["Барса", "Кайрат", "Реал Мадрид", "Аргентина"], correct: 4 },
  { q: "Что больше всего согревает?", a: ["Обнимашки", "Поцелуй", "Кола со льдом", "Кофе"], correct: 3 }
];

let quizIndex = 0;
let quizScore = 0;
let quizLocked = false;

function startQuiz() {
  stopGame?.();
  quizIndex = 0;
  quizScore = 0;
  quizLocked = false;
  if (quizResult) quizResult.textContent = "";
  show(quizScreen);
  renderQuiz();
}

function renderQuiz() {
  const item = QUIZ[quizIndex];
  quizLocked = false;

  quizProgress.textContent = `${quizIndex + 1}/${QUIZ.length}`;
  quizQuestion.textContent = item.q;

  quizAnswers.innerHTML = "";
  item.a.forEach((text, idx) => {
    const btn = document.createElement("button");
    btn.className = "quizAnsBtn";
    btn.textContent = text;
    btn.onclick = () => pickAnswer(idx);
    quizAnswers.appendChild(btn);
  });
}

function pickAnswer(idx) {
  if (quizLocked) return;
  quizLocked = true;

  const item = QUIZ[quizIndex];
  const buttons = Array.from(quizAnswers.querySelectorAll("button"));

  const correctIdx = Math.max(0, Math.min(buttons.length - 1, (item.correct ?? 1) - 1));

  buttons[correctIdx]?.classList.add("good");
  if (idx !== correctIdx) buttons[idx]?.classList.add("bad");
  if (idx === correctIdx) quizScore++;

  setTimeout(() => {
    quizIndex++;
    if (quizIndex >= QUIZ.length) finishQuiz();
    else renderQuiz();
  }, 650);
}

function finishQuiz() {
  quizAnswers.innerHTML = "";
  quizProgress.textContent = `${QUIZ.length}/${QUIZ.length}`;
  quizResult.textContent = `Результат: ${quizScore}/${QUIZ.length} ❤️`;

  setTimeout(() => {
    show(finalScreen);
  }, 900);
}

quizRestartBtn?.addEventListener("click", startQuiz);
quizToMenuBtn?.addEventListener("click", async () => {
  await AudioMgr.playMenu();
  show(screen1);
});

// =======================================================
// GAME
// =======================================================
let stopGame = null;

function startGame() {
  stopGame?.();

  const CW = canvas.width;
  const CH = canvas.height;
  const WORLD_W = 4200;

  const GRAV = 0.85;
  const FRICTION = 0.82;

  let camX = 0;
  let collected = 0;
  let finished = false;
  let finishReason = "";

  const keys = new Set();
  const onDown = (e) => {
    keys.add(e.code);
    if (["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Space"].includes(e.code)) e.preventDefault();
  };
  const onUp = (e) => keys.delete(e.code);
  window.addEventListener("keydown", onDown, { passive:false });
  window.addEventListener("keyup", onUp);

  const clamp = (v,min,max)=>Math.max(min,Math.min(max,v));
  const rand = (min,max)=>min + Math.random()*(max-min);
  const r = (x,y,w,h)=>({x,y,w,h});
  const overlap = (ax,ay,aw,ah,bx,by,bw,bh)=>
    ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;

  function circleRectHit(cx, cy, rr, rx, ry, rw, rh){
    const nx = clamp(cx, rx, rx+rw);
    const ny = clamp(cy, ry, ry+rh);
    return Math.hypot(cx-nx, cy-ny) <= rr;
  }

  function makePlayer(x,color){
    return { x, y:220, w:44, h:62, vx:0, vy:0, onGround:false, color, jumpLock:false };
  }

  const you = makePlayer(260,"#60a5fa");
  const him = makePlayer(190,"#fb7185");

  const platforms = [
    r(0, 500, WORLD_W, 80),
    r(240, 420, 220, 18),
    r(560, 360, 220, 18),
    r(900, 420, 240, 18),
    r(1260, 340, 280, 18),
    r(1640, 410, 250, 18),
    r(1960, 360, 240, 18),
    r(2240, 300, 220, 18),
    r(2540, 420, 270, 18),
    r(2900, 360, 230, 18),
    r(3200, 410, 260, 18),
    r(3520, 320, 220, 18),
  ];

  const finish = r(WORLD_W - 170, 250, 90, 270);

  const TYPES = [
    { emoji:"💗", flat:0.10, burst:0.55, score:1 },
    { emoji:"🎁", flat:0.14, burst:0.65, score:1 },
    { emoji:"💐", flat:0.12, burst:0.60, score:1 },
    { emoji:"💰", flat:0.18, burst:0.75, score:1 },
  ];

  let himBoostFlat = 0;
  let himBoostTimer = 0;

  let items = [];
  function spawnItem(x,y){
    const t = TYPES[Math.floor(Math.random()*TYPES.length)];
    items.push({ x, y, rad:16, type:t });
  }

  const preset = [
    [320, 380],[600, 320],[920, 380],[1240, 300],[1400, 300],
    [1600, 370],[1900, 320],[2160, 260],[2450, 380],[2800, 320],
    [3060, 370],[3360, 280],[3460, 280]
  ];
  preset.forEach(([x,y])=>spawnItem(x,y));
  for (let i=0;i<10;i++) spawnItem(rand(220, WORLD_W-220), rand(160, 420));

  let particles = [];

  function controlPlayer(p, left, right, jump){
    const accel = p.onGround ? 1.05 : 0.65;
    if (left) p.vx -= accel;
    if (right) p.vx += accel;

    if (jump && p.onGround && !p.jumpLock){
      p.vy = -15.8;
      p.onGround = false;
      p.jumpLock = true;
      AudioMgr.sfxHit();
    }
    if (!jump) p.jumpLock = false;
  }

  function stepPhysics(p){
    p.vy += GRAV;
    if (p.onGround) p.vx *= FRICTION;
    p.x += p.vx;
    p.y += p.vy;

    p.x = clamp(p.x, 0, WORLD_W - p.w);
    if (p.y > 900){
      p.x = clamp(p.x - 120, 0, WORLD_W - p.w);
      p.y = 160;
      p.vx *= 0.2;
      p.vy = 0;
    }
  }

  function collideWorld(p){
    p.onGround = false;
    for (const pl of platforms){
      const prevX = p.x - p.vx;
      const prevY = p.y - p.vy;

      if (!overlap(p.x,p.y,p.w,p.h, pl.x,pl.y,pl.w,pl.h)) continue;

      if (prevY + p.h <= pl.y){
        p.y = pl.y - p.h;
        p.vy = 0;
        p.onGround = true;
      } else if (prevY >= pl.y + pl.h){
        p.y = pl.y + pl.h;
        p.vy = 0;
      } else if (prevX + p.w <= pl.x){
        p.x = pl.x - p.w;
        p.vx = 0;
      } else if (prevX >= pl.x + pl.w){
        p.x = pl.x + pl.w;
        p.vx = 0;
      }
    }
  }

  function update(){
    if (finished) return;

    controlPlayer(you, keys.has("ArrowLeft"), keys.has("ArrowRight"), keys.has("ArrowUp"));

    himBoostTimer = Math.max(0, himBoostTimer - 0.015);
    const himMax = 5.7 + himBoostFlat + himBoostTimer;
    him.vx = clamp(him.vx, -himMax, himMax);
    controlPlayer(him, keys.has("KeyA"), keys.has("KeyD"), keys.has("KeyW"));
    him.vx = clamp(him.vx, -himMax, himMax);

    stepPhysics(you); collideWorld(you);
    stepPhysics(him); collideWorld(him);

    for (let i=items.length-1; i>=0; i--){
      const it = items[i];
      if (circleRectHit(it.x, it.y, it.rad, him.x, him.y, him.w, him.h)){
        items.splice(i,1);
        collected += it.type.score;

        himBoostFlat += it.type.flat;
        himBoostTimer = Math.min(3.0, himBoostTimer + it.type.burst);

        AudioMgr.sfxScore();

        for (let k=0;k<12;k++){
          particles.push({ x:it.x, y:it.y, vx:(Math.random()-0.5)*6, vy:(Math.random()-0.5)*6, life:40 });
        }
        spawnItem(it.x + rand(-160,160), it.y - rand(60,160));
      }
    }

    particles.forEach(p=>{
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.2;
      p.life--;
    });
    particles = particles.filter(p=>p.life>0);

    camX = clamp(you.x - CW/2, 0, WORLD_W - CW);

    const canCatch = collected >= Settings.targetCatch;

    if (canCatch && overlap(you.x,you.y,you.w,you.h, him.x,him.y,him.w,him.h)){
      finished = true;
      finishReason = `${Settings.himName} догнал ${Settings.youName} ❤️`;
      setTimeout(() => startQuiz(), 900);
    }

    if (overlap(you.x,you.y,you.w,you.h, finish.x,finish.y,finish.w,finish.h)){
      finished = true;
      finishReason = `${Settings.youName} добежала до финиша 😈`;
      setTimeout(() => startQuiz(), 900);
    }

    hudEl.textContent =
      `Собрано: ${collected}/${Settings.targetCatch} · ` +
      `Скорость ${Settings.himName}: ${(5.7 + himBoostFlat + himBoostTimer).toFixed(2)} · ` +
      `Ловить: ${canCatch ? "ДА" : "нет"}`;
  }

  function drawPlayer(p, faceImg){
    ctx.fillStyle = "rgba(255,255,255,.85)";
    ctx.fillRect(p.x - camX, p.y, p.w, p.h);

    const cx = (p.x - camX) + p.w/2;
    const cy = p.y + 18;
    const R = 20;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();

    if (faceImg && faceImg.complete && faceImg.naturalWidth > 0) {
      const size = R * 2;
      const imgW = faceImg.naturalWidth;
      const imgH = faceImg.naturalHeight;
      const scale = Math.max(size / imgW, size / imgH);
      const drawW = imgW * scale;
      const drawH = imgH * scale;
      ctx.drawImage(faceImg, cx - drawW/2, cy - drawH/2, drawW, drawH);
    } else {
      ctx.fillStyle = p.color;
      ctx.fillRect(cx - R, cy - R, R*2, R*2);
    }
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function draw(){
    ctx.clearRect(0,0,CW,CH);

    ctx.fillStyle = "rgba(17,24,39,.22)";
    platforms.forEach(pl => ctx.fillRect(pl.x - camX, pl.y, pl.w, pl.h));

    ctx.fillStyle = "rgba(255,255,255,.85)";
    ctx.fillRect(finish.x - camX, finish.y, finish.w, finish.h);

    ctx.font = "28px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🏁", finish.x - camX + finish.w/2, finish.y - 18);

    ctx.font = "24px system-ui, Apple Color Emoji, Segoe UI Emoji";
    items.forEach(it => ctx.fillText(it.type.emoji, it.x - camX, it.y));

    if (himBoostTimer > 0.6){
      ctx.save();
      ctx.globalAlpha = 0.20;
      ctx.fillStyle = "#ff69b4";
      ctx.fillRect(him.x - camX - 18, him.y, him.w, him.h);
      ctx.restore();
    }

    drawPlayer(you, meImg);
    drawPlayer(him, himImg);

    ctx.fillStyle = "pink";
    particles.forEach(p=>{
      ctx.globalAlpha = p.life/40;
      ctx.beginPath();
      ctx.arc(p.x - camX, p.y, 4, 0, Math.PI*2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    if (finished){
      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,.55)";
      ctx.fillRect(0,0,CW,CH);
      ctx.fillStyle="#fff";
      ctx.font="36px system-ui";
      ctx.textAlign="center";
      ctx.fillText("❤️", CW/2, CH/2 - 70);
      ctx.font="28px system-ui";
      ctx.fillText(finishReason, CW/2, CH/2 - 20);
      ctx.restore();
    }
  }

  let raf = null;
  function loop(){
    update();
    draw();
    raf = requestAnimationFrame(loop);
  }
  loop();

  stopGame = () => {
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener("keydown", onDown);
    window.removeEventListener("keyup", onUp);
    stopGame = null;
  };
}