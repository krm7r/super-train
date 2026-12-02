'use strict';
/* الواجهة: HUD، المتجر، المهام، الإعدادات، التحكم */
let lastScore=-1,lastCoins=-1,lastMult='',lastBest=-1,lastCombo=-1,lastShieldState='';
function updateHUD(){
  if(score!==lastScore){$('score').textContent=score.toLocaleString('en-US');lastScore=score;}
  if(coinCount!==lastCoins){$('coins').textContent=coinCount;lastCoins=coinCount;}
  const shownBest=Math.max(best,score);
  if(shownBest!==lastBest){$('best').textContent=shownBest.toLocaleString('en-US');lastBest=shownBest;}
  const m='×'+(speed/BASE_SPEED).toFixed(1);
  if(m!==lastMult){$('mult').textContent=m;lastMult=m;}

  if(coinCombo>=3){
    $('combo').classList.add('on');
    if(coinCombo!==lastCombo){
      $('combo').textContent=`🔥 ${coinCombo} متتالية ×${comboMult.toFixed(1)}`;
      lastCombo=coinCombo;
    }
  }else{
    $('combo').classList.remove('on');
    lastCombo=-1;
  }

  const onTrain = currentFloorY > 0.5;
  $('onTrainBadge').classList.toggle('on', onTrain);

  $('magPu').classList.toggle('on',magT>0);
  $('jumpPu').classList.toggle('on',jumpT>0);
  if(magT>0)$('magFill').style.width=(magT/PU_TIME*100)+'%';
  if(jumpT>0)$('jumpFill').style.width=(jumpT/PU_TIME*100)+'%';

  /* 🛡️ حالة الدرع: جاهز (أزرق) / مفعل (ذهبي) */
  const shieldState = shieldArmed ? 'armed' : (shieldCharges>0 ? 'ready' : 'none');
  if(shieldState!==lastShieldState){
    $('shieldPu').classList.toggle('on', shieldState!=='none');
    const b=$('shieldPu').querySelector('b');
    if(b) b.textContent = shieldState==='armed' ? 'مفعل!' : 'اضغط مرتين';
    lastShieldState = shieldState;
  }
}

function refreshWallet(){
  wallet=store.wallet; $('walletStart').textContent=wallet;
  if($('keysStart')) $('keysStart').textContent=store.keys;
  const level=xpLevel(store.xp);
  const xpIn=store.xp-xpForLevel(level);
  const need=xpForLevel(level+1)-xpForLevel(level);
  $('levelStart').textContent=level;
  $('xpStart').textContent=xpIn;
  $('xpNeed').textContent=need;
  $('xpBar').style.width=(xpIn/need*100)+'%';
  if($('walletShop'))$('walletShop').textContent=wallet;
}
function openPanel(id){
  ['shopScreen','missionsScreen','settingsScreen'].forEach(x=>$(x).classList.add('hidden'));
  $(id).classList.remove('hidden');
  if(id==='shopScreen')renderShop();
  if(id==='missionsScreen')renderMissions();
  refreshWallet();
}
function renderShop(){
  $('shopGrid').innerHTML=SKINS.map((skin,i)=>{
    const owned=store.owned.includes(i),active=selectedSkin===i;
    const label=active?'مستخدمة':owned?'اختيار':`شراء · ${skin.price} 🪙`;
    return `<div class="shop-card">
      <div class="skin-preview" style="filter:${skin.filter}">${skin.icon}</div>
      <h3>${skin.name}</h3>
      <p>${i===0?'الشخصية الأساسية':'مظهر جديد لشخصيتك'}</p>
      <button data-skin="${i}" ${active?'disabled':''}>${label}</button>
    </div>`;
  }).join('');
  $('shopGrid').querySelectorAll('[data-skin]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.skin,owned=store.owned;
    if(owned.includes(i)){selectedSkin=i;store.skin=i;renderShop();return;}
    if(wallet<SKINS[i].price){toast('عملاتك لا تكفي بعد!');return;}
    wallet-=SKINS[i].price;store.wallet=wallet;owned.push(i);store.owned=owned;
    selectedSkin=i;store.skin=i;
    AudioSys.power();refreshWallet();renderShop();toast('🎉 تم فتح الشخصية!');
  });
}
function renderMissions(){
  const m=store.missions,today=localDayKey();
  if(m.day!==today){m.day=today;m.distance=0;m.coins=0;m.claimed=[];store.missions=m;}
  const tasks=[
    {id:'distance',title:'عدّاء المسافات',desc:'اقطع 500 متر في جولة واحدة',value:m.distance||0,target:500,reward:60},
    {id:'coins',title:'جامع الذهب',desc:'اجمع 30 عملة خلال الجولات',value:m.coins||0,target:30,reward:50}
  ];
  $('missionsList').innerHTML=tasks.map(t=>{
    const done=t.value>=t.target,claimed=(m.claimed||[]).includes(t.id);
    return `<div class="mission">
      <strong>${t.title}</strong>
      <small>${t.desc} · المكافأة ${t.reward} عملة</small>
      <div class="progress"><i style="width:${Math.min(100,t.value/t.target*100)}%"></i></div>
      <small>${Math.min(t.value,t.target)} / ${t.target}</small>
      <button class="mini-btn" data-claim="${t.id}" ${!done||claimed?'disabled':''}>${claimed?'تم الاستلام':done?'استلام المكافأة':'واصل اللعب'}</button>
    </div>`;
  }).join('');
  $('missionsList').querySelectorAll('[data-claim]').forEach(b=>b.onclick=()=>{
    const id=b.dataset.claim,t=tasks.find(x=>x.id===id),mm=store.missions;
    mm.claimed=mm.claimed||[];
    if(t&&t.value>=t.target&&!mm.claimed.includes(id)){
      mm.claimed.push(id);store.missions=mm;
      wallet+=t.reward;store.wallet=wallet;
      refreshWallet();renderMissions();AudioSys.power();
    }
  });
}
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>$(b.dataset.close).classList.add('hidden')));
$('stageChoices').querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>{
  selectedStage=b.dataset.stage;
  $('stageChoices').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));
  $('stageDesc').textContent = STAGE_DESCS[selectedStage] || '';
  toast('العالم: '+STAGES[selectedStage].name);
});
$('difficultyChoices').querySelectorAll('[data-difficulty]').forEach(b=>b.onclick=()=>{
  selectedDifficulty=b.dataset.difficulty;
  $('difficultyChoices').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));
  toast('الصعوبة: '+DIFFICULTIES[selectedDifficulty].name);
});
$('btnShop').onclick=()=>openPanel('shopScreen');
$('btnMissions').onclick=()=>openPanel('missionsScreen');
$('btnSettings').onclick=()=>openPanel('settingsScreen');
$('settingsMute').onclick=()=>{AudioSys.ensure();AudioSys.toggle();refreshMute();};
$('settingsVibrate').onclick=()=>{store.vibrate=!store.vibrate;toast(store.vibrate?'الاهتزاز مفعل':'الاهتزاز متوقف');};
refreshWallet();

window.addEventListener('keydown',e=>{
  const k=e.key;
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(k))e.preventDefault();
  AudioSys.ensure();
  if(state==='menu'&&(k==='Enter'||k===' ')){startGame();return;}
  if(state==='over'&&(k==='Enter'||k===' ')){startGame();return;}
  if(k==='Escape'||k==='p'||k==='P'){togglePause();return;}
  if(state!=='play')return;
  if(k==='ArrowLeft'||k==='a'||k==='A')doLane(-1);
  else if(k==='ArrowRight'||k==='d'||k==='D')doLane(1);
  else if(k==='ArrowUp'||k==='w'||k==='W'||k===' ')doJump();
  else if(k==='ArrowDown'||k==='s'||k==='S')doSlide();
},{passive:false});

let ptr=null;
let lastTapTime=0,lastTapX=0,lastTapY=0,suppressJump=false;
cv.addEventListener('pointerdown',e=>{
  if(state!=='play')return;
  if(cv.setPointerCapture)cv.setPointerCapture(e.pointerId);
  AudioSys.ensure();
  const now=performance.now();
  const isDouble=(now-lastTapTime<320)&&
    Math.abs(e.clientX-lastTapX)<45&&
    Math.abs(e.clientY-lastTapY)<45;
  if(isDouble){
    activateShield();
    suppressJump=true;
    lastTapTime=0;
  } else {
    lastTapTime=now;
    lastTapX=e.clientX;
    lastTapY=e.clientY;
    suppressJump=false;
  }
  ptr={x:e.clientX,y:e.clientY,t:now,used:false};
});
cv.addEventListener('pointermove',e=>{
  if(!ptr||ptr.used)return;
  const dx=e.clientX-ptr.x,dy=e.clientY-ptr.y,TH=Math.max(22,Math.min(42,W*.055));
  if(Math.abs(dx)<TH&&Math.abs(dy)<TH)return;
  ptr.used=true;
  if(Math.abs(dx)>Math.abs(dy))doLane(dx>0?1:-1);
  else dy<0?doJump():doSlide();
});
cv.addEventListener('pointerup',e=>{
  if(ptr&&!ptr.used&&!suppressJump&&performance.now()-ptr.t<300)doJump();
  ptr=null;
  suppressJump=false;
});
cv.addEventListener('pointercancel',()=>{ptr=null;suppressJump=false;});

function togglePause(){
  if(state==='play'){state='pause';$('pauseScreen').classList.remove('hidden');AudioSys.click();}
  else if(state==='pause'){state='play';lastT=performance.now();$('pauseScreen').classList.add('hidden');AudioSys.click();}
}
function continueRun(){
  if(state!=='over' || reviveCount>=MAX_REVIVES || store.keys<1) return;
  store.keys = store.keys - 1;
  reviveCount++;

  obstacles=obstacles.filter(o=>o.z>PLAYER_Z+12);
  coins=coins.filter(c=>c.z>PLAYER_Z+3);
  powers=powers.filter(p=>p.z>PLAYER_Z+3);
  player.y=0; player.vy=0; player.sliding=0; player.lane=1; player.x=0;
  shieldArmed=false;
  shieldFlash=2.2; flashA=.25;
  speed=Math.max(speed,BASE_SPEED);

  state='play';
  $('overScreen').classList.add('hidden');
  $('hud').classList.remove('hidden');
  $('btnPause').classList.remove('hidden');
  lastT=performance.now();

  toast(`❤️ رجعت للجولة! (${reviveCount}/${MAX_REVIVES}) · مفاتيحك: ${store.keys} 🔑`);
  AudioSys.power();
  refreshWallet();
}
$('btnContinue').onclick=continueRun;
$('btnStart').onclick=startGame;
$('btnRetry').onclick=startGame;
$('btnResume').onclick=togglePause;
$('btnPause').onclick=togglePause;
$('btnHome').onclick=()=>{
  AudioSys.click(); state='menu';
  $('overScreen').classList.add('hidden');
  $('hud').classList.add('hidden');
  $('startScreen').classList.remove('hidden');
  $('bestStart').textContent=best.toLocaleString('en-US');
  refreshWallet();
};
function refreshMute(){$('btnMute').textContent=AudioSys.muted?'🔇':'🔊';}
$('btnMute').onclick=()=>{AudioSys.ensure();AudioSys.toggle();refreshMute();};
refreshMute();
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')togglePause();});

let lastT=performance.now();
function loop(now){
  requestAnimationFrame(loop);
  let dt=(now-lastT)/1000; lastT=now;
  if(dt>.05)dt=.05;
  if(state!=='pause')update(dt);
  render();
  if(state==='play'||state==='count'||state==='crash')updateHUD();
}
