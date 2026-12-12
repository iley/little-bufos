window.BufoLevels = [
  {
    title: 'Sunset Crossing', scene: 'sunset', total: 20, goal: 15,
    hint: 'Build a bridge to get the flock across the ravine.',
    supplies: { builder: 3, blocker: 4, jumper: 5 },
    start: [104, 132, 160, 198, 226, 269, 296, 337],
    gaps: [{ left: 398, right: 487, kind: 'timber' }]
  },
  {
    title: 'Moonwheel Mill', scene: 'mill', total: 16, goal: 15,
    hint: 'Send a jumper to the lever on the far bank. Hold the flock back until the drawbridge is down.',
    supplies: { builder: 0, blocker: 2, jumper: 2 },
    start: [110, 150, 195, 234, 270, 304, 332, 362],
    gaps: [{ left: 392, right: 480, kind: 'drawbridge', lever: 511 }]
  },
  {
    title: 'Switchback Quarry', scene: 'quarry', total: 18, goal: 16,
    hint: 'Turn an island Bufo back to the lever. Hold the near flock and bridge the wide shaft.',
    supplies: { builder: 1, blocker: 2, jumper: 0 },
    start: [106, 144, 182, 223, 263, 466, 502, 544],
    gaps: [
      { left: 312, right: 392, kind: 'drawbridge', lever: 448 },
      { left: 594, right: 734, kind: 'timber' }
    ]
  }
];
