const posterImg = document.getElementById("posterImg");
const posterBlur = document.getElementById("posterBlur");

function revealSharpPoster() {
  if (posterImg) posterImg.classList.add("is-loaded");
  if (posterBlur) posterBlur.classList.add("is-hidden");
}

if (posterImg) {
  if (posterImg.complete && posterImg.naturalWidth > 0) {
    revealSharpPoster();
  } else {
    posterImg.addEventListener("load", revealSharpPoster, { once: true });
    posterImg.addEventListener("error", revealSharpPoster, { once: true });
  }
}

const ambientCanvas = document.getElementById("ambientCanvas");
const aCtx = ambientCanvas.getContext("2d");
let aw = (ambientCanvas.width = window.innerWidth);
let ah = (ambientCanvas.height = window.innerHeight);

window.addEventListener("resize", () => {
  aw = ambientCanvas.width = window.innerWidth;
  ah = ambientCanvas.height = window.innerHeight;
  resizeTrailCanvas();
});

const particles = Array.from({ length: 86 }, () => ({
  x: Math.random() * aw,
  y: Math.random() * ah,
  r: Math.random() * 1.9 + 0.55,
  vy: Math.random() * 0.52 + 0.16,
  vx: (Math.random() - 0.5) * 0.24,
  alpha: Math.random() * 0.55 + 0.16,
  twinklePhase: Math.random() * Math.PI * 2,
  gold: Math.random() < 0.44,
}));

const ambientBursts = [];

function spawnAmbientBurst(x, y, count = 26) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
    const speed = Math.random() * 3.8 + 1.2;
    ambientBursts.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.8,
      r: Math.random() * 2.8 + 1.1,
      life: 1,
      gold: Math.random() < 0.72,
    });
  }
}

function renderAmbient(now = 0) {
  aCtx.clearRect(0, 0, aw, ah);
  const t = now * 0.002;

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    p.y += p.vy;
    p.x += p.vx + Math.sin(p.y * 0.012 + p.twinklePhase) * 0.18;
    if (p.y > ah + 6) {
      p.y = -6;
      p.x = Math.random() * aw;
    }
    if (p.x > aw + 6) p.x = -6;
    if (p.x < -6) p.x = aw + 6;

    const shimmer = 0.72 + Math.sin(t + p.twinklePhase) * 0.28;
    aCtx.beginPath();
    aCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    aCtx.fillStyle = p.gold
      ? `rgba(244, 216, 148, ${p.alpha * shimmer})`
      : `rgba(255, 250, 240, ${p.alpha * 0.74 * shimmer})`;
    aCtx.fill();
  }

  for (let i = ambientBursts.length - 1; i >= 0; i--) {
    const b = ambientBursts[i];
    b.x += b.vx;
    b.y += b.vy;
    b.vy += 0.05;
    b.vx *= 0.98;
    b.life -= 0.022;
    if (b.life <= 0) {
      ambientBursts.splice(i, 1);
      continue;
    }
    aCtx.beginPath();
    aCtx.arc(b.x, b.y, b.r * b.life, 0, Math.PI * 2);
    aCtx.fillStyle = b.gold
      ? `rgba(255, 224, 130, ${b.life})`
      : `rgba(255, 248, 232, ${b.life})`;
    aCtx.fill();
  }

  requestAnimationFrame(renderAmbient);
}
requestAnimationFrame(renderAmbient);

let audioCtx = null;
let isMuted = true;
let musicTimers = [];

const melody = [
  [392.0, 0.36],
  [523.25, 0.36],
  [523.25, 0.2],
  [587.33, 0.2],
  [523.25, 0.2],
  [493.88, 0.2],
  [440.0, 0.36],
  [440.0, 0.36],
  [440.0, 0.36],
  [587.33, 0.36],
  [587.33, 0.2],
  [659.25, 0.2],
  [587.33, 0.2],
  [523.25, 0.2],
  [493.88, 0.36],
  [392.0, 0.36],
  [392.0, 0.36],
  [659.25, 0.36],
  [659.25, 0.2],
  [698.46, 0.2],
  [659.25, 0.2],
  [587.33, 0.2],
  [523.25, 0.36],
  [440.0, 0.36],
  [392.0, 0.2],
  [392.0, 0.2],
  [440.0, 0.36],
  [587.33, 0.36],
  [493.88, 0.36],
  [523.25, 0.85],
];

function ensureAudio() {
  if (!audioCtx)
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
}

function clearMusicTimers() {
  musicTimers.forEach((id) => clearTimeout(id));
  musicTimers = [];
}

function playBellTone(freq, dur, vol = 0.042) {
  if (!audioCtx || isMuted) return;
  const now = audioCtx.currentTime;

  const osc = audioCtx.createOscillator();
  const harmonic = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  const hGain = audioCtx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, now);
  harmonic.type = "triangle";
  harmonic.frequency.setValueAtTime(freq * 2, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(vol, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0006, now + dur);

  hGain.gain.setValueAtTime(0.0001, now);
  hGain.gain.linearRampToValueAtTime(vol * 0.22, now + 0.01);
  hGain.gain.exponentialRampToValueAtTime(0.0004, now + dur * 0.65);

  osc.connect(gain);
  harmonic.connect(hGain);
  gain.connect(audioCtx.destination);
  hGain.connect(audioCtx.destination);

  osc.start(now);
  harmonic.start(now);
  osc.stop(now + dur + 0.05);
  harmonic.stop(now + dur + 0.05);
}

function playSleighChime() {
  if (!audioCtx || isMuted) return;
  const sparkleFreqs = [1046.5, 1318.5, 1567.98, 2093.0];
  sparkleFreqs.forEach((f, idx) => {
    const id = setTimeout(() => playBellTone(f, 0.9, 0.028), idx * 75);
    sequenceTimers.push(id);
  });
}

function playMusicLoop() {
  clearMusicTimers();
  if (isMuted) return;
  let offset = 0;
  melody.forEach(([f, d]) => {
    const id = setTimeout(
      () => playBellTone(f, Math.max(0.55, d * 1.65)),
      offset * 1000,
    );
    musicTimers.push(id);
    offset += d;
  });
  const loopId = setTimeout(playMusicLoop, offset * 1000 + 900);
  musicTimers.push(loopId);
}

const soundBtn = document.getElementById("soundBtn");
soundBtn.addEventListener("click", () => {
  ensureAudio();
  isMuted = !isMuted;
  if (!isMuted) {
    soundBtn.textContent = "Âm thanh: bật";
    playMusicLoop();
  } else {
    soundBtn.textContent = "Âm thanh: tắt";
    clearMusicTimers();
  }
});

const doorStage = document.getElementById("doorStage");
const doorPoster = document.getElementById("doorPoster");
const posterHeader = document.getElementById("posterHeader");
const posterFooter = document.getElementById("posterFooter");
const doorTrigger = document.getElementById("doorTrigger");
const doorArch = document.querySelector(".door-arch");
const doorLeaf = document.getElementById("doorLeaf");
const openDoorBtn = document.getElementById("openDoorBtn");
const skipBtn = document.getElementById("skipBtn");
const replayMagicBtn = document.getElementById("replayMagicBtn");
const letterStage = document.getElementById("letterStage");
const santaActor = document.getElementById("santaActor");
const waxStamp = document.getElementById("waxStamp");

const trailCanvas = document.getElementById("trailCanvas");
const tCtx = trailCanvas.getContext("2d");
let tw = 430;
let th = window.innerHeight;

function resizeTrailCanvas() {
  const rect = doorPoster.getBoundingClientRect();
  tw = trailCanvas.width = rect.width || 430;
  th = trailCanvas.height = rect.height || window.innerHeight;
}
resizeTrailCanvas();

let isAnimating = false;
let flightRaf = null;
let sequenceTimers = [];
let sparkleTrail = [];
let ribbonPoints = [];

function clearSequenceTimers() {
  sequenceTimers.forEach((id) => clearTimeout(id));
  sequenceTimers = [];
}

function clearTrail() {
  sparkleTrail = [];
  ribbonPoints = [];
  tCtx.clearRect(0, 0, tw, th);
}

// Đường bay: đi thẳng từ trong cửa ra phía người xem rồi vượt qua màn hình.
// [giây, x, y (tỉ lệ theo poster), bề rộng xe (tỉ lệ), độ xoay 3D]
const FLIGHT = [
  [0.0, 0.5, 0.58, 0.03, -55],
  [0.8, 0.5, 0.56, 0.13, -50],
  [1.8, 0.5, 0.53, 0.42, -40],
  [2.8, 0.5, 0.5, 0.82, -28],
  [3.6, 0.53, 0.47, 1.12, -20],
  [4.3, 0.72, 0.38, 1.55, -16],
  [5.0, 1.65, 0.08, 2.1, -12],
];
const FLIGHT_END = FLIGHT[FLIGHT.length - 1][0];
const TRAIL_LIFE = 2.1; // giây vệt sáng còn lại

// Nội suy Catmull-Rom để chuyển động mượt
function getFlightPose(time) {
  let i = 0;
  while (i < FLIGHT.length - 2 && time > FLIGHT[i + 1][0]) i++;
  const a = FLIGHT[Math.max(0, i - 1)];
  const b = FLIGHT[i];
  const c = FLIGHT[i + 1];
  const d = FLIGHT[Math.min(FLIGHT.length - 1, i + 2)];
  const t = Math.min(1, Math.max(0, (time - b[0]) / (c[0] - b[0])));
  const spline = (k) =>
    0.5 *
    (2 * b[k] +
      (c[k] - a[k]) * t +
      (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
      (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);

  return {
    x: spline(1) * tw,
    y: (spline(2) + Math.sin(time * 5) * 0.004) * th,
    w: Math.max(0.02, spline(3)) * tw,
    turn: spline(4),
    alpha: Math.min(1, time / 0.6), // hiện dần từ trong ánh sáng
  };
}

function drawTrail(now) {
  tCtx.clearRect(0, 0, tw, th);
  tCtx.save();
  tCtx.globalCompositeOperation = "lighter";

  ribbonPoints = ribbonPoints.filter((p) => now - p.t < TRAIL_LIFE);
  const unit = tw / 500; // co giãn theo kích thước poster
  [
    [44, 0.16, "255, 150, 60", "butt"],
    [21, 0.42, "255, 196, 70", "butt"],
    [7, 0.97, "255, 248, 215", "round"],
  ].forEach(([width, opacity, color, cap]) => {
    tCtx.lineCap = cap;
    // lớp ngoài giữ màu cam vàng trên nền sáng, lõi thì cộng sáng
    tCtx.globalCompositeOperation = cap === "round" ? "lighter" : "source-over";
    for (let i = 1; i < ribbonPoints.length; i++) {
      const p = ribbonPoints[i - 1];
      const q = ribbonPoints[i];
      const life = 1 - (now - q.t) / TRAIL_LIFE;
      tCtx.beginPath();
      tCtx.moveTo(p.x, p.y);
      tCtx.lineTo(q.x, q.y);
      tCtx.strokeStyle = `rgba(${color}, ${opacity * life})`;
      tCtx.lineWidth = width * unit * (0.3 + life * 0.7);
      tCtx.stroke();
    }
  });

  for (let i = sparkleTrail.length - 1; i >= 0; i--) {
    const s = sparkleTrail[i];
    s.x += s.vx;
    s.y += s.vy;
    s.life -= 0.011;
    if (s.life <= 0) {
      sparkleTrail.splice(i, 1);
      continue;
    }
    const twinkle = s.life * (0.65 + 0.35 * Math.sin(now * 14 + s.phase));
    tCtx.fillStyle = tCtx.strokeStyle = `rgba(255, 240, 190, ${twinkle})`;
    if (s.flake) {
      tCtx.lineWidth = 1;
      tCtx.beginPath();
      for (let k = 0; k < 3; k++) {
        const ang = (k * Math.PI) / 3;
        const dx = Math.cos(ang) * s.r * 2.2;
        const dy = Math.sin(ang) * s.r * 2.2;
        tCtx.moveTo(s.x - dx, s.y - dy);
        tCtx.lineTo(s.x + dx, s.y + dy);
      }
      tCtx.stroke();
    } else {
      tCtx.beginPath();
      tCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      tCtx.fill();
    }
  }
  tCtx.restore();
}

// Làm ảnh santa.png "sống": uốn từng vùng của ảnh bằng WebGL.
// Toạ độ trong shader tính theo tỉ lệ ảnh (0..1), góc trên bên trái là (0, 0).
function createLiveSanta() {
  const img = santaActor.querySelector(".santa-img");
  const canvas = document.createElement("canvas");
  const PAD = 0.06; // chừa lề để chân và sừng không bị cắt khi cử động
  let gl = null;
  let uTime = null;
  let ready = false;

  function init() {
    try {
      canvas.width = Math.round(img.naturalWidth * (1 + PAD * 2));
      canvas.height = Math.round(img.naturalHeight * (1 + PAD * 2));
      gl = canvas.getContext("webgl2");
      if (!gl) return;
      const program = gl.createProgram();
      [
        [
          gl.VERTEX_SHADER,
          `#version 300 es
          in vec2 p; out vec2 v;
          void main() { v = vec2(p.x + 1.0, 1.0 - p.y) * 0.5; gl_Position = vec4(p, 0.0, 1.0); }`,
        ],
        [
          gl.FRAGMENT_SHADER,
          `#version 300 es
          precision highp float;
          in vec2 v; out vec4 color;
          uniform sampler2D tex; uniform float t;
          void main() {
            vec2 uv = v * ${(1 + PAD * 2).toFixed(2)} - ${PAD.toFixed(2)};
            vec2 q = uv;
            // tuần lộc phi nước đại: thân nhấp nhô, hai con lệch nhịp
            float deer = smoothstep(0.42, 0.62, uv.x);
            float gallop = t * 9.0 - uv.x * 7.0;
            q.y += deer * sin(gallop) * 0.022;
            q.x += deer * cos(gallop) * 0.006;
            // chân đạp tới lui, càng xuống móng càng mạnh
            float legs = smoothstep(0.42, 0.50, uv.x) * smoothstep(0.62, 0.95, uv.y);
            q.x += legs * sin(t * 13.0 - uv.x * 22.0) * 0.022;
            q.y += legs * cos(t * 13.0 - uv.x * 22.0) * 0.012;
            // xe và ông già lắc nhẹ
            q.y += (1.0 - deer) * sin(t * 5.0) * 0.010;
            // chóp mũ bay theo gió
            float hat = 1.0 - smoothstep(0.015, 0.075, distance(uv, vec2(0.19, 0.27)));
            q.y += hat * sin(t * 17.0 + uv.x * 60.0) * 0.012;

            float inside = step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0);
            color = texture(tex, q) * inside;
            // mũi đỏ phát sáng, đi theo đầu tuần lộc
            vec2 nose = (q - vec2(0.966, 0.35)) * vec2(2.04, 1.0);
            float glow = exp(-dot(nose, nose) * 1400.0) * (0.55 + 0.25 * sin(t * 6.0));
            color += vec4(1.0, 0.2, 0.1, 0.4) * glow;
          }`,
        ],
      ].forEach(([type, source]) => {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      });
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
      gl.useProgram(program);

      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 3, -1, -1, 3]),
        gl.STATIC_DRAW,
      );
      const loc = gl.getAttribLocation(program, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D); // thu nhỏ không bị răng cưa
      gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MIN_FILTER,
        gl.LINEAR_MIPMAP_LINEAR,
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      uTime = gl.getUniformLocation(program, "t");

      canvas.style.cssText = `display:block;width:${(1 + PAD * 2) * 100}%;margin-left:${-PAD * 100}%`;
      img.style.display = "none";
      santaActor.querySelector(".santa-nose-glow").style.display = "none";
      img.after(canvas);
      ready = true;
    } catch (e) {
      // mở file trực tiếp (file://) thì WebGL không đọc được ảnh: giữ ảnh tĩnh
      console.warn("Không tạo được hiệu ứng cử động:", e.message);
    }
  }

  if (img.complete && img.naturalWidth) init();
  else img.addEventListener("load", init, { once: true });

  return {
    draw(time) {
      if (!ready) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
const liveSanta = createLiveSanta();

function runSantaFlight(onDone) {
  clearTrail();
  santaActor.classList.remove("hidden");
  playSleighChime();

  const start = performance.now();
  let finished = false;

  function step(frameNow) {
    const time = Math.max(0, (frameNow - start) / 1000);

    if (time <= FLIGHT_END) {
      const pose = getFlightPose(time);
      liveSanta.draw(time);
      // cả xe chúi lên chúi xuống theo nhịp phi
      const pitch = Math.sin(time * 4.5) * 2.2 - 3;
      santaActor.style.width = `${pose.w}px`;
      santaActor.style.left = `${pose.x}px`;
      santaActor.style.top = `${pose.y}px`;
      santaActor.style.opacity = pose.alpha;
      // lúc mới ra xe còn chói sáng và hơi nhòe, rồi rõ dần
      const glare = Math.pow(Math.max(0, 1 - time / 1.5), 2);
      santaActor.style.filter = `brightness(${1 + glare * 1.2}) blur(${glare * 2}px) drop-shadow(0 8px 14px rgba(0,0,0,0.35)) drop-shadow(0 0 ${18 + glare * 16}px rgba(255,214,120,0.75))`;
      // xoay 3D: đầu tuần lộc hướng ra phía người xem
      santaActor.style.transform = `translate(-50%, -50%) perspective(${pose.w * 2.2}px) rotateY(${pose.turn}deg) rotate(${pitch}deg)`;

      if (time > 0.6) {
        const tailX = pose.x - pose.w * 0.32;
        const tailY = pose.y + pose.w * 0.17;
        ribbonPoints.push({ x: tailX, y: tailY, t: time });
        for (let i = 0; i < 5; i++) {
          sparkleTrail.push({
            x: tailX + (Math.random() - 0.5) * 52,
            y: tailY + (Math.random() - 0.5) * 42,
            vx: (Math.random() - 0.5) * 0.6,
            vy: Math.random() * 0.7 + 0.1,
            r: Math.random() * 2.9 + 0.9,
            phase: Math.random() * 6,
            flake: Math.random() < 0.18,
            life: 1,
          });
        }
      }
    } else {
      santaActor.classList.add("hidden");
    }

    drawTrail(time);

    // mây bắt đầu phủ khi vệt sáng còn đang tan
    if (!finished && time > FLIGHT_END + 0.7) {
      finished = true;
      onDone();
    }
    if (time < FLIGHT_END + TRAIL_LIFE) flightRaf = requestAnimationFrame(step);
  }

  flightRaf = requestAnimationFrame(step);
}

const cloudCanvas = document.getElementById("cloudCanvas");
const cCtx = cloudCanvas.getContext("2d");
let cloudRaf = null;

function clearClouds() {
  cancelAnimationFrame(cloudRaf);
  cCtx.clearRect(0, 0, cloudCanvas.width, cloudCanvas.height);
}

function runCloudTransition(onCovered) {
  const w = (cloudCanvas.width = tw);
  const h = (cloudCanvas.height = th);
  const puffs = [];
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 4; col++) {
      const x = ((col + Math.random()) / 4) * w;
      const y = ((row + Math.random()) / 7) * h;
      puffs.push({
        x,
        y,
        r: w * (0.22 + Math.random() * 0.14),
        delay: Math.hypot((x - w * 0.4) / w, (y - h * 0.55) / h) * 0.5,
      });
    }
  }
  const start = performance.now();

  function step(now) {
    const time = Math.max(0, (now - start) / 1000);
    cCtx.clearRect(0, 0, w, h);
    puffs.forEach((p) => {
      const k = Math.min(1, Math.max(0, (time - p.delay) / 0.6));
      if (!k) return;
      const r = p.r * (0.35 + k * 0.85);
      const g = cCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      g.addColorStop(0, `rgba(255, 255, 255, ${k})`);
      g.addColorStop(0.65, `rgba(255, 253, 248, ${k * 0.92})`);
      g.addColorStop(1, "rgba(255, 253, 248, 0)");
      cCtx.fillStyle = g;
      cCtx.beginPath();
      cCtx.arc(p.x, p.y, r, 0, Math.PI * 2);
      cCtx.fill();
    });
    cCtx.fillStyle = `rgba(255, 254, 252, ${Math.min(1, Math.max(0, (time - 0.75) / 0.35))})`;
    cCtx.fillRect(0, 0, w, h);

    if (time < 1.4) cloudRaf = requestAnimationFrame(step);
    else onCovered();
  }

  cloudRaf = requestAnimationFrame(step);
}

function showLetterDirect() {
  clearSequenceTimers();
  cancelAnimationFrame(flightRaf);
  clearTrail();
  clearClouds();
  santaActor.classList.add("hidden");
  doorStage.classList.add("hidden");
  skipBtn.classList.add("hidden");

  document.body.classList.add("letter-mode");
  letterStage.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "instant" });
  isAnimating = false;
}

function startMagicSequence() {
  if (isAnimating) return;
  isAnimating = true;
  clearSequenceTimers();
  resizeTrailCanvas();

  posterHeader.classList.add("fade-away");
  posterFooter.classList.add("fade-away");
  doorLeaf.classList.add("open");
  doorArch.classList.add("portal-bright");
  doorTrigger.classList.add("zoom-portal");

  const t1 = setTimeout(() => {
    runSantaFlight(() => runCloudTransition(showLetterDirect));
  }, 900);
  sequenceTimers.push(t1);
}

function replayMagic() {
  clearSequenceTimers();
  cancelAnimationFrame(flightRaf);
  clearTrail();
  clearClouds();
  document.body.classList.remove("letter-mode");
  letterStage.classList.add("hidden");
  doorStage.classList.remove("hidden");
  skipBtn.classList.remove("hidden");

  posterHeader.classList.remove("fade-away");
  posterFooter.classList.remove("fade-away");
  doorLeaf.classList.remove("open");
  doorArch.classList.remove("portal-bright");
  doorTrigger.classList.remove("zoom-portal");
  santaActor.classList.add("hidden");
  isAnimating = false;
}

openDoorBtn.addEventListener("click", startMagicSequence);
doorTrigger.addEventListener("click", startMagicSequence);
doorTrigger.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    startMagicSequence();
  }
});
skipBtn.addEventListener("click", showLetterDirect);
replayMagicBtn.addEventListener("click", replayMagic);

if (waxStamp) {
  waxStamp.addEventListener("click", () => {
    const rect = waxStamp.getBoundingClientRect();
    spawnAmbientBurst(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
      30,
    );
    if (!isMuted && audioCtx) {
      playBellTone(1046.5, 0.8, 0.032);
      setTimeout(() => playBellTone(1318.5, 0.8, 0.025), 90);
      setTimeout(() => playBellTone(1567.98, 1.0, 0.028), 180);
    }
  });
}
// Cành thông trang trí đầu thư
function drawPine(svg) {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const greens = ["#2f4a22", "#415f2a", "#57752f", "#738a3a", "#95a14c"];
  let out = "";
  // [x0, y0, điểm uốn x, y, x1, y1]
  [
    [38, 40, 90, 14, 158, 40],
    [42, 38, 80, 40, 122, 66],
    [46, 36, 14, 44, 6, 88],
    [40, 40, 30, 76, 34, 116],
    [44, 36, 26, 22, 4, 40],
  ].forEach(([x0, y0, cx, cy, x1, y1]) => {
    out += `<path d="M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}" fill="none" stroke="#4a3820" stroke-width="2"/>`;
    for (let i = 0; i < 90; i++) {
      const t = i / 90;
      const u = 1 - t;
      const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
      const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
      const dir =
        Math.atan2(
          u * (cy - y0) + t * (y1 - cy),
          u * (cx - x0) + t * (x1 - cx),
        ) +
        (i % 2 ? 1 : -1) * (0.55 + rnd() * 0.5);
      const len = (8 + rnd() * 10) * (1 - t * 0.45);
      out += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(dir) * len).toFixed(1)} ${(Math.sin(dir) * len).toFixed(1)}" stroke="${greens[Math.floor(rnd() * 5)]}" stroke-width="1.3" stroke-linecap="round"/>`;
    }
  });
  [
    [30, 50, 6],
    [46, 56, 7.5],
    [57, 43, 4.5],
  ].forEach(([x, y, r]) => {
    out += `<circle cx="${x}" cy="${y}" r="${r}" fill="#8e1f24"/><circle cx="${x - r / 3}" cy="${y - r / 3}" r="${r / 4}" fill="#e58a7e"/>`;
  });
  svg.innerHTML = out;
}
document.querySelectorAll(".pine").forEach(drawPine);