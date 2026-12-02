'use strict';
/* الكانفاس + الثوابت + حالة اللعبة + مولّد العقبات */
const cv=$('cv'),ctx=cv.getContext('2d');
let W=0,H=0,dpr=1,focal=600,horizon=200,camH=3,camX=0;
let vignetteGrad=null;
const LANE_W=2.0,PLAYER_Z=5.2,FAR=150,TRACK_HALF=3.3;
const RIDE_TOLERANCE=0.48;
const TRAIN_BONUS_PER_SEC=50;
const TRAIN_CLEAR_H=1.7;
const laneX=l=>(l-1)*LANE_W;

function resize(){
  dpr=Math.min(window.devicePixelRatio||1,2);
  W=window.innerWidth; H=window.innerHeight;
  cv.width=W*dpr; cv.height=H*dpr;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const s=Math.min(W*0.155,H*0.17);
  focal=s*PLAYER_Z; horizon=H*0.36; camH=H*0.50/s;
  vignetteGrad=ctx.createRadialGradient(W/2,H*.45,H*.35,W/2,H*.5,H*.95);
  vignetteGrad.addColorStop(0,'rgba(0,0,0,0)');
  vignetteGrad.addColorStop(1,'rgba(0,0,10,.35)');
}
window.addEventListener('resize',resize); resize();

let shakeT=0,shakeX=0,shakeY=0;

function proj(x,y,z){
  const s=focal/z;
  return {
    x: W/2+(x-camX)*s+shakeX,
    y: horizon+(camH-y)*s+shakeY,
    s: s
  };
}

const BASE_SPEED=13,MAX_SPEED=34,GRAV=26,JUMP_V=9.2,SUPER_V=13,SLIDE_TIME=.75,PU_TIME=9;
const MAX_REVIVES=5,REVIVE_COST=100;
let state='menu';
let distance=0,speed=BASE_SPEED,score=0,coinCount=0,coinCombo=0,comboT=0,comboMult=1;
let runPhase=0,gameTime=0,crashT=0,countT=0,countStep=-1,flashA=0;
let magT=0,jumpT=0,shieldCharges=0,shieldFlash=0,spawnDist=0,powerDist=250;
let obstacles=[],coins=[],powers=[],particles=[],buildings=[];
let wordLetters = [];

let best=store.best;
let wallet=store.wallet, selectedSkin=store.skin;
let reviveCount=0,committedCoins=0,committedXP=0,runXP=0;
let currentFloorY=0, prevOnTrain=false;

let onTrainTime=0;
let trainBonusScore=0;
let trainStreak=0;

let committedDistance=0;
let runJumps=0;
let runSlides=0;

/* Game Feel — تعثر بدل خسارة فورية */
let stumbleCooldown = 0;
let stumbleT = 0;

const SKINS=[
 {name:'العدّاء الأصلي',price:0,  filter:'none',icon:'🧢',  maxLevel:5, upgradeCosts:[150,300,500,800]},
 {name:'النيون',       price:120,filter:'hue-rotate(105deg) saturate(1.35)',icon:'🟢', maxLevel:5, upgradeCosts:[150,300,500,800]},
 {name:'الناري',       price:220,filter:'hue-rotate(315deg) saturate(1.5)', icon:'🔥', maxLevel:5, upgradeCosts:[150,300,500,800]},
 {name:'الثلجي',       price:350,filter:'hue-rotate(175deg) brightness(1.2)',icon:'❄️', maxLevel:5, upgradeCosts:[150,300,500,800]},
 {name:'الذهبي',       price:500,filter:'sepia(.8) saturate(1.8) hue-rotate(350deg)',icon:'👑', maxLevel:5, upgradeCosts:[150,300,500,800]}
];
const STAGES={egypt:{name:'شوارع مصر'},sky:{name:'فوق السحاب'},legend:{name:'مرحلة الأسطورة'}};
const STAGE_DESCS={
  egypt:'شوارع القاهرة بقطاراتها وأضوائها الليلية',
  sky:'سماء زرقاء وطائرات تعبر فوق السحاب',
  legend:'أهرامات ذهبية وكنوز فرعونية نادرة'
};
const DIFFICULTIES={easy:{name:'سهل',speed:.82,gap:1.22},normal:{name:'متوسط',speed:1,gap:1},
                    hard:{name:'صعب',speed:1.13,gap:.88},legend:{name:'أسطوري',speed:1.28,gap:.76}};
let selectedStage='egypt',selectedDifficulty='easy',weather='clear',legendPrizeDist=260;
const xpLevel=x=>Math.floor(Math.sqrt(Math.max(0,x)/100))+1;
const xpForLevel=l=>(l-1)*(l-1)*100;

const player={lane:1,x:0,y:0,vy:0,sliding:0,queueSlide:false,air:false,spin:0};

const B_COLS=[[90,111,158],[122,111,158],[158,111,122],[111,158,138],[138,122,95],[95,122,138],[150,140,120]];
function makeBuilding(side,z){
  return {side,z,x:side*(TRACK_HALF+3.2+rand(0,4)),w:rand(5,9),h:rand(7,19),
    col:choice(B_COLS),seed:Math.random()*1000};
}
function initBuildings(){
  buildings=[];
  for(const side of[-1,1]){ let z=8;
    while(z<FAR+40){ buildings.push(makeBuilding(side,z)); z+=rand(13,20); } }
}
function srand(seed){ const x=Math.sin(seed*127.1)*43758.5453; return x-Math.floor(x); }

function addTrain(lane,z,len,rideable=false){
  obstacles.push({
    type:'train',lane,z,len,
    h:rideable?1.4:2.75,
    hClear:rideable?1.4:TRAIN_CLEAR_H,
    img:irand(0,assets.trains.length-1),
    rideable
  });
  if(rideable){
    for(let i=3;i<len-3;i+=2.5) addCoin(lane, z+i, 1.4+0.65);
  }
}
function addPlane(lane,z){obstacles.push({type:'plane',lane,z,len:1.8,h:2.0,variant:irand(0,2)});}
function addLow(lane,z){ obstacles.push({type:'low',lane,z,len:.6,h:.95,img:irand(0,1)}); }
function addHigh(lane,z){ obstacles.push({type:'high',lane,z,len:.6,h:2.3}); }
function addCoin(lane,z,y=1){ coins.push({lane,x:laneX(lane),z,y,spin:rand(0,6)}); }
function addCoinLine(lane,z,n=6){ for(let i=0;i<n;i++)addCoin(lane,z+i*2.2); }
function addCoinArc(lane,z){ for(let i=-3;i<=3;i++)addCoin(lane,z+i*1.9,1+Math.cos(i/3*Math.PI/2)*1.7); }
function addPower(lane,z,type){ powers.push({lane,x:laneX(lane),z,type,ph:rand(0,6)}); }
function randomPower(){ return choice(['magnet','shoe','shield']); }

function cleanCoins(o){
  const z0=o.z-1.2,z1=o.z+(o.len||.6)+1.2;
  coins=coins.filter(c=>!(c.lane===o.lane&&c.z>z0&&c.z<z1&&c.y<o.h+.3));
  powers=powers.filter(p=>!(p.lane===o.lane&&p.z>z0&&p.z<z1));
  wordLetters=wordLetters.filter(l=>!(l.lane===o.lane&&l.z>z0&&l.z<z1));
}

function spawnRideableTrain(){
  const z=FAR;
  const lane=irand(0,2);
  const len=rand(35,50);
  addTrain(lane,z,len,true);
  const other=choice([0,1,2].filter(l=>l!==lane));
  addCoinLine(other, z-2, 8);
  if(Math.random()<.4) addPower(choice([0,1,2].filter(l=>l!==lane)), z+8, randomPower());
  if(Math.random()<.35){
    const lane2=choice([0,1,2].filter(l=>l!==lane));
    addTrain(lane2, z+len+8, rand(15,25), true);
  }
}

function spawnPattern(){
  /* 🆕 أول 200 متر: العقبات تظهر على مسافة أقرب عشان اللاعب ميحسّش بالفراغ */
  const z = distance < 200 ? 90 : FAR;
  const d = distance;
  const lanes=[0,1,2],free=choice(lanes);
  const r=Math.random();
  let len=0;

  if(r < 0.10 && d > 180 && selectedStage !== 'sky'){
    spawnRideableTrain();
    spawnDist = distance + 40;
    if(typeof trySpawnWordLetter === 'function' && Math.random() < 0.35){
      trySpawnWordLetter(z - 8);
    }
    return;
  }

  const obsIn=(l,zz)=>{ const t=Math.random();
    if(selectedStage==='sky'&&t<.55){addPlane(l,zz);}
    else if(t<.42){
      const L=rand(5,8);
      addTrain(l,zz,L);
      len=Math.max(len,L);
    }
    else if(t<.72)addLow(l,zz); else addHigh(l,zz); };

  if(d<140||r<.28){
    const l=choice(lanes.filter(x=>x!==free));
    obsIn(l,z); addCoinLine(free,z-2,irand(5,8));
  }else if(r<.5){
    const others=lanes.filter(x=>x!==free);
    obsIn(others[0],z); obsIn(others[1],z+rand(0,3));
    addCoinLine(free,z-2,7);
  }else if(r<.64){
    lanes.forEach(l=>addLow(l,z)); addCoinArc(choice(lanes),z);
  }else if(r<.78){
    lanes.forEach(l=>addHigh(l,z)); addCoinLine(choice(lanes),z-1,5);
  }else if(r<.9){
    const l=choice(lanes.filter(x=>x!==free));
    const L=rand(6,9);
    addTrain(l,z,L); len=L;
    let cl=free;
    for(let i=0;i<8;i++){ addCoin(cl,z+i*2.4); if(i===3)cl=choice(lanes.filter(x=>x!==l)); }
  }else{
    addCoinLine(free,z,9);
    if(Math.random()<.5)addPower(choice(lanes.filter(x=>x!==free)),z+4,randomPower());
    if(selectedStage==='legend'&&Math.random()<.24)addPower(free,z+8,'artifact');
  }

  if(selectedStage==='legend'&&distance>=legendPrizeDist){
    for(let i=0;i<7;i++)addCoin(free,z+2+i*1.8,1+i*.13);
    addPower(free,z+18,'artifact');
    legendPrizeDist=distance+320;
    toast('𓂀 اصعد درجات الهرم واجمع الكنز الذهبي!');
  }
  if(distance>powerDist){
    powerDist=distance+rand(280,480);
    addPower(free,z+rand(2,6),randomPower());
  }

  if(typeof trySpawnWordLetter === 'function' && Math.random() < 0.25){
    trySpawnWordLetter(z + rand(-8, 8));
  }

  obstacles.slice(-6).forEach(cleanCoins);
  const gap=(Math.max(17,speed*.82)+rand(0,8)+len)*DIFFICULTIES[selectedDifficulty].gap;
  spawnDist=distance+gap;
}
