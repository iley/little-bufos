(() => {
  'use strict';

  const WIDTH = 960, HEIGHT = 360, GROUND = 251;
  const SPAWN = 88, GAP = 398, FAR_BANK = 487, EXIT = 865;
  const TOTAL = 20, GOAL = 15;
  const supplies = { builder: 3, blocker: 4, jumper: 5 };
  const names = { builder: 'Builder', blocker: 'Blocker', jumper: 'Jumper' };
  const namesBufo = ['Pip','Moss','Dot','Fern','Bean','Roo','Fig','Bud','Bram','Pea','Rue','Sprig','Kit','Bo','Ivy','Puck','Nim','Pipkin','Twig','Sol'];

  // Three running poses from the reference GIF, with a row for each profession.
  const walkers = new Image();
  walkers.src = 'assets/walkers.png';
  const spriteRow = { builder: 1, blocker: 2, jumper: 3 };
  let canvas, ctx, background, notify = () => {}, state, frogs, marks, particles;
  let clock = 0, lastTime = 0, nextSpawn = 0, spawned = 0, bridge = 0;
  let cursor = null, audio, frame = 0;

  function emit() { notify({ ...state, counts: { ...state.counts } }); }
  function spawn(x) {
    const id = spawned++;
    frogs.push({ id, x, y: GROUND, dir: 1, pace: 21 + (id * 3 % 8),
      job: null, motion: 'walk', anim: id * 1.7, vy: 0 });
  }

  function restart() {
    const sound = state?.sound ?? false;
    state = { paused: true, speed: 1, sound, job: 'builder', counts: { ...supplies },
      saved: 0, total: TOTAL, goal: GOAL, lost: 0, outcome: null };
    frogs = []; marks = []; particles = []; spawned = 0; bridge = 0; clock = 0;
    cursor = null; nextSpawn = 1.35;
    for (const x of [104, 132, 160, 198, 226, 269, 296, 337]) spawn(x);
    emit(); draw();
  }

  function pip(frequency, end, duration = .09) {
    if (!state.sound) return;
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      audio ||= new Context();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      const osc = audio.createOscillator(), gain = audio.createGain(), now = audio.currentTime;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(frequency, now);
      osc.frequency.exponentialRampToValueAtTime(end, now + duration);
      gain.gain.setValueAtTime(.055, now);
      gain.gain.exponentialRampToValueAtTime(.001, now + duration);
      osc.connect(gain); gain.connect(audio.destination);
      osc.start(now); osc.stop(now + duration);
    } catch { /* Audio availability never affects the simulation. */ }
  }

  function sparkle(x, y, color, count = 6) {
    for (let i = 0; i < count; i++) {
      const angle = (i + .4) * Math.PI * 2 / count;
      particles.push({x, y, vx: Math.cos(angle) * 17, vy: Math.sin(angle) * 17 - 16, life: .55, color});
    }
  }

  function finish(frog, rescued) {
    frog.motion = 'done';
    if (rescued) {
      state.saved++; sparkle(EXIT, GROUND - 11, '#ffe29a'); pip(600, 940);
    } else {
      state.lost++; pip(150, 65);
    }
    emit();
  }

  function updateWalker(frog, dt) {
    const old = frog.x;
    const dx = frog.dir * frog.pace * dt;
    for (const other of frogs) {
      if (other.motion !== 'block' || Math.abs(frog.y - other.y) > 12) continue;
      const ahead = (other.x - old) * frog.dir;
      if (ahead >= 0 && ahead <= 9 + Math.abs(dx)) { frog.dir *= -1; return; }
    }
    frog.x += dx;
    if (frog.x < SPAWN - 5) { frog.x = SPAWN - 5; frog.dir = 1; }
    if (frog.x > EXIT) { finish(frog, true); return; }
    const edge = GAP + bridge;
    if (bridge >= FAR_BANK - GAP || frog.dir < 0 || frog.x < edge - 2 || frog.x >= FAR_BANK) return;
    if (frog.job === 'builder') {
      frog.motion = 'build'; frog.x = edge - 2;
    } else if (frog.job === 'jumper') {
      frog.motion = 'jump'; frog.vy = -164;
      sparkle(frog.x, GROUND - 2, '#ddd797', 4); pip(180, 400);
    } else if (frog.x > edge + 1) {
      frog.motion = 'fall'; frog.vy = 0;
    }
  }

  function tick(dt) {
    clock += dt;
    if (clock >= nextSpawn && spawned < TOTAL) { spawn(SPAWN); nextSpawn += 1.45; }
    for (const frog of frogs) {
      frog.anim += dt;
      switch (frog.motion) {
        case 'walk': updateWalker(frog, dt); break;
        case 'build': {
          const previous = Math.floor(bridge / 8);
          bridge = Math.min(FAR_BANK - GAP, bridge + 30 * dt);
          frog.x = GAP + bridge - 2;
          if (previous !== Math.floor(bridge / 8)) sparkle(frog.x + 3, GROUND - 2, '#eab675', 3);
          if (bridge === FAR_BANK - GAP) { frog.motion = 'walk'; frog.x = FAR_BANK; }
          break;
        }
        case 'jump':
          frog.x += 105 * dt; frog.vy += 320 * dt; frog.y += frog.vy * dt;
          if (frog.y >= GROUND) { frog.y = GROUND; frog.motion = 'walk'; sparkle(frog.x, GROUND, '#c2d97e', 4); }
          break;
        case 'fall':
          frog.x += 10 * dt; frog.vy += 185 * dt; frog.y += frog.vy * dt;
          if (frog.y > HEIGHT + 16) finish(frog, false);
          break;
      }
    }
    frogs = frogs.filter(f => f.motion !== 'done');
    if (state.lost > TOTAL - GOAL || (spawned === TOTAL && !frogs.length)) {
      state.outcome = state.saved >= GOAL ? 'win' : 'lose';
    } else if (state.saved >= GOAL && spawned === TOTAL && frogs.every(f => f.motion === 'block')) {
      state.outcome = 'win';
    }
    if (state.outcome) { state.paused = true; emit(); }
  }

  function pick(point) {
    if (!point) return null;
    let best = null, distance = Infinity;
    for (const frog of frogs) {
      if (!['walk','block','build'].includes(frog.motion)) continue;
      const dx = point.x - frog.x, dy = point.y - (frog.y - 16);
      if (Math.abs(dx) > 21 || Math.abs(dy) > 21) continue;
      const d = dx * dx + dy * dy * .5;
      if (d < distance) { best = frog; distance = d; }
    }
    return best;
  }
  function point(event) {
    const r = canvas.getBoundingClientRect();
    return { x: (event.clientX - r.left) * WIDTH / r.width, y: (event.clientY - r.top) * HEIGHT / r.height };
  }
  function label(frog, value) {
    marks = [{x: frog.x, y: frog.y - 42, text: value, life: 1.15}];
  }
  function assign(event) {
    if (state.outcome || event.button > 0) return;
    cursor = point(event);
    const frog = pick(cursor);
    if (!frog) return;
    const job = state.job;
    if (frog.motion === 'block' && job === 'blocker') {
      frog.motion = 'walk'; frog.job = null; label(frog, 'Released');
    } else {
      if (frog.motion === 'build' || frog.job === job) { label(frog, names[frog.job]); return; }
      if (!state.counts[job]) { label(frog, 'No uses left'); return; }
      if (job !== 'blocker' && (frog.x >= FAR_BANK || bridge >= FAR_BANK - GAP)) {
        label(frog, frog.x >= FAR_BANK ? 'Already across' : 'Bridge complete'); return;
      }
      state.counts[job]--;
      frog.job = job; frog.motion = job === 'blocker' ? 'block' : 'walk';
      label(frog, names[job]); sparkle(frog.x, frog.y - 13, '#faf2ad');
    }
    pip(420, 680); emit(); draw();
  }

  function drawFrog(frog) {
    if (!walkers.complete || !walkers.naturalWidth) return;
    const frame = frog.motion === 'walk' ? Math.floor(frog.anim * 7) % 3 : 0;
    const row = spriteRow[frog.job] || 0;
    ctx.save();
    ctx.translate(Math.round(frog.x), Math.round(frog.y));
    ctx.scale(-frog.dir, 1);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(walkers, frame * 144, row * 144, 144, 144, -23, -44, 46, 46);
    ctx.restore();
  }

  function drawBridge() {
    for (let x = GAP; x < GAP + bridge; x += 8) {
      const w = Math.min(8, GAP + bridge - x);
      ctx.fillStyle = '#513d38'; ctx.fillRect(x, GROUND, w, 7);
      ctx.fillStyle = '#b4784c'; ctx.fillRect(x, GROUND, Math.min(7,w), 4);
      ctx.fillStyle = '#e7aa65'; ctx.fillRect(x, GROUND, Math.min(7,w), 1);
      if ((x-GAP)%24 === 0) { ctx.fillStyle = '#70513e'; ctx.fillRect(x,GROUND+4,3,10); }
    }
  }

  function textTag(x,y,text) {
    ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
    const width = Math.ceil(ctx.measureText(text).width) + 10;
    x = Math.max(width/2+2,Math.min(WIDTH-width/2-2,x));
    ctx.fillStyle = '#29392e'; ctx.fillRect(Math.round(x-width/2), Math.round(y)-11, width, 15);
    ctx.fillStyle = '#fff3ce'; ctx.fillText(text, Math.round(x), Math.round(y));
  }

  function draw() {
    if (!ctx) return;
    ctx.drawImage(background,0,0); drawBridge();
    frogs.forEach(drawFrog);
    for (const p of particles) { ctx.fillStyle = p.color; ctx.fillRect(Math.round(p.x),Math.round(p.y),2,2); }
    const hover = !state.outcome && pick(cursor);
    canvas.style.cursor = hover ? 'pointer' : 'default';
    if (hover) {
      const x = Math.round(hover.x), y = Math.round(hover.y)-41;
      ctx.fillStyle = '#fff2ad';
      for (const i of [-1,1]) {
        ctx.fillRect(x+i*21-1,y,2,5); ctx.fillRect(x+(i>0?16:-22),y,6,2);
        ctx.fillRect(x+i*21-1,y+38,2,4); ctx.fillRect(x+(i>0?16:-22),y+41,6,2);
      }
      if (!marks.length) textTag(x, y-5, namesBufo[hover.id] + (hover.job ? ' · '+names[hover.job] : ''));
    }
    for (const m of marks) textTag(m.x,m.y - (1.15-m.life)*7,m.text);
  }

  function loop(now) {
    const elapsed = Math.min((now-lastTime)/1000, .08);
    lastTime = now;
    if (!state.paused && !state.outcome) {
      let remaining = elapsed * state.speed;
      while (remaining > .00001 && !state.outcome) {
        const dt = Math.min(remaining, 1/60);
        tick(dt); remaining -= dt;
      }
    }
    marks.forEach(m => m.life -= elapsed);
    marks = marks.filter(m => m.life > 0);
    for (const p of particles) { p.life -= elapsed; p.x += p.vx*elapsed; p.y += p.vy*elapsed; p.vy += 55*elapsed; }
    particles = particles.filter(p => p.life > 0);
    draw(); frame = requestAnimationFrame(loop);
  }

  window.BufoGame = {
    init(target, onChange) {
      cancelAnimationFrame(frame);
      canvas = target; canvas.width = WIDTH; canvas.height = HEIGHT;
      ctx = canvas.getContext('2d'); ctx.imageSmoothingEnabled = false;
      background = document.createElement('canvas'); background.width = WIDTH; background.height = HEIGHT;
      window.drawLandscape(background.getContext('2d'));
      notify = onChange;
      canvas.onpointermove = event => { cursor = point(event); };
      canvas.onpointerleave = () => { cursor = null; };
      canvas.onpointerdown = assign;
      lastTime = performance.now(); restart(); frame = requestAnimationFrame(loop);
    },
    togglePause() { if (!state.outcome) { state.paused = !state.paused; emit(); } },
    restart,
    setJob(id) { if (Object.hasOwn(supplies,id) && !state.outcome) { state.job = id; emit(); } },
    setSpeed() { state.speed = state.speed % 3 + 1; emit(); },
    toggleSound() { state.sound = !state.sound; pip(440,660); emit(); }
  };
})();
