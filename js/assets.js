'use strict';
/* رسومات SVG (الشخصية، القطارات، العقبات، العملات) وتحميلها */
const SKIN='#f4c08f',SKIN_D='#e0a877',CAP='#e8483f',CAP_D='#c2332c',HAIR='#5b3a21',
      HOOD='#1fb8a6',HOOD_D='#17a08f',JEAN='#3f5fa5',JEAN_D='#324b83',
      PACK='#7a5cf0',PACK_D='#5e43c9';

const CHAR_DEFS=`<defs>
 <linearGradient id="hd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3fd9c5"/><stop offset=".5" stop-color="#1fb8a6"/><stop offset="1" stop-color="#127a6d"/></linearGradient>
 <linearGradient id="pk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a28bff"/><stop offset=".55" stop-color="#7a5cf0"/><stop offset="1" stop-color="#4a31b5"/></linearGradient>
 <linearGradient id="jn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6a8bd6"/><stop offset=".5" stop-color="#3f5fa5"/><stop offset="1" stop-color="#2a4078"/></linearGradient>
 <linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfd6e4"/></linearGradient>
 <linearGradient id="cp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7a6e"/><stop offset=".5" stop-color="#e8483f"/><stop offset="1" stop-color="#b02a23"/></linearGradient>
 <radialGradient id="sk" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#ffd7ae"/><stop offset=".6" stop-color="#f4c08f"/><stop offset="1" stop-color="#d9a06c"/></radialGradient>
</defs>`;

const legSVG=(hx,a)=>`
 <g transform="rotate(${a} ${hx} 106)">
  <rect x="${hx-8}" y="102" width="16" height="40" rx="7" fill="url(#jn)"/>
  <path d="M${hx-3} 108 v22" stroke="#fff" stroke-opacity=".2" stroke-width="2.2" stroke-linecap="round"/>
  <rect x="${hx-8}" y="124" width="16" height="3" fill="#ffd23e" opacity=".85"/>
  <rect x="${hx-8}" y="132" width="16" height="8" rx="4" fill="${JEAN_D}"/>
  <rect x="${hx-11}" y="138" width="22" height="15" rx="7" fill="url(#sh)"/>
  <ellipse cx="${hx-3}" cy="143" rx="5" ry="2.5" fill="#fff" opacity=".8"/>
  <rect x="${hx-11}" y="146" width="22" height="7" rx="3.5" fill="url(#cp)"/>
  <rect x="${hx-11}" y="151" width="22" height="4" rx="2" fill="#262a35"/>
 </g>`;
const armSVG=(sx,sy,a)=>`
 <g transform="rotate(${a} ${sx} ${sy})">
  <rect x="${sx-6}" y="${sy-2}" width="12" height="30" rx="6" fill="url(#hd)"/>
  <path d="M${sx-2} ${sy+2} v18" stroke="#fff" stroke-opacity=".22" stroke-width="2" stroke-linecap="round"/>
  <rect x="${sx-6.5}" y="${sy+22}" width="13" height="6" rx="3" fill="#127a6d"/>
  <circle cx="${sx}" cy="${sy+32}" r="7" fill="url(#sk)"/>
 </g>`;

function charSVG(p){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 170">${CHAR_DEFS}
 <g transform="translate(0 ${p.bob||0})">
  ${armSVG(36,70,p.aL)}${armSVG(84,70,p.aR)}
  ${legSVG(50,p.lL)}${legSVG(70,p.lR)}
  <rect x="36" y="60" width="48" height="50" rx="15" fill="url(#hd)"/>
  <path d="M36 98 q24 9 48 0 v10 q0 4 -6 4 h-36 q-6 0 -6 -4z" fill="#127a6d"/>
  <path d="M42 56 q18 16 36 0 v9 q-18 14 -36 0z" fill="#17a08f"/>
  <rect x="40" y="58" width="40" height="46" rx="13" fill="url(#pk)"/>
  <rect x="40" y="58" width="40" height="14" rx="7" fill="#b9a6ff" opacity=".85"/>
  <path d="M46 62 h28" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>
  <rect x="47" y="80" width="26" height="18" rx="8" fill="${PACK_D}"/>
  <rect x="47" y="80" width="26" height="6" rx="3" fill="#a891ff"/>
  <rect x="50" y="83" width="20" height="12" rx="5" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1" stroke-dasharray="2 2"/>
  <path d="M60 74 v5" stroke="#d6cbff" stroke-width="2" stroke-linecap="round"/><rect x="58" y="78" width="4" height="4" rx="1.5" fill="#ffd23e"/>
  <rect x="42" y="58" width="7" height="44" rx="3.5" fill="#4a31b5"/>
  <rect x="71" y="58" width="7" height="44" rx="3.5" fill="#4a31b5"/>
  <rect x="43.5" y="86" width="4" height="7" rx="1" fill="#ffd23e" opacity=".9"/><rect x="72.5" y="86" width="4" height="7" rx="1" fill="#ffd23e" opacity=".9"/>
  <circle cx="60" cy="70" r="6.5" fill="#ffd23e" stroke="#e8a400" stroke-width="1"/>
  <path d="M60 65.5 l1.7 3.2 3.6.5 -2.6 2.4 .6 3.5 -3.3-1.8 -3.3 1.8 .6-3.5 -2.6-2.4 3.6-.5z" fill="#e8a400"/>
  <rect x="53" y="46" width="14" height="12" rx="5" fill="#d9a06c"/>
  <circle cx="38" cy="36" r="5" fill="url(#sk)"/><circle cx="82" cy="36" r="5" fill="url(#sk)"/>
  <circle cx="60" cy="34" r="21" fill="url(#sk)"/>
  <path d="M39 34 a21 21 0 0 0 42 0 v5 q-3 8 -9 6 l-3-5 -4 6 -5-6 -4 6 -5-6 -3 5 q-6 2 -9-6z" fill="${HAIR}"/>
  <path d="M46 42 q4 4 8 1 M66 43 q4 3 8-1" stroke="#7a5230" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path d="M38 32 a22 22 0 0 1 44 0 v3 q-22 -9 -44 0z" fill="url(#cp)"/>
  <path d="M60 10 v22 M49 13 q-2 10 -2 19 M71 13 q2 10 2 19" stroke="#8f211b" stroke-opacity=".5" stroke-width="1.4" fill="none"/>
  <path d="M38 32 a22 22 0 0 1 44 0" fill="none" stroke="${CAP_D}" stroke-width="3"/>
  <path d="M44 20 q8 -8 20 -9" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round" fill="none"/>
  <rect x="50" y="25" width="20" height="9" rx="4" fill="${CAP_D}"/>
  <rect x="54" y="28" width="12" height="3" rx="1.5" fill="#7a1a15"/>
  <circle cx="60" cy="13" r="4" fill="${CAP_D}"/>
 </g></svg>`;}

const SLIDE_SVG=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 95">${CHAR_DEFS}
 <path d="M6 66 h24 M2 78 h20 M10 54 h16" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/>
 <rect x="30" y="56" width="54" height="16" rx="8" fill="url(#jn)" transform="rotate(-8 57 64)"/>
 <rect x="34" y="72" width="54" height="16" rx="8" fill="${JEAN_D}" transform="rotate(-4 61 80)"/>
 <g transform="rotate(-10 31 60)"><rect x="16" y="50" width="27" height="17" rx="8" fill="#fff"/>
  <rect x="16" y="60" width="27" height="7" rx="3.5" fill="url(#cp)"/></g>
 <rect x="20" y="72" width="27" height="17" rx="8" fill="#fff"/>
 <rect x="20" y="82" width="27" height="7" rx="3.5" fill="url(#cp)"/>
 <g transform="rotate(-38 108 62)">
  <rect x="86" y="32" width="44" height="48" rx="15" fill="url(#hd)"/>
  <rect x="90" y="28" width="38" height="42" rx="12" fill="url(#pk)"/>
  <rect x="96" y="46" width="26" height="16" rx="7" fill="${PACK_D}"/>
 </g>
 <rect x="116" y="52" width="32" height="12" rx="6" fill="url(#hd)" transform="rotate(24 116 58)"/>
 <circle cx="150" cy="72" r="7" fill="url(#sk)"/>
 <circle cx="128" cy="28" r="18" fill="url(#sk)"/>
 <path d="M112 32 q3 10 13 11 l-2-9z" fill="${HAIR}"/>
 <path d="M110 26 a18 18 0 0 1 36 0 v2 q-18 -7 -36 0z" fill="url(#cp)"/>
 <rect x="120" y="19" width="16" height="8" rx="4" fill="${CAP_D}"/>
</svg>`;

function trainSVG(c,d){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 290">
 <defs>
  <linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}"/><stop offset=".6" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient>
  <linearGradient id="s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".32"/><stop offset=".16" stop-color="#fff" stop-opacity=".16"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient>
  <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f86d4"/><stop offset=".5" stop-color="#1e3a6f"/><stop offset="1" stop-color="#0b1630"/></linearGradient>
  <linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a7388"/><stop offset=".5" stop-color="#3a4152"/><stop offset="1" stop-color="#1c2029"/></linearGradient>
  <radialGradient id="l"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffe27a"/><stop offset="1" stop-color="#ffd23e" stop-opacity="0"/></radialGradient>
 </defs>
 <rect x="8" y="8" width="184" height="274" rx="24" fill="url(#b)"/>
 <rect x="8" y="8" width="184" height="274" rx="24" fill="url(#s)"/>
 <rect x="8" y="8" width="184" height="30" rx="14" fill="${d}"/>
 <rect x="60" y="13" width="26" height="9" rx="3" fill="#1c2029" opacity=".55"/><rect x="114" y="13" width="26" height="9" rx="3" fill="#1c2029" opacity=".55"/>
 <rect x="18" y="12" width="164" height="5" rx="2.5" fill="#fff" opacity=".3"/>
 <rect x="18" y="44" width="164" height="100" rx="15" fill="#0b1226"/>
 <rect x="28" y="52" width="70" height="82" rx="9" fill="url(#g)"/>
 <rect x="102" y="52" width="70" height="82" rx="9" fill="url(#g)"/>
 <path d="M30 56 L58 56 L30 112 Z" fill="#fff" opacity=".2"/><path d="M104 56 L124 56 L104 98 Z" fill="#fff" opacity=".14"/>
 <path d="M60 134 q38 -22 80 -50" stroke="#fff" stroke-opacity=".07" stroke-width="10" fill="none"/>
 <rect x="97" y="48" width="6" height="92" fill="#0b1226"/>
 <path d="M44 134 L84 62 M156 134 L120 62" stroke="#222a3a" stroke-width="2.5" stroke-linecap="round"/>
 <rect x="58" y="52" width="84" height="16" rx="4" fill="#05070d"/>
 <text x="100" y="64" font-family="monospace" font-size="11" fill="#ffb25a" text-anchor="middle" font-weight="bold">M-07 ◂ ▸</text>
 <rect x="18" y="150" width="164" height="9" rx="4.5" fill="#fff" opacity=".93"/>
 <rect x="18" y="162" width="164" height="3" rx="1.5" fill="${d}" opacity=".8"/>
 <circle cx="48" cy="188" r="30" fill="url(#l)" opacity=".55"/><circle cx="152" cy="188" r="30" fill="url(#l)" opacity=".55"/>
 <circle cx="48" cy="188" r="18" fill="#e9edf5" stroke="#8d97aa" stroke-width="2"/><circle cx="48" cy="188" r="12" fill="url(#l)"/>
 <circle cx="152" cy="188" r="18" fill="#e9edf5" stroke="#8d97aa" stroke-width="2"/><circle cx="152" cy="188" r="12" fill="url(#l)"/>
 <rect x="70" y="198" width="60" height="22" rx="5" fill="#fff" stroke="${d}" stroke-width="2"/>
 <text x="100" y="214" font-family="Arial" font-size="13" font-weight="bold" fill="${d}" text-anchor="middle">M-07</text>
 <path d="M20 236 h160 M20 242 h160" stroke="${d}" stroke-opacity=".5" stroke-width="2"/>
 <path d="M8 252 h184 v8 q0 22 -22 22 h-140 q-22 0 -22 -22z" fill="url(#m)"/>
 <rect x="84" y="256" width="32" height="16" rx="4" fill="#15181f"/><rect x="90" y="260" width="20" height="3" rx="1.5" fill="#6a7388"/>
 <path d="M20 256 l14 0 M166 256 l14 0" stroke="#ffd23e" stroke-width="4" stroke-dasharray="6 5"/>
 <circle cx="22" cy="24" r="3" fill="#ffd23e"/><circle cx="178" cy="24" r="3" fill="#ffd23e"/>
 <g fill="#fff" opacity=".35"><circle cx="16" cy="60" r="1.6"/><circle cx="16" cy="110" r="1.6"/><circle cx="184" cy="60" r="1.6"/><circle cx="184" cy="110" r="1.6"/></g>
</svg>`;}

const RIDEABLE_TRAIN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 145">
 <defs>
  <linearGradient id="o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6b848"/><stop offset=".6" stop-color="#e8a030"/><stop offset="1" stop-color="#b8701a"/></linearGradient>
  <linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3a22"/><stop offset="1" stop-color="#1a1208"/></linearGradient>
  <radialGradient id="c" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#e8b050"/><stop offset="1" stop-color="#a86a18"/></radialGradient>
 </defs>
 <rect x="10" y="32" width="180" height="94" rx="6" fill="url(#o)"/>
 <path d="M20 38 v82 M32 38 v82 M44 38 v82 M56 38 v82 M68 38 v82 M80 38 v82 M120 38 v82 M132 38 v82 M144 38 v82 M156 38 v82 M168 38 v82 M180 38 v82" stroke="#a8661a" stroke-opacity=".55" stroke-width="3"/>
 <path d="M26 38 v82 M38 38 v82 M50 38 v82 M62 38 v82 M74 38 v82 M126 38 v82 M138 38 v82 M150 38 v82 M162 38 v82 M174 38 v82" stroke="#ffd98a" stroke-opacity=".35" stroke-width="1.5"/>
 <rect x="10" y="20" width="180" height="18" rx="4" fill="url(#t)"/>
 <ellipse cx="55" cy="24" rx="18" ry="6.5" fill="url(#c)"/>
 <ellipse cx="110" cy="22" rx="24" ry="7.5" fill="url(#c)"/>
 <ellipse cx="155" cy="24" rx="16" ry="5.5" fill="url(#c)"/>
 <path d="M44 22 q10 -4 20 0 M96 20 q14 -5 28 0" stroke="#fff" stroke-opacity=".4" stroke-width="1.5" fill="none" stroke-linecap="round"/>
 <rect x="10" y="112" width="180" height="14" rx="4" fill="#7a4a10" opacity=".55"/>
 <path d="M88 100 L100 85 L112 100 M88 114 L100 99 L112 114" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".95"/>
 <rect x="72" y="118" width="56" height="16" rx="4" fill="#c47a20" stroke="#7a4a10" stroke-width="1.5"/>
 <text x="100" y="131" font-family="Arial" font-size="11" font-weight="bold" fill="#fff" text-anchor="middle">CLIMB ⬆</text>
 <g fill="#5a3408" opacity=".7"><circle cx="16" cy="42" r="1.8"/><circle cx="184" cy="42" r="1.8"/><circle cx="16" cy="118" r="1.8"/><circle cx="184" cy="118" r="1.8"/></g>
 <rect x="26" y="128" width="30" height="10" rx="3" fill="#2b2f3a"/><rect x="144" y="128" width="30" height="10" rx="3" fill="#2b2f3a"/>
 <circle cx="20" cy="12" r="3" fill="#ffe27a"/><circle cx="180" cy="12" r="3" fill="#ffe27a"/>
</svg>`;

const stripes=(y0,y1,col,step=34,w=18)=>{let s='';
 for(let x=-30;x<230;x+=step)
  s+=`<polygon points="${x},${y1} ${x+w},${y0} ${x+w+16},${y0} ${x+16},${y1}" fill="${col}"/>`;
 return s;};

const LOW_METAL=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 92">
 <rect x="16" y="30" width="13" height="58" rx="4" fill="#5b6472"/>
 <rect x="171" y="30" width="13" height="58" rx="4" fill="#5b6472"/>
 <rect x="8" y="84" width="30" height="8" rx="4" fill="#454c58"/>
 <rect x="162" y="84" width="30" height="8" rx="4" fill="#454c58"/>
 <clipPath id="b"><rect x="6" y="12" width="188" height="42" rx="9"/></clipPath>
 <rect x="6" y="12" width="188" height="42" rx="9" fill="#f7f3ea"/>
 <g clip-path="url(#b)">${stripes(12,54,'#ff7a1a')}</g>
 <rect x="6" y="12" width="188" height="42" rx="9" fill="none" stroke="#c9c2b2" stroke-width="3"/>
 <circle cx="22" cy="33" r="4" fill="#8a8272"/>
 <circle cx="178" cy="33" r="4" fill="#8a8272"/>
</svg>`;

const LOW_WOOD=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 92">
 <rect x="16" y="26" width="14" height="62" rx="4" fill="#6e4a26"/>
 <rect x="170" y="26" width="14" height="62" rx="4" fill="#6e4a26"/>
 <rect x="8" y="84" width="30" height="8" rx="4" fill="#4e3319"/>
 <rect x="162" y="84" width="30" height="8" rx="4" fill="#4e3319"/>
 <rect x="6" y="12" width="188" height="20" rx="6" fill="#a8703f" stroke="#6e4a26" stroke-width="3"/>
 <rect x="6" y="36" width="188" height="20" rx="6" fill="#b57c47" stroke="#6e4a26" stroke-width="3"/>
 <path d="M20 22 h60 M110 22 h70 M30 46 h80 M130 46 h50" stroke="#8a5a30" stroke-width="3" stroke-linecap="round"/>
 <circle cx="23" cy="22" r="3" fill="#4e3319"/>
 <circle cx="177" cy="22" r="3" fill="#4e3319"/>
 <circle cx="23" cy="46" r="3" fill="#4e3319"/>
 <circle cx="177" cy="46" r="3" fill="#4e3319"/>
</svg>`;

const HIGH_SVG=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 230">
 <rect x="10" y="6" width="12" height="224" rx="5" fill="#5b6472"/>
 <rect x="178" y="6" width="12" height="224" rx="5" fill="#5b6472"/>
 <rect x="4" y="222" width="26" height="8" rx="4" fill="#454c58"/>
 <rect x="170" y="222" width="26" height="8" rx="4" fill="#454c58"/>
 <clipPath id="h"><rect x="2" y="6" width="196" height="62" rx="10"/></clipPath>
 <rect x="2" y="6" width="196" height="62" rx="10" fill="#ffc61a"/>
 <g clip-path="url(#h)">${stripes(6,68,'#2b2f3a',40,20)}</g>
 <rect x="2" y="6" width="196" height="62" rx="10" fill="none" stroke="#2b2f3a" stroke-width="4"/>
 <line x1="72" y1="68" x2="72" y2="86" stroke="#8a8272" stroke-width="4"/>
 <line x1="128" y1="68" x2="128" y2="86" stroke="#8a8272" stroke-width="4"/>
 <rect x="56" y="84" width="88" height="44" rx="9" fill="#fff" stroke="#2b2f3a" stroke-width="3"/>
 <path d="M78 92 l22 15 22-15" fill="none" stroke="#2f6df6" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
 <path d="M84 106 l16 12 16-12" fill="none" stroke="#2f6df6" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

function planeSVG(variant){
  const palettes = [
    {body:'#f4f7fb', accent:'#aab8c8', dark:'#1a2638', band:'#2f6df6'},
    {body:'#ffd868', accent:'#cf9a28', dark:'#6b4a10', band:'#e8483f'},
    {body:'#ee7a86', accent:'#b03a4a', dark:'#3a1018', band:'#fff'}
  ];
  const c = palettes[variant];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 200">
    <defs>
      <linearGradient id="f" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.accent}"/><stop offset=".3" stop-color="${c.body}"/><stop offset=".7" stop-color="${c.body}"/><stop offset="1" stop-color="${c.accent}"/></linearGradient>
      <linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.body}"/><stop offset="1" stop-color="${c.accent}"/></linearGradient>
      <linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a8fd8"/><stop offset=".5" stop-color="${c.dark}"/><stop offset="1" stop-color="#050a14"/></linearGradient>
      <radialGradient id="e" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="${c.body}"/><stop offset="1" stop-color="${c.accent}"/></radialGradient>
      <radialGradient id="n" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    </defs>
    <path d="M78 105 L8 142 L12 164 L78 138 Z" fill="url(#w)"/>
    <path d="M162 105 L232 142 L228 164 L162 138 Z" fill="url(#w)"/>
    <path d="M78 105 L8 142 M162 105 L232 142" stroke="#fff" stroke-opacity=".7" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M60 122 L40 150 M92 112 L72 142 M180 122 L200 150 M148 112 L168 142" stroke="${c.dark}" stroke-opacity=".22" stroke-width="1.5"/>
    <path d="M8 142 L12 164 L22 160 L18 140z" fill="${c.band}"/><path d="M232 142 L228 164 L218 160 L222 140z" fill="${c.band}"/>
    <ellipse cx="120" cy="95" rx="42" ry="82" fill="url(#f)"/>
    <ellipse cx="120" cy="95" rx="42" ry="82" fill="none" stroke="${c.accent}" stroke-width="2"/>
    <path d="M80 112 Q120 126 160 112 V122 Q120 136 80 122 Z" fill="${c.band}" opacity=".9"/>
    <path d="M88 55 Q120 40 152 55 L152 88 Q120 74 88 88 Z" fill="url(#gl)"/>
    <path d="M96 60 L114 56 L96 82 Z" fill="#fff" opacity=".3"/>
    <path d="M120 46 V80" stroke="${c.accent}" stroke-width="2.5"/>
    <path d="M88 55 Q120 40 152 55" fill="none" stroke="${c.accent}" stroke-width="2.5"/>
    <ellipse cx="120" cy="142" rx="26" ry="16" fill="url(#w)"/>
    <ellipse cx="120" cy="146" rx="7" ry="4" fill="${c.dark}"/>
    <path d="M100 22 L120 6 L140 22 L134 42 L106 42 Z" fill="url(#w)"/>
    <path d="M120 8 V40" stroke="${c.band}" stroke-width="4" stroke-linecap="round"/>
    <path d="M30 128 L12 152 L16 160 L32 138 Z" fill="#fff" opacity=".3"/>
    <path d="M210 128 L228 152 L224 160 L208 138 Z" fill="#fff" opacity=".22"/>
    <ellipse cx="52" cy="128" rx="16" ry="26" fill="url(#e)" stroke="${c.accent}" stroke-width="2"/>
    <ellipse cx="52" cy="128" rx="11" ry="19" fill="none" stroke="${c.dark}" stroke-opacity=".5" stroke-width="2"/>
    <ellipse cx="52" cy="128" rx="9" ry="16" fill="${c.dark}"/>
    <ellipse cx="52" cy="128" rx="5" ry="10" fill="#2a4a6f"/><path d="M52 118 V138 M44 128 H60" stroke="#8fb0d8" stroke-opacity=".5" stroke-width="1.5"/>
    <ellipse cx="188" cy="128" rx="16" ry="26" fill="url(#e)" stroke="${c.accent}" stroke-width="2"/>
    <ellipse cx="188" cy="128" rx="11" ry="19" fill="none" stroke="${c.dark}" stroke-opacity=".5" stroke-width="2"/>
    <ellipse cx="188" cy="128" rx="9" ry="16" fill="${c.dark}"/>
    <ellipse cx="188" cy="128" rx="5" ry="10" fill="#2a4a6f"/><path d="M188 118 V138 M180 128 H196" stroke="#8fb0d8" stroke-opacity=".5" stroke-width="1.5"/>
    <g fill="${c.dark}" opacity=".85"><circle cx="100" cy="128" r="3"/><circle cx="106" cy="128" r="3"/><circle cx="134" cy="128" r="3"/><circle cx="140" cy="128" r="3"/></g>
    <circle cx="10" cy="150" r="9" fill="url(#n)" opacity=".7"/><circle cx="10" cy="150" r="4" fill="#ff3030"/>
    <circle cx="230" cy="150" r="9" fill="url(#n)" opacity=".7"/><circle cx="230" cy="150" r="4" fill="#30ff30"/>
    <circle cx="108" cy="166" r="9" fill="url(#n)"/><circle cx="108" cy="166" r="4" fill="#ffe27a"/>
    <circle cx="132" cy="166" r="9" fill="url(#n)"/><circle cx="132" cy="166" r="4" fill="#ffe27a"/>
  </svg>`;
}

const COIN_SVG=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
 <defs><radialGradient id="g" cx="35%" cy="30%" r="80%">
  <stop offset="0" stop-color="#ffe98a"/><stop offset=".55" stop-color="#ffc82e"/><stop offset="1" stop-color="#e09a00"/>
 </radialGradient></defs>
 <circle cx="50" cy="50" r="46" fill="url(#g)" stroke="#b87700" stroke-width="5"/>
 <circle cx="50" cy="50" r="33" fill="none" stroke="#e8a800" stroke-width="4"/>
 <path d="M50 27 l7 15 16 2 -12 11 3 16 -14-8 -14 8 3-16 -12-11 16-2z" fill="#c98200"/>
 <path d="M50 31 l6 12 13 2 -10 9 2 13 -11-6 -11 6 2-13 -10-9 13-2z" fill="#ffdf6b"/>
 <ellipse cx="34" cy="26" rx="12" ry="7" fill="#fff" opacity=".55" transform="rotate(-28 34 26)"/>
</svg>`;

const MAGNET_SVG=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
 <path d="M14 58 a36 36 0 0 0 72 0" fill="none" stroke="#59c2ff" stroke-width="4" stroke-dasharray="6 7" opacity=".85"/>
 <path d="M22 12 h20 v36 a8 8 0 0 0 16 0 V12 h20 v36 a28 28 0 0 1 -56 0z" fill="#e33b3b" stroke="#a32020" stroke-width="4"/>
 <rect x="22" y="10" width="20" height="16" fill="#dfe6ee" stroke="#9aa7b5" stroke-width="3"/>
 <rect x="58" y="10" width="20" height="16" fill="#dfe6ee" stroke="#9aa7b5" stroke-width="3"/>
</svg>`;

const SHOE_SVG=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
 <path d="M52 4 l11 15 h-7 v13 h-8 v-13 h-7z" fill="#39d97c" stroke="#1d9b52" stroke-width="2"/>
 <path d="M14 52 l-11 -6 12 -3 -8 -9 15 3z" fill="#fff" opacity=".95"/>
 <path d="M18 66 q-2 -18 12 -22 l14 -5 q8 10 22 12 l14 3 q10 3 10 12 v6 h-72z" fill="#e8483f" stroke="#b32d26" stroke-width="3"/>
 <path d="M16 72 h74 q6 0 6 7 v3 h-86 v-3 q0 -7 6 -7z" fill="#fff" stroke="#c9cdd6" stroke-width="3"/>
 <path d="M40 48 l8 6 M50 45 l8 6 M60 44 l8 5" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
</svg>`;

const assets={run:[],trains:[],low:[]};
function loadSVG(str){return new Promise((res,rej)=>{
  const img=new Image();
  img.onload=()=>res(img); img.onerror=rej;
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(str);
});}
async function loadAssets(){
  const poses=[
    {lL:-26,lR:24,aL:20,aR:-20,bob:0},{lL:-6,lR:6,aL:5,aR:-5,bob:-5},
    {lL:24,lR:-26,aL:-20,aR:20,bob:0},{lL:6,lR:-6,aL:-5,aR:5,bob:-5}];
  assets.run=await Promise.all(poses.map(p=>loadSVG(charSVG(p))));
  assets.jump=await loadSVG(charSVG({lL:38,lR:-38,aL:150,aR:-150,bob:-4}));
  assets.slide=await loadSVG(SLIDE_SVG);
  const cols=[['#e74c3c','#a93226'],['#3498db','#21618c'],['#f39c12','#b9770e'],
              ['#2ecc71','#1e8449'],['#9b59b6','#6c3483']];
  assets.trains=await Promise.all(cols.map(c=>loadSVG(trainSVG(c[0],c[1]))));
  assets.trainCols=cols;
  assets.rideableTrain=await loadSVG(RIDEABLE_TRAIN_SVG);
  assets.low=await Promise.all([loadSVG(LOW_METAL),loadSVG(LOW_WOOD)]);
  assets.high=await loadSVG(HIGH_SVG);
  assets.planes=await Promise.all([0,1,2].map(v=>loadSVG(planeSVG(v))));
  assets.coin=await loadSVG(COIN_SVG);
  assets.magnet=await loadSVG(MAGNET_SVG);
  assets.shoe=await loadSVG(SHOE_SVG);
}
