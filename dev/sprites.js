/* Chunky top-down "overworld" character sprites: big chibi head (14 px),
   2x3 eyes with a catch-light, hair with a highlight, shaded clothes, bold
   dark outline. Same look options and frames as the game's humanSprite:
   dir down/up/right (left is mirrored), frame 0 stand, 1/2 walk, 3 cheer.
   Canvas 20x25; feet on canvas row 23, centre column 10 (draw at x-10, y-23). */
(function(){
const INK='#1a1428';
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const hex=c=>{if(c[0]==='#'){const n=parseInt(c.slice(1),16);return[n>>16&255,n>>8&255,n&255];}return c.match(/\d+/g).slice(0,3).map(Number);};
const shade=(c,amt)=>{const[r,g,b]=hex(c);const f=v=>Math.max(0,Math.min(255,Math.round(amt<0?v*(1+amt):v+(255-v)*amt)));return`rgb(${f(r)},${f(g)},${f(b)})`;};
function outline(cv,col=INK){const g=cv.getContext('2d'),w=cv.width,h=cv.height,d=g.getImageData(0,0,w,h),a=d.data,o=new Uint8ClampedArray(a),[r,gg,b]=hex(col);
  const op=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&a[(y*w+x)*4+3]>0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(a[i+3])continue;if(op(x-1,y)||op(x+1,y)||op(x,y-1)||op(x,y+1)){o[i]=r;o[i+1]=gg;o[i+2]=b;o[i+3]=255;}}
  d.data.set(o);g.putImageData(d,0,0);return cv;}
const flipped=cv=>{const c=mk(cv.width,cv.height),g=c.getContext('2d');g.scale(-1,1);g.drawImage(cv,-cv.width,0);return c;};
function pixmap(rows,pal){const w=Math.max(...rows.map(r=>r.length)),h=rows.length,c=mk(w+2,h+2),g=c.getContext('2d');
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const ch=rows[y][x];if(ch&&pal[ch]){g.fillStyle=pal[ch];g.fillRect(x+1,y+1,1,1);}}return outline(c);}

/* ---------------- people ---------------- */
const HEAD=[[4,13],[3,14],[2,15],[2,15],[2,15],[2,15],[2,15],[2,15],[2,15],[2,15],[3,14],[4,13]];
const cache=new Map();
function humanSprite(o,dir,frame){
  const key=o.id+dir+frame+(o.sleep?'z':'');if(cache.has(key))return cache.get(key);
  if(dir==='left'){const c=flipped(humanSprite(o,'right',frame));cache.set(key,c);return c;}
  const cv=mk(20,25),g=cv.getContext('2d');
  const P=(x,y,w,h,c)=>{if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(x+1,y+1,w,h);};
  const kid=!!o.kid,hT=kid?4:2,bT=hT+12,lT=kid?20:19;
  const S=o.skin,Ss=shade(S,-.16),H=o.hair,Hh=shade(H,.32),Hs=shade(H,-.3),C=o.shirt,Cs=shade(C,-.24),Cl=shade(C,.2);
  const Pn=o.pants,Pns=shade(Pn,-.28),SH=o.shoes||'#2a2233',BL='#f29b94';
  const head=(c,r0,r1,xa=0,xb=17)=>{for(let r=r0;r<=r1;r++){const[a,b]=HEAD[r];const x0=Math.max(a,xa),x1=Math.min(b,xb);P(x0,hT+r,x1-x0+1,1,c);}};
  const cheer=frame===3,armLen=lT-bT-1;

  /* ---- legs ---- */
  if(o.skirt){P(4,lT-1,10,1,Pn);P(3,lT,12,22-lT,Pn);P(11,lT,4,22-lT,Pns);P(5,22,3,1,SH);P(10,22,3,1,SH);}
  else if(dir!=='right'){
    for(const[side,x]of[[0,5],[1,10]]){const up=(frame===1&&side===0)||(frame===2&&side===1)?1:0;
      P(x,lT,3,22-lT-up,side?Pns:Pn);P(x,22-up,3,1,SH);}
  }else{
    if(frame===0||cheer){P(6,lT,6,22-lT,Pn);P(9,lT,1,22-lT,Pns);P(6,22,7,1,SH);}
    else{const fwd=frame===1;P(fwd?5:10,lT,3,22-lT,Pns);P(fwd?10:5,lT,3,22-lT,Pn);P(5,22,3,1,SH);P(10,22,4,1,SH);}
  }
  /* ---- torso + arms ---- */
  if(dir!=='right'){
    P(4,bT,10,lT-bT,C);P(11,bT,3,lT-bT,Cs);P(5,bT,3,1,Cl);
    if(!kid&&!o.skirt)P(4,lT-1,10,1,shade(Pn,-.1));
    if(o.apron&&dir==='down'){P(6,bT+1,6,lT-bT,o.apron);P(6,bT+1,6,1,shade(o.apron,-.15));}
    if(o.towel&&dir==='down')P(4,bT,3,3,o.towel);
    if(cheer){P(1,bT-4,2,5,C);P(15,bT-4,2,5,Cs);P(1,bT-6,2,2,S);P(15,bT-6,2,2,Ss);}
    else{const aL=frame===1?1:0,aR=frame===2?1:0;
      P(2,bT+aL,2,armLen-aL,C);P(2,bT+armLen,2,1,S);P(14,bT+aR,2,armLen-aR,Cs);P(14,bT+armLen,2,1,Ss);}
    if(o.scarf){P(4,bT,10,2,o.scarf);P(4,bT+1,10,1,shade(o.scarf,-.2));
      if(dir==='down'){P(10,bT+2,2,3,o.scarf);P(11,bT+2,1,3,shade(o.scarf,-.2));}}
  }else{
    P(5,bT,8,lT-bT,C);P(5,bT,2,lT-bT,Cs);P(8,bT,3,1,Cl);
    if(!kid&&!o.skirt)P(5,lT-1,8,1,shade(Pn,-.1));
    if(o.apron){P(11,bT+1,2,lT-bT,o.apron);}
    if(o.scarf){P(5,bT,8,2,o.scarf);P(5,bT+1,8,1,shade(o.scarf,-.2));P(4,bT+1,2,4,o.scarf);P(4,bT+4,2,1,shade(o.scarf,-.2));}
    const ax=frame===1?10:frame===2?6:8;P(ax,bT+1,2,armLen,Cs);P(ax,bT+armLen+1,2,1,S);
  }
  /* ---- head ---- */
  const st=o.style;
  if(dir==='down'){
    head(S,0,11);P(15,hT+5,1,5,Ss);
    if(st==='bald'){P(2,hT+5,1,3,H);P(15,hT+5,1,3,H);P(6,hT+1,4,1,shade(S,.3));}
    else{
      head(H,0,3);P(2,hT+4,1,3,H);P(15,hT+4,1,3,H);
      if(st==='spiky'){P(3,hT+4,2,2,H);P(7,hT+4,1,1,H);P(10,hT+4,2,1,H);P(13,hT+4,2,2,H);for(const x of[4,7,8,11,13])P(x,hT-1,1,1,H);}
      else{P(3,hT+4,4,1,H);P(9,hT+4,5,1,H);P(3,hT+5,2,1,H);P(13,hT+5,2,1,H);}
      P(5,hT+1,4,1,Hh);P(4,hT+2,2,1,Hh);P(11,hT+2,3,1,Hs);
      if(st==='bun'){P(6,hT-2,6,3,H);P(7,hT-2,2,1,Hh);P(6,hT,6,1,Hs);}
      if(st==='long'){P(1,hT+3,2,12,H);P(15,hT+3,2,12,H);P(2,hT+5,1,10,Hs);P(15,hT+5,1,10,Hs);}
    }
    if(o.sleep){P(5,hT+7,2,1,INK);P(11,hT+7,2,1,INK);}
    else{P(5,hT+6,2,3,INK);P(11,hT+6,2,3,INK);P(5,hT+6,1,1,'#ffffff');P(11,hT+6,1,1,'#ffffff');}
    if(!o.beard){P(3,hT+9,2,1,BL);P(13,hT+9,2,1,BL);P(8,hT+10,2,1,shade(S,-.4));}
  }else if(dir==='up'){
    if(st==='bald'){head(S,0,11);P(2,hT+5,14,3,H);P(6,hT+1,4,1,shade(S,.3));}
    else{head(H,0,11);P(5,hT+1,5,1,Hh);P(4,hT+2,2,2,Hh);head(Hs,10,11);P(14,hT+4,1,6,Hs);
      if(st==='long'){P(3,hT+12,12,3,H);P(3,hT+14,12,1,Hs);}
      if(st==='spiky')for(const x of[4,7,8,11,13])P(x,hT-1,1,1,H);
      if(st==='bun'){P(6,hT-2,6,3,H);P(7,hT-2,2,1,Hh);}}
  }else{
    head(S,0,11);
    if(st==='bald'){P(2,hT+5,5,3,H);P(6,hT+1,4,1,shade(S,.3));}
    else{
      head(H,0,4);P(2,hT+5,6,5,H);P(3,hT+10,4,1,H);P(12,hT+5,3,1,H);
      P(5,hT+1,5,1,Hh);P(3,hT+6,2,3,Hs);
      if(st==='spiky')for(const x of[4,7,10,13])P(x,hT-1,1,1,H);
      if(st==='bun'){P(3,hT-1,5,2,H);P(4,hT-1,2,1,Hh);}
      if(st==='long'){P(2,hT+5,5,10,H);P(3,hT+7,2,8,Hs);}
    }
    P(7,hT+6,2,2,S);P(7,hT+7,1,1,Ss);                                  // ear
    if(o.sleep)P(12,hT+7,2,1,INK);else{P(12,hT+6,2,3,INK);P(12,hT+6,1,1,'#ffffff');}
    if(!o.beard){P(13,hT+9,2,1,BL);P(15,hT+10,1,1,shade(S,-.4));}
  }
  /* ---- beard ---- */
  if(o.beard){const bd=o.beard,bs=shade(bd,-.25);
    if(dir==='down'){head(bd,9,11,3,14);P(7,hT+10,4,1,'#5a2018');P(8,hT+10,2,1,'#fff6ea');
      if(o.fullBeard){P(2,hT+5,1,5,bd);P(15,hT+5,1,5,bd);P(3,hT+8,1,2,bd);P(14,hT+8,1,2,bd);P(5,hT+12,8,1,bd);P(11,hT+12,2,1,bs);}}
    else if(dir==='right'){head(bd,8,11,9,15);P(8,hT+6,1,4,bd);P(13,hT+10,2,1,'#5a2018');
      if(o.fullBeard){P(9,hT+12,6,1,bd);P(9,hT+9,2,3,bs);}}}
  /* ---- glasses ---- */
  if(o.glasses){const gl='#d6dcef';
    if(dir==='down'){P(4,hT+5,4,1,gl);P(10,hT+5,4,1,gl);P(4,hT+9,4,1,gl);P(10,hT+9,4,1,gl);P(4,hT+6,1,3,gl);P(7,hT+6,1,3,gl);P(10,hT+6,1,3,gl);P(13,hT+6,1,3,gl);P(8,hT+6,2,1,gl);}
    else if(dir==='right'){P(11,hT+5,4,1,gl);P(11,hT+9,4,1,gl);P(11,hT+6,1,3,gl);P(14,hT+6,1,3,gl);P(8,hT+6,3,1,gl);}}
  /* ---- hats ---- */
  if(o.hat==='beanie'){const hc=o.hatC,hl=shade(hc,.3);head(hc,0,3);P(2,hT+3,14,2,hl);P(3,hT+1,3,1,shade(hc,.18));
    P(dir==='right'?4:7,hT-1,4,2,o.hatB||'#fff');}
  if(o.hat==='cap'){const hc=o.hatC;head(hc,0,3);P(5,hT+1,3,1,shade(hc,.25));
    if(dir==='down')P(3,hT+4,12,1,shade(hc,-.3));else if(dir==='right')P(12,hT+4,5,1,shade(hc,-.3));else P(2,hT+4,14,1,hc);}

  outline(cv);cache.set(key,cv);return cv;
}

/* ---------------- Niko: red doberman, chunky head, orange scarf ---------------- */
const NICO_PAL={b:'#8a4126',s:'#632e1b',h:'#b05c38',t:'#d39456',e:INK,W:'#ffffff',n:'#1e1614',p:'#ec8090',o:'#ff6a1a',O:'#d24e0c',g:'#e6b53c'};
const NB=[
  "............bbbbb",
  "...........bbhhbbbb",
  "..........sbbhbbbbbb",
  "..........ssbbbbbWeb",
  "..........ssbbbbbeebbb",
  "..b.......ssbbbbtttbbn",
  ".b.........sbbbbtttttt",
  ".b..........bbbbtppt",
  "..b........ooooooopp",
  "..bbbbbbbbbooOOooo",
  "..bhhbbbbbbbOogbbt",
  "..sbbbbbbbbbbOOObt",
  "..sbbbbbbbbbbbbbt",
  "..sstbbbbbbbbbtt",
];
const NICO=[pixmap([...NB,"..bt..bt....bt..bt","..bt..bt....bt..bt","..tt..tt....tt..tt"],NICO_PAL),
            pixmap([...NB,".bt....bt..bt....bt",".bt....bt..bt....bt",".tt....tt..tt....tt"],NICO_PAL),
            pixmap([...NB.slice(0,13),"..sbbbbbbbbbbbbbt","..ttt.......ttt"],NICO_PAL)];
const NICO_L=NICO.map(flipped);

window.SPRITES={humanSprite,NICO,NICO_L};
})();
