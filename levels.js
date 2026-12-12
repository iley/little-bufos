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
  },
  {
    title: 'Lanternwood Lookout', scene: 'canopy', total: 15, goal: 13,
    spawnY: 299, exitX: 865, exitY: 105,
    supplies: { builder: 2, blocker: 2, jumper: 3 },
    start: [126, 212, 318, 399, 482, 535, 587, 644],
    platforms: [
      { left: 0, right: 768, y: 299 },
      { left: 220, right: 422, y: 203 },{ left: 508, right: 738, y: 203 },
      { left: 240, right: 586, y: 105 },{ left: 702, right: 960, y: 105 }
    ],
    ladders: [
      { x: 690, bottom: 299, top: 203, exitDir: -1 },
      { x: 275, bottom: 203, top: 105, exitDir: 1 }
    ],
    gaps: [
      { left: 422, right: 508, y: 203, kind: 'drawbridge', lever: 382, hingeLeft: true },
      { left: 586, right: 702, y: 105, kind: 'timber' }
    ]
  },
  {
    title: 'Tidebell Harbor', scene: 'harbor', total: 18, goal: 17,
    spawnY: 138, exitX: 870, exitY: 138,
    supplies: { builder: 1, blocker: 2, jumper: 1 },
    start: [118, 226, 352, 462, 514, 555, { x: 221, y: 272 },{ x: 278, y: 272 },{ x: 328, y: 272 }],
    platforms: [
      { left: 0, right: 610, y: 138 },{ left: 756, right: 960, y: 138 },
      { left: 158, right: 350, y: 272 },{ left: 436, right: 543, y: 272 }
    ],
    ladders: [{ x: 495, bottom: 272, top: 138, exitDir: 1 }],
    gaps: [
      { left: 350, right: 436, y: 272, kind: 'timber' },
      { left: 610, right: 756, y: 138, kind: 'drawbridge', lever: 464, leverY: 272, hingeLeft: true }
    ]
  },
  {
    title: 'Starling Observatory', scene: 'orrery', total: 19, goal: 18,
    spawnY: 94, exitX: 575, exitY: 299,
    supplies: { builder: 1, blocker: 2, jumper: 2 },
    start: [106, 146, 182, 223, 257, 288, { x: 810, y: 299, dir: -1 },{ x: 892, y: 299, dir: -1 }],
    platforms: [
      { left: 0, right: 308, y: 94 },{ left: 390, right: 674, y: 94 },
      { left: 232, right: 449, y: 202 },{ left: 563, right: 766, y: 202 },
      { left: 545, right: 630, y: 299 },{ left: 735, right: 949, y: 299 }
    ],
    gaps: [
      { left: 308, right: 390, y: 94, kind: 'drop' },
      { left: 449, right: 563, y: 202, kind: 'drawbridge', lever: 493, leverY: 94 },
      { left: 630, right: 735, y: 299, kind: 'timber' }
    ]
  }
];
