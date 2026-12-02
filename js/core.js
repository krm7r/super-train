'use strict';
/* الأدوات المساعدة + التخزين + الصوت */
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const rand=(a,b)=>a+Math.random()*(b-a);
const irand=(a,b)=>Math.floor(rand(a,b+1));
const choice=a=>a[Math.floor(Math.random()*a.length)];
const mixC=(c1,c2,t)=>[lerp(c1[0],c2[0],t),lerp(c1[1],c2[1],t),lerp(c1[2],c2[2],t)];
const rgb=(c,m=1)=>`rgb(${c[0]*m|0},${c[1]*m|0},${c[2]*m|0})`;
const $=id=>document.getElementById(id);

function localDayKey(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
const safeGet=k=>{try{return localStorage.getItem(k);}catch(e){return null;}};
const safeSet=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};

/* ═══════════════════ نظام المهام اليومي 3×3 ═══════════════════ */
const MISSION_SET_DEFS = [
  [
    {type:'distance', target:300, title:'عدّاء مبتدئ', desc:'اقطع 300 متر', reward:40},
    {type:'coins',    target:20,  title:'جامع صغير', desc:'اجمع 20 عملة', reward:40},
    {type:'jumps',    target:10,  title:'قافز', desc:'اقفز 10 مرات', reward:40}
  ],
  [
    {type:'distance', target:800, title:'عدّاء متمرس', desc:'اقطع 800 متر', reward:70},
    {type:'slides',   target:20,  title:'منزلق محترف', desc:'انزلق 20 مرة', reward:70},
    {type:'coins',    target:50,  title:'جامع ذهب', desc:'اجمع 50 عملة', reward:70}
  ],
  [
    {type:'trains',   target:5,   title:'مستكشف القطارات', desc:'اصعد 5 قطارات', reward:120},
    {type:'maxDist',  target:600, title:'عدّاء ماراثون', desc:'اقطع 600 متر في جولة واحدة', reward:120},
    {type:'coins',    target:100, title:'ثري المدينة', desc:'اجمع 100 عملة', reward:120}
  ]
];

function generateDailyMissions(day){
  const sets = MISSION_SET_DEFS.map((set, setIdx) =>
    set.map((def, i) => ({
      id: `s${setIdx}_${i}_${def.type}`,
      type: def.type,
      target: def.target,
      title: def.title,
      desc: def.desc,
      reward: def.reward,
      progress: 0,
      done: false
    }))
  );
  const data = { day, sets, currentSet: 0, claimedSets: [] };
  safeSet('mr_mission_progress', JSON.stringify(data));
  return data;
}

function updateMissionProgress(type, delta, isMax){
  let mp;
  try { mp = JSON.parse(safeGet('mr_mission_progress') || 'null'); } catch(e) { mp = null; }
  if(!mp || mp.day !== localDayKey()) return;
  if(mp.currentSet >= mp.sets.length) return;
  const currentSet = mp.sets[mp.currentSet];
  if(!currentSet) return;
  let changed = false;
  for(const task of currentSet){
    if(task.type !== type) continue;
    if(task.done) continue;
    if(isMax){
      if(delta > task.progress){
        task.progress = Math.min(delta, task.target);
        changed = true;
      }
    } else {
      task.progress += delta;
      changed = true;
    }
    if(task.progress >= task.target){
      task.progress = task.target;
      task.done = true;
    }
  }
  if(changed) safeSet('mr_mission_progress', JSON.stringify(mp));
}

/* ═══════════════════ Word Hunt (كلمة اليوم) ═══════════════════ */
const WORD_HUNT_POOL = [
  'METRO','TRAIN','RUSH','COINS','GOLD','JUMP',
  'SLIDE','MAGIC','LUCKY','SUPER','POWER','TIGER',
  'BOLT','FLAME','NEON','RIDER','TRACK','SWIFT'
];

function getDailyWord(){
  const day = localDayKey();
  const dayNum = parseInt(day.replace(/-/g,''), 10);
  return WORD_HUNT_POOL[dayNum % WORD_HUNT_POOL.length];
}

const store={
  get best(){ return +safeGet('mr_best')||0; },
  set best(v){ safeSet('mr_best',v); },
  get muted(){ return safeGet('mr_muted')==='1'; },
  set muted(v){ safeSet('mr_muted',v?'1':'0'); },
  get wallet(){return Math.max(0,+safeGet('mr_wallet')||0);},
  set wallet(v){safeSet('mr_wallet',String(Math.max(0,Math.floor(v))));},
  get owned(){try{return JSON.parse(safeGet('mr_owned')||'[0]')}catch(e){return [0];}},
  set owned(v){safeSet('mr_owned',JSON.stringify(v));},
  get skin(){return +safeGet('mr_skin')||0;},
  set skin(v){safeSet('mr_skin',String(v));},
  get missions(){try{return JSON.parse(safeGet('mr_missions')||'{}')}catch(e){return {};}},
  set missions(v){safeSet('mr_missions',JSON.stringify(v));},
  get xp(){return Math.max(0,+safeGet('mr_xp')||0);},
  set xp(v){safeSet('mr_xp',String(Math.max(0,Math.floor(v))));},
  get vibrate(){return safeGet('mr_vibrate')!=='0';},
  set vibrate(v){safeSet('mr_vibrate',v?'1':'0');},

  get keys(){
    const v = safeGet('mr_keys');
    return v === null ? 3 : Math.max(0, +v || 0);
  },
  set keys(v){ safeSet('mr_keys', String(Math.max(0, Math.floor(v)))); },

  get permanentMultiplier(){
    return Math.max(1, +safeGet('mr_perm_mult') || 1);
  },
  set permanentMultiplier(v){
    safeSet('mr_perm_mult', String(Math.max(1, +v)));
  },

  get missionProgress(){
    const today = localDayKey();
    let mp;
    try { mp = JSON.parse(safeGet('mr_mission_progress') || 'null'); } catch(e) { mp = null; }
    if(!mp || mp.day !== today){
      return generateDailyMissions(today);
    }
    return mp;
  },
  set missionProgress(v){
    safeSet('mr_mission_progress', JSON.stringify(v));
  },

  get wordHunt(){
    const today = localDayKey();
    let w;
    try { w = JSON.parse(safeGet('mr_word_hunt') || 'null'); } catch(e) { w = null; }
    if(!w || w.day !== today){
      const word = getDailyWord();
      w = {
        day: today,
        word,
        collected: Array(word.length).fill(false),
        done: false
      };
      safeSet('mr_word_hunt', JSON.stringify(w));
    }
    return w;
  },
  set wordHunt(v){ safeSet('mr_word_hunt', JSON.stringify(v)); },

  /* ═══════════ 🆕 ترقيات الشخصيات ═══════════ */
  get skinLevels(){
    try { return JSON.parse(safeGet('mr_skin_levels') || '{}'); }
    catch(e) { return {}; }
  },
  set skinLevels(v){ safeSet('mr_skin_levels', JSON.stringify(v)); }
};

/* 🆕 دوال مساعدة للشخصيات */
function getSkinLevel(skinIdx){
  const levels = store.skinLevels;
  return Math.max(1, +levels[skinIdx] || 1);
}
function setSkinLevel(skinIdx, lvl){
  const levels = store.skinLevels;
  levels[skinIdx] = Math.max(1, Math.min(5, +lvl || 1));
  store.skinLevels = levels;
}
function getSkinBonus(skinIdx){
  const lvl = getSkinLevel(skinIdx);
  return 1 + 0.1 * (lvl - 1);   /* Lv1→1.0, Lv2→1.1, Lv3→1.2, Lv4→1.3, Lv5→1.4 */
}

const AudioSys=(()=>{
  let ctx=null,master=null,muted=store.muted;
  function ensure(){
    if(!ctx){
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC) return false;
      ctx=new AC(); master=ctx.createGain();
      master.gain.value=muted?0:0.9; master.connect(ctx.destination);
    }
    if(ctx.state==='suspended') ctx.resume();
    return true;
  }
  function tone(type,f0,f1,dur,vol,delay=0){
    if(!ensure())return;
    const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();
    o.type=type; o.frequency.setValueAtTime(f0,t);
    o.frequency.exponentialRampToValueAtTime(Math.max(f1,1),t+dur);
    g.gain.setValueAtTime(vol,t);
    g.gain.exponentialRampToValueAtTime(0.001,t+dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t+dur+.02);
  }
  function noise(dur,freq,vol,delay=0){
    if(!ensure())return;
    const t=ctx.currentTime+delay,len=ctx.sampleRate*dur|0;
    const buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
    const s=ctx.createBufferSource(); s.buffer=buf;
    const f=ctx.createBiquadFilter(); f.type='lowpass';
    f.frequency.setValueAtTime(freq,t);
    f.frequency.exponentialRampToValueAtTime(Math.max(freq*.25,40),t+dur);
    const g=ctx.createGain(); g.gain.setValueAtTime(vol,t);
    g.gain.exponentialRampToValueAtTime(.001,t+dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t);
  }
  return{
    ensure,
    get muted(){return muted;},
    toggle(){ muted=!muted; store.muted=muted; if(master)master.gain.value=muted?0:.9; return muted; },
    jump(){ tone('sine',300,680,.18,.35); noise(.08,2500,.08); },
    superJump(){ tone('sine',280,950,.28,.4); noise(.12,3000,.1); },
    slide(){ noise(.28,1100,.3); },
    lane(){ tone('square',480,720,.07,.14); },
    coin(combo){ const f=880*Math.pow(2,Math.min(combo,12)/12);
      tone('square',f,f,.06,.13); tone('square',f*1.5,f*1.5,.09,.11,.05); },
    power(){ [523,659,784,1046].forEach((f,i)=>tone('triangle',f,f,.12,.22,i*.08)); },
    crash(){ noise(.4,600,.6); tone('sine',170,40,.45,.5); },
    stumble(){ noise(.25,800,.35); tone('sine',220,90,.22,.3); },
    over(){ [392,330,262,196].forEach((f,i)=>tone('triangle',f,f,.2,.25,i*.16)); },
    tick(){ tone('square',880,880,.06,.15); },
    go(){ tone('square',1320,1320,.18,.2); },
    click(){ tone('square',600,500,.05,.12); },
    land(){ tone('sine',200,400,.1,.25); }
  };
})();
