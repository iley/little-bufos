/* Backdrop for the observatory. Ledges are painted from the collision geometry. */
window.paintObservatory = function paintObservatory({ box, polygon, random }, level) {
  function stroke(x1, y1, x2, y2, color, size = 1) {
    const steps = Math.max(1, Math.abs(x2 - x1), Math.abs(y2 - y1));
    for (let i = 0; i <= steps; i++) {
      box(x1 + (x2-x1)*i/steps, y1 + (y2-y1)*i/steps, size, size, color);
    }
  }

  for (let y = 0; y < 180; y++) {
    const t = y / 179;
    box(0,y,480,1,`rgb(${Math.round(28+115*t)},${Math.round(32+78*t)},${Math.round(66+63*t)})`);
  }
  for (let i = 0; i < 215; i++) {
    const x = random(0,479), y = random(0,105);
    box(x,y,1,1,['#677095','#8588a6','#aba7ba','#e3cda9'][random(0,3)]);
  }
  const constellation = [[232,27],[243,22],[253,28],[270,11],[266,26],[279,25],[269,31],[254,34],[247,40]];
  for (let i=1; i<constellation.length; i++) {
    stroke(...constellation[i-1],...constellation[i],'#4f5075');
  }
  for (const [x,y] of constellation) box(x,y,2,2,'#d7c3a9');
  for (const [x,y] of [[169,12],[211,41],[302,18],[446,34],[96,19]]) {
    box(x-1,y,3,1,'#b2a7b3'); box(x,y-1,1,3,'#b2a7b3');box(x,y,1,1,'#fff0c8');
  }
  // Three chains of jagged peaks rise through the basin of clouds.
  function peaks(base, step, height, face, shadow, ice) {
    let x = -24;
    while (x < 480) {
      const w = step + random(-7,8), summit = x+random(8,w-5);
      const y = base-random(9,height);
      polygon([[x-12,base],[summit,y],[x+w+12,base],[x+w+12,180],[x-12,180]],face);
      polygon([[summit,y],[x+w+12,base],[summit+4,base-3],[summit+8,y+13]],shadow);
      polygon([[summit-6,y+7],[summit,y],[summit+7,y+6],[summit+2,y+5],[summit,y+3]],ice);
      x += w;
    }
  }
  peaks(132,36,37,'#777394','#666787','#9690a6');
  peaks(151,57,51,'#58597c','#474e72','#85839a');
  peaks(168,72,49,'#434b68','#373e5d','#71738b');

  function cloudBank(y, body, light) {
    for(let x=-8; x<480;) {
      const w=random(22,51), top=y+random(-4,4);
      box(x,top,w,180-top,body);
      box(x+3,top-2,w-8,3,body);
      box(x+8,top-3,w-19,1,light);
      x += w-2;
    }
  }
  cloudBank(146,'#90859d','#ae9aab');
  cloudBank(156,'#79788f','#a195aa');
  for(let i=0;i<55;i++) box(random(0,476),random(160,179),random(3,17),1,'#898298');

  function dome(cx, y, radius) {
    // A ribbed copper hemisphere on a cylindrical stone drum.
    box(cx-radius+1,y,radius*2-2,24,'#514e68');
    box(cx+4,y,radius-5,24,'#44465e');
    for(let x=cx-radius+4;x<cx+radius-3;x+=7) {
      box(x,y+5,3,6,'#323a53');box(x+1,y+6,1,4,'#aaa094');
    }
    for(let dy = -radius; dy <= 0; dy++) {
      const half = Math.round(Math.sqrt(radius*radius-dy*dy));
      box(cx-half,y+dy,2*half+1,1,'#9b816e');
      box(cx-Math.round(half*.78),y+dy,Math.round(half*.72),1,'#b89c7f');
      box(cx+Math.round(half*.43),y+dy,Math.ceil(half*.57),1,'#776874');
      for(const rib of [-.65,-.08,.56]) box(cx+Math.round(half*rib),y+dy,1,1,'#716477');
    }
    box(cx-radius-1,y,2*radius+3,2,'#645a70');
    box(cx-radius,y+2,2*radius+1,1,'#ab8c75');
    box(cx-2,y-radius-2,5,2,'#a78e7a');box(cx,y-radius-5,1,3,'#b69f88');
  }
  polygon([[0,140],[20,139],[33,132],[55,129],[82,132],[111,146],[134,163],[154,180],[0,180]],'#535570');
  dome(58,121,14);
  polygon([[323,180],[342,164],[355,161],[371,139],[392,127],[426,123],[460,132],[480,149],[480,180]],'#393f59');
  polygon([[388,135],[412,119],[442,126],[458,133],[438,132],[425,140],[422,158],[401,173]],'#494961');
  dome(428,108,23);

  // The open-air refractor on the neighboring summit looks into the star field.
  polygon([[358,151],[366,124],[370,124],[363,151]],'#645c6b');
  polygon([[374,150],[368,125],[371,124],[380,150]],'#766976');
  box(366,119,5,9,'#a08a7a');
  stroke(355,125,381,107,'#49455d',5);
  stroke(362,120,385,104,'#ba987e',4);
  stroke(362,120,385,104,'#d0b095',1);
  stroke(381,102,387,109,'#665b6a',2);
  stroke(384,102,389,108,'#baa897',2);

  for (const platform of level.platforms) {
    const left=Math.round(platform.left/2), right=Math.round(platform.right/2);
    const y=Math.round(platform.y/2);
    box(left,y,right-left,6,'#493e4e');
    box(left,y,right-left,1,'#f3c792');
    box(left,y+1,right-left,2,'#bf936e');
    box(left,y+3,right-left,1,'#946d65');
    for(let x=left+3; x<right-2; x+=9) {
      box(x,y+1,1,2,'#81626a');box(x+1,y+4,1,1,'#d4ad81');
    }
    for(let x=left+5; x<right-10; x+=24) {
      polygon([[x,y+5],[x+10,y+5],[x+1,y+12],[x-1,y+12],[x+6,y+6],[x,y+6]],'#885f60');
      box(x-1,y+5,2,8,'#68505b');box(x-1,y+6,1,2,'#cd9572');
    }
  }
};
