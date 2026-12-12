/* The scenery and collision surfaces share the same world coordinates. */
(() => {
  window.drawVerticalScene = function drawVerticalScene(ctx, level) {
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 180;
    const c = canvas.getContext('2d');
    const cavern = level.scene === 'falls';
    let seed = cavern ? 5607 : 9431;
    function random(lo, hi) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return lo + Math.floor(seed / 4294967296 * (hi - lo + 1));
    }
    function box(x, y, w, h, color) {
      c.fillStyle = color;
      c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }
    // Rasterize each horizontal run so all artwork has the same pixel edges.
    function polygon(points, color) {
      const ys = points.map(p => p[1]);
      for (let y = Math.max(0, Math.floor(Math.min(...ys))); y < Math.min(180, Math.max(...ys)); y++) {
        const xs = [];
        for (let i = 0; i < points.length; i++) {
          const [a,b] = points[i];
          const [d,e] = points[(i+1) % points.length];
          if (y+.5 >= Math.min(b,e) && y+.5 < Math.max(b,e)) xs.push(Math.round(a + (d-a)*(y+.5-b)/(e-b)));
        }
        xs.sort((a,b) => a-b);
        for (let i = 0; i < xs.length; i+=2) box(xs[i],y,xs[i+1]-xs[i],1,color);
      }
    }
    function ellipse(x,y,rx,ry,color) {
      for (let i=-ry; i<=ry; i++) {
        const w=Math.round(rx*Math.sqrt(1-i*i/(ry*ry)));
        box(x-w,y+i,2*w+1,1,color);
      }
    }
    function sky(stops) {
      const gradient=c.createLinearGradient(0,0,0,180);
      stops.forEach(([stop,color])=>gradient.addColorStop(stop,color));
      box(0,0,480,180,gradient);
    }
    function ridge(base, height, color, step) {
      const points=[[0,180]];
      for(let x=0;x<480+step;x+=step) points.push([x,base+Math.sin(x*.022)*height+random(-height,height)*.5]);
      polygon([...points,[480,180]],color);
    }
    function crystal(x,y,h,color,light) {
      polygon([[x-3,y],[x-3,y-h+3],[x-1,y-h],[x+2,y-h+2],[x+3,y-1]],color);
      polygon([[x-3,y],[x-3,y-h+3],[x-1,y-h],[x-1,y-2]],light);
    }
    function grotto() {
      sky([[0,'#274958'],[.47,'#589496'],[1,'#213d52']]);
      // Backlit grotto mouth and shafts falling through the cracked ceiling.
      for (const [x,w] of [[85,21],[114,5],[238,35],[280,10],[389,24]]) {
        polygon([[x,0],[x+w,0],[x+w-34,133],[x-55,148]],'rgba(185,238,211,.10)');
      }
      ridge(116,14,'#547f86',12);
      ridge(131,18,'#456c79',9);
      for (let x=10; x<480; x+=random(22,51)) {
        const h=random(48,108),w=random(6,22);
        polygon([[x-w,163],[x-3,146],[x,146-h],[x+3,141-h],[x+6,150-h],[x+w,163]],'#47707c');
      }
      for (const [x,y,w] of [[81,61,11],[208,38,19],[237,46,6],[373,77,12]]) {
        // A recessed opening in the far wall feeds each cascade.
        polygon([[x-9,y+7],[x-8,y-4],[x-4,y-9],[x+2,y-13],[x+w-1,y-12],[x+w+6,y-7],[x+w+9,y+4],[x+w+5,y+13]],'#527d83');
        polygon([[x-3,y+1],[x-3,y-4],[x+1,y-8],[x+w-2,y-8],[x+w+2,y-3],[x+w+2,y+2]],'#3f6570');
        polygon([[x-2,y],[x+w+2,y],[x+w-1,y+8],[x+w+1,164],[x-3,164],[x+1,y+12]],'#70aaad');
        box(x+1,y+1,w-2,2,'#b1d5c5');
        for (let i=0;i<w*3;i++) {
          const lineY=random(y+2,159);
          box(x+random(1,w-2),lineY,1,random(3,14),i%4?'#87c2bc':'#b2d8ca');
        }
        ellipse(x+w/2,165,w+7,2,'#83b4b1');
      }
      box(0,166,480,14,'#305669');
      for (let i=0;i<165;i++) box(random(0,477),random(166,179),random(2,9),1,i%4?'#416a77':'#81aaa7');
      // These stone teeth belong to the background cave vault.
      for (let x=-12;x<485;x+=random(8,21)) {
        const w=random(12,28),h=random(6,24);
        polygon([[x,0],[x+w,0],[x+w-3,h*.42],[x+w*.57,h],[x+w*.45,h+4],[x+w*.3,h*.48]],'#365c66');
        polygon([[x+w*.57,h],[x+w-3,h*.42],[x+w,0],[x+w*.55,0]],'#426c73');
      }
      polygon([[0,0],[480,0],[480,10],[461,6],[440,10],[420,5],[385,8],[364,3],[321,9],[280,4],[252,5],[232,2],[182,8],[162,4],[133,7],[105,3],[83,10],[59,8],[33,13],[25,10],[0,20]],'#243e50');
      for (const x of [18,51,167,313,339,450]) {
        const y=random(4,8),h=random(6,13);
        polygon([[x,y],[x+3,y],[x+2,y+h],[x+1,y+h+2]],'#7caeae');
      }
      for(let i=0;i<52;i++) box(random(3,477),random(20,155),1,1,i%5?'#84b0a7':'#d0dcc0');
      for(const x of [8,19,128,154,330,459,472]) crystal(x,177,random(5,14),'#7279a1','#9aa1bb');
    }
    function leaves(x,y,width,height,shadow,light) {
      ellipse(x,y,width,height,shadow);
      for(let i=0;i<9;i++){
        const dx=random(-width,width),dy=random(-height,0);
        ellipse(x+dx,y+dy,random(4,10),random(2,5),light);
      }
    }
    function lantern(x,y) {
      box(x,y,1,6,'#5d484c');
      ellipse(x,y+9,7,6,'rgba(250,198,117,.13)');
      box(x-2,y+5,5,1,'#503c40');
      box(x-2,y+6,5,4,'#eaa761');
      box(x-1,y+6,3,3,'#ffdea2');
      box(x-1,y+10,3,1,'#74504c');
    }
    function lookout() {
      sky([[0,'#d39094'],[.49,'#f8cb9c'],[1,'#818095']]);
      ellipse(279,31,22,22,'#f9d5a5');
      ellipse(279,31,17,17,'#ffe7b2');
      for(let i=0;i<18;i++) {
        const x=random(0,465),y=random(12,68);
        box(x,y,random(9,29),1,'#edc0ae');
      }
      ridge(92,14,'#ae929f',16);
      ridge(112,10,'#8e879c',12);
      for(const [x,w,y] of [[14,5,49],[105,7,31],[170,5,57],[228,6,40],[311,8,58],[389,8,42],[453,8,47]]) {
        polygon([[x-3,180],[x+1,y],[x+w,y],[x+w+3,180]],'#857e93');
        leaves(x+w/2,y,25,7,'#8e8999','#a295a2');
      }
      ridge(148,7,'#757c8a',6);
      // Layered branches and bark frame the playing decks.
      for(const [x,w,lean,crown] of [[-13,24,17,8],[119,13,-16,13],[362,17,12,16],[464,25,-20,5]]) {
        polygon([[x-w*.5,180],[x+3,93],[x+lean,crown],[x+lean+w*.64,crown],[x+w,111],[x+w*1.6,180]],'#554e61');
        polygon([[x+w*.27,180],[x+7,87],[x+lean+3,crown],[x+lean+6,crown],[x+9,99],[x+w*.55,180]],'#756277');
        for(const [sign,length,y] of [[-1,31,48],[1,34,78],[-1,22,115]]) {
          const cx=x+w/2+lean/2;
          polygon([[cx,y+8],[cx+sign*length,y-14],[cx+sign*(length+7),y-23],[cx+sign*(length-4),y-17],[cx,y-1]],'#5c5364');
          leaves(cx+sign*length,y-22,15,4,'#727080','#84818b');
        }
        leaves(x+lean,crown,38,10,'#525e69','#687478');
        for(let i=0;i<10;i++) box(x+random(2,w-2),random(55,166),1,random(3,9),'#685b6e');
      }
      for(let i=0;i<45;i++) box(random(1,479),random(35,178),1,1,i%5?'#c5abb2':'#ffe6b4');
    }
    function stone(left,right,y) {
      const rim=[];
      for(let x=left;x<right;x+=random(9,18)) rim.push([x,y+random(7,15)]);
      polygon([[left,y],[right,y],[right,y+5],...rim.reverse(),[left,y+5]],'#293e4b');
      for(let x=left;x<right;) {
        const w=Math.min(random(8,20),right-x),h=random(5,9);
        polygon([[x,y+2],[x+w,y+2],[x+w-2,y+h],[x+w*.4,y+h+2],[x+2,y+5]],'#516373');
        polygon([[x,y+2],[x+w,y+2],[x+w-3,y+4],[x+3,y+5]],'#849096');
        if(w>=10 && random(0,4)===0) {
          polygon([[x+3,y+h],[x+7,y+h],[x+5,y+h+6]],'#70a29f');
        }
        x+=w;
      }
      box(left,y,right-left,2,'#ad8475');
      box(left,y,right-left,1,'#e7be92');
      for(let x=left+2;x<right-3;x+=random(6,15)) box(x,y+1,random(2,4),1,'#d3a184');
      for (let x=left+12; x<right-7; x+=random(28,53)) {
        const length=random(5,11);
        box(x,y+5,1,length,'#507579');
        for(let d=0;d<length-2;d+=3) {
          box(x-2,y+5+d,2,1,'#6e9290');box(x+1,y+6+d,2,1,'#638983');
        }
      }
    }
    function deck(left,right,y) {
      box(left,y,right-left,5,'#533d42');
      for(let x=left;x<right;) {
        const width=Math.min(random(5,10),right-x);
        box(x,y,width-1,3,'#bb815b');box(x,y,width-1,1,'#efbc84');
        if(width>4) box(x+2,y+2,2,1,'#9b644f');
        x+=width;
      }
      for(let x=left+8;x<right-8;x+=36) {
        polygon([[x,y+5],[x+9,y+5],[x+1,y+12],[x-1,y+12]],'#705047');
        box(x-2,y+4,3,11,'#664945');
        box(x-1,y+4,1,9,'#946a52');
        if(x>left+8 && random(0,2)===0) lantern(x+6,y+5);
      }
    }
    function lodge(cx,floor,exit) {
      const width=exit?30:23,height=exit?15:11;
      const left=cx-Math.floor(width/2),top=floor-height;
      box(left,top,width,height,'#513d43');box(left+2,top+1,width-4,height-1,'#ac775b');
      for(let x=left+4;x<left+width-2;x+=4) box(x,top+2,1,height-2,'#95664e');
      box(cx-3,floor-9,7,9,'#383740');box(cx-2,floor-8,5,1,'#5c4c48');
      if(exit) {
        for(const x of [left+3,left+width-8]) {
          box(x-1,top+3,7,6,'#604749');box(x,top+4,5,4,'#ffd28c');box(x+2,top+4,1,4,'#a7735f');
        }
        box(left+width-7,top-12,3,8,'#785752');
      }
      polygon([[left-3,top],[cx-2,top-(exit?13:9)],[cx+1,top-(exit?13:9)],[left+width+3,top],[left+width+3,top+2],[left-3,top+2]],'#493b47');
      polygon([[left-2,top],[cx,top-(exit?11:7)],[left+width+1,top]],cavern?'#956c78':'#ad6056');
      box(cx-4,floor-1,9,1,'#d2a37d');
      if(exit) {
        const pole=cx+19;
        box(pole,floor-30,1,30,'#835f51');box(pole,floor-31,2,2,'#ead3a1');
        polygon([[pole+1,floor-29],[pole+10,floor-28],[pole+14,floor-29],[pole+11,floor-25],[pole+14,floor-24],[pole+7,floor-22],[pole+1,floor-23]],'#ebac5c');
        box(pole+2,floor-28,5,1,'#ffdb86');
      }
    }
    const paintScene = { harbor: window.paintHarbor, orrery: window.paintObservatory }[level.scene];
    if (paintScene) {
      paintScene({ box, polygon, random }, level);
    } else {
      if (cavern) grotto(); else lookout();
      for (const platform of level.platforms) {
        const left=Math.round(platform.left/2),right=Math.round(platform.right/2),y=Math.round(platform.y/2);
        if (cavern) stone(left,right,y); else deck(left,right,y);
      }
    }
    lodge(44,Math.round(level.spawnY/2),false);
    lodge(Math.round(level.exitX/2),Math.round(level.exitY/2),true);
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(canvas,0,0,960,360);
    ctx.restore();
  };
})();
