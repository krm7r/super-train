'use strict';
/* حركة اللاعب + الاصطدام + تحديث اللعبة كل إطار */

let shieldArmed = false;
let pendingMysteryBox = null;

function doJump(){
  if(state!=='play')return;
  if(player.y <= currentFloorY + 0.01){
    player.sliding=0; player.queueSlide=false;
    player.vy=jumpT>0?SUPER_V:JUMP_V; player.air=true;
    jumpT>0?AudioSys.superJump():AudioSys.jump();
    dust(5);
    runJumps++;
    updateMissionProgress('jumps', 1);
  }
}
function doSlide(){
  if(state!=='play')return;
  if(player.y>currentFloorY+0.01){ player.vy=-22; player.queueSlide=true; }
  else if(player.sliding<=0){
    player.sliding=SLIDE_TIME; AudioSys.slide(); dust(4);
    runSlides++;
    updateMissionProgress('slides', 1);
  }
}
function doLane(dir){
  if(state!=='play')return;
  const nl=clamp(player.lane+dir,0,2);
  if(nl!==player.lane){ player.lane=nl; AudioSys.lane(); }
}

function activateShield(){
  if(state!=='play')return;
  if(shieldArmed){ toast('🛡️ الدرع مفعل بالفعل!'); return; }
  if(shieldCharges<=0){ toast('❌ لا يوجد درع — اجمع درعاً من المسار'); return; }
  shieldCharges--;
  shieldArmed = true;
  shieldFlash = 2.0;
  AudioSys.power();
  const pp = proj(player.x, player.y + 1, PLAYER_Z);
  sparkle(pp.x, pp.y, 'rgba(255,220,80,', 14);
  toast('🛡️ الدرع مفعل! يحميك من اصطدام واحد');
  if(store.vibrate && navigator.vibrate) navigator.vibrate(30);
}

function trySpawnWordLetter(z){
  const wh = store.wordHunt;
  if(wh.done) return;
  const uncollected = [];
  for(let i = 0; i < wh.word.length; i++){
    if(!wh.collected[i]) uncollected.push(i);
  }
  if(uncollected.length === 0) return;
  const onTrack = new Set(wordLetters.map(l => l.index));
  const available = uncollected.filter(i => !onTrack.has(i));
  if(available.length === 0) return;
  const idx = choice(available);
  const lane = irand(0, 2);
  wordLetters.push({
    letter: wh.word[idx], index: idx, lane,
    x: laneX(lane), z, y: 1.2, spin: rand(0, 6)
  });
}

function collectWordLetter(l){
  const wh = store.wordHunt;
  if(wh.collected[l.index]) return;
  wh.collected[l.index] = true;
  store.wordHunt = wh;
  AudioSys.coin(1);
  const pp = proj(l.x, l.y, Math.max(l.z, 1));
  sparkle(pp.x, pp.y, 'rgba(180,120,255,', 10);
  const collectedCount = wh.collected.filter(x => x).length;
  if(wh.collected.every(x => x)){
    wh.done = true;
    store.wordHunt = wh;
    wallet += 50; store.wallet = wallet;
    store.keys = store.keys + 1;
    store.xp = store.xp + 200;
    AudioSys.power();
    toast(`🎉 أكملت كلمة "${wh.word}"! +50 🪙 +1 🔑 +200 XP`);
    if(typeof refreshWallet === 'function') refreshWallet();
  } else {
    toast(`🔤 حصلت على حرف "${l.letter}" (${collectedCount}/${wh.word.length})`);
  }
}

function dust(n){
  const p=proj(player.x,currentFloorY,PLAYER_Z);
  const col = currentFloorY > 0 ? 'rgba(200,160,90,' : 'rgba(200,190,170,';
  for(let i=0;i<n;i++)particles.push({x:p.x+rand(-15,15),y:p.y+rand(-4,2),
    vx:rand(-50,50),vy:rand(-70,-15),g:120,life:rand(.3,.55),t:0,
    size:rand(3,7),col});
}
function sparkle(x,y,col,n=7){
  for(let i=0;i<n;i++){const a=rand(0,Math.PI*2),v=rand(40,160);
    particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,g:260,
      life:rand(.35,.6),t:0,size:rand(2.5,5),col});}
}

function computeFloorY(){
  let gh = 0;
  for(const o of obstacles){
    if(o.type === 'train' && o.rideable){
      const zN = o.z, zF = o.z + o.len;
      if(zF > PLAYER_Z - 0.55 && zN < PLAYER_Z + 0.55){
        if(Math.abs(player.x - laneX(o.lane)) < 1.15){
          if(player.y >= o.h - RIDE_TOLERANCE){
            gh = Math.max(gh, o.h);
          }
        }
      }
    }
  }
  return gh;
}

function reset(){
  reviveCount=0; committedCoins=0; committedXP=0; runXP=0;
  committedDistance=0; runJumps=0; runSlides=0;
  pendingMysteryBox = null;
  stumbleCooldown = 0; stumbleT = 0;
  legendPrizeDist=260; weather=choice(['clear','rain','fog','sunset']);
  distance=0; speed=BASE_SPEED*DIFFICULTIES[selectedDifficulty].speed;
  score=0; coinCount=0; coinCombo=0; comboT=0; comboMult=1;
  magT=0;jumpT=0;shieldCharges=0;shieldFlash=0;shieldArmed=false;
  spawnDist=15;powerDist=250;      /* 🆕 spawning يبدأ أسرع (15 بدل 30) */
  gameTime=0;flashA=0;shakeT=0;currentFloorY=0;prevOnTrain=false;
  onTrainTime=0;trainBonusScore=0;trainStreak=0;
  obstacles=[];coins=[];powers=[];particles=[];
  wordLetters = [];
  player.lane=1;player.x=0;player.y=0;player.vy=0;player.sliding=0;
  player.queueSlide=false;player.air=false;player.spin=0;camX=0;
  initBuildings();

  /* 🆕 عملات البداية (أطول عشان يبقى فيه حاجة في الأول) */
  addCoinLine(1, 26, 6);
  addCoinLine(1, 48, 8);

  /* 🆕 عقبتين أوليتين قريبين عشان اللاعب يبدأ يتفاعل بسرعة */
  addLow(choice([0, 2]), 65);
  addHigh(choice([0, 2]), 105);

  if(Math.random() < 0.7) trySpawnWordLetter(60);
}
function startGame(){
  AudioSys.ensure(); AudioSys.click();
  reset(); state='count'; countT=0; countStep=-1;
  $('startScreen').classList.add('hidden');
  $('overScreen').classList.add('hidden');
  $('hud').classList.remove('hidden');
  $('btnPause').classList.remove('hidden');
  $('count').classList.remove('hidden');
}

/* تعثر بدل خسارة فورية */
function stumble(){
  if(stumbleCooldown > 0){
    crash();
    return;
  }
  stumbleCooldown = 1.5;
  stumbleT = 0.45;
  speed = Math.max(BASE_SPEED, speed * 0.6);
  shakeT = 0.4;
  flashA = 0.35;
  AudioSys.stumble();
  toast('⚠️ تعثرت! احترس');
  if(store.vibrate && navigator.vibrate) navigator.vibrate(80);
  const laneC = laneX(player.lane);
  if(Math.abs(player.x - laneC) < 0.1){
    player.x += (player.lane === 2 ? -0.2 : 0.2);
  }
}

function crash(){
  if(shieldArmed){
    shieldArmed = false; shieldFlash = 1.15;
    AudioSys.power(); toast('🛡️ الدرع امتص الاصطدام!');
    if(store.vibrate && navigator.vibrate) navigator.vibrate(45);
    const pp = proj(player.x, player.y + 1, PLAYER_Z);
    sparkle(pp.x, pp.y, 'rgba(255,220,80,', 12);
    return;
  }
  if(trainStreak > 1) toast(`❌ خسرت سلسلة ${trainStreak} قطارات`);
  trainStreak = 0;

  state='crash'; crashT=0; flashA=.85; shakeT=.7;
  AudioSys.crash();
  if(store.vibrate&&navigator.vibrate)navigator.vibrate(150);
  const p=proj(player.x,player.y+.9,PLAYER_Z);
  sparkle(p.x,p.y,'rgba(255,120,60,',14);
  sparkle(p.x,p.y,'rgba(220,220,220,',10);
}

function rollMysteryBox(){
  const r = Math.random();
  if(r < 0.30){ const amount = irand(30, 100); return {type:'coins', amount, icon:'🪙', label:`+${amount} عملة`}; }
  else if(r < 0.55){ const amount = irand(1, 3); return {type:'keys', amount, icon:'🔑', label:`+${amount} مفتاح`}; }
  else if(r < 0.85){ const amount = irand(50, 150); return {type:'xp', amount, icon:'⭐', label:`+${amount} XP`}; }
  else return {type:'shield', amount:1, icon:'🛡️', label:'درع حماية'};
}

function showOver(){
  state='over'; AudioSys.over();
  runXP = Math.floor(distance*.45 + coinCount*3);
  const deltaCoins = coinCount - committedCoins;
  const deltaXP = runXP - committedXP;
  wallet += deltaCoins; store.wallet = wallet;
  store.xp = store.xp + deltaXP;
  committedCoins = coinCount; committedXP = runXP;

  const deltaDistance = Math.floor(distance) - committedDistance;
  if(deltaDistance > 0) updateMissionProgress('distance', deltaDistance);
  updateMissionProgress('maxDist', Math.floor(distance), true);
  if(deltaCoins > 0) updateMissionProgress('coins', deltaCoins);
  committedDistance = Math.floor(distance);

  const m=store.missions, today=localDayKey();
  if(m.day!==today){m.day=today;m.distance=0;m.coins=0;m.claimed=[];}
  m.distance=Math.max(m.distance||0,Math.floor(distance));
  m.coins=(m.coins||0)+deltaCoins;
  store.missions=m;

  const isRec=score>best;
  if(isRec){best=score;store.best=best;}
  $('finalScore').textContent=score.toLocaleString('en-US');
  $('finalCoins').textContent=coinCount;
  $('finalBest').textContent=best.toLocaleString('en-US');
  $('newRecord').classList.toggle('on',isRec);

  pendingMysteryBox = null;
  if(Math.random() < 0.30) pendingMysteryBox = rollMysteryBox();

  $('overScreen').classList.remove('hidden');
  $('btnPause').classList.add('hidden');
  updateContinueBtn();
  if(typeof showMysteryBoxUI === 'function') showMysteryBoxUI();
}
function updateContinueBtn(){
  const remaining = MAX_REVIVES - reviveCount;
  const keys = store.keys;
  const canAfford = keys >= 1;
  const canRevive = remaining > 0 && canAfford;
  $('btnContinue').disabled = !canRevive;
  if(remaining <= 0){
    $('continueNote').textContent = 'استنفدت كل فرص الاستكمال (5/5)';
    $('btnContinue').innerHTML = '❤️ لا مزيد من الفرص';
  } else if(!canAfford){
    $('continueNote').textContent = `تحتاج مفتاحاً واحداً للاستكمال (لديك ${keys} 🔑)`;
    $('btnContinue').innerHTML = `❤️ أكمل · 1 🔑 <small>(${reviveCount}/${MAX_REVIVES})</small>`;
  } else {
    $('continueNote').textContent = `فرص الاستكمال المتبقية: ${remaining}/${MAX_REVIVES} · كسبت ${runXP} XP · مفاتيحك: ${keys} 🔑`;
    $('btnContinue').innerHTML = `❤️ أكمل · 1 🔑 <small>(${reviveCount}/${MAX_REVIVES})</small>`;
  }
}
function toast(msg){
  const t=$('toast'); t.textContent=msg;
  t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
}

function update(dt){
  gameTime+=dt;
  if(shakeT>0){shakeT-=dt;shakeX=rand(-1,1)*shakeT*18;shakeY=rand(-1,1)*shakeT*12;}
  else{shakeX=shakeY=0;}
  if(flashA>0)flashA-=dt*1.6;

  /* tick التعثر */
  if(stumbleCooldown > 0) stumbleCooldown = Math.max(0, stumbleCooldown - dt);
  if(stumbleT > 0) stumbleT = Math.max(0, stumbleT - dt);

  for(let i=particles.length-1;i>=0;i--){const p=particles[i];
    p.t+=dt; if(p.t>=p.life){particles.splice(i,1);continue;}
    p.vy+=p.g*dt; p.x+=p.vx*dt; p.y+=p.vy*dt;}

  if(state==='count'){
    countT+=dt;
    const step=Math.floor(countT/.6);
    if(step!==countStep){countStep=step;
      const c=$('count');
      if(step<3){c.textContent=3-step;AudioSys.tick();}
      else if(step===3){c.textContent='انطلق!';AudioSys.go();}
      else{c.classList.add('hidden');state='play';}
      c.classList.remove('zoom');void c.offsetWidth;c.classList.add('zoom');
    }
    runPhase+=dt*8;
    return;
  }
  if(state==='crash'){
    crashT+=dt; player.spin+=dt*9; speed=Math.max(0,speed-dt*60);
    if(crashT>.95)showOver();
    return;
  }
  if(state!=='play')return;

  speed=Math.min(MAX_SPEED*DIFFICULTIES[selectedDifficulty].speed,(BASE_SPEED+distance*.015)*DIFFICULTIES[selectedDifficulty].speed);
  distance+=speed*dt;
  runPhase+=dt*speed*.85;

  if(comboT>0){comboT-=dt;if(comboT<=0){coinCombo=0;comboMult=1;}}
  if(coinCombo>=3) comboMult = Math.min(1 + Math.floor(coinCombo/3)*0.5, 5);

  if(magT>0)magT=Math.max(0,magT-dt);
  if(jumpT>0)jumpT=Math.max(0,jumpT-dt);
  if(shieldFlash>0)shieldFlash=Math.max(0,shieldFlash-dt);

  player.x+=(laneX(player.lane)-player.x)*Math.min(1,dt*12);
  camX+=(player.x*.45-camX)*Math.min(1,dt*8);

  const dz=speed*dt;
  for(const o of obstacles)o.z-=dz;
  for(const c of coins){c.z-=dz;c.spin+=dt*6;
    if(magT>0&&c.z<22&&c.z>PLAYER_Z-1){
      c.x+=(player.x-c.x)*Math.min(1,dt*9);
      c.y+=(player.y+1-c.y)*Math.min(1,dt*9);
      c.z-=dt*10;
    }}
  for(const p of powers){p.z-=dz;p.ph+=dt*3;}
  for(const l of wordLetters){ l.z-=dz; l.spin+=dt*4; }
  for(const b of buildings){b.z-=dz;
    if(b.z<-12){let mz=0;for(const o of buildings)if(o.side===b.side&&o.z>mz)mz=o.z;
      Object.assign(b,makeBuilding(b.side,mz+rand(13,20)));}}

  obstacles=obstacles.filter(o=>o.z+(o.len||.6)>.8);
  coins=coins.filter(c=>c.z>.8&&!c.dead);
  powers=powers.filter(p=>p.z>.8&&!p.dead);
  wordLetters = wordLetters.filter(l=>l.z>.8&&!l.dead);

  if(distance>=spawnDist)spawnPattern();

  currentFloorY = computeFloorY();
  const onTrainNow = currentFloorY > 0.5;

  if(onTrainNow){
    onTrainTime += dt;
    trainBonusScore = Math.floor(onTrainTime * TRAIN_BONUS_PER_SEC);
    if(!prevOnTrain){
      trainStreak++;
      trainBonusScore += trainStreak * 10;
      AudioSys.land();
      updateMissionProgress('trains', 1);
      if(trainStreak > 1) toast(`⬆ قطار ${trainStreak} على التوالي! +${trainStreak*10} و+${TRAIN_BONUS_PER_SEC}/ث`);
      else toast(`⬆ صعدت القطار! +${TRAIN_BONUS_PER_SEC} نقطة/ثانية`);
      const pp = proj(player.x, currentFloorY, PLAYER_Z);
      sparkle(pp.x, pp.y, 'rgba(255,210,90,', 14);
    }
    const prevTick = Math.floor((onTrainTime - dt) * 4);
    const curTick = Math.floor(onTrainTime * 4);
    if(curTick !== prevTick && particles.length < 250){
      const pp = proj(player.x, currentFloorY + 0.05, PLAYER_Z);
      sparkle(pp.x, pp.y, 'rgba(255,220,80,', 2);
    }
  } else {
    if(prevOnTrain && onTrainTime > 0.5){
      toast(`🏆 نزلت من القطار! مجموع مكافأة القطار: +${trainBonusScore} نقطة`);
    }
    onTrainTime = 0;
    trainBonusScore = 0;
  }
  prevOnTrain = onTrainNow;

  /* score = distance × speed × permMult × skinBonus */
  const speedMult = 1 + (speed-BASE_SPEED)/(MAX_SPEED-BASE_SPEED)*2;
  const permMult = store.permanentMultiplier;
  const skinBonus = getSkinBonus(selectedSkin);
  score = Math.floor((distance*3 + coinCount*20) * speedMult * permMult * skinBonus) + trainBonusScore;

  if(player.y > currentFloorY + 0.01 || player.vy > 0){
    player.vy -= GRAV*dt;
    player.y += player.vy*dt;
    if(player.y <= currentFloorY){
      player.y = currentFloorY;
      player.vy = 0;
      player.air = false;
      if(currentFloorY === 0){
        dust(4);
        if(player.queueSlide){player.queueSlide=false;player.sliding=SLIDE_TIME;AudioSys.slide();}
      }
    }
  }
  if(player.sliding>0)player.sliding-=dt;

  const pTop = player.y + (player.sliding>0 ? 0.8 : 1.75);
  const pBot = player.y;
  for(const o of obstacles){
    if(shieldFlash>0)continue;
    const len = o.len || .6;
    if(o.z > PLAYER_Z + 0.45 || o.z + dz + len < PLAYER_Z - 0.45) continue;

    const halfW = o.type==='train'?.93:.9;
    if(Math.abs(player.x-laneX(o.lane))>halfW+.36) continue;

    if(o.type==='train'){
      if(o.rideable){
        if(player.y >= o.h - RIDE_TOLERANCE) continue;
        crash(); return;
      }
      if(player.y >= o.hClear) continue;
      crash(); return;
    }
    if(o.type==='plane'){
      if(pTop > 1.45 && pBot < 2.15){ crash(); return; }
      continue;
    }
    /* الحواجز: نص الـ lane = crash، حافة = تعثر */
    if(o.type==='low' && pBot < o.h-.04){
      const offset = Math.abs(player.x - laneX(o.lane));
      if(offset < 0.45){ crash(); return; }
      stumble(); return;
    }
    if(o.type==='high' && pTop > 1.02 && pBot < 2.24){
      const offset = Math.abs(player.x - laneX(o.lane));
      if(offset < 0.45){ crash(); return; }
      stumble(); return;
    }
  }

  const cr = magT>0 ? 1.3 : .78;
  for(const c of coins){
    if(Math.abs(c.z-PLAYER_Z)<.9 && Math.abs(c.x-player.x)<cr &&
       c.y > pBot-.4 && c.y < pBot+2.15){
      c.dead=true; coinCount++; coinCombo++; comboT=.6;
      AudioSys.coin(coinCombo);
      const pp=proj(c.x,c.y,Math.max(c.z,1));
      sparkle(pp.x,pp.y,'rgba(255,210,60,',6);
    }
  }
  for(const p of powers){
    if(Math.abs(p.z-PLAYER_Z)<.9 && Math.abs(p.x-player.x)<.95){
      p.dead=true; AudioSys.power();
      const pp=proj(p.x,1.2,Math.max(p.z,1));
      sparkle(pp.x,pp.y,p.type==='magnet'?'rgba(255,100,100,':p.type==='shoe'?'rgba(80,230,140,':'rgba(100,180,255,',12);
      if(p.type==='magnet'){magT=PU_TIME;toast('🧲 مغناطيس العملات!');}
      else if(p.type==='shoe'){jumpT=PU_TIME;toast('👟 قفز عالي!');}
      else if(p.type==='artifact'){coinCount+=100;toast('𓂀 حصلت على الكنز الذهبي +100 عملة!');}
      else{shieldCharges=Math.min(1,shieldCharges+1);toast('🛡️ درع جاهز — اضغط مرتين لتفعيله');}
    }
  }
  for(const l of wordLetters){
    if(l.dead) continue;
    if(Math.abs(l.z-PLAYER_Z)<0.9 && Math.abs(l.x-player.x)<0.85 &&
       l.y > pBot-0.4 && l.y < pBot+2.5){
      l.dead = true;
      collectWordLetter(l);
    }
  }
  if(player.y<=currentFloorY+.01 && Math.random()<dt*8) dust(1);
}
