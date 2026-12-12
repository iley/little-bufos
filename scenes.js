/* Both trail dioramas are painted at half the game resolution for crisp, square pixels. */
(() => {
  function paint(scene) {
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 180;
    const c = canvas.getContext('2d');
    const mill = scene === 'mill';
    let seed = mill ? 1291 : 6079;

    function rand(lo, hi) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return lo + Math.floor(seed / 4294967296 * (hi - lo + 1));
    }
    function box(x, y, w, h, color) {
      c.fillStyle = color;
      c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }
    function line(x1, y1, x2, y2, color, size = 1) {
      const n = Math.max(1, Math.abs(x2 - x1), Math.abs(y2 - y1));
      for (let i = 0; i <= n; i++) {
        box(x1 + (x2-x1)*i/n, y1 + (y2-y1)*i/n, size, size, color);
      }
    }
    function poly(points, color) {
      const ys = points.map(p => p[1]);
      for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++) {
        const xs = [];
        points.forEach(([ax,ay], i) => {
          const [bx,by] = points[(i+1) % points.length];
          if (y+.5 >= Math.min(ay,by) && y+.5 < Math.max(ay,by)) {
            xs.push(Math.round(ax + (y+.5-ay) * (bx-ax)/(by-ay)));
          }
        });
        xs.sort((a,b) => a-b);
        for (let i=0; i<xs.length; i+=2) box(xs[i],y,xs[i+1]-xs[i],1,color);
      }
    }
    function disc(x, y, radius, color) {
      for (let dy=-radius; dy<=radius; dy++) {
        const span = Math.floor(Math.sqrt(radius*radius - dy*dy));
        box(x-span,y+dy,2*span+1,1,color);
      }
    }
    function ridge(points, color) {
      poly([...points,[480,180],[0,180]],color);
    }
    function sky(top, horizon) {
      const fill = c.createLinearGradient(0,0,0,113);
      fill.addColorStop(0,top);
      fill.addColorStop(1,horizon);
      box(0,0,480,180,fill);
    }
    function pine(x,y,h,color) {
      box(x,y-h,1,h,color);
      for (let tier=1;tier<=3;tier++) {
        const top = y-h + Math.round((tier-1)*h*.19);
        const w = Math.ceil(h*tier*.071);
        poly([[x,top],[x+w,top+h*.42],[x-w,top+h*.42]],color);
      }
    }
    function forest(base, amplitude, height, color) {
      const floor = x => Math.round(base+amplitude*Math.sin(x*.024)+amplitude*.6*Math.sin(x*.049));
      const points = [];
      for (let x=0;x<=480;x+=2) points.push([x,floor(x)]);
      ridge(points,color);
      for(let x=-3;x<483;x+=rand(2,5)) pine(x,floor(x)+2,rand(Math.ceil(height*.55),height),color);
    }
    function windowLight(x,y,w,h) {
      box(x-1,y-1,w+2,h+2,'#483b46');
      box(x,y,w,h,'#edbb75');
      box(x,y,w,1,'#ffe7a4');
      box(x+Math.floor(w/2),y,1,h,'#8e665c');
      box(x,y+Math.floor(h/2),w,1,'#92705f');
    }
    function tileRoof(x,y,w,h,body,shadow,shine) {
      poly([[x-2,y],[x+w*.43,y-h-2],[x+w*.48,y-h-2],[x+w+2,y],[x+w+2,y+2],[x-2,y+2]],shadow);
      poly([[x,y],[x+w*.44,y-h],[x+w*.48,y-h],[x+w,y]],body);
      for(let row=3;row<h;row+=3) {
        const left=x+w*.44*(1-row/h);
        const right=x+w*.48+w*.52*row/h;
        for(let sx=left+1;sx<right-3;sx+=rand(4,7)) box(sx,y-h+row,rand(1,3),1,shine);
      }
    }
    function lodges() {
      for (const [cx,w,h,isExit] of [[39,22,12,false],[432,33,18,true]]) {
        const x=cx-Math.floor(w/2),y=125-h;
        const wood=mill?'#966f5e':'#ac7756', beam=mill?'#4b4352':'#65453f';
        box(x,y,w,h,beam);box(x+1,y+1,w-2,h-1,wood);
        for(let xx=x+3;xx<x+w-2;xx+=4) box(xx,y+2,1,h-2,mill?'#80635b':'#98694d');
        box(x+2,y+1,2,h-1,beam);box(x+w-4,y+1,2,h-1,beam);
        box(cx-4,115,8,10,'#33313c');
        if(isExit) {
          windowLight(x+4,y+5,4,5);windowLight(x+w-9,y+5,5,5);
          box(x+w-9,y-11,4,9,beam);box(x+w-10,y-12,6,2,'#745851');
        }
        tileRoof(x-2,y,w+4,isExit?13:9,mill?'#795770':'#9c5e45',beam,mill?'#a3728a':'#cd8c5c');
        box(cx-5,124,10,1,'#d7ad82');
      }
      box(453,92,2,33,'#99725d');box(453,91,2,2,'#f9d89a');
      poly([[455,93],[463,94],[468,93],[465,96],[469,98],[461,100],[455,99]],'#edab5e');
      box(455,94,5,1,'#ffdea0');
    }

    function millScene() {
      sky('#2b345d','#b694a6');
      for(let i=0;i<80;i++) {
        const x=rand(1,478),y=rand(3,59);
        box(x,y,1,1,i%3?'#aea5bf':'#f0d7c8');
        if(i%17===0) {box(x-1,y,3,1,'#d4c6ce');box(x,y-1,1,3,'#d4c6ce');}
      }
      disc(125,31,16,'#f5dabd');
      for(const [x,y,r] of [[118,27,3],[127,39,2],[134,28,2],[116,33,1]]) disc(x,y,r,'#e6c6b3');
      for(let i=0;i<10;i++) {
        const x=rand(-15,445), y=rand(32,68),w=rand(18,46);
        box(x,y,w,1,'#a49ab4');box(x+5,y-1,w-14,1,'#b1a2b8');
      }
      ridge([[0,79],[25,70],[36,72],[61,64],[77,65],[116,45],[132,56],[150,52],[178,70],[204,65],[231,72],[257,56],[275,58],[295,42],[306,53],[337,63],[365,51],[385,65],[415,55],[440,70],[480,58]],'#827e9e');
      forest(88,5,10,'#686d90');
      forest(97,5,15,'#505d7e');
      forest(106,4,17,'#3f526b');
      box(0,107,480,73,'#516c88');
      for(let i=0;i<470;i++){
        const x=rand(0,479),y=rand(108,179);
        box(x,y,rand(1,8),1,['#647d95','#49657f','#7891a2'][i%3]);
      }
      // A warm-lit mill sits on the far bank above its stone tailrace.
      const x=279,y=64;
      box(x+3,y+21,39,26,'#615561');
      for(let row=0;row<5;row++)
        for(let k=0;k<6;k++) box(x+4+k*6+row%2,y+23+row*5,4,1,'#84757a');
      box(x,y,41,29,'#494353');box(x+2,y+1,37,26,'#b59ba1');
      for(let px=x+2;px<x+40;px+=12) box(px,y,2,29,'#665566');
      box(x,y+15,41,2,'#665566');line(x+4,y+3,x+13,y+13,'#756270',2);
      line(x+27,y+13,x+36,y+3,'#756270',2);
      windowLight(x+17,y+4,7,8);windowLight(x+5,y+20,5,6);
      box(x+29,y-17,4,14,'#635261');box(x+28,y-18,6,2,'#806875');
      tileRoof(x-4,y,49,16,'#625370','#463e55','#927386');
      const wx=x+43,wy=y+28,r=16;
      for(let angle=0;angle<360;angle+=15) {
        const a=angle*Math.PI/180,b=(angle+15)*Math.PI/180;
        const px=wx+Math.round(r*Math.cos(a)),py=wy+Math.round(r*Math.sin(a));
        line(px,py,wx+Math.round(r*Math.cos(b)),wy+Math.round(r*Math.sin(b)),'#483f50',3);
        if(angle%45===0) {
          line(wx,wy,px,py,'#896d70',2);
          box(px-2,py-1,5,2,'#ac8783');
        }
      }
      disc(wx+1,wy+1,3,'#b69588');disc(wx+1,wy+1,1,'#605165');
      for(let i=0;i<30;i++) box(rand(wx-12,wx+16),rand(108,112),rand(1,4),1,'#a4acb5');
    }

    function crane(x,y,h,boom,wood) {
      const top=y-h;
      line(x-7,y,x+1,top,wood,2);line(x+10,y,x+4,top,wood,2);
      for(let dy=6;dy<h;dy+=8) {
        const left=x+1-7*dy/h,right=x+4+7*dy/h;
        line(left,top+dy,right,top+dy,wood);
        line(left,top+dy,right+1,Math.min(y,top+dy+8),wood);
      }
      line(x-7,top+5,x+boom,top-5,wood,2);
      line(x+3,top,x+boom,top-5,wood);
      box(x+boom,top-4,1,16,wood);
      poly([[x+boom-4,top+12],[x+boom+5,top+12],[x+boom+3,top+17],[x+boom-2,top+17]],wood);
      disc(x+2,top,3,wood);
    }
    function quarryScene() {
      sky('#de956d','#f6d79e');
      disc(364,30,18,'#ffe2a1');
      for(let i=0;i<18;i++) {
        const x=rand(-10,479),y=rand(11,64);
        box(x,y,rand(9,43),1,'#eeb38c');
      }
      ridge([[0,76],[19,70],[37,70],[44,64],[67,65],[76,54],[113,53],[123,48],[143,48],[155,66],[190,68],[216,60],[239,60],[245,49],[281,49],[295,56],[339,54],[347,44],[385,43],[397,59],[431,60],[449,52],[480,52]],'#d59b83');
      ridge([[0,61],[29,61],[35,52],[64,52],[69,43],[92,42],[97,55],[104,55],[111,68],[142,69],[157,81],[209,85],[246,74],[253,64],[280,63],[283,58],[304,58],[309,69],[320,70],[324,79],[360,82],[396,75],[413,63],[450,62],[459,54],[480,54]],'#bd8980');
      for(const [x,y,w] of [[35,54,30],[69,45,20],[254,66,23],[284,60,16],[415,65,27],[454,60,19]]) {
        box(x,y,w,2,'#d49c86');box(x+3,y+5,w-7,1,'#ac7f79');
      }
      ridge([[0,81],[26,81],[26,76],[62,76],[72,65],[84,64],[88,73],[126,73],[126,80],[153,80],[153,88],[192,89],[206,98],[250,98],[250,86],[267,86],[267,80],[298,80],[298,72],[317,72],[325,85],[345,85],[345,91],[383,92],[397,85],[426,85],[426,74],[464,74],[470,68],[480,68]],'#a27773');
      crane(116,78,32,-23,'#806566');
      crane(270,84,38,27,'#856769');
      const towers=[[13,74],[116,53],[270,54],[442,65]];
      for(let i=0;i<towers.length-1;i++){
        const [ax,ay]=towers[i],[bx,by]=towers[i+1];
        const dy=x=> Math.round(ay+(by-ay)*x+7*Math.sin(Math.PI*x));
        for(let x=ax;x<bx;x++) box(x,dy((x-ax)/(bx-ax)),1,1,'#977473');
        const mid=Math.round((ax+bx)/2),y=dy(.5);
        box(mid,y+1,1,4,'#896b6b');
        poly([[mid-4,y+4],[mid+5,y+4],[mid+3,y+8],[mid-2,y+8]],'#896b6b');
      }
      ridge([[0,97],[32,97],[32,90],[47,90],[52,96],[77,96],[83,101],[135,102],[135,108],[172,108],[172,115],[209,115],[209,106],[247,106],[258,97],[280,97],[280,92],[311,92],[318,100],[348,100],[348,106],[379,106],[379,99],[420,99],[432,91],[480,91]],'#876969');
      // Deep benches below the playing ledges recede into warm mineral dust.
      for(let y=116;y<180;y+=9) {
        const off=rand(-6,7);
        poly([[0,y-3],[75,y],[153,y+off],[207,y+5],[292,y-3],[371,y+off],[480,y-3],[480,y+2],[366,y+off+2],[290,y],[208,y+8],[150,y+off+2],[70,y+2],[0,y]],'#977574');
        for(let i=0;i<45;i++) box(rand(0,479),y+rand(2,6),rand(1,5),1,'#80646a');
      }
    }

    function platform(left,right) {
      const stones=mill?['#625563','#77626d','#584c5b','#827078']:['#a56b51','#b47a54','#9a6552','#86594c'];
      for(let y=125;y<180;y++) {
        const cut=Math.floor((y-125)/8);
        const l=left===0?0:left+cut;
        const r=right===480?480:right-cut;
        box(l,y,r-l,1,mill?'#574d58':'#8f604f');
      }
      for(let y=128;y<180;) {
        const h=rand(4,8);
        const inset=Math.ceil((y+h-125)/8)+1;
        const l=left===0?0:left+inset, r=right===480?480:right-inset;
        for(let x=l;x<r;) {
          const w=Math.min(r-x,rand(9,28));
          const dy=rand(0,2);
          if(w>=5) {
            poly([[x+2,y+dy],[x+w,y+dy],[x+w-3,y+h],[x,y+h],[x,y+3]],stones[rand(0,3)]);
            if(rand(0,2)) box(x+2,y+dy,Math.max(1,w-5),1,mill?'#94808a':'#d09162');
            if(rand(0,2)===0) box(x+2,y+h-1,Math.min(5,w-2),1,mill?'#4b4352':'#785349');
          }
          x+=w+1;
        }
        y+=h;
      }
      box(left,125,right-left,2,mill?'#bf916f':'#e2a76e');
      for(let x=left;x<right;x+=rand(3,7)){
        box(x,125,Math.min(right-x,rand(2,5)),1,mill?'#eec092':'#f6c68c');
        if(rand(0,3)===0 && x>left+2 && x<right-3) {
          box(x,123,1,2,'#c38b65');box(x+1,124,2,1,'#dfaa74');
        }
      }
    }
    if(mill) {
      millScene();
      platform(0,196);platform(240,480);
    } else {
      quarryScene();
      platform(0,156);platform(196,297);platform(367,480);
    }
    lodges();
    return canvas;
  }

  window.drawTrailScene = (ctx, level) => {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(paint(level.scene),0,0,960,360);
    ctx.restore();
  };
})();
