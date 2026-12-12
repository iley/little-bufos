window.BufoLevels = [
  {
    title: 'Sunset Crossing', scene: 'sunset', total: 20, goal: 15,
    supplies: { builder: 3, blocker: 4, jumper: 5 },
    start: [104, 132, 160, 198, 226, 269, 296, 337],
    gaps: [{ left: 398, right: 487, kind: 'timber' }]
  },
  {
    title: 'Moonwheel Mill', scene: 'mill', total: 16, goal: 15,
    supplies: { builder: 0, blocker: 2, jumper: 2 },
    start: [110, 150, 195, 234, 270, 304, 332, 362],
    gaps: [{ left: 392, right: 480, kind: 'drawbridge', lever: 511 }]
  },
  {
    title: 'Switchback Quarry', scene: 'quarry', total: 18, goal: 16,
    supplies: { builder: 1, blocker: 2, jumper: 0 },
    start: [106, 144, 182, 223, 263, 466, 502, 544],
    gaps: [
      { left: 312, right: 392, kind: 'drawbridge', lever: 448 },
      { left: 594, right: 734, kind: 'timber' }
    ]
  },
  {
    title: 'Fernfall Grotto', scene: 'falls', total: 16, goal: 14,
    spawnY: 106, exitX: 85, exitY: 286,
    supplies: { builder: 2, blocker: 2, jumper: 2 },
    start: [114, 160, 201, 254, 315, 386, 455, { x: 673, y: 190, dir: -1 }],
    platforms: [
      { left: 0, right: 570, y: 106 },
      { left: 310, right: 716, y: 190 },
      { left: 0, right: 160, y: 286 },
      { left: 246, right: 538, y: 286 }
    ],
    gaps: [{ left: 160, right: 246, y: 286, kind: 'timber' }]
  }
];
