'use strict';
/* الواجهة: HUD، المتجر، المهام، الإعدادات، التحكم */
let lastScore=-1,lastCoins=-1,lastMult='',lastBest=-1,lastCombo=-1,lastShieldState='';
let lastWordHuntSig='';

function updateWordHuntDisplay(){
  const wh = store.wordHunt;
  if(!wh) return;
  const sig = wh.word + '|' + wh.collected.join('') + '|' + (wh.done?1:0);
  if(sig === lastWordHuntSig) return;
  lastWordHuntSig = sig;

  const lettersHtml = wh.word.split('').map((c, i) =>
    `<span class="letter-slot ${wh.collected[i]?'got':''}">${c}</span>`
  ).join('');
  const hudLettersHtml = wh.word.split('').map((c, i) =>
    `<span class="hud-letter-slot ${wh.collected[i]?'got':''}">${c}</span>`
  ).join('');

  const startEl = $('wordHuntStart');
  if(startEl){
    if(wh.done){
      startEl.innerHTML = `<span class="word-hunt-label">🔍 كلمة اليوم:</span> <b class="word-done">${wh.word}</b> ✅`;
    } else {
      startEl.innerHTML = `<span class="word-hunt-label">🔍 كلمة اليوم:</span> ${lettersHtml}`;
    }
  }

  const hudEl = $('wordHuntHud');
  if(hudEl){
    if(wh.done){
      hudEl.innerHTML = `<span style="color:#39d97c;font-weight:900;font-size:11px">✅ ${wh.word}</span>`;
    } else {
      const collected = wh.collected.filter(x => x).length;
      hudEl.innerHTML = `<span style="color:#b478ff;font-weight:900;font-size:11px">🔍 ${collected}/${wh.word.length}</span> ${hudLettersHtml}`;
    }
  }
}

function updateHUD(){
  if(score!==lastScore){$('score').textContent=score.toLocaleString('en-US');lastScore=score;}
  if(coinCount!==lastCoins){$('coins').textContent=coinCount;lastCoins=coinCount;}
  const shownBest=Math.max(best,score);
  if(shownBest!==lastBest){$('best').textContent=shownBest.toLocaleString('en-US');lastBest=shownBest;}

  const totalMult = (speed/BASE_SPEED) * store.permanentMultiplier * getSkinBonus(selectedSkin);
  const m='×'+totalMult.toFixed(1);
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

  const shieldState = shieldArmed ? 'armed' : (shieldCharges>0 ? 'ready' : 'none');
  if(shieldState!==lastShieldState){
    $('shieldPu').classList.toggle('on', shieldState!=='none');
    const b=$('shieldPu').querySelector('b');
    if(b) b.textContent = shieldState==='armed' ? 'مفعل!' : 'اضغط مرتين';
    lastShieldState = shieldState;
  }

  updateWordHuntDisplay();
}

function refreshWallet(){
  const today = localDayKey();
  if(safeGet('mr_daily_reward_day') !== today){
    safeSet('mr_daily_reward_day', today);
    store.keys = store.keys + 1;
    setTimeout(()=>toast('🎁 مكافأة يومية: +1 مفتاح!'), 1200);
  }

  wallet=store.wallet;
  if($('walletStart')) $('walletStart').textContent=wallet;
  if($('keysStart'))   $('keysStart').textContent=store.keys;
  if($('permMultStart')) $('permMultStart').textContent='×'+store.permanentMultiplier.toFixed(1);
  const level=xpLevel(store.xp);
  const xpIn=store.xp-xpForLevel(level);
  const need=xpForLevel(level+1)-xpForLevel(level);
  if($('levelStart')) $('levelStart').textContent=level;
  if($('xpStart'))    $('xpStart').textContent=xpIn;
  if($('xpNeed'))     $('xpNeed').textContent=need;
  if($('xpBar'))      $('xpBar').style.width=(xpIn/need*100)+'%';
  if($('walletShop')) $('walletShop').textContent=wallet;

  updateWordHuntDisplay();
}

function showMysteryBoxUI(){
  const boxEl = $('mysteryBox');
  if(!boxEl) return;
  if(!pendingMysteryBox){
    boxEl.classList.add('hidden');
    return;
  }
  boxEl.classList.remove('hidden');
  $('boxIcon').textContent = '🎁';
  $('boxLabel').textContent = '🎁 صندوق غامض!';
  $('boxReward').textContent = '';
  $('boxReward').classList.remove('revealed');
  $('boxOpenBtn').style.display = '';
  $('boxOpenBtn').disabled = false;
  $('boxOpenBtn').textContent = '✨ افتح الصندوق';
}

function openMysteryBox(){
  if(!pendingMysteryBox) return;
  const box = pendingMysteryBox;
  AudioSys.power();

  if(box.type === 'coins'){
    wallet += box.amount;
    store.wallet = wallet;
  } else if(box.type === 'keys'){
    store.keys = store.keys + box.amount;
  } else if(box.type === 'xp'){
    store.xp = store.xp + box.amount;
  } else if(box.type === 'shield'){
    shieldCharges = Math.min(1, shieldCharges + box.amount);
  }

  $('boxIcon').textContent = box.icon;
  $('boxLabel').textContent = '✨ ربحت:';
  $('boxReward').textContent = box.label;
  $('boxReward').classList.add('revealed');
  $('boxOpenBtn').style.display = 'none';

  refreshWallet();
  toast(`✨ ${box.label}`);
  pendingMysteryBox = null;
}

if($('boxOpenBtn')) $('boxOpenBtn').onclick = openMysteryBox;

function openPanel(id){
  ['shopScreen','missionsScreen','settingsScreen'].forEach(x=>$(x).classList.add('hidden'));
  $(id).classList.remove('hidden');
  if(id==='shopScreen')renderShop();
  if(id==='missionsScreen')renderMissions();
  refreshWallet();
}

/* ═══════════════════ 🆕 المتجر مع الترقيات ═══════════════════ */
function renderShop(){
  $('shopGrid').innerHTML = SKINS.map((skin, i) => {
    const owned = store.owned.includes(i);
    const active = selectedSkin === i;
    const level = getSkinLevel(i);
    const bonus = getSkinBonus(i);
    const maxLevel = skin.maxLevel || 5;
    const isMax = level >= maxLevel;
    const levelColor = level >= 4 ? '#ffd23e' : level >= 2 ? '#b478ff' : '#9fb8da';

    let actionHtml = '';

    if(!owned){
      actionHtml = `<button class="skin-buy-btn" data-skin="${i}" data-action="buy" ${wallet<skin.price?'disabled':''}>
        شراء · ${skin.price} 🪙
      </button>`;
    } else {
      /* سطر المستوى والبونص */
      actionHtml = `<div class="skin-level-row">
        <span class="skin-level-badge" style="color:${levelColor}">Lv.${level}/${maxLevel}</span>
        <span class="skin-bonus">×${bonus.toFixed(1)}</span>
      </div>`;

      /* زر الترقية أو MAX */
      if(!isMax){
        const cost = skin.upgradeCosts[level-1];
        const canAfford = wallet >= cost;
        actionHtml += `<button class="skin-upgrade-btn" data-skin="${i}" data-action="upgrade" ${canAfford?'':'disabled'}>
          ⬆ ترقية · ${cost} 🪙
        </button>`;
      } else {
        actionHtml += `<div class="skin-max-badge">⭐ الحد الأقصى</div>`;
      }

      /* زر الاختيار أو شارة "مستخدمة" */
      if(active){
        actionHtml += `<div class="skin-active-badge">✓ مستخدمة</div>`;
      } else {
        actionHtml += `<button class="skin-select-btn" data-skin="${i}" data-action="select">اختيار</button>`;
      }
    }

    return `<div class="shop-card ${active?'active-skin':''}">
      <div class="skin-preview" style="filter:${skin.filter}">${skin.icon}</div>
      <h3>${skin.name}</h3>
      ${actionHtml}
    </div>`;
  }).join('');

  $('shopGrid').querySelectorAll('[data-action]').forEach(b=>{
    b.onclick = () => {
      const i = +b.dataset.skin;
      const action = b.dataset.action;
      if(action === 'buy')     buySkin(i);
      else if(action === 'upgrade') upgradeSkin(i);
      else if(action === 'select')  selectSkin(i);
    };
  });
}

function buySkin(i){
  const owned = store.owned;
  if(owned.includes(i)) return;
  const skin = SKINS[i];
  if(wallet < skin.price){ toast('عملاتك لا تكفي!'); return; }
  wallet -= skin.price; store.wallet = wallet;
  owned.push(i); store.owned = owned;
  selectedSkin = i; store.skin = i;
  AudioSys.power();
  refreshWallet();
  renderShop();
  toast(`🎉 تم فتح ${skin.name}!`);
}

function upgradeSkin(i){
  if(!store.owned.includes(i)) return;
  const skin = SKINS[i];
  const level = getSkinLevel(i);
  const maxLevel = skin.maxLevel || 5;
  if(level >= maxLevel){ toast('⭐ الشخصية في الحد الأقصى!'); return; }
  const cost = skin.upgradeCosts[level - 1];
  if(wallet < cost){ toast(`تحتاج ${cost} عملة للترقية!`); return; }
  wallet -= cost; store.wallet = wallet;
  setSkinLevel(i, level + 1);
  const newBonus = getSkinBonus(i);
  AudioSys.power();
  refreshWallet();
  renderShop();
  toast(`⬆ ${skin.name} → Lv.${level+1} · ×${newBonus.toFixed(1)}`);
}

function selectSkin(i){
  if(!store.owned.includes(i)) return;
  selectedSkin = i; store.skin = i;
  AudioSys.click();
  renderShop();
  toast(`✅ ${SKINS[i].name} مستخدمة الآن`);
}
/* ═══════════════════════════════════════════════════════════════ */

function renderMissions(){
  const mp = store.missionProgress;
  const setIdx = mp.currentSet;

  if(setIdx >= mp.sets.length){
    $('missionsList').innerHTML = `<div class="mission" style="text-align:center">
      <strong>🎉 أنجزت كل مهام اليوم!</strong>
      <small>ارجع غدًا لمجموعة جديدة من التحديات</small>
      <div class="progress"><i style="width:100%"></i></div>
      <small>${mp.sets.length} / ${mp.sets.length} مجموعات مكتملة</small>
    </div>`;
    return;
  }

  const set = mp.sets[setIdx];
  const doneCount = set.filter(t=>t.done).length;
  const allDone = doneCount === set.length;
  const isClaimed = mp.claimedSets.includes(setIdx);
  const setReward = set.reduce((s,t)=>s+t.reward, 0);

  let html = `<div style="color:#ffe58a;font-weight:900;margin-bottom:8px">
    المجموعة ${setIdx+1} من ${mp.sets.length} · ${doneCount}/${set.length} مكتملة
  </div>`;

  html += set.map(t => {
    const pct = Math.min(100, t.progress/t.target*100);
    return `<div class="mission ${t.done?'done':''}">
      <strong>${t.done?'✅ ':''}${t.title}</strong>
      <small>${t.desc} · +${t.reward} 🪙</small>
      <div class="progress"><i style="width:${pct}%"></i></div>
      <small>${Math.min(t.progress,t.target)} / ${t.target}</small>
    </div>`;
  }).join('');

  if(allDone && !isClaimed){
    html += `<button class="mini-btn claim-btn" id="claimSetBtn">
      🎁 استلام · +${setReward} 🪙 · +1 🔑 · مضاعف ×+0.5
    </button>`;
  } else if(isClaimed){
    html += `<div class="claim-done">✅ تم استلام مكافأة هذه المجموعة</div>`;
  } else {
    html += `<div style="color:#9fb8da;font-size:12px;text-align:center;margin-top:10px">
      أكمل الثلاثة لاستلام +${setReward} 🪙 و+1 🔑 ومضاعف ×0.5
    </div>`;
  }

  $('missionsList').innerHTML = html;

  const btn = $('claimSetBtn');
  if(btn) btn.onclick = () => claimMissionSet(setIdx);
}

function claimMissionSet(setIdx){
  const mp = store.missionProgress;
  const set = mp.sets[setIdx];
  if(!set || !set.every(t=>t.done)) return;
  if(mp.claimedSets.includes(setIdx)) return;

  const reward = set.reduce((s,t)=>s+t.reward, 0);
  wallet += reward;
  store.wallet = wallet;
  store.permanentMultiplier = store.permanentMultiplier + 0.5;
  store.keys = store.keys + 1;
  mp.claimedSets.push(setIdx);
  mp.currentSet = setIdx + 1;
  store.missionProgress = mp;

  AudioSys.power();
  toast(`🎉 +${reward} 🪙 · +1 🔑 · المضاعف ×${store.permanentMultiplier.toFixed(1)}`);
  refreshWallet();
  renderMissions();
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
  stumbleCooldown=0; stumbleT=0;
  speed=Math.max(speed,BASE_SPEED);

  pendingMysteryBox = null;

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
