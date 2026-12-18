(() => {
  const get = id => document.getElementById(id);
  const paths = {
    book:'<path d="M2 4h6l2 2 2-2h6v12h-6l-2 2-2-2H2zM10 6v11"/>',
    mute:'<path d="M2 8h3l5-4v12l-5-4H2zM14 7l5 6m0-6-5 6"/>',
    sound:'<path d="M2 8h3l5-4v12l-5-4H2zM13 7q4 3 0 6m3-9q6 6 0 12"/>',
    frog:'<path d="M2 8V5h4v2h7V5h4v3l2 2v5l-3 2H5l-3-3zM6 12h1m5 0h1"/>',
    flag:'<path d="M4 18V3h12l-3 3 3 3H4"/>',
    home:'<path d="m2 10 8-7 8 7M5 8v9h10V8m-7 9v-6h4v6"/>',
    play:'<path fill="currentColor" stroke="none" d="M5 3v14l12-7z"/>',
    pause:'<path stroke-width="4" d="M6 3v14m8-14v14"/>',
    fast:'<path fill="currentColor" stroke="none" d="m2 4 8 6-8 6zm8 0 8 6-8 6z"/>',
    restart:'<path d="M3 9a7 7 0 1 1 1 5M3 3v6h6"/>',
    case:'<path d="M2 7h16v10H2zM7 7V4h6v3M2 11h16m-9-1v3h2v-3"/>'
  };
  function icon(el, id) {
    el.innerHTML = '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">' + paths[id] + '</svg>';
  }
  document.querySelectorAll('[data-icon]').forEach(el => icon(el, el.dataset.icon));
  const game = window.BufoGame;
  const levels = window.BufoLevels;
  const best = levels.map(level => {
    try { return Number(localStorage.getItem('bufos.best.' + level.scene)) || 0; }
    catch { return 0; }
  });
  function showBest(button, index) {
    const level = levels[index];
    const record = best[index] >= level.goal;
    button.classList.toggle('cleared', record);
    button.title = level.title + (record ? ' · Best ' + best[index] + '/' + level.total : '');
    button.setAttribute('aria-label', 'Level ' + (index + 1) + ', ' + button.title);
  }
  const levelButtons = levels.map((level, index) => {
    const button = document.createElement('button');
    const number = document.createElement('span');
    number.className = 'routeNumber';
    number.textContent = String(index + 1).padStart(2, '0');
    const title = document.createElement('span');
    title.textContent = level.title;
    button.append(number, title);
    showBest(button, index);
    button.onclick = () => {
      if (state.levelIndex !== index) game.loadLevel(index);
    };
    get('routeNav').append(button);
    return button;
  });
  let state;
  function showLevel(index) {
    const level = levels[index];
    levelButtons.forEach((button, i) => button.setAttribute('aria-current', i === index ? 'step' : 'false'));
    get('lvl').textContent = level.title;
    get('levelNumber').textContent = 'LEVEL ' + String(index + 1).padStart(2, '0');
    get('flock').textContent = level.total;
    get('goal').textContent = level.goal;
    const objective = 'Guide at least ' + level.goal + ' of the ' + level.total + ' Bufos to the flag.';
    get('world').setAttribute('aria-label', level.title + '. ' + objective);
    get('guideGoal').textContent = objective;
    document.title = 'Little Bufos · ' + level.title;
  }
  function refresh(s) {
    if (s.levelIndex !== state?.levelIndex) showLevel(s.levelIndex);
    state = s;
    get('lost').hidden = !s.lost;
    get('lost').textContent = s.lost + ' lost';
    get('saved').textContent = String(s.saved).padStart(2,'0');
    get('playText').textContent = s.paused ? 'Play' : 'Pause';
    icon(get('play').firstElementChild, s.paused ? 'play' : 'pause');
    get('play').disabled = Boolean(s.outcome);
    get('rate').textContent = s.speed + '×';
    icon(get('sound').firstElementChild, s.sound ? 'sound' : 'mute');
    get('sound').title = 'Turn sound ' + (s.sound ? 'off' : 'on');
    get('sound').setAttribute('aria-label',get('sound').title);
    get('status').lastElementChild.textContent = s.outcome ? 'Finished' : s.paused ? 'Paused' : 'Running';
    get('status').classList.toggle('running',!s.paused && !s.outcome);
    document.querySelectorAll('[data-job]').forEach(btn => {
      const job = btn.dataset.job;
      btn.disabled = levels[s.levelIndex].supplies[job] === 0;
      btn.classList.toggle('active',job === s.job);
      btn.setAttribute('aria-pressed',String(job === s.job));
      btn.querySelector('.stock').textContent = '×' + s.counts[job];
    });
    get('result').hidden = !s.outcome;
    if (s.outcome) {
      const won = s.outcome === 'win';
      if (won && s.saved > best[s.levelIndex]) {
        best[s.levelIndex] = s.saved;
        showBest(levelButtons[s.levelIndex], s.levelIndex);
        try { localStorage.setItem('bufos.best.' + levels[s.levelIndex].scene, String(s.saved)); }
        catch { /* Scores remain available for this session. */ }
      }
      const lastLevel = s.levelIndex === levels.length - 1;
      get('resultTitle').textContent = won ? 'Home sweet home!' : 'Try the crossing again';
      get('resultBody').textContent = won
        ? s.saved + ' of ' + s.total + ' home · Best ' + best[s.levelIndex] + '/' + s.total
        : s.lost + ' lost · ' + s.goal + ' needed to win';
      get('again').textContent = won ? 'Replay level' : 'Try again';
      get('nextLevel').hidden = !won || lastLevel;
    }
  }
  game.init(get('world'),refresh);
  get('play').onclick = () => game.togglePause();
  get('speed').onclick = () => game.setSpeed();
  get('sound').onclick = () => game.toggleSound();
  get('restart').onclick = get('again').onclick = () => game.restart();
  get('nextLevel').onclick = () => game.loadLevel(state.levelIndex + 1);
  document.querySelectorAll('[data-job]').forEach(btn => btn.onclick = () => game.setJob(btn.dataset.job));
  const guide = get('guide');
  const jobs = [...document.querySelectorAll('[data-job]')];
  document.addEventListener('keydown', event => {
    if (guide.open || state.outcome || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key === 'p') game.togglePause();
    else if (key === 'f') game.setSpeed();
    else if (/^[123]$/.test(key)) jobs[Number(key) - 1].click();
  });
  let resume = false;
  function openGuide() {
    resume = !state.paused && !state.outcome;
    if (resume) game.togglePause();
    guide.showModal();
  }
  get('guideBtn').onclick = openGuide;
  get('close').onclick = get('gotIt').onclick = () => guide.close();
  guide.addEventListener('close', () => { if (resume && state.paused && !state.outcome) game.togglePause(); });

  // Saved scores identify returning players from before the guide opened automatically.
  let firstVisit = !best.some(score => score > 0);
  try { firstVisit = firstVisit && !localStorage.getItem('bufos.guideSeen'); }
  catch { /* Storage may be disabled. */ }
  if (firstVisit) {
    openGuide();
    try { localStorage.setItem('bufos.guideSeen', '1'); }
    catch { /* The guide will appear again on reload. */ }
  }
})();
