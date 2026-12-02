'use strict';
/* نقطة البداية (تحميل الرسومات ثم تشغيل اللعبة) */
(async function init(){
  try{
    await loadAssets();
  }catch(err){
    console.error('Asset load failed:', err);
    const fallback=document.createElement('canvas'); fallback.width=100; fallback.height=170;
    const fctx=fallback.getContext('2d'); fctx.fillStyle='#1fb8a6'; fctx.fillRect(20,60,60,80);
    fctx.fillStyle='#f4c08f'; fctx.beginPath(); fctx.arc(50,40,20,0,7); fctx.fill();
    assets.run=[fallback,fallback,fallback,fallback];
    assets.jump=fallback; assets.slide=fallback;
    assets.trains=[fallback]; assets.trainCols=[['#e74c3c','#a93226']];
    assets.rideableTrain=fallback;
    assets.low=[fallback]; assets.high=fallback;
    assets.planes=[fallback,fallback,fallback];
    assets.coin=fallback; assets.magnet=fallback; assets.shoe=fallback;
  }
  $('charPreview').src=assets.run[0].src;
  $('coinIco').src=assets.coin.src;
  $('magIco').src=assets.magnet.src;
  $('shoeIco').src=assets.shoe.src;
  $('bestStart').textContent=best.toLocaleString('en-US');
  refreshWallet();
  reset(); state='menu';
  requestAnimationFrame(loop);
})();
