const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

// Drive the public controls and canvas with a virtual animation clock.
function play(index, fps = 60) {
  let now = 0, frame, state;
  const ctx = new Proxy({ measureText: () => ({width: 50}) }, { get: (o,k) => o[k] ?? (() => {}) });
  const canvas = {
    style: {}, getContext: () => ctx,
    getBoundingClientRect: () => ({left: 0, top: 0, width: 960, height: 360})
  };
  const window = { drawLandscape() {}, drawTrailScene() {}, drawVerticalScene() {} };
  const context = vm.createContext({
    window, Image: class {}, document: {createElement: () => canvas},
    performance: {now: () => now}, cancelAnimationFrame() {},
    requestAnimationFrame(fn) { frame = fn; }
  });
  for (const file of ['levels.js', 'game.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context);
  }
  const game = window.BufoGame;
  game.init(canvas, s => { state = s; });
  game.loadLevel(index);
  return {
    game, get state() { return state; },
    assign(job, x, y = 251) {
      game.setJob(job);
      canvas.onpointerdown({clientX: x, clientY: y - 16, button: 0});
    },
    run(seconds) {
      if (state.paused) game.togglePause();
      for (let i = 0; i < Math.round(seconds * fps) && !state.outcome; i++) {
        now += 1000 / fps;
        frame(now);
      }
    }
  };
}

const routes = [
  [['builder',337]],
  [['jumper',362],['blocker',332],[6],['blocker',332]],
  [['builder',544],['blocker',502],[4],['blocker',502]],
  [['blocker',673,190],['builder',455,106]],
  [['jumper',644,299],['builder',587,299]],
  [['builder',328,272],['blocker',555,138],[9],['blocker',555,138]],
  [['jumper',288,94],['builder',810,299],['blocker',892,299]]
];
routes.forEach((steps, index) => test('level ' + (index + 1) + ' can be completed', () => {
  const session = play(index, 30);
  for (const step of steps) {
    if (step.length === 1) session.run(step[0]);
    else session.assign(...step);
  }
  session.run(130);
  assert.equal(session.state.outcome, 'win', JSON.stringify(session.state));
}));

test('a builder assigned in the last pixel still builds', () => {
  const session = play(0, 60);
  session.run(140 / 60); // Leader at x = 337 + 26 * 140/60.
  session.game.togglePause();
  session.assign('builder', 397);
  session.run(90);
  assert.equal(session.state.saved, 20);
});

test('speed and display cadence preserve the same rescue count', () => {
  for (const [fps, speed] of [[30, 1], [60, 2], [144, 3]]) {
    const session = play(6, fps);
    for (const step of routes[6]) session.assign(...step);
    for (let i = 1; i < speed; i++) session.game.setSpeed();
    session.run(120 / speed);
    assert.equal(session.state.saved, 18);
  }
});

test('failure stops play and restart restores the paused flock', () => {
  const session = play(1);
  session.assign('builder', 362);
  assert.equal(session.state.job, 'jumper');
  session.run(12);
  assert.equal(session.state.outcome, 'lose');
  assert.equal(session.state.paused, true);
  session.game.restart();
  assert.equal(session.state.lost, 0);
  assert.equal(session.state.outcome, null);
  assert.equal(session.state.paused, true);
});
