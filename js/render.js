'use strict';
/* الرسم: السماء، المباني، الأرض، القطارات، اللاعب */
const SKIES=[
  {top:[64,150,255],bot:[176,224,255],light:1},
  {top:[70,60,140],bot:[255,150,90],light:.55},
  {top:[8,12,40],bot:[40,55,105],light:.14},
  {top:[70,60,140],bot:[255,150,90],light:.55}];
const stars=Array.from({length:70},()=>({x:Math.random(),y:Math.random()*.32,r:rand(.6,1.8),tw:rand(0,6)}));
const clouds=Array.from({length:5},(_,i)=>({x:i*.22+rand(0,.1),y:rand(.05,.2),s:rand(.6,1.3),v:rand(.004,.01)}));

function skyState(){
  const t=(distance/450)%4, i=Math.floor(t);
  let f=t-i; f=f*f*(3-2*f);
  const a=SKIES[i], b=SKIES[(i+1)%4];
  let out={top:mixC(a.top,b.top,f),bot:mixC(a.bot,b.bot,f),light:lerp(a.light,b.light,f)};
  if(selectedStage==='sky')out={top:[65,145,220],bot:[205,235,255],light:.9};
  if(selectedStage==='legend')out={top:[35,24,70],bot:[245,155,75],light:.72};
  if(weather==='fog'){out.top=mixC(out.top,[170,180,190],.3);out.bot=mixC(out.bot,[190,195,200],.45);}
  if(weather==='rain'){out.top=mixC(out.top,[45,65,90],.35);out.bot=mixC(out.bot,[90,110,130],.3);}
  return out;
}
function quad(a,b,c,d,fill){
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
  ctx.lineTo(c.x,c.y);ctx.lineTo(d.x,d.y);ctx.closePath();
  ctx.fillStyle=fill;ctx.fill();
}

function drawSky(sk){
  const g=ctx.createLinearGradient(0,0,0,horizon*1.4);
  g.addColorStop(0,rgb(sk.top));g.addColorStop(1,rgb(sk.bot));
  ctx.fillStyle=g;ctx.fillRect(0,0,W,horizon+2);
  const night=1-sk.light;
  if(night>.45){ctx.fillStyle='#fff';
    for(const s of stars){ctx.globalAlpha=(night-.45)*1.6*(.5+.5*Math.sin(gameTime*2+s.tw));
      ctx.beginPath();ctx.arc(s.x*W,s.y*H,s.r,0,7);ctx.fill();}
    ctx.globalAlpha=1;}
  const cx=W*.78,cy=horizon*.42;
  if(sk.light>.4){
    const gg=ctx.createRadialGradient(cx,cy,5,cx,cy,70);
    gg.addColorStop(0,'rgba(255,240,180,.95)');gg.addColorStop(.35,'rgba(255,220,120,.55)');
    gg.addColorStop(1,'rgba(255,220,120,0)');
    ctx.fillStyle=gg;ctx.beginPath();ctx.arc(cx,cy,70,0,7);ctx.fill();
    ctx.fillStyle='#fff3c4';ctx.beginPath();ctx.arc(cx,cy,24,0,7);ctx.fill();
  }else{
    ctx.fillStyle='#e8ecf5';ctx.beginPath();ctx.arc(cx,cy,20,0,7);ctx.fill();
    ctx.fillStyle='#c6cede';ctx.beginPath();ctx.arc(cx-6,cy-4,5,0,7);ctx.arc(cx+7,cy+6,3.5,0,7);ctx.fill();
  }
  ctx.fillStyle=`rgba(255,255,255,${.25+sk.light*.4})`;
  for(const c of clouds){c.x=(c.x+c.v*.016)%1.2;
    const x=c.x*W-W*.1,y=c.y*H,s=c.s;
    ctx.beginPath();ctx.ellipse(x,y,42*s,14*s,0,0,7);
    ctx.ellipse(x+26*s,y-8*s,28*s,12*s,0,0,7);
    ctx.ellipse(x-26*s,y-4*s,24*s,10*s,0,0,7);ctx.fill();}
  ctx.fillStyle=rgb(mixC(sk.bot,[20,25,55],.55),.9);
  const off=(distance*.15)%60;
  for(let i=-1;i<W/60+2;i++){
    const h=18+30*Math.abs(Math.sin(i*2.7))+14*Math.sin(i*1.3);
    ctx.fillRect(i*60-off,horizon-h,52,h+4);}
}

function drawBuildings(sk){
  const list=[...buildings].sort((a,b)=>b.z-a.z);
  const night=1-sk.light;
  for(const b of list){
    if(b.z<1||b.z>FAR+30)continue;
    const fade=clamp((FAR+20-b.z)/40,0,1);
    const bl=proj(b.x-b.w/2,0,b.z),br=proj(b.x+b.w/2,0,b.z),
          tl=proj(b.x-b.w/2,b.h,b.z);
    const w=br.x-bl.x,h=bl.y-tl.y;
    if(w<2||bl.x>W+50||br.x<-50)continue;
    ctx.globalAlpha=fade;
    const inner=b.side<0?b.x+b.w/2:b.x-b.w/2;
    const s1=proj(inner,b.h,b.z),s2=proj(inner,b.h,b.z+6),
          s3=proj(inner,0,b.z+6),s4=proj(inner,0,b.z);
    quad(s1,s2,s3,s4,rgb(b.col,sk.light*.55));
    ctx.fillStyle=rgb(b.col,sk.light*.85+.1);
    ctx.fillRect(bl.x,tl.y,w,h);
    ctx.fillStyle=rgb(b.col,sk.light*.6);
    ctx.fillRect(bl.x,tl.y,w,Math.max(2,h*.04));

    if(w>14 && b.z < 100){
      const cols=Math.min(6,Math.floor(b.w/1.6)),rows=Math.min(9,Math.floor(b.h/2));
      if(cols>0&&rows>0){
        const cw=w/cols,ch=h/rows;
        const winW=cw*.56, winH=ch*.5;
        const litRects=[], unlitRects=[];
        for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
          const wx = bl.x+c*cw+cw*.22;
          const wy = tl.y+r*ch+ch*.22;
          const lit = srand(b.seed+r*13+c*7)>.45;
          if(night>.4 && lit) litRects.push([wx,wy,winW,winH]);
          else unlitRects.push([wx,wy,winW,winH]);
        }
        if(unlitRects.length){
          ctx.fillStyle=`rgba(180,215,255,${.25+sk.light*.35})`;
          ctx.beginPath();
          for(const [x,y,ww,hh] of unlitRects) ctx.rect(x,y,ww,hh);
          ctx.fill();
        }
        if(litRects.length){
          ctx.fillStyle='rgba(255,220,120,.9)';
          ctx.beginPath();
          for(const [x,y,ww,hh] of litRects) ctx.rect(x,y,ww,hh);
          ctx.fill();
        }
      }
    }
    ctx.globalAlpha=1;
  }
}

function drawLandmarks(){
  if(selectedStage==='egypt'||selectedStage==='legend'){
    const y=horizon+5,scale=Math.min(W,H)*.001;
    ctx.save();ctx.globalAlpha=selectedStage==='legend'?.92:.5;
    if(selectedStage==='legend'){
      for(let i=0;i<3;i++){
        const x=W*(.25+i*.25),w=90*scale+25,h=110*scale+35;
        ctx.fillStyle=i===1?'#e7b85c':'#bd9654';
        ctx.beginPath();ctx.moveTo(x-w/2,y);ctx.lineTo(x,y-h);ctx.lineTo(x+w/2,y);ctx.closePath();ctx.fill();
        ctx.strokeStyle='rgba(90,55,25,.35)';ctx.lineWidth=2;ctx.stroke();
      }
      ctx.fillStyle='#ffe28a';ctx.font=`bold ${Math.max(13,18*scale)}px Arial`;
      ctx.textAlign='center';ctx.fillText('مرحلة الأسطورة · أرض الفراعنة',W/2,horizon*.22);
    }else{
      const cities=['القاهرة','الإسكندرية','الأقصر','أسوان'];
      const city=cities[Math.floor(distance/240)%cities.length];
      ctx.fillStyle='rgba(65,75,90,.5)';
      for(let i=0;i<7;i++){const x=i*W/6;ctx.fillRect(x,y-35*scale,35*scale,35*scale);}
      ctx.fillStyle='rgba(255,226,138,.9)';ctx.font='bold 16px Arial';
      ctx.textAlign='center';ctx.fillText('🇪🇬 '+city,W/2,horizon*.22);
    }
    ctx.restore();
  }else if(selectedStage==='sky'){
    ctx.save();ctx.globalAlpha=.8;ctx.fillStyle='rgba(255,255,255,.8)';
    for(let i=0;i<6;i++){
      const x=(i*W/5+distance*.25)%(W+140)-70,y=horizon+20+(i%3)*24;
      ctx.beginPath();ctx.ellipse(x,y,70,18,0,0,7);
      ctx.ellipse(x+35,y-10,42,15,0,0,7);
      ctx.ellipse(x-35,y-6,38,13,0,0,7);ctx.fill();
    }
    ctx.restore();
  }
}
function drawWeather(){
  if(weather==='rain'&&state!=='menu'){
    ctx.save();ctx.strokeStyle='rgba(210,230,255,.35)';ctx.lineWidth=1;
    for(let i=0;i<55;i++){
      const x=(i*83+gameTime*260)%W,y=(i*47+gameTime*520)%H;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-5,y+15);ctx.stroke();
    }
    ctx.restore();
  }else if(weather==='fog'){
    ctx.fillStyle='rgba(210,220,230,.12)';ctx.fillRect(0,horizon,W,H-horizon);
  }
}
function drawGround(sk){
  const L=sk.light;
  ctx.fillStyle=selectedStage==='sky'?'rgba(230,245,255,.42)':selectedStage==='legend'?'rgba(125,92,58,.95)':rgb([70,78,95],L*.9+.12);
  ctx.fillRect(0,horizon,W,H-horizon);
  const zN=1.2,zF=FAR;
  for(const side of[-1,1]){
    const a=proj(side*(TRACK_HALF+.3),0,zN),b=proj(side*(TRACK_HALF+3.6),0,zN),
          c=proj(side*(TRACK_HALF+3.6),0,zF),d=proj(side*(TRACK_HALF+.3),0,zF);
    quad(a,b,c,d,rgb([130,135,150],L*.85+.12));
    const e=proj(side*(TRACK_HALF+.55),0,zN),f=proj(side*(TRACK_HALF+.85),0,zN),
          g=proj(side*(TRACK_HALF+.85),0,zF),h2=proj(side*(TRACK_HALF+.55),0,zF);
    quad(e,f,g,h2,rgb([255,198,26],L*.8+.2));
  }
  const a=proj(-TRACK_HALF,0,zN),b=proj(TRACK_HALF,0,zN),
        c=proj(TRACK_HALF,0,zF),d=proj(-TRACK_HALF,0,zF);
  quad(a,b,c,d,selectedStage==='sky'?'rgba(245,250,255,.8)':selectedStage==='legend'?'#987344':rgb([95,98,108],L*.8+.14));
  const tieSp=3.4,off=distance%tieSp;
  ctx.fillStyle=rgb([110,82,52],L*.8+.15);
  for(let lane=0;lane<3;lane++){
    const lx=laneX(lane);
    for(let z=tieSp-off;z<FAR;z+=tieSp){
      if(z<1.3)continue;
      if(z>60&&Math.floor(z/tieSp)%2)continue;
      const p1=proj(lx-.8,0,z),p2=proj(lx+.8,0,z),
            p3=proj(lx+.8,0,z+.5),p4=proj(lx-.8,0,z+.5);
      ctx.beginPath();ctx.moveTo(p1.x,p1.y);ctx.lineTo(p2.x,p2.y);
      ctx.lineTo(p3.x,p3.y);ctx.lineTo(p4.x,p4.y);ctx.closePath();ctx.fill();
    }
  }
  for(let lane=0;lane<3;lane++){
    const lx=laneX(lane);
    for(const s of[-.55,.55]){
      const p1=proj(lx+s-.05,0,zN),p2=proj(lx+s+.05,0,zN),
            p3=proj(lx+s+.05,0,zF),p4=proj(lx+s-.05,0,zF);
      quad(p1,p2,p3,p4,rgb([205,214,225],L*.75+.2));
    }
  }
  const lampSp=26,loff=distance%lampSp;
  for(const side of[-1,1]){
    const lx=side*(TRACK_HALF+2.7);
    for(let z=lampSp-loff;z<FAR;z+=lampSp){
      if(z<2)continue;
      const pb=proj(lx,0,z),pt=proj(lx,4.4,z),pa=proj(lx-side*.8,4.4,z);
      ctx.strokeStyle=rgb([60,66,80],L*.7+.3);
      ctx.lineWidth=Math.max(1,pb.s*.09);
      ctx.beginPath();ctx.moveTo(pb.x,pb.y);ctx.lineTo(pt.x,pt.y);ctx.lineTo(pa.x,pa.y);ctx.stroke();
      const night=1-L;
      if(night>.35){
        const g=ctx.createRadialGradient(pa.x,pa.y,0,pa.x,pa.y,pb.s*.9);
        g.addColorStop(0,`rgba(255,230,150,${night*.8})`);g.addColorStop(1,'rgba(255,230,150,0)');
        ctx.fillStyle=g;ctx.beginPath();ctx.arc(pa.x,pa.y,pb.s*.9,0,7);ctx.fill();
      }
      ctx.fillStyle=night>.35?'#ffe9a8':'#dfe6ee';
      ctx.beginPath();ctx.arc(pa.x,pa.y,Math.max(1.5,pb.s*.12),0,7);ctx.fill();
    }
  }
}

function fogAlpha(z){return clamp((FAR-z)/28,0,1);}

/* ═══════════════════════════════════════════════════════════════
   🆕 القطار المحسّن — pseudo-3D (جانب + سقف بتفاصيل)
   ═══════════════════════════════════════════════════════════════ */
function drawTrain(o){
  const lx=laneX(o.lane),w=1.86,h=o.h,z=o.z,z2=o.z+o.len;
  if(z2<1)return;
  const zn=Math.max(z,1.05);
  ctx.globalAlpha=fogAlpha(z);
  const isRide = o.rideable;
  const col = isRide ? ['#f0b040','#a06818'] : assets.trainCols[o.img];

  /* زوايا الوجه الأمامي (تُستخدم للحسابات كلها) */
  const ntl = proj(lx-w/2, h, zn);
  const ntr = proj(lx+w/2, h, zn);
  const nbl = proj(lx-w/2, 0, zn);
  const ftr = proj(lx+w/2, h, z2);
  const ftl = proj(lx-w/2, h, z2);
  const iw = ntr.x - ntl.x;
  const ih = nbl.y - ntl.y;

  /* ═══ 1) السقف (top face) — بلون القطار + تفاصيل ═══ */
  const topBase = isRide ? 'rgba(240,180,80,.72)' : col[1];
  quad(ntl, ntr, ftr, ftl, topBase);

  if (iw > 1) {
    /* خطوط طولية (panel lines) */
    const panelCount = 4;
    ctx.strokeStyle = isRide ? 'rgba(140,80,20,.55)' : 'rgba(0,0,0,.35)';
    ctx.lineWidth = Math.max(1, iw * 0.015);
    for (let i = 1; i < panelCount; i++) {
      const x = lx - w/2 + w * i / panelCount;
      const a = proj(x, h, zn);
      const b = proj(x, h, z2);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }

    /* خطوط عرضية (ridges) */
    const ridgeCount = Math.min(10, Math.max(2, Math.floor((z2 - zn) / 3)));
    ctx.strokeStyle = isRide ? 'rgba(140,80,20,.45)' : 'rgba(0,0,0,.22)';
    ctx.lineWidth = Math.max(1, iw * 0.012);
    for (let i = 1; i < ridgeCount; i++) {
      const zz = zn + (z2 - zn) * i / ridgeCount;
      const a = proj(lx-w/2, h, zz);
      const b = proj(lx+w/2, h, zz);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }

    /* highlight مركزي (انعكاس ضوء) */
    const hlA = proj(lx, h, zn);
    const hlB = proj(lx, h, z2);
    ctx.strokeStyle = 'rgba(255,255,255,.24)';
    ctx.lineWidth = Math.max(2, iw * 0.06);
    ctx.beginPath(); ctx.moveTo(hlA.x, hlA.y); ctx.lineTo(hlB.x, hlB.y); ctx.stroke();

    /* حواف السقف (للـ rideable ذهبية نابضة، للعادي بيضاء خفيفة) */
    const pulse = (Math.sin(gameTime*4)+1)*.5;
    ctx.strokeStyle = isRide ? `rgba(255,220,100,${.55+pulse*.4})` : 'rgba(255,255,255,.18)';
    ctx.lineWidth = Math.max(1.5, iw * 0.025);
    ctx.beginPath();
    ctx.moveTo(ntl.x, ntl.y); ctx.lineTo(ntr.x, ntr.y);
    ctx.lineTo(ftr.x, ftr.y); ctx.lineTo(ftl.x, ftl.y);
    ctx.closePath(); ctx.stroke();
  }

  /* ═══ 2) الجانب (side face) — شرائح أفقية + نوافذ ═══ */
  const sideX = lx > camX ? lx - w/2 : lx + w/2;
  const st1 = proj(sideX, h, zn);
  const st2 = proj(sideX, h, z2);

  /* شرائح الجانب (من الأعلى للأسفل) */
  const bands = isRide ? [
    {y0: 1.00, y1: 0.85, color: 'rgba(60,40,20,.78)'},   // حافة السقف
    {y0: 0.85, y1: 0.60, color: col[0]},                 // علوي فاتح
    {y0: 0.60, y1: 0.30, color: col[1]},                 // وسط
    {y0: 0.30, y1: 0.08, color: col[1]},                 // سفلي
    {y0: 0.08, y1: 0.00, color: '#0a0a0f'},              // قاعدة داكنة
  ] : [
    {y0: 1.00, y1: 0.94, color: 'rgba(40,40,50,.9)'},    // شريط سقف
    {y0: 0.94, y1: 0.74, color: col[0]},                 // علوي فاتح (بودي)
    {y0: 0.74, y1: 0.36, color: 'rgba(18,28,55,.88)'},   // شريط نوافذ داكن
    {y0: 0.36, y1: 0.12, color: col[1]},                 // سفلي غامق
    {y0: 0.12, y1: 0.00, color: '#0a0a0f'},              // قاعدة/عجلات
  ];

  for (const band of bands) {
    const a = proj(sideX, h*band.y0, zn);
    const b = proj(sideX, h*band.y0, z2);
    const c = proj(sideX, h*band.y1, z2);
    const d = proj(sideX, h*band.y1, zn);
    quad(a, b, c, d, band.color);
  }

  /* نوافذ تفصيلية (لغير rideable فقط) */
  if (!isRide && (z2 - zn) > 4) {
    const winY0 = 0.70, winY1 = 0.42;
    const winCount = Math.max(2, Math.floor((z2 - zn) / 3));
    const winSpan = (z2 - zn) / winCount;
    for (let i = 0; i < winCount; i++) {
      const zs = zn + i * winSpan + winSpan * 0.15;
      const ze = zs + winSpan * 0.7;
      const a = proj(sideX, h*winY0, zs);
      const b = proj(sideX, h*winY0, ze);
      const c = proj(sideX, h*winY1, ze);
      const d = proj(sideX, h*winY1, zs);
      quad(a, b, c, d, 'rgba(15,25,55,.95)');
      /* لمعة النافذة */
      const a2 = proj(sideX, h*(winY0 - 0.01), zs + winSpan*0.06);
      const b2 = proj(sideX, h*(winY0 - 0.01), ze - winSpan*0.1);
      const c2 = proj(sideX, h*(winY0 - 0.05), ze - winSpan*0.1);
      const d2 = proj(sideX, h*(winY0 - 0.05), zs + winSpan*0.06);
      quad(a2, b2, c2, d2, 'rgba(150,200,255,.42)');
    }
  }

  /* highlight علوي على الجانب (انعكاس) */
  const refA = proj(sideX, h*0.92, zn);
  const refB = proj(sideX, h*0.92, z2);
  const refC = proj(sideX, h*0.87, z2);
  const refD = proj(sideX, h*0.87, zn);
  quad(refA, refB, refC, refD, 'rgba(255,255,255,.18)');

  /* ═══ 3) الوجه الأمامي (front face) — SVG كما هو ═══ */
  if (iw > 1 && ih > 1) {
    const img = isRide ? assets.rideableTrain : assets.trains[o.img];
    ctx.drawImage(img, ntl.x, ntl.y, iw, ih);
    if (!isRide) {
      ctx.fillStyle = ['#ffd34e','#40c4d8','#e85b62'][o.img%3];
      ctx.fillRect(ntl.x, ntl.y + ih*0.16, iw, Math.max(2, ih*0.035));
    } else {
      const pulse = (Math.sin(gameTime*3)+1)*.5;
      ctx.strokeStyle = `rgba(255,220,120,${pulse*.8})`;
      ctx.lineWidth = Math.max(2, iw*.04);
      ctx.strokeRect(ntl.x, ntl.y, iw, ih);
    }
  }

  ctx.globalAlpha = 1;
}
/* ═══════════════════════════════════════════════════════════════ */

function drawPlane(o){
  const p=proj(laneX(o.lane),1.8,Math.max(o.z,1.05)),sc=p.s*.85;
  ctx.save();
  ctx.translate(p.x,p.y);
  ctx.globalAlpha=fogAlpha(o.z);
  const img = assets.planes[o.variant];
  const w=sc*1.5, h=sc*1.4;
  ctx.drawImage(img, -w/2, -h/2, w, h);
  const grd=ctx.createRadialGradient(0,0,0,0,0,w*.6);
  grd.addColorStop(0,'rgba(255,255,255,.2)');
  grd.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=grd;
  ctx.beginPath();ctx.ellipse(0,0,w*.6,h*.6,0,0,Math.PI*2);ctx.fill();
  ctx.restore();
  ctx.globalAlpha=1;
}
function drawBarrier(o){
  const lx=laneX(o.lane),z=Math.max(o.z,1.05);
  const l=proj(lx-.9,0,z),r=proj(lx+.9,0,z),t=proj(lx,o.h,z);
  ctx.globalAlpha=fogAlpha(o.z);
  const img=o.type==='low'?assets.low[o.img]:assets.high;
  ctx.fillStyle='rgba(0,0,0,.25)';
  ctx.beginPath();ctx.ellipse((l.x+r.x)/2,l.y,(r.x-l.x)*.5,Math.max(2,l.s*.1),0,0,7);ctx.fill();
  ctx.drawImage(img,l.x,t.y,r.x-l.x,l.y-t.y);
  ctx.globalAlpha=1;
}
function drawCoin(c){
  const z=Math.max(c.z,1.05),p=proj(c.x,c.y,z),r=.34*p.s;
  if(r<1)return;
  ctx.globalAlpha=fogAlpha(c.z);
  const sx=Math.abs(Math.cos(c.spin))*.85+.15;
  ctx.drawImage(assets.coin,p.x-r*sx,p.y-r,r*2*sx,r*2);
  ctx.globalAlpha=1;
}
function drawWordLetter(l){
  const z = Math.max(l.z, 1.05);
  const yBob = l.y + Math.sin(gameTime*2 + l.spin) * 0.15;
  const p = proj(l.x, yBob, z);
  const r = 0.42 * p.s;
  if(r < 2) return;
  ctx.globalAlpha = fogAlpha(l.z);
  const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 1.7);
  grd.addColorStop(0, 'rgba(180,120,255,.7)');
  grd.addColorStop(0.55, 'rgba(140,90,220,.35)');
  grd.addColorStop(1, 'rgba(180,120,255,0)');
  ctx.fillStyle = grd;
  ctx.beginPath();
  ctx.arc(p.x, p.y, r * 1.7, 0, 7);
  ctx.fill();
  const pulse = (Math.sin(gameTime*4 + l.spin) + 1) * .5;
  ctx.strokeStyle = `rgba(200,150,255,${.75 + pulse*.25})`;
  ctx.lineWidth = Math.max(1.5, r * 0.1);
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(80,50,140,.88)';
  ctx.beginPath();
  ctx.arc(p.x, p.y, r * 0.82, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = `bold ${Math.max(8, r * 1.3)}px Arial, sans-serif`;
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(180,120,255,1)';
  ctx.shadowBlur = 10;
  ctx.fillText(l.letter, p.x, p.y + 1);
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;
}

function drawPower(p){
  const z=Math.max(p.z,1.05),y=1.15+Math.sin(p.ph)*.15;
  const pp=proj(p.x,y,z),s=.95*pp.s;
  if(s<2)return;
  ctx.globalAlpha=fogAlpha(p.z);
  const col=p.type==='magnet'?'255,90,90':p.type==='shoe'?'80,230,140':p.type==='artifact'?'255,205,40':'100,170,255';
  const g=ctx.createRadialGradient(pp.x,pp.y,0,pp.x,pp.y,s*.9);
  g.addColorStop(0,`rgba(${col},.5)`);g.addColorStop(1,`rgba(${col},0)`);
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(pp.x,pp.y,s*.9,0,7);ctx.fill();
  if(p.type==='artifact'){ctx.font=`${s*1.05}px Arial`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('🏆',pp.x,pp.y);}
  else if(p.type==='shield'){ctx.font=`${s*.9}px Arial`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('🛡️',pp.x,pp.y);}
  else ctx.drawImage(p.type==='magnet'?assets.magnet:assets.shoe,pp.x-s/2,pp.y-s/2,s,s);
  ctx.globalAlpha=1;
}

function drawPlayer(){
  const sliding=player.sliding>0&&player.y<=currentFloorY+.01;
  const hW=sliding?.8:1.75;
  const p=proj(player.x,player.y,PLAYER_Z);
  const sh=proj(player.x,currentFloorY,PLAYER_Z);

  if(currentFloorY > 0.5){
    const grd = ctx.createRadialGradient(sh.x, sh.y, 0, sh.x, sh.y, sh.s * 0.7);
    grd.addColorStop(0, 'rgba(255,220,100,.35)');
    grd.addColorStop(1, 'rgba(255,220,100,0)');
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.ellipse(sh.x, sh.y, sh.s * 0.7, sh.s * 0.2, 0, 0, 7);
    ctx.fill();
  }

  ctx.fillStyle=`rgba(0,0,0,${.35*clamp(1-(player.y-currentFloorY)*.15,.2,1)})`;
  ctx.beginPath();
  ctx.ellipse(sh.x,sh.y,sh.s*.55*clamp(1-(player.y-currentFloorY)*.1,.5,1),sh.s*.13,0,0,7);
  ctx.fill();
  let img;
  if(state==='crash'||state==='over')img=assets.jump;
  else if(player.y>currentFloorY+.01)img=assets.jump;
  else if(sliding)img=assets.slide;
  else img=assets.run[Math.floor(runPhase)%4];
  const hp=hW*p.s,wp=hp*(img.width/img.height||1);
  ctx.save();
  ctx.translate(p.x,p.y-hp/2);

  if(stumbleT > 0){
    const t = stumbleT / 0.45;
    ctx.rotate(Math.sin(t * 40) * 0.14 * t);
  }
  if(state==='crash'||state==='over')ctx.rotate(player.spin);

  if(shieldArmed||shieldCharges>0||shieldFlash>0){
    if(shieldArmed){
      const pulse=(Math.sin(gameTime*6)+1)*.5;
      ctx.shadowColor='rgba(255,220,80,1)';
      ctx.shadowBlur=26+pulse*14;
      ctx.strokeStyle=`rgba(255,230,100,${.85+pulse*.15})`;
      ctx.lineWidth=Math.max(2,p.s*.11);
      ctx.beginPath();ctx.ellipse(0,0,wp*.68,hp*.64,0,0,Math.PI*2);ctx.stroke();
      ctx.strokeStyle=`rgba(255,255,200,${.4+pulse*.3})`;
      ctx.lineWidth=Math.max(1,p.s*.04);
      ctx.beginPath();ctx.ellipse(0,0,wp*.55,hp*.5,0,0,Math.PI*2);ctx.stroke();
    } else if(shieldCharges>0){
      ctx.shadowColor='rgba(100,180,255,.95)';ctx.shadowBlur=25;
      ctx.strokeStyle='rgba(120,200,255,.85)';
      ctx.lineWidth=Math.max(2,p.s*.08);
      ctx.beginPath();ctx.ellipse(0,0,wp*.62,hp*.58,0,0,Math.PI*2);ctx.stroke();
    } else {
      ctx.shadowColor='rgba(100,180,255,.95)';ctx.shadowBlur=12;
      ctx.strokeStyle='rgba(120,200,255,.45)';
      ctx.lineWidth=Math.max(2,p.s*.08);
      ctx.beginPath();ctx.ellipse(0,0,wp*.62,hp*.58,0,0,Math.PI*2);ctx.stroke();
    }
  }

  if(shieldArmed){ctx.shadowColor='rgba(255,220,80,.9)';ctx.shadowBlur=22;}
  else if(magT>0){ctx.shadowColor='rgba(255,90,90,.9)';ctx.shadowBlur=18;}
  else if(jumpT>0){ctx.shadowColor='rgba(80,230,140,.9)';ctx.shadowBlur=18;}
  else if(currentFloorY>0){ctx.shadowColor='rgba(255,200,80,1)';ctx.shadowBlur=28;}
  ctx.filter=SKINS[selectedSkin]?.filter||'none';
  ctx.drawImage(img,-wp/2,-hp/2,wp,hp);
  ctx.filter='none';

  if(stumbleT > 0){
    const a = (stumbleT / 0.45) * 0.4;
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = `rgba(255,50,50,${a})`;
    ctx.fillRect(-wp/2, -hp/2, wp, hp);
    ctx.globalCompositeOperation = 'source-over';
  }

  ctx.restore();
}
function drawParticles(){
  for(const p of particles){
    const a=1-p.t/p.life;
    ctx.fillStyle=p.col+(a*.9)+')';
    ctx.beginPath();ctx.arc(p.x,p.y,p.size*a,0,7);ctx.fill();
  }
}
function drawFX(){
  if(speed>20&&state==='play'){
    const a=clamp((speed-20)/18,0,.5);
    ctx.strokeStyle=`rgba(255,255,255,${a*.35})`;ctx.lineWidth=2;
    for(let i=0;i<10;i++){
      const ang=(i/10)*Math.PI*2+gameTime*.5;
      const r1=Math.max(W,H)*.55,r2=r1+rand(30,90);
      const cx=W/2,cy=H*.45;
      ctx.beginPath();
      ctx.moveTo(cx+Math.cos(ang)*r1,cy+Math.sin(ang)*r1);
      ctx.lineTo(cx+Math.cos(ang)*r2,cy+Math.sin(ang)*r2);ctx.stroke();
    }
  }
  if(flashA>0){ctx.fillStyle=`rgba(255,60,40,${flashA*.5})`;ctx.fillRect(0,0,W,H);}
  if(vignetteGrad){
    ctx.fillStyle=vignetteGrad;
    ctx.fillRect(0,0,W,H);
  }
}

function render(){
  const sk=skyState();
  drawSky(sk);
  drawLandmarks();
  drawWeather();
  drawBuildings(sk);
  drawGround(sk);
  const list=[];
  for(const o of obstacles)list.push({z:o.z,f:()=>{
    if(o.type==='train')drawTrain(o);
    else if(o.type==='plane')drawPlane(o);
    else drawBarrier(o);
  }});
  for(const c of coins)list.push({z:c.z,f:()=>drawCoin(c)});
  for(const l of wordLetters)list.push({z:l.z,f:()=>drawWordLetter(l)});
  for(const p of powers)list.push({z:p.z,f:()=>drawPower(p)});
  list.push({z:PLAYER_Z,f:drawPlayer});
  list.sort((a,b)=>b.z-a.z);
  for(const it of list)it.f();
  drawParticles();
  drawFX();
}
