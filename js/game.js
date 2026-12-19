(() => {
  const canvas = document.getElementById("view");
  const ctx = canvas.getContext("2d");

  const hud = document.getElementById("hud");
  const titleScreen = document.getElementById("title-screen");
  const winScreen = document.getElementById("win-screen");
  const controls = document.getElementById("controls");
  const zoneLabel = document.getElementById("zone-label");
  const starLabel = document.getElementById("star-label");
  const heightLabel = document.getElementById("height-label");
  const winScore = document.getElementById("win-score");
  const bestScore = document.getElementById("best-score");
  const startBtn = document.getElementById("start-btn");
  const winRestartBtn = document.getElementById("win-restart-btn");
  const leftBtn = document.getElementById("left-btn");
  const rightBtn = document.getElementById("right-btn");
  const jumpBtn = document.getElementById("jump-btn");
  const restartBtn = document.getElementById("restart-btn");

  const GRAVITY = 1800;
  const MOVE_SPEED = 280;
  const JUMP_SPEED = 740;
  const BOUNCE_SPEED = 860;
  const COYOTE_TIME = 0.12;
  const JUMP_BUFFER = 0.14;
  const PLAYER_W = 40;
  const PLAYER_H = 54;
  const BEST_KEY = "space-climb-best";

  const keys = {
    left: false,
    right: false,
    jump: false,
  };

  const view = { w: 360, h: 640, dpr: 1 };
  let state = "title";
  let lastTime = 0;
  let cameraY = 0;
  let worldWidth = 360;
  let platforms = [];
  let stars = [];
  let clouds = [];
  let birds = [];
  let sparkles = [];
  let player = null;
  let collected = 0;
  let maxHeight = 0;
  let jumpQueued = 0;
  let coyote = 0;
  let won = false;
  let audioCtx = null;
  let rng = mulberry32(1);

  function mulberry32(seed) {
    let t = seed >>> 0;
    return () => {
      t += 0x6d2b79f5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  function rand(min, max) {
    return min + rng() * (max - min);
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function heightScore() {
    return Math.max(0, Math.round(maxHeight - 80));
  }

  function totalScore() {
    return collected * 25 + heightScore();
  }

  function zoneForHeight(height) {
    if (height < 900) return "Ground";
    if (height < 2200) return "Clouds";
    if (height < 3800) return "Sky";
    return "Space";
  }

  function goalHeight() {
    return platforms.length ? platforms[platforms.length - 1].y : 0;
  }

  function ensureAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  }

  function beep(freq, duration, type, gainValue) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = gainValue;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.stop(audioCtx.currentTime + duration);
  }

  function resize() {
    view.dpr = Math.min(window.devicePixelRatio || 1, 2);
    view.w = Math.max(280, window.innerWidth);
    view.h = Math.max(420, window.innerHeight);
    canvas.width = Math.floor(view.w * view.dpr);
    canvas.height = Math.floor(view.h * view.dpr);
    canvas.style.width = `${view.w}px`;
    canvas.style.height = `${view.h}px`;
    ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);

    if (worldWidth !== view.w) {
      if (worldWidth > 0 && platforms.length) {
        const scale = view.w / worldWidth;
        if (player) player.x *= scale;
        platforms.forEach((p) => {
          p.x *= scale;
          p.w *= scale;
          if (p.baseX != null) p.baseX *= scale;
        });
        stars.forEach((s) => {
          s.x *= scale;
        });
        clouds.forEach((c) => {
          c.x *= scale;
        });
        birds.forEach((b) => {
          b.x *= scale;
        });
      }
      worldWidth = view.w;
    }
  }

  function worldToScreenY(worldY) {
    return view.h - (worldY - cameraY);
  }

  function makePlayer() {
    return {
      x: worldWidth / 2 - PLAYER_W / 2,
      y: 80,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: true,
      squash: 1,
    };
  }

  function addPlatform(x, y, w, h, kind, extra) {
    platforms.push({
      x,
      y,
      w,
      h,
      kind,
      vx: 0,
      baseX: x,
      range: 0,
      phase: 0,
      ...extra,
    });
  }

  function generateWorld() {
    rng = mulberry32((Date.now() % 100000) + 17);
    platforms = [];
    stars = [];
    clouds = [];
    birds = [];
    sparkles = [];

    const groundW = worldWidth;
    addPlatform(0, 40, groundW, 40, "ground");

    const zones = [
      { until: 900, gapMin: 72, gapMax: 92, widthMin: 0.34, widthMax: 0.52, kinds: ["grass", "rock"] },
      { until: 2200, gapMin: 76, gapMax: 96, widthMin: 0.32, widthMax: 0.48, kinds: ["cloud", "bounce"] },
      { until: 3800, gapMin: 78, gapMax: 98, widthMin: 0.3, widthMax: 0.46, kinds: ["sky", "cloud", "move"] },
      { until: 5300, gapMin: 80, gapMax: 100, widthMin: 0.32, widthMax: 0.48, kinds: ["space", "move", "bounce"] },
    ];

    let top = 80;
    let prev = { x: 0, w: worldWidth };
    let zoneIndex = 0;

    const placeX = (prevPlat, w) => {
      const maxShift = Math.min(worldWidth < 520 ? 72 : 120, worldWidth * 0.28);
      let x = prevPlat.x + prevPlat.w / 2 - w / 2 + rand(-maxShift, maxShift);
      const overlap = Math.min(40, w * 0.4, prevPlat.w * 0.4);
      x = clamp(x, prevPlat.x - w + overlap, prevPlat.x + prevPlat.w - overlap);
      return clamp(x, 12, worldWidth - w - 12);
    };

    while (top < 5300) {
      const zone = zones[zoneIndex];
      const gap = rand(zone.gapMin, zone.gapMax);
      top += gap;
      const w = clamp(worldWidth * rand(zone.widthMin, zone.widthMax), 110, worldWidth - 24);
      const x = placeX(prev, w);
      const kind = zone.kinds[Math.floor(rng() * zone.kinds.length)];
      const moving = kind === "move";
      const h = kind === "cloud" || kind === "bounce" ? 24 : 20;
      const range = moving ? Math.min(worldWidth < 520 ? 36 : 64, worldWidth * 0.12) : 0;
      addPlatform(x, top - h, w, h, kind, {
        vx: moving ? (rng() > 0.5 ? 70 : -70) : 0,
        baseX: x,
        range,
        phase: rand(0, Math.PI * 2),
      });
      prev = { x, w };

      if (rng() > 0.28) {
        stars.push({
          x: x + w / 2,
          y: top + 38,
          taken: false,
          bob: rand(0, Math.PI * 2),
        });
      }

      if (top > zone.until && zoneIndex < zones.length - 1) {
        zoneIndex += 1;
        const restW = clamp(worldWidth * 0.62, 150, worldWidth - 20);
        top += 88;
        addPlatform((worldWidth - restW) / 2, top - 22, restW, 22, "checkpoint");
        prev = { x: (worldWidth - restW) / 2, w: restW };
      }
    }

    const goalW = clamp(worldWidth * 0.7, 170, worldWidth - 16);
    top += 96;
    addPlatform((worldWidth - goalW) / 2, top - 26, goalW, 26, "goal");
    stars.push({
      x: worldWidth / 2,
      y: top + 52,
      taken: false,
      bob: 0,
      goal: true,
    });

    for (let i = 0; i < 18; i += 1) {
      clouds.push({
        x: rand(-40, worldWidth),
        y: rand(180, 3600),
        s: rand(0.7, 1.5),
        speed: rand(8, 22),
      });
    }

    for (let i = 0; i < 6; i += 1) {
      birds.push({
        x: rand(0, worldWidth),
        y: rand(1400, 3400),
        speed: rand(40, 80) * (rng() > 0.5 ? 1 : -1),
        flap: rand(0, Math.PI * 2),
      });
    }
  }

  function startGame() {
    ensureAudio();
    worldWidth = view.w;
    generateWorld();
    player = makePlayer();
    collected = 0;
    maxHeight = 0;
    cameraY = player.y - view.h * 0.42;
    jumpQueued = 0;
    coyote = 0;
    won = false;
    state = "playing";
    titleScreen.hidden = true;
    winScreen.hidden = true;
    hud.hidden = false;
    controls.hidden = false;
    updateHud();
    beep(520, 0.12, "triangle", 0.05);
  }

  function restartGame() {
    startGame();
  }

  function updateHud() {
    const height = player ? Math.max(0, Math.round(player.y)) : 0;
    zoneLabel.textContent = zoneForHeight(height);
    starLabel.textContent = `Stars ${collected}`;
    heightLabel.textContent = `Height ${heightScore()} m`;
  }

  function finishGame() {
    if (won) return;
    won = true;
    state = "won";
    const score = totalScore();
    const previous = Number(localStorage.getItem(BEST_KEY) || 0);
    const best = Math.max(previous, score);
    localStorage.setItem(BEST_KEY, String(best));
    winScore.textContent = `Stars ${collected} · Height ${heightScore()} m · Score ${score}`;
    bestScore.textContent = `Best ${best}`;
    winScreen.hidden = false;
    beep(660, 0.12, "triangle", 0.06);
    setTimeout(() => beep(880, 0.18, "triangle", 0.06), 120);
  }

  function tryJump() {
    jumpQueued = JUMP_BUFFER;
  }

  function playerBox() {
    return {
      x: player.x,
      y: player.y,
      w: PLAYER_W,
      h: PLAYER_H,
    };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function updatePlatforms(dt) {
    platforms.forEach((p) => {
      if (!p.range) return;
      p.phase += dt * 1.4;
      p.x = p.baseX + Math.sin(p.phase) * p.range;
      p.x = clamp(p.x, 8, worldWidth - p.w - 8);
    });
  }

  function updatePlayer(dt) {
    const move = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    player.vx = move * MOVE_SPEED;
    if (move) player.facing = move;

    player.vy -= GRAVITY * dt;
    player.x += player.vx * dt;
    player.y += player.vy * dt;
    player.x = clamp(player.x, 0, worldWidth - PLAYER_W);

    const wasOnGround = player.onGround;
    player.onGround = false;
    let landed = null;

    platforms.forEach((p) => {
      const box = playerBox();
      const plat = { x: p.x, y: p.y, w: p.w, h: p.h };
      const falling = player.vy <= 0;
      const feetPrev = player.y - player.vy * dt;
      if (
        falling &&
        box.x + box.w > plat.x + 4 &&
        box.x < plat.x + plat.w - 4 &&
        feetPrev >= plat.y + plat.h - 8 &&
        box.y <= plat.y + plat.h
      ) {
        player.y = plat.y + plat.h;
        player.vy = 0;
        player.onGround = true;
        landed = p;
        if (p.vx) player.x += Math.cos(p.phase) * p.range * 1.4 * dt;
      }
    });

    if (player.onGround) {
      coyote = COYOTE_TIME;
      if (!wasOnGround) {
        player.squash = 0.82;
        beep(240, 0.05, "sine", 0.03);
      }
    } else {
      coyote = Math.max(0, coyote - dt);
    }

    jumpQueued = Math.max(0, jumpQueued - dt);
    if (jumpQueued > 0 && (player.onGround || coyote > 0)) {
      const bounce = landed && landed.kind === "bounce";
      player.vy = bounce ? BOUNCE_SPEED : JUMP_SPEED;
      player.onGround = false;
      coyote = 0;
      jumpQueued = 0;
      player.squash = 1.12;
      beep(bounce ? 620 : 480, 0.08, "square", 0.035);
    } else if (player.onGround && landed && landed.kind === "bounce") {
      player.vy = BOUNCE_SPEED;
      player.onGround = false;
      player.squash = 1.16;
      beep(640, 0.08, "square", 0.035);
    }

    if (player.y < cameraY - 40) {
      const safe = [...platforms].reverse().find((p) => p.y + p.h < cameraY + view.h * 0.55 && p.y > cameraY - 80);
      const fallback = safe || platforms[0];
      player.x = clamp(fallback.x + fallback.w / 2 - PLAYER_W / 2, 0, worldWidth - PLAYER_W);
      player.y = fallback.y + fallback.h + 2;
      player.vy = 0;
      player.onGround = true;
    }

    player.squash = lerp(player.squash, 1, 1 - Math.pow(0.001, dt));
    maxHeight = Math.max(maxHeight, player.y);

    stars.forEach((star) => {
      if (star.taken) return;
      const dx = player.x + PLAYER_W / 2 - star.x;
      const dy = player.y + PLAYER_H / 2 - star.y;
      if (dx * dx + dy * dy < 34 * 34) {
        star.taken = true;
        collected += 1;
        beep(760, 0.08, "triangle", 0.05);
        for (let i = 0; i < 8; i += 1) {
          sparkles.push({
            x: star.x,
            y: star.y,
            vx: rand(-80, 80),
            vy: rand(20, 120),
            life: 0.45,
          });
        }
        if (star.goal) finishGame();
      }
    });

    const goal = platforms[platforms.length - 1];
    if (
      goal &&
      player.onGround &&
      player.x + PLAYER_W > goal.x &&
      player.x < goal.x + goal.w &&
      Math.abs(player.y - (goal.y + goal.h)) < 2
    ) {
      finishGame();
    }
  }

  function updateCamera(dt) {
    const target = player.y - view.h * 0.42;
    cameraY = lerp(cameraY, target, 1 - Math.pow(0.0008, dt));
  }

  function updateDecor(dt) {
    clouds.forEach((c) => {
      c.x += c.speed * dt;
      if (c.x > worldWidth + 80) c.x = -80;
    });
    birds.forEach((b) => {
      b.x += b.speed * dt;
      b.flap += dt * 10;
      if (b.x > worldWidth + 40) b.x = -40;
      if (b.x < -40) b.x = worldWidth + 40;
    });
    sparkles = sparkles.filter((s) => {
      s.life -= dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy -= 180 * dt;
      return s.life > 0;
    });
  }

  function skyColors(height) {
    const t = clamp(height / 5200, 0, 1);
    if (t < 0.22) {
      return {
        top: mixHex("#79c7ff", "#4aa3ef", t / 0.22),
        bottom: mixHex("#d9f3ff", "#9fd4ff", t / 0.22),
      };
    }
    if (t < 0.48) {
      const u = (t - 0.22) / 0.26;
      return {
        top: mixHex("#4aa3ef", "#2d6fbf", u),
        bottom: mixHex("#9fd4ff", "#6eaff0", u),
      };
    }
    if (t < 0.74) {
      const u = (t - 0.48) / 0.26;
      return {
        top: mixHex("#2d6fbf", "#1a2f6b", u),
        bottom: mixHex("#6eaff0", "#314f96", u),
      };
    }
    const u = (t - 0.74) / 0.26;
    return {
      top: mixHex("#1a2f6b", "#070914", u),
      bottom: mixHex("#314f96", "#14182e", u),
    };
  }

  function mixHex(a, b, t) {
    const pa = hexToRgb(a);
    const pb = hexToRgb(b);
    const r = Math.round(lerp(pa.r, pb.r, t));
    const g = Math.round(lerp(pa.g, pb.g, t));
    const bl = Math.round(lerp(pa.b, pb.b, t));
    return `rgb(${r}, ${g}, ${bl})`;
  }

  function hexToRgb(hex) {
    const n = hex.replace("#", "");
    return {
      r: parseInt(n.slice(0, 2), 16),
      g: parseInt(n.slice(2, 4), 16),
      b: parseInt(n.slice(4, 6), 16),
    };
  }

  function drawBackground() {
    const height = player ? player.y : 0;
    const colors = skyColors(height);
    const gradient = ctx.createLinearGradient(0, 0, 0, view.h);
    gradient.addColorStop(0, colors.top);
    gradient.addColorStop(1, colors.bottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, view.w, view.h);

    const starAlpha = clamp((height - 2800) / 1400, 0, 1);
    if (starAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = starAlpha;
      for (let i = 0; i < 70; i += 1) {
        const sx = ((i * 97) % view.w) + ((i * 13) % 17);
        const sy = ((i * 53) % view.h) + Math.sin(performance.now() / 400 + i) * 1.5;
        const size = i % 7 === 0 ? 2.4 : 1.4;
        ctx.fillStyle = i % 5 === 0 ? "#ffe9a3" : "#ffffff";
        ctx.beginPath();
        ctx.arc(sx, sy, size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    drawSun(height);
    drawMoon(height);
    drawEarth(height);

    if (height < 980) drawGroundLand(height);
  }

  function drawGroundLand(height) {
    const groundTop = worldToScreenY(80);
    if (groundTop > view.h + 40) return;
    ctx.fillStyle = "#5dce6a";
    ctx.fillRect(0, Math.max(groundTop, 0), view.w, view.h);
    drawHills(height);
  }

  function drawSun(height) {
    const appear = clamp((height - 400) / 900, 0, 1);
    if (appear <= 0 && height < 200) {
      // Sun is visible from the ground as a bright climb landmark.
    }
    const x = view.w * 0.82;
    const y = lerp(view.h * 0.16, view.h * 0.18, clamp(height / 5000, 0, 1));
    const radius = lerp(28, 46, clamp(height / 5000, 0, 1));
    ctx.save();
    ctx.globalAlpha = height < 3600 ? 0.95 : 1;
    ctx.fillStyle = "rgba(255, 214, 80, 0.28)";
    ctx.beginPath();
    ctx.arc(x, y, radius + 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffd84d";
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff3b0";
    ctx.beginPath();
    ctx.arc(x - radius * 0.25, y - radius * 0.2, radius * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawMoon(height) {
    const appear = clamp((height - 1600) / 1200, 0, 1);
    if (appear <= 0) return;
    const x = view.w * 0.2;
    const y = view.h * 0.2;
    const radius = lerp(20, 42, appear);
    ctx.save();
    ctx.globalAlpha = 0.72 + appear * 0.28;
    ctx.fillStyle = "#fff6d2";
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 248, 220, 0.95)";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "rgba(176, 176, 186, 0.55)";
    ctx.beginPath();
    ctx.arc(x - radius * 0.28, y - radius * 0.12, radius * 0.18, 0, Math.PI * 2);
    ctx.arc(x + radius * 0.22, y + radius * 0.18, radius * 0.14, 0, Math.PI * 2);
    ctx.arc(x + radius * 0.08, y - radius * 0.32, radius * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawEarth(height) {
    const appear = clamp((height - 4000) / 800, 0, 1);
    if (appear <= 0) return;
    const x = view.w * 0.5;
    const y = view.h * 0.68;
    ctx.save();
    ctx.globalAlpha = appear * 0.95;
    ctx.fillStyle = "#3d8bff";
    ctx.beginPath();
    ctx.arc(x, y, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#5dce6a";
    ctx.beginPath();
    ctx.ellipse(x - 12, y - 6, 18, 12, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 16, y + 10, 14, 10, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHills(height) {
    const offset = cameraY * 0.25;
    ctx.fillStyle = "#79d36b";
    ctx.beginPath();
    ctx.moveTo(0, view.h);
    for (let x = 0; x <= view.w; x += 20) {
      const y = view.h - 90 + Math.sin((x + offset) / 70) * 16 - Math.max(0, 40 - height * 0.04);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(view.w, view.h);
    ctx.fill();
  }

  function drawCloudShape(x, y, s) {
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.beginPath();
    ctx.ellipse(x, y, 34 * s, 18 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 24 * s, y + 2 * s, 26 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 24 * s, y + 3 * s, 22 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPlatform(p) {
    const x = p.x;
    const y = worldToScreenY(p.y + p.h);
    const h = p.h;
    if (y > view.h + 40 || y + h < -40) return;

    if (p.kind === "cloud" || p.kind === "bounce") {
      ctx.fillStyle = p.kind === "bounce" ? "#ffe08a" : "#ffffff";
      roundRect(x, y, p.w, h + 8, 14);
      ctx.fill();
      ctx.fillStyle = p.kind === "bounce" ? "#ffbf3c" : "#d7ecff";
      roundRect(x + 8, y + h, p.w - 16, 6, 4);
      ctx.fill();
      return;
    }

    const palette = {
      ground: ["#5dce6a", "#3ea34d"],
      grass: ["#7adf6a", "#4caf50"],
      rock: ["#c9b08a", "#9a7b55"],
      sky: ["#d7e9ff", "#8fb7e8"],
      space: ["#c9b6ff", "#7d6ad6"],
      move: ["#ffd28a", "#f0a202"],
      checkpoint: ["#9af0c7", "#3ecf8e"],
      goal: ["#ffe066", "#f4b400"],
    };
    const [top, bottom] = palette[p.kind] || palette.grass;
    ctx.fillStyle = bottom;
    roundRect(x, y, p.w, h + 6, 8);
    ctx.fill();
    ctx.fillStyle = top;
    roundRect(x, y, p.w, h, 8);
    ctx.fill();

    if (p.kind === "goal") {
      ctx.fillStyle = "#16324f";
      ctx.font = "bold 14px Trebuchet MS, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("SPACE", x + p.w / 2, y + 16);
    }
    if (p.kind === "checkpoint") {
      ctx.fillStyle = "#16324f";
      ctx.font = "bold 12px Trebuchet MS, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("REST", x + p.w / 2, y + 14);
    }
  }

  function roundRect(x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawStar(star) {
    if (star.taken) return;
    const bob = Math.sin(performance.now() / 240 + star.bob) * 5;
    const x = star.x;
    const y = worldToScreenY(star.y) + bob;
    if (y < -30 || y > view.h + 30) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(performance.now() / 900);
    ctx.fillStyle = star.goal ? "#ffe066" : "#ffd84d";
    ctx.beginPath();
    const spikes = star.goal ? 6 : 5;
    const outer = star.goal ? 22 : 12;
    const inner = star.goal ? 10 : 5;
    for (let i = 0; i < spikes * 2; i += 1) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (Math.PI / spikes) * i - Math.PI / 2;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawPlayer() {
    if (!player) return;
    const x = player.x + PLAYER_W / 2;
    const y = worldToScreenY(player.y);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(player.facing * (PLAYER_W / 34), player.squash * (PLAYER_H / 46));
    ctx.translate(0, -46);

    ctx.fillStyle = "#2f6fed";
    roundRect(-12, 18, 24, 22, 8);
    ctx.fill();

    ctx.fillStyle = "#ffd6a5";
    ctx.beginPath();
    ctx.arc(0, 12, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#16324f";
    ctx.beginPath();
    ctx.arc(4, 11, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#16324f";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(3, 15, 4, 0.15, Math.PI - 0.4);
    ctx.stroke();

    ctx.fillStyle = "#ffb703";
    roundRect(-16, 22, 8, 12, 3);
    ctx.fill();

    ctx.fillStyle = "#1d4ed8";
    ctx.fillRect(-8, 38, 6, 8);
    ctx.fillRect(3, 38, 6, 8);

    ctx.restore();
  }

  function drawBird(b) {
    const y = worldToScreenY(b.y);
    if (y < -20 || y > view.h + 20) return;
    ctx.save();
    ctx.translate(b.x, y);
    ctx.scale(b.speed > 0 ? 1 : -1, 1);
    ctx.strokeStyle = "#16324f";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, Math.sin(b.flap) * 4);
    ctx.quadraticCurveTo(0, -8, 10, Math.sin(b.flap) * 4);
    ctx.stroke();
    ctx.restore();
  }

  function draw() {
    drawBackground();

    clouds.forEach((c) => {
      const y = worldToScreenY(c.y);
      if (y > -40 && y < view.h + 40 && (player ? player.y : 0) < 4000) {
        drawCloudShape(c.x, y, c.s);
      }
    });

    platforms.forEach(drawPlatform);
    stars.forEach(drawStar);
    birds.forEach(drawBird);

    sparkles.forEach((s) => {
      ctx.globalAlpha = clamp(s.life / 0.45, 0, 1);
      ctx.fillStyle = "#fff4b0";
      ctx.beginPath();
      ctx.arc(s.x, worldToScreenY(s.y), 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    drawPlayer();

    if (state === "title") {
      platforms.slice(0, 1).forEach(drawPlatform);
    }
  }

  function frame(time) {
    const dt = Math.min(0.033, (time - lastTime) / 1000 || 0.016);
    lastTime = time;

    if (state === "playing" && player) {
      updatePlatforms(dt);
      updatePlayer(dt);
      updateCamera(dt);
      updateDecor(dt);
      updateHud();
    } else {
      updateDecor(dt);
    }

    draw();
    requestAnimationFrame(frame);
  }

  function setButton(button, pressed) {
    button.classList.toggle("is-down", pressed);
  }

  function bindHold(button, onChange) {
    const start = (event) => {
      event.preventDefault();
      if (event.pointerId != null) {
        try {
          button.setPointerCapture(event.pointerId);
        } catch (err) {
          // Some synthetic pointer events cannot capture.
        }
      }
      onChange(true);
      setButton(button, true);
    };
    const end = (event) => {
      event.preventDefault();
      onChange(false);
      setButton(button, false);
    };
    button.addEventListener("pointerdown", start);
    button.addEventListener("pointerup", end);
    button.addEventListener("pointercancel", end);
    button.addEventListener("lostpointercapture", () => {
      onChange(false);
      setButton(button, false);
    });
  }

  window.addEventListener("keydown", (event) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", " ", "Spacebar"].includes(event.key) || event.code === "Space") {
      event.preventDefault();
    }
    if (event.repeat) return;
    if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") keys.left = true;
    if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") keys.right = true;
    if (event.key === "ArrowUp" || event.key === "w" || event.key === "W" || event.key === " " || event.code === "Space") {
      keys.jump = true;
      if (state === "title") startGame();
      else if (state === "playing") tryJump();
      else if (state === "won") restartGame();
    }
    if (event.key === "Enter" && state === "title") startGame();
    if (event.key === "r" || event.key === "R") {
      if (state !== "title") restartGame();
    }
  });

  window.addEventListener("keyup", (event) => {
    if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") keys.left = false;
    if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") keys.right = false;
    if (event.key === "ArrowUp" || event.key === "w" || event.key === "W" || event.key === " " || event.code === "Space") {
      keys.jump = false;
    }
  });

  bindHold(leftBtn, (pressed) => {
    keys.left = pressed;
  });
  bindHold(rightBtn, (pressed) => {
    keys.right = pressed;
  });
  jumpBtn.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    setButton(jumpBtn, true);
    if (state === "playing") tryJump();
  });
  jumpBtn.addEventListener("pointerup", () => setButton(jumpBtn, false));
  jumpBtn.addEventListener("pointercancel", () => setButton(jumpBtn, false));

  startBtn.addEventListener("click", startGame);
  winRestartBtn.addEventListener("click", restartGame);
  restartBtn.addEventListener("click", () => {
    if (state !== "title") restartGame();
  });

  window.addEventListener("resize", resize);

  window.SpaceClimb = {
    getState() {
      return {
        state,
        height: player ? player.y : 0,
        zone: player ? zoneForHeight(player.y) : "Ground",
        stars: collected,
        score: totalScore(),
        x: player ? player.x : 0,
        y: player ? player.y : 0,
        cameraY,
        won,
        goal: goalHeight(),
        platforms: platforms.map((p) => ({ x: p.x, y: p.y, w: p.w, h: p.h, kind: p.kind })),
        starsLeft: stars.filter((s) => !s.taken).map((s) => ({ x: s.x, y: s.y, goal: !!s.goal })),
      };
    },
  };

  resize();
  worldWidth = view.w;
  generateWorld();
  player = makePlayer();
  requestAnimationFrame(frame);
})();
