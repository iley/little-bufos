(() => {
  'use strict';

  const WIDTH = 960, HEIGHT = 360, GROUND = 251;
  const SPAWN = 88, EXIT = 865;
  let levelIndex = 0, level = window.BufoLevels[0], gaps, platforms;
  const names = { builder: 'Builder', blocker: 'Blocker', jumper: 'Jumper' };
  const namesBufo = ['Pip','Moss','Dot','Fern','Bean','Roo','Fig','Bud','Bram','Pea','Rue','Sprig','Kit','Bo','Ivy','Puck','Nim','Pipkin','Twig','Sol'];

  // Three running poses from the reference GIF, with a row for each profession.
  const walkers = new Image();
  walkers.src = 'assets/walkers.png';
  const spriteRow = { builder: 1, blocker: 2, jumper: 3 };
  let canvas, ctx, background, notify = () => {}, state, frogs, marks, particles;
  const STEP = 1 / 120;
  let accumulator = 0, dirty = true;
  let clock = 0, lastTime = 0, nextSpawn = 0, spawned = 0;
  let cursor = null, audio, frame = 0;

  function emit() { notify({ ...state, counts: { ...state.counts } }); }
  function spawn(position) {
    const { x, y = level.spawnY ?? GROUND, dir = 1 } =
      typeof position === 'number' ? { x: position } : position;
    const id = spawned++;
    frogs.push({ id, x, y, dir, pace: 21 + (id * 3 % 8),
      job: null, motion: 'walk', anim: id * 1.7, vy: 0 });
  }

  function restart() {
    const sound = state?.sound ?? false;
    state = { paused: true, speed: 1, sound, job: level.supplies.builder ? 'builder' : 'jumper', levelIndex, counts: { ...level.supplies },
      saved: 0, total: level.total, goal: level.goal, lost: 0, outcome: null };
    frogs = []; marks = []; particles = []; spawned = 0; clock = 0; accumulator = 0;
    cursor = null; nextSpawn = 1.35;
    gaps = level.gaps.map(gap => ({ y: GROUND, ...gap, fromLeft: 0, fromRight: 0, triggered: false, lowering: 0 }));
    platforms = level.platforms ?? [
      ...gaps.map((gap, i) => ({ left: i ? gaps[i-1].right : 0, right: gap.left, y: GROUND })),
      { left: gaps.at(-1)?.right ?? 0, right: WIDTH, y: GROUND }
    ];
    for (const x of level.start) spawn(x);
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
      state.saved++; sparkle(level.exitX ?? EXIT, frog.y - 11, '#ffe29a'); pip(600, 940);
    } else {
      state.lost++; pip(150, 65);
    }
    emit();
  }

  function complete(gap) {
    return gap.fromLeft + gap.fromRight >= gap.right - gap.left;
  }

  // Surfaces are one-way floors. Descending feet land on the first floor they cross.
  function landing(x, top, bottom) {
    let floor = Infinity;
    for (const p of platforms) {
      if (x >= p.left && x <= p.right && p.y >= top && p.y <= bottom) floor = Math.min(floor, p.y);
    }
    for (const gap of gaps) {
      if (gap.y < top || gap.y > bottom || x < gap.left || x > gap.right) continue;
      if (x <= gap.left + gap.fromLeft || x >= gap.right - gap.fromRight) floor = Math.min(floor, gap.y);
    }
    return floor;
  }

  function crosses(a, b, x) {
    return (a - x) * (b - x) <= 0;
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
    const wall = level.platforms ? 4 : SPAWN - 5;
    if (frog.x < wall) { frog.x = wall; frog.dir = 1; }
    const exitX = level.exitX ?? EXIT;
    if (frog.y === (level.exitY ?? GROUND) && crosses(old, frog.x, exitX)) {
      finish(frog, true); return;
    }
    for (const ladder of level.ladders ?? []) {
      if (frog.y === ladder.bottom && crosses(old, frog.x, ladder.x)) {
        frog.x = ladder.x; frog.motion = 'climb'; frog.ladder = ladder;
        return;
      }
    }
    for (const gap of gaps) {
      if (complete(gap)) continue;
      if (gap.kind === 'drawbridge' && !gap.triggered && frog.y === (gap.leverY ?? gap.y) && crosses(old, frog.x, gap.lever)) {
        gap.triggered = true;
        label(frog, 'Drawbridge lowering');
        pip(320, 740);
      }
      if (gap.y !== frog.y) continue;
      const edge = frog.dir > 0 ? gap.left + gap.fromLeft : gap.right - gap.fromRight;
      // Accept jobs assigned in the last pixel before stepping off the ledge.
      if ((edge - old) * frog.dir < 0 || (edge - frog.x) * frog.dir > 1) continue;
      if (frog.job === 'builder' && gap.kind === 'timber') {
        frog.motion = 'build'; frog.x = edge - frog.dir; frog.gap = gap;
      } else if (frog.job === 'jumper') {
        frog.motion = 'jump'; frog.vy = -164;
        sparkle(frog.x, frog.y - 2, '#ddd797', 4); pip(180, 400);
      }
      break;
    }
    if (frog.motion === 'walk' && landing(frog.x, frog.y, frog.y) === Infinity) {
      frog.motion = 'fall'; frog.vy = 0;
    }
  }

  function airborne(frog, dt) {
    const jumping = frog.motion === 'jump';
    const oldY = frog.y;
    frog.x += frog.dir * (jumping ? 105 : 10) * dt;
    frog.vy += (jumping ? 320 : 185) * dt;
    frog.y += frog.vy * dt;
    const floor = landing(frog.x, oldY, frog.y);
    if (floor !== Infinity) {
      frog.y = floor; frog.motion = 'walk'; sparkle(frog.x, floor, '#c2d97e', 4);
    } else if (frog.y > HEIGHT + 16) finish(frog, false);
  }

  function tick(dt) {
    clock += dt;
    for (const gap of gaps) {
      if (!gap.triggered || gap.lowering === 1) continue;
      gap.lowering = Math.min(1, gap.lowering + dt / 1.8);
      if (gap.lowering === 1) {
        gap.fromLeft = gap.right - gap.left;
        pip(410, 620);
      }
    }
    if (clock >= nextSpawn && spawned < level.total) { spawn(SPAWN); nextSpawn += 1.45; }
    for (const frog of frogs) {
      frog.anim += dt;
      switch (frog.motion) {
        case 'walk': updateWalker(frog, dt); break;
        case 'build': {
          const gap = frog.gap;
          const side = frog.dir > 0 ? 'fromLeft' : 'fromRight';
          const remaining = gap.right - gap.left - gap.fromLeft - gap.fromRight;
          const previous = Math.floor(gap[side] / 8);
          gap[side] += Math.min(remaining, 30 * dt);
          frog.x = frog.dir > 0 ? gap.left + gap.fromLeft - 1 : gap.right - gap.fromRight + 1;
          if (previous !== Math.floor(gap[side] / 8)) sparkle(frog.x, frog.y - 2, '#eab675', 3);
          if (complete(gap)) frog.motion = 'walk';
          break;
        }
        case 'climb':
          frog.y = Math.max(frog.ladder.top, frog.y - 38 * dt);
          if (frog.y === frog.ladder.top) {
            frog.dir = frog.ladder.exitDir; frog.motion = 'walk';
          }
          break;
        case 'jump':
        case 'fall':
          airborne(frog, dt);
          break;
      }
    }
    frogs = frogs.filter(f => f.motion !== 'done');
    if (state.lost > level.total - level.goal || (spawned === level.total && !frogs.length)) {
      state.outcome = state.saved >= level.goal ? 'win' : 'lose';
    } else if (state.saved >= level.goal && spawned === level.total && frogs.every(f => f.motion === 'block')) {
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
      // Keep a blocker selectable when walkers bunch up against it.
      if (state.job === 'blocker' && frog.motion === 'block' && Math.abs(dx) <= 8) return frog;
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
    dirty = true;
    if (!frog) return;
    const job = state.job;
    if (frog.motion === 'block' && job === 'blocker') {
      frog.motion = 'walk'; frog.job = null; label(frog, 'Released');
    } else {
      if (frog.motion === 'build' || frog.job === job) { label(frog, names[frog.job]); return; }
      if (!state.counts[job]) { label(frog, 'No uses left'); return; }
      if (job !== 'blocker' && !gaps.some(gap => (level.platforms || frog.x < gap.right) &&
          !complete(gap) && (job !== 'builder' || gap.kind === 'timber'))) {
        label(frog, 'No crossing ahead'); return;
      }
      state.counts[job]--;
      frog.job = job; frog.motion = job === 'blocker' ? 'block' : 'walk';
      label(frog, names[job]); sparkle(frog.x, frog.y - 13, '#faf2ad');
    }
    pip(420, 680); emit(); draw();
  }

  function drawFrog(frog) {
    if (!walkers.complete || !walkers.naturalWidth) return;
    const frame = ['walk','climb'].includes(frog.motion) ? Math.floor(frog.anim * 7) % 3 : 0;
    const row = spriteRow[frog.job] || 0;
    ctx.save();
    ctx.translate(Math.round(frog.x), Math.round(frog.y));
    ctx.scale(-frog.dir, 1);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(walkers, frame * 144, row * 144, 144, 144, -23, -44, 46, 46);
    ctx.restore();
  }

  function drawBridge(gap) {
    if (gap.kind === 'drawbridge') {
      const hinge = gap.hingeLeft ? gap.left : gap.right;
      const leverY = gap.leverY ?? gap.y;
      if (leverY !== gap.y) {
        // A visible cable connects controls on different floors to their winch.
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(gap.lever, leverY + 3);
        ctx.lineTo(gap.lever, leverY + 12);
        ctx.lineTo(hinge, gap.y + 12);
        ctx.lineTo(hinge, gap.y + 3);
        ctx.lineWidth = 3; ctx.strokeStyle = '#584a53'; ctx.stroke();
        ctx.lineWidth = 1; ctx.strokeStyle = '#d7a478'; ctx.stroke();
        ctx.restore();
      }
      // The deck swings up from the water to meet the near bank.
      ctx.save();
      ctx.translate(hinge, gap.y);
      if (gap.hingeLeft) ctx.scale(-1, 1);
      ctx.rotate(-(1 - gap.lowering) * Math.PI * .44);
      const width = gap.right - gap.left;
      ctx.fillStyle = '#533c3b'; ctx.fillRect(-width, 0, width, 7);
      for (let x = -width; x < 0; x += 8) {
        ctx.fillStyle = '#c28e63'; ctx.fillRect(x, 0, 7, 4);
        ctx.fillStyle = '#ecc598'; ctx.fillRect(x, 0, 7, 1);
      }
      ctx.restore();
      ctx.save();
      ctx.translate(gap.lever, leverY);
      ctx.fillStyle = '#594747'; ctx.fillRect(-9, -5, 18, 5);
      const tip = gap.triggered ? 7 : -7;
      ctx.lineWidth = 3; ctx.strokeStyle = '#f7d99b'; ctx.beginPath();
      ctx.moveTo(0,-5); ctx.lineTo(tip,-18); ctx.stroke();
      ctx.fillStyle = gap.triggered ? '#a4e19a' : '#ff956a'; ctx.fillRect(tip-4,-23,8,7);
      ctx.restore();
      return;
    }
    for (const [left, right] of [[gap.left, gap.left + gap.fromLeft], [gap.right - gap.fromRight, gap.right]]) {
      for (let x = left; x < right; x += 8) {
        const w = Math.min(8, right - x);
        ctx.fillStyle = '#513d38'; ctx.fillRect(x, gap.y, w, 7);
        ctx.fillStyle = '#b4784c'; ctx.fillRect(x, gap.y, Math.min(7,w), 4);
        ctx.fillStyle = '#e7aa65'; ctx.fillRect(x, gap.y, Math.min(7,w), 1);
        if (Math.round(x-left)%24 === 0) { ctx.fillStyle = '#70513e'; ctx.fillRect(x,gap.y+4,3,10); }
      }
    }
  }

  function drawLadder(ladder) {
    for (const x of [ladder.x-7, ladder.x+6]) {
      ctx.fillStyle = '#573f37'; ctx.fillRect(x-1,ladder.top-5,4,ladder.bottom-ladder.top+5);
      ctx.fillStyle = '#f0be80'; ctx.fillRect(x,ladder.top-5,2,ladder.bottom-ladder.top+5);
    }
    for (let y = ladder.bottom-4; y >= ladder.top; y -= 8) {
      ctx.fillStyle = '#704d38'; ctx.fillRect(ladder.x-7,y,15,4);
      ctx.fillStyle = '#ddb589'; ctx.fillRect(ladder.x-7,y,15,2);
    }
  }

  function textTag(x,y,text) {
    ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
    const width = Math.ceil(ctx.measureText(text).width) + 10;
    x = Math.max(width/2+2,Math.min(WIDTH-width/2-2,x));
    ctx.fillStyle = '#29392e'; ctx.fillRect(Math.round(x-width/2), Math.round(y)-13, width, 18);
    ctx.fillStyle = '#fff3ce'; ctx.fillText(text, Math.round(x), Math.round(y));
  }

  function draw() {
    if (!ctx) return;
    ctx.drawImage(background,0,0); gaps.forEach(drawBridge);
    level.ladders?.forEach(drawLadder);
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
      // Render cadence and fast-forward must not change jump range or collisions.
      accumulator += elapsed * state.speed;
      while (accumulator >= STEP && !state.outcome) {
        tick(STEP);
        accumulator -= STEP;
      }
      dirty = true;
    }
    if (marks.length || particles.length) dirty = true;
    marks.forEach(m => m.life -= elapsed);
    marks = marks.filter(m => m.life > 0);
    for (const p of particles) { p.life -= elapsed; p.x += p.vx*elapsed; p.y += p.vy*elapsed; p.vy += 55*elapsed; }
    particles = particles.filter(p => p.life > 0);
    if (dirty) { draw(); dirty = false; }
    frame = requestAnimationFrame(loop);
  }

  window.BufoGame = {
    init(target, onChange) {
      cancelAnimationFrame(frame);
      canvas = target; canvas.width = WIDTH; canvas.height = HEIGHT;
      ctx = canvas.getContext('2d'); ctx.imageSmoothingEnabled = false;
      background = document.createElement('canvas'); background.width = WIDTH; background.height = HEIGHT;
      notify = onChange;
      walkers.onload = () => { dirty = true; };
      canvas.onpointermove = event => { cursor = point(event); dirty = true; };
      canvas.onpointerleave = () => { cursor = null; dirty = true; };
      canvas.onpointerdown = assign;
      lastTime = performance.now(); this.loadLevel(0); frame = requestAnimationFrame(loop);
    },
    loadLevel(index) {
      if (!Number.isInteger(index) || !window.BufoLevels[index]) return;
      levelIndex = index;
      level = window.BufoLevels[index];
      const brush = background.getContext('2d');
      if (level.scene === 'sunset') window.drawLandscape(brush);
      else if (level.platforms) window.drawVerticalScene(brush, level);
      else window.drawTrailScene(brush, level);
      restart();
    },
    togglePause() { if (!state.outcome) { state.paused = !state.paused; emit(); } },
    restart,
    setJob(id) { if (Object.hasOwn(level.supplies,id) && level.supplies[id] && !state.outcome) { state.job = id; dirty = true; emit(); } },
    setSpeed() { state.speed = state.speed % 3 + 1; emit(); },
    toggleSound() { state.sound = !state.sound; pip(440,660); emit(); }
  };
})();
