/* The level is painted once at sprite resolution, then enlarged with nearest-neighbour sampling. */
(() => {
  let painting;

  function paint() {
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 180;
    const ctx = canvas.getContext('2d');
    let seed = 93751;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const between = (min, max) => Math.floor(random() * (max - min + 1)) + min;
    function box(x, y, w, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
    }
    // Scan conversion gives the silhouettes the same square edges as the sprites.
    function shape(points, color) {
      const ys = points.map(p => p[1]);
      for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++) {
        const cuts = [];
        points.forEach(([ax, ay], index) => {
          const [bx, by] = points[(index + 1) % points.length];
          if (y + .5 >= Math.min(ay, by) && y + .5 < Math.max(ay, by)) {
            cuts.push(ax + (y + .5 - ay) * (bx - ax) / (by - ay));
          }
        });
        cuts.sort((a, b) => a - b);
        for (let i = 0; i + 1 < cuts.length; i += 2) {
          const x = Math.round(cuts[i]);
          box(x, y, Math.round(cuts[i + 1]) - x, 1, color);
        }
      }
    }
    function ridge(points, color) {
      shape([...points, [480, 180], [0, 180]], color);
    }
    const sky=ctx.createLinearGradient(0,0,0,91);
    sky.addColorStop(0,'#cf9cb9');
    sky.addColorStop(.52,'#f3b4ab');
    sky.addColorStop(1,'#ffdeaf');
    box(0,0,480,180,sky);
    for (let y = -17; y <= 17; y++) {
      const r = Math.round(Math.sqrt(17.5 ** 2 - y ** 2));
      box(301 - r, 39 + y, r * 2, 1, '#fff0bd');
    }
    function cloud(x, y, size) {
      const profile = [[0,5],[6,5],[6,3],[12,3],[12,2],[17,2],[17,0],[24,0],[24,1],[28,1],[28,3],[34,3],[34,4],[41,4],[41,6],[48,6],[48,7],[0,7]];
      shape(profile.map(([px,py]) => [x + px * size, y + py * size]), '#ffe4c5');
      box(x + size * 4,y + size * 7,size * 36,size, '#edb4b1');
      box(x - size * 7,y + size * 8,size * 13,size, '#ffe2c4');
    }
    [[-16,15,.9],[75,30,1.3],[169,12,.8],[262,46,1.3],[326,18,.75],[429,30,1.15]].forEach(args => cloud(...args));
    ridge([[0,64],[19,58],[27,59],[46,46],[60,53],[88,40],[104,48],[129,43],[150,58],[170,51],[184,52],[208,38],[221,50],[239,46],[266,63],[291,49],[307,53],[329,34],[340,41],[352,39],[378,57],[397,50],[409,53],[430,42],[455,55],[480,47]], '#d9a1aa');
    const crest = [[0,48],[16,57],[29,55],[55,69],[72,66],[91,74],[112,60],[121,61],[140,42],[147,44],[165,26],[172,37],[176,36],[191,55],[198,52],[219,70],[236,64],[256,75],[280,62],[290,64],[308,51],[318,53],[338,36],[344,40],[352,32],[361,44],[368,43],[389,65],[400,59],[416,65],[443,48],[448,50],[462,38],[480,54]];
    ridge(crest, '#af86aa');
    [
      [[165,26],[160,44],[154,46],[149,58],[145,55],[135,65],[141,46],[149,43]],
      [[172,37],[176,36],[191,55],[181,49],[184,55],[173,45]],
      [[338,36],[334,47],[328,50],[318,67],[319,54]],
      [[352,32],[347,45],[341,48],[335,59],[339,44]],
      [[462,38],[457,49],[454,50],[447,61],[448,51]]
    ].forEach(p => shape(p, '#e8b3b0'));
    [
      [[165,26],[172,37],[170,43],[179,55],[176,60],[165,48],[167,56],[160,48],[163,41]],
      [[352,32],[361,44],[358,47],[367,58],[361,56],[349,44]],
      [[462,38],[480,54],[480,60],[469,50],[469,54],[461,46]]
    ].forEach(p => shape(p, '#997da3'));
    function conifer(x,y,h,color,light) {
      const w = Math.max(2, Math.floor(h * .24));
      box(x, y-h, 1, h, color);
      for (let i=0;i<4;i++) {
        const top=y-h + Math.floor(h * .17 * i);
        const bottom=top+Math.floor(h*(.35+.02*i));
        const half=Math.max(1,Math.floor(w*(i+1)/4));
        shape([[x,top],[x+half+1,bottom-1],[x+half-1,bottom],[x+1,bottom-1],[x-1,bottom],[x-half,bottom-1]], color);
        if (light && h > 10) shape([[x,top+1],[x-1,bottom-2],[x-half+1,bottom-2]],light);
      }
    }
    function woodland(base, wave, size, dark, light, offset) {
      const line=[];
      const ground=x => Math.floor(base + wave * Math.sin(x*.027+offset) + wave*.56 * Math.sin(x*.059+offset));
      for(let x=0;x<=480;x+=2) line.push([x,ground(x)]);
      ridge(line, dark);
      for(let x=-3;x<485;x+=between(2,5)) conifer(x,ground(x)+2,between(size*.52,size),dark,light);
    }
    woodland(88,8,7,'#ad8ca4',null,2.1);
    woodland(100,9,13,'#8e8098','#9b8ba1',.5);
    woodland(116,10,19,'#687788','#7d8495',2);
    woodland(134,10,26,'#475e6d','#586e79',.8);
    box(171,151,104,29,'#67939b');
    for(let i=0;i<95;i++) box(between(175,267),between(152,179),between(1,8),1,i%3 ? '#80a9ab' : '#507785');
    conifer(5,126,37,'#3b5559','#526966');
    conifer(15,126,25,'#4b6261','#607567');
    conifer(478,125,43,'#3d565b','#546b67');
    conifer(469,125,24,'#52695f','#697e68');
    function cliff(left, right, facing) {
      const edge = facing > 0 ? right : left;
      const cut = [[0,125],[0,128],[-2,129],[-2,133],[-4,133],[-4,139],[-7,140],[-7,144],[-5,144],[-5,148],[-8,148],[-8,155],[-11,155],[-11,159],[-10,159],[-10,163],[-13,165],[-13,172],[-15,173],[-15,180]];
      const rim = cut.map(([x,y])=>[edge+x*facing,y]);
      const wall = facing>0 ? left : right;
      const outline = [[wall,125],...rim,[wall,180]];
      ctx.save();
      const clip=new Path2D();
      outline.forEach(([x,y],i)=>i ? clip.lineTo(x,y) : clip.moveTo(x,y));
      clip.closePath();
      ctx.clip(clip);
      box(left,125,right-left,55,'#664e4c');
      const rockColors=['#815e51','#715350','#51454a','#493f46','#765850','#57454a'];
      // Interlocking angular shelves, broken by horizontal bedding and little mineral flecks.
      for(let y=127,row=0;y<185;y+=7,row++){
        for(let x=left-between(5,14);x<right;){
          const width=between(9,26),depth=between(3,8),inset=between(1,5);
          const tone=rockColors[between(0,rockColors.length-1)];
          shape([[x+inset,y],[x+width,y],[x+width-2,y+2],[x+width-4,y+2],[x+width-6,y+depth],[x,y+depth],[x+2,y+depth-2]],tone);
          if(random()>.42) box(x+inset+1,y,width-between(5,8),1,row<3?'#a17962':'#8c685a');
          if(random()>.5) box(x+4,y+depth,between(2,8),1,'#463d43');
          x+=width+between(-2,3);
        }
      }
      for(let x=left;x<right;x+=between(2,5)){
        const d=between(2,6);
        box(x,125,between(2,7),d+2,'#483f3f');
        box(x,125,between(3,6),d,'#9f6949');
        box(x,125,between(3,8),between(1,3),'#cd9060');
        if(random()>.5) {
          const length=between(2,10);
          box(x,129,1,length,'#817147');
          box(x-1,128+length,1,between(1,3),'#8e7650');
        }
      }
      ctx.restore();
      for(let x=left;x<right-3;x+=between(1,5)){
        box(x,124,3,2,'#c08154');
        if(random()>.42) box(x,between(122,123),1,3,'#c98c5e');
        if(random()>.5) box(x+1,124,2,1,'#f3bc82');
      }
    }
    cliff(0,199,1);
    cliff(244,480,-1);
    function shingleRoof(x,y,w,rise,base,shade,tile) {
      const mid=x+Math.floor(w*.5);
      shape([[x-2,y],[mid,y-rise-2],[mid+3,y-rise-2],[x+w+2,y],[x+w+2,y+2],[x-2,y+2]],'#3c3940');
      shape([[x,y],[mid+1,y-rise],[x+w,y]],base);
      for(let row=1;row<rise;row+=3) {
        const half=Math.floor(row*w/(rise*2));
        for(let sx=mid-half+1;sx<mid+half-1;sx+=between(3,5)){
          box(sx,y-rise+row,Math.min(between(1,3),mid+half-sx),1,random()>.5?shade:tile);
        }
      }
      box(x-2,y,w+4,1,shade);
    }
    function house(cx,w,h,home) {
      const x=cx-Math.floor(w/2),y=125-h;
      const timber='#614b3f',dark='#39383b', light='#ac8259';
      box(x,y,w,h,dark);box(x+1,y,w-2,h-1,home?'#bc9e70':'#997655');
      for(let i=2;i<w-2;i+=4) box(x+i,y,1,h-1,home?'#b18c60':'#806347');
      box(x,y,w,2,timber);box(x+1,y+1,2,h-1,timber);box(x+w-4,y,2,h,timber);
      const door=home ? cx-5 : cx+1;
      box(door-1,125-11,9,11,timber);box(door,125-10,7,10,'#33373b');box(door+1,125-11,5,1,'#554537');
      if(home) {
        box(x+w-12,y+5,6,6,timber);box(x+w-11,y+6,4,4,'#ffca73');box(x+w-9,y+6,1,4,timber);box(x+w-11,y+8,4,1,timber);
        box(x+3,y+5,4,5,timber);box(x+4,y+6,2,3,'#f3c779');
        box(x+w-8,y-10,4,10,'#766360');box(x+w-9,y-11,6,2,'#594e52');
      }
      shingleRoof(x-2,y,w+4,home?12:9,home?'#ab5c49':'#7b7655',home?'#803f3b':'#585b48',home?'#dc8b62':'#a3a063');
      box(door-2,124,11,1,light);
    }
    house(38,23,12,false);
    house(434,34,17,true);
    // Golden trail pennant and a little fence outside the cottage.
    box(453,92,1,33,'#614a48');box(454,92,1,33,'#bc9b66');
    box(452,91,3,2,'#e6c27a');
    shape([[455,93],[462,94],[466,93],[464,96],[466,98],[461,99],[455,98]],'#e4ae54');
    box(456,94,4,1,'#ffe190');
    for(let x=456;x<482;x+=8){box(x,118,2,7,'#735d49');box(x,118,1,2,'#c39762');}
    box(456,120,24,2,'#947750');
    function mushroom(x,y,red) {
      box(x,y-3,1,3,'#f3d9a3');box(x-2,y-4,5,2,red);box(x-1,y-5,3,1,red);
      box(x-1,y-4,1,1,'#ffdcac');
    }
    [[5,125],[10,125],[70,125],[168,125],[260,125],[388,125],[473,125]].forEach(([x,y])=>mushroom(x,y,'#b9604d'));
    for (const x of [18,62,99,150,178,252,282,308,363,379,402,467]) {
      box(x,122,1,3,'#986c4c');box(x-1,121,3,1,'#e9b65f');box(x,120,1,1,'#ffe0a2');
    }
    return canvas;
  }

  window.drawLandscape = function drawLandscape(ctx) {
    painting ||= paint();
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(painting,0,0,960,360);
    ctx.restore();
  };
})();
