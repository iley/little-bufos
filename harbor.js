window.paintHarbor = function paintHarbor({ box, polygon, random }, level) {
  function wash(top, bottom, from, to) {
    for (let y = top; y < bottom; y++) {
      const t = (y - top) / (bottom - top);
      const rgb = from.map((c, i) => Math.round(c + (to[i] - c) * t));
      box(0, y, 480, 1, 'rgb(' + rgb.join(',') + ')');
    }
  }

  wash(0, 94, [99, 150, 178], [242, 207, 165]);
  for (const [x, y, w] of [[-10, 28, 62], [94, 40, 35], [188, 19, 51], [334, 32, 63], [438, 11, 64]]) {
    polygon([[x,y],[x+6,y-2],[x+w*.26,y-3],[x+w*.38,y-7],[x+w*.57,y-7],
      [x+w*.65,y-4],[x+w*.82,y-3],[x+w*.89,y],[x+w,y+1],[x+w,y+2],[x,y+2]], '#dfc7b4');
    box(x + 6, y + 3, w * .62, 1, '#ead3b9');
  }

  const skyline = [[0, 94]];
  for (let x = 0; x <= 492; x += 12) skyline.push([x, 76 + 5 * Math.sin(x / 32) + random(-2, 2)]);
  polygon([...skyline, [492,94]], '#9caaaf');
  for (let x = -6; x < 484;) {
    const w = random(7,16), h = random(3,8), y = 93 - h;
    box(x, y, w, h, '#a08f91');
    polygon([[x-1,y],[x+w*.33,y-4],[x+w*.8,y-4],[x+w+1,y]], '#948590');
    box(x + 2, y + 2, 2, 2, '#c2aa9e');
    x += w + random(0, 3);
  }
  wash(94, 180, [127, 170, 179], [59, 106, 134]);
  for (let i = 0; i < 550; i++) {
    const x = random(-4, 480), y = random(94, 180);
    box(x, y, random(1, y < 111 ? 5 : 14), 1, i % 4 ? 'rgba(217,222,204,.29)' : 'rgba(55,93,123,.32)');
  }

  // An old bell buoy tower on the outer breakwater.
  const tower = 356;
  polygon([[tower-27,96],[tower-17,91],[tower+15,91],[tower+29,96]], '#8b8b91');
  polygon([[tower-8,92],[tower-6,64],[tower+6,64],[tower+9,92]], '#bc9983');
  polygon([[tower+2,65],[tower+6,65],[tower+9,92],[tower+4,92]], '#9e7d74');
  box(tower-8, 63, 16, 3, '#997772');
  for (const dx of [-6, 5]) box(tower+dx, 50, 2, 13, '#927a76');
  polygon([[tower-9,50],[tower-5,47],[tower-2,44],[tower,40],[tower+2,44],[tower+6,47],[tower+10,50]], '#8d8681');
  box(tower-9, 50, 19, 2, '#98786f');
  polygon([[tower-1,52],[tower+1,52],[tower+3,56],[tower+3,58],[tower+5,60],[tower-4,60],[tower-2,57]], '#bd905f');
  box(tower, 60, 2, 2, '#896d62');
  box(tower-2, 76, 3, 5, '#81747a');
  box(tower, 37, 1, 7, '#847a7c');
  polygon([[tower+1,37],[tower+9,38],[tower+1,40]], '#bf8272');

  function sailboat(x, y, size) {
    const point = ([dx, dy]) => [x + dx*size, y + dy*size];
    const fill = (points, color) => polygon(points.map(point), color);
    fill([[-17,-2],[14,-2],[18,-4],[14,2],[-11,3]], '#786d77');
    box(x-11*size,y+3*size,22*size,1,'#c4c6b6');
    box(x,y-33*size,1,32*size,'#877f80');
    fill([[-2,-31],[-2,-5],[-14,-5]], '#e6d6bc');
    fill([[2,-29],[13,-6],[2,-7]], '#cdafa0');
    fill([[-3,-26],[-3,-6],[-8,-6]], '#d9c6b2');
    box(x+1,y-33*size,5*size,1,'#b78278');
  }
  sailboat(74, 99, .61);
  sailboat(179, 109, .86);
  sailboat(414, 103, .57);
  sailboat(278, 118, 1.12);

  for (const [x,y] of [[56,19],[68,21],[127,31],[240,36],[259,32],[389,19]]) {
    box(x, y, 2, 1, '#738695'); box(x+2, y+1, 2, 1, '#738695'); box(x+4, y, 2, 1, '#738695');
  }

  for (const platform of level.platforms) {
    const left = Math.round(platform.left/2), right = Math.round(platform.right/2), y = Math.round(platform.y/2);
    // Warm planks mark the playable surface over the cooler harbor scenery.
    for (let x = left+7; x < right-3; x += 32) {
      const length = Math.min(20, 180-y);
      box(x-1,y+3,4,length,'#664f4c');
      box(x,y+5,1,length-2,'#ac846a');
      polygon([[x+2,y+14],[x+2,y+10],[x+10,y+4],[x+15,y+4]], '#8c6555');
      box(x-1,y+5,4,2,'#c19974');
    }
    box(left,y,right-left,5,'#694d49');
    for (let x = left; x < right;) {
      const w = Math.min(random(6,11),right-x);
      box(x,y,w,1,'#f1c893');
      box(x,y+1,w-1,2,'#b98462');
      if(w>5) { box(x+2,y+1,2,1,'#cc9d77'); box(x+1,y+2,1,1,'#786054'); }
      x += w;
    }
    for (let x = left+13; x < right-4; x += 61) {
      box(x,y-3,3,3,'#765b56'); box(x-1,y-4,5,2,'#ae866e');
    }
  }
};
