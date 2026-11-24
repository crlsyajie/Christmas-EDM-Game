/* Waist-up dialogue portraits (Hades-style framing) drawn in the GBA/DS
   anime "trainer sprite" style: hard 3-tone cel shading lit from the
   top-left and coloured outlines (each outline pixel is a dark tint of the
   colour it borders). Every pixel is placed in code.
   - Crystal: 88x104, hands on hips (as in her photo)
   - Chris + Niko: 128x104, Chris waving, Niko sitting in front facing the viewer
   Outfits are winter-holiday, nothing Christmas-specific (per the brief). */
(function(){
'use strict';

class PX{
  constructor(w,h){this.w=w;this.h=h;this.d=new Array(w*h).fill(null);this.mask=null;}
  get(x,y){x=Math.round(x);y=Math.round(y);return x<0||y<0||x>=this.w||y>=this.h?null:this.d[y*this.w+x];}
  set(x,y,c){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=this.w||y>=this.h)return;
    if(this.mask&&!this.mask(this.d[y*this.w+x],x,y))return;this.d[y*this.w+x]=c;}
  rect(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,c);}
  ell(cx,cy,rx,ry,c){for(let y=Math.ceil(cy-ry);y<=Math.floor(cy+ry);y++){const t=(y-cy)/ry,hw=rx*Math.sqrt(Math.max(0,1-t*t));
    for(let x=Math.round(cx-hw);x<=Math.round(cx+hw);x++)this.set(x,y,c);}}
  poly(pts,c){let y0=1e9,y1=-1e9;for(const p of pts){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);}
    for(let y=Math.floor(y0);y<=Math.ceil(y1);y++){const sy=y+.5,xs=[];
      for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];
        if((a[1]<=sy&&b[1]>sy)||(b[1]<=sy&&a[1]>sy))xs.push(a[0]+(sy-a[1])/(b[1]-a[1])*(b[0]-a[0]));}
      xs.sort((p,q)=>p-q);for(let k=0;k+1<xs.length;k+=2)for(let x=Math.round(xs[k]);x<Math.round(xs[k+1]);x++)this.set(x,y,c);}}
  line(x0,y0,x1,y1,c){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);
    const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;
    for(;;){this.set(x0,y0,c);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx;}if(e2<=dx){e+=dx;y0+=sy;}}}
  limb(pts,r,c){for(let i=0;i+1<pts.length;i++){const[a,b]=[pts[i],pts[i+1]],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]))*2;
    for(let k=0;k<=n;k++){const t=k/n;this.ell(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,r,r,c);}}}
  set1(pts,c){for(const[x,y]of pts)this.set(x,y,c);}
  only(test,fn){const m=this.mask;this.mask=typeof test==='function'?test:(c=>Array.isArray(test)?test.includes(c):c===test);fn();this.mask=m;}
  outline(){const add=[];for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){if(this.d[y*this.w+x])continue;
      const n=this.get(x,y-1)||this.get(x-1,y)||this.get(x+1,y)||this.get(x,y+1);if(n)add.push([x,y,ink(n)]);}
    for(const[x,y,c]of add)this.d[y*this.w+x]=c;}
  over(o){for(let i=0;i<o.d.length;i++)if(o.d[i])this.d[i]=o.d[i];}
  canvas(){const cv=document.createElement('canvas');cv.width=this.w;cv.height=this.h;const g=cv.getContext('2d'),im=g.createImageData(this.w,this.h);
    for(let i=0;i<this.d.length;i++){const c=this.d[i];if(!c)continue;const n=parseInt(c.slice(1),16);im.data[i*4]=n>>16;im.data[i*4+1]=(n>>8)&255;im.data[i*4+2]=n&255;im.data[i*4+3]=255;}
    g.putImageData(im,0,0);return cv;}
}
function ink(c){const n=parseInt(c.slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;
  r=Math.round(r*.32+16);g=Math.round(g*.26+8);b=Math.round(b*.32+26);
  return '#'+[r,g,b].map(v=>Math.min(255,v).toString(16).padStart(2,'0')).join('');}
const oct=(x0,y0,w,h,c)=>[[x0+c,y0],[x0+w-c,y0],[x0+w,y0+c],[x0+w,y0+h-c],[x0+w-c,y0+h],[x0+c,y0+h],[x0,y0+h-c],[x0,y0+c]];
const OR='#ff6a1a',ORs='#d24e0c',ORl='#ffa060';

/* =====================================================================
   CRYSTAL 88x104 — waist up, hands on hips. High bun with an orange
   scrunchie, chunky light-grey octagon glasses, knowing half-smile.
   Cream knit turtleneck with a black/grey zigzag yoke (her beadwork).
   ===================================================================== */
function crystal(){
  const p=new PX(88,104),cx=44;
  const SK='#f5c9a3',SKs='#dea07c',SKd='#c08060',SKl='#ffe2c8',BL='#f4a39a';
  const HR='#2a2230',HRs='#17121c',HRl='#4b4058',HRll='#71658a';
  const SW='#efe6d4',SWs='#cdbfa6',SWd='#a8987f',YB='#2a2630',YG='#8f8a94',RD='#d2463c';
  const FR='#dcd8d2',FRs='#8f8983',FRl='#ffffff',EYE='#2a1b18',LIP='#d07e74',LIPd='#9a4844';

  /* arms akimbo */
  p.limb([[28,58],[11,78],[26,95]],5.2,SW);
  p.limb([[60,58],[77,78],[62,95]],5.2,SWs);
  p.only(SW,()=>{p.line(8,80,22,94,SWs);p.line(9,81,22,95,SWs);p.line(14,70,10,78,'#fbf5ea');});
  p.only(SWs,()=>{p.line(80,80,66,94,SWd);p.line(79,82,66,95,SWd);});
  p.ell(26,96,4,4,SK);p.ell(62,96,4,4,SKs);
  p.only(SK,()=>p.line(24,98,29,98,SKs));
  /* torso */
  p.poly([[30,52],[58,52],[64,62],[62,104],[26,104],[24,62]],SW);
  p.only(SW,()=>{p.poly([[50,54],[64,62],[62,104],[52,104]],SWs);for(let x=30;x<52;x+=6)p.line(x,74,x,98,SWs);});
  p.only(SWs,()=>{for(let x=54;x<62;x+=6)p.line(x,74,x,98,SWd);});
  /* zigzag yoke like her beaded collar */
  p.only([SW,SWs],()=>{for(let x=0;x<88;x++){if(x%2===0)p.set(x,58,YG);if(x%2===1)p.set(x,71,YG);
    for(let y=59;y<=70;y++){const v=Math.abs(((x+120)%12)-6),t=Math.abs(y-64.5),s=v+t;
      if(s<=5.5)p.set(x,y,s<=1.5?RD:(s<=3.5?YG:YB));}}});
  /* rib hem */
  p.rect(26,99,36,5,SWs);p.only(SWs,()=>{for(let x=27;x<62;x+=2)p.rect(x,99,1,5,SWd);});
  /* neck + rolled turtleneck */
  p.rect(39,46,11,8,SKs);
  p.rect(35,48,19,8,SW);p.only(SW,()=>{for(let x=36;x<54;x+=2)p.rect(x,49,1,7,SWs);p.rect(35,55,19,1,SWs);});

  /* --- head --- */
  p.ell(cx,8,8,7,HR);                                       // bun
  p.ell(cx,30,18,17,HR);                                    // hair mass
  p.ell(28,38,2,4,SK);p.ell(60,38,2,4,SKs);                 // ears
  p.poly([[31,23],[57,23],[59,33],[57,41],[51,48],[44,51],[37,48],[31,41],[29,33]],SK);
  /* hairline + side tufts */
  p.only(SK,()=>{for(let x=28;x<=60;x++){const d=(x-cx)/14,hy=Math.round(27+d*d*8);for(let y=14;y<hy;y++)p.set(x,y,HR);}
    p.rect(29,32,2,8,HR);p.rect(58,32,2,8,HR);});
  p.only(HR,()=>{p.line(31,20,39,14,HRl);p.line(33,23,42,16,HRl);p.line(48,15,56,20,HRl);p.line(44,14,44,25,HRs);
    p.line(56,24,60,36,HRs);p.line(57,24,61,36,HRs);p.rect(39,3,5,1,HRll);p.rect(38,4,2,2,HRll);});
  /* orange scrunchie */
  p.rect(36,13,17,4,'#ff7a2e');p.rect(36,16,17,1,'#c9541a');p.rect(38,13,4,1,'#ffb27a');
  /* face light + shade */
  p.only(SK,()=>{p.poly([[54,30],[59,33],[57,41],[51,48],[47,50],[53,42]],SKs);p.rect(31,28,26,1,SKs);p.rect(36,25,5,1,SKl);});
  /* brows */
  p.line(33,31,40,30,HR);p.line(48,30,55,31,HR);
  /* chunky octagon glasses */
  for(const x0 of[30,46]){p.poly(oct(x0,32,13,10,3),FR);p.poly(oct(x0+2,34,9,6,2),SK);}
  p.rect(43,35,3,2,FR);p.rect(26,35,4,2,FRs);p.rect(59,35,4,2,FRs);
  p.only(FR,()=>{p.rect(28,41,36,1,FRs);p.rect(28,40,36,1,FRs);p.rect(28,32,36,1,FRl);});
  /* eyes: narrow, warm, looking out */
  for(const[ex,fl]of[[34,-1],[50,1]]){p.rect(ex,35,6,1,EYE);p.set(fl<0?ex-1:ex+6,34,EYE);
    p.rect(ex+1,36,4,3,EYE);p.set(ex+2,36,'#ffffff');p.set(ex+3,38,'#6a4636');p.rect(ex+1,39,4,1,SKs);}
  /* lens glint */
  p.only(SK,()=>{p.line(39,34,40,35,'#fff4ea');p.line(55,34,56,35,'#fff4ea');});
  /* nose, blush, smirk */
  p.set1([[45,42],[45,43],[44,44]],SKs);p.set(43,44,SKd);
  p.only(SK,()=>{p.rect(32,44,4,1,BL);p.rect(53,44,4,1,BL);});
  p.rect(41,47,5,1,LIPd);p.set1([[46,46],[47,46]],LIPd);p.set(40,47,SKs);p.rect(42,48,3,1,LIP);

  p.outline();
  return p.canvas();
}

/* =====================================================================
   CHRIS 128x104 — waist up, waving. Swept-up dark hair, full beard,
   blue-grey eyes, big grin, navy knit with a snowflake band, orange scarf.
   ===================================================================== */
function chris(){
  const p=new PX(128,104),cx=80;
  const SK='#f3c4a1',SKs='#d99f7e',SKd='#b87a5c',SKl='#ffdcc2',BL='#f09a8c';
  const HR='#3b2a20',HRs='#24170f',HRl='#5e4535';
  const BD='#6b4129',BDs='#4b2c1b',BDl='#8a5a3a';
  const NV='#24356a',NVs='#18244d',NVl='#34498a',SN='#e2e6f5';

  /* arms: relaxed (screen-left), waving (screen-right) */
  p.limb([[60,56],[52,78],[54,96]],5.2,NV);
  p.limb([[102,56],[114,44],[119,30]],5.2,NVs);
  p.only(NV,()=>{p.line(48,80,50,94,NVs);p.line(49,80,51,94,NVs);});
  p.rect(48,93,12,4,NVl);p.rect(113,28,12,4,NVl);
  p.ell(54,100,4,4,SK);
  /* open waving hand */
  p.rect(115,15,11,12,SK);
  p.rect(115,8,2,8,SK);p.rect(118,6,2,10,SK);p.rect(121,7,2,9,SK);p.rect(124,10,2,6,SK);
  p.poly([[115,20],[110,16],[109,18],[115,25]],SK);
  p.only(SK,()=>{p.line(117,9,117,17,SKs);p.line(120,7,120,17,SKs);p.line(123,8,123,17,SKs);p.rect(125,16,1,11,SKs);p.line(116,24,122,24,SKs);});
  /* torso */
  p.poly([[62,50],[98,50],[104,62],[102,104],[60,104],[58,62]],NV);
  p.only(NV,()=>{p.poly([[92,52],[104,62],[102,104],[94,104]],NVs);p.line(64,70,62,100,NVl);});
  p.only([NV,NVs,NVl],()=>{for(let x=50;x<110;x+=2){p.set(x,74,SN);p.set(x+1,92,SN);p.set(x,75,SN);p.set(x+1,93,SN);}
    for(let x0=66;x0<104;x0+=11){const s=[[0,0],[-1,0],[1,0],[0,-1],[0,1],[-2,0],[2,0],[0,-2],[0,2],[-3,0],[3,0],[0,-3],[0,3],[-2,-2],[2,-2],[-2,2],[2,2]];
      for(const[dx,dy]of s)p.set(x0+dx,83+dy,SN);}});
  p.rect(60,100,42,4,NVl);p.only(NVl,()=>{for(let x=61;x<102;x+=2)p.rect(x,100,1,4,NV);});
  /* neck */
  p.rect(74,46,13,8,SKs);

  /* --- head --- */
  p.ell(cx,22,18,14,HR);
  p.ell(64,34,2,4,SK);p.ell(96,34,2,4,SKs);
  p.poly([[67,21],[93,21],[95,31],[93,39],[88,45],[80,48],[72,45],[67,39],[65,31]],SK);
  p.only(SK,()=>{for(let x=64;x<=96;x++){const d=(x-cx)/14,hy=Math.round(24+d*d*5);for(let y=6;y<hy;y++)p.set(x,y,HR);
    if(Math.abs(x-cx)>12)for(let y=hy;y<34;y++)p.set(x,y,HRs);}});
  p.ell(76,10,14,6,HR);p.ell(87,12,10,5,HR);
  p.only(HR,()=>{p.line(64,12,74,5,HRl);p.line(66,15,78,7,HRl);p.line(70,18,82,9,HRl);p.line(84,8,94,11,HRl);
    p.line(92,14,96,26,HRs);p.line(93,14,97,26,HRs);});
  p.only(SK,()=>{p.poly([[90,28],[95,31],[93,39],[89,43],[91,34]],SKs);p.rect(70,23,8,1,SKl);});
  /* brows */
  p.rect(69,26,8,2,HRs);p.set(68,27,HRs);p.rect(83,26,8,2,HRs);p.set(91,27,HRs);
  /* blue-grey eyes, smiling */
  for(const ex of[70,85]){p.rect(ex-1,29,8,1,'#22303e');p.rect(ex,30,6,3,'#22303e');p.rect(ex+1,30,4,3,'#6d93b5');
    p.rect(ex+2,31,2,2,'#1d2731');p.set(ex+1,30,'#ffffff');p.set(ex+4,32,'#bcd3e6');p.rect(ex,33,6,1,SKs);}
  /* nose */
  p.line(81,33,82,38,SKs);p.set1([[78,39],[79,40],[84,40],[85,39]],SKd);p.set(81,38,SKl);
  p.only(SK,()=>{p.rect(67,36,4,1,BL);p.rect(90,36,4,1,BL);});
  /* full beard */
  p.only([SK,SKs,SKl,BL],()=>{for(let x=66;x<=94;x++){const d=Math.abs(x-cx)/15,by=Math.round(34+(1-d*d)*5.5);for(let y=by;y<60;y++)p.set(x,y,BD);}});
  p.poly([[67,42],[93,42],[89,53],[80,57],[71,53]],BD);
  p.only(BD,()=>{p.poly([[88,38],[94,36],[93,46],[88,53],[86,46]],BDs);p.line(68,40,71,50,BDl);p.line(72,50,76,55,BDl);p.line(70,38,72,44,BDl);
    p.rect(77,55,7,1,BDs);});
  /* moustache + grin */
  p.poly([[71,40],[80,38],[89,40],[91,43],[80,41],[69,43]],BD);p.line(72,40,79,38,BDl);
  p.poly([[72,43],[88,43],[86,47],[80,49],[74,47]],'#4a1d18');
  p.rect(73,43,14,2,'#fff8ee');p.set1([[77,43],[83,43]],'#e8ddd0');p.rect(77,47,6,1,'#d0707a');
  /* orange scarf */
  p.rect(64,50,32,9,OR);p.poly([[66,58],[75,58],[76,84],[65,84]],OR);
  p.only(OR,()=>{p.rect(64,53,32,1,ORs);p.rect(64,56,32,1,ORs);p.rect(66,51,16,1,ORl);
    for(let y=63;y<84;y+=5)p.rect(65,y,11,1,ORs);p.line(68,59,68,83,ORl);});
  for(let x=65;x<=75;x+=2)p.rect(x,85,1,4,ORs);

  p.outline();
  return p;
}

/* =====================================================================
   NICO — red doberman sitting in front of Chris, facing the viewer:
   floppy ears, tan brows/muzzle/chest spots, tongue out, matching
   orange scarf, gold bone tag. Frame cuts him at the chest.
   ===================================================================== */
function nico(){
  const p=new PX(128,104),cx=30;
  const R='#8a4126',Rs='#632e1b',Rd='#4a2014',Rl='#b05c38',T='#d39456',Ts='#b07440';

  /* neck + chest */
  p.poly([[18,80],[42,80],[49,104],[11,104]],R);
  p.only(R,()=>{p.poly([[36,82],[42,80],[49,104],[41,104]],Rs);p.line(14,100,19,84,Rl);});
  p.ell(23,98,3,2,T);p.ell(37,98,3,2,T);
  /* ears */
  p.poly([[20,51],[12,53],[5,65],[9,76],[18,67]],Rs);
  p.poly([[40,51],[48,53],[55,65],[51,76],[42,67]],Rs);
  p.only(Rs,()=>{p.line(12,54,6,66,Rl);p.line(17,58,13,70,Rd);p.line(43,58,47,70,Rd);});
  /* head + muzzle */
  p.ell(cx,62,14,12,R);
  p.ell(cx,74,8,8,R);
  p.only(R,()=>{p.ell(cx,78,7,5,T);p.ell(22,72,3,3,T);p.ell(38,72,3,3,T);p.rect(22,55,5,2,T);p.rect(33,55,5,2,T);
    p.ell(41,64,4,9,Rs);p.line(19,56,25,51,Rl);p.line(26,50,34,50,Rl);p.line(30,51,30,58,Rs);});
  p.only(T,()=>p.ell(36,79,3,4,Ts));
  /* eyes */
  for(const ex of[22,33]){p.rect(ex,60,5,5,'#1e120c');p.set1([[ex+1,61],[ex+2,61],[ex+1,62]],'#ffffff');p.set(ex+4,64,'#6a3a26');}
  /* nose */
  p.ell(cx,70,4,2.5,'#1e1614');p.set1([[28,69],[29,69]],'#6a5a56');
  /* happy mouth + tongue */
  p.set1([[30,73],[30,74]],'#2a1410');p.line(24,75,29,75,'#2a1410');p.line(31,75,36,75,'#2a1410');p.set1([[23,74],[37,74]],'#2a1410');
  p.poly([[27,76],[34,76],[34,82],[30,84],[27,82]],'#ec8090');p.line(30,77,30,82,'#c75a6c');p.set(28,77,'#f6a8b4');
  /* matching scarf + gold tag */
  p.poly([[16,82],[44,82],[45,89],[15,89]],OR);
  p.poly([[38,88],[45,88],[47,104],[39,104]],OR);
  p.only(OR,()=>{p.rect(14,85,32,1,ORs);p.rect(18,83,14,1,ORl);p.rect(38,93,10,1,ORs);p.rect(38,98,10,1,ORs);});
  p.rect(28,90,5,5,'#e6b53c');p.set1([[28,90],[29,90],[28,91]],'#fff0a8');p.set1([[32,94],[31,94]],'#a8781c');

  p.outline();
  return p;
}

function chrisNiko(){const a=chris();a.over(nico());return a.canvas();}
window.PORTRAITS={crystal,chrisNiko};
})();
