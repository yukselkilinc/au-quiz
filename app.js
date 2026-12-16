'use strict';
const $=(s,el=document)=>el.querySelector(s);
const DESKTOP=matchMedia('(hover:hover) and (pointer:fine)').matches;     // mouse, not a phone
const app=$('#app'),loupe=$('#loupe');
const BY=Object.fromEntries(STATES.map(s=>[s.a,s]));
const CITY=Object.fromEntries(CITIES.map(c=>[c.n,c]));
const QSET=STATES.filter(s=>s.quiz);                       // the 11 places that have a flag
const store={get(k,d){try{return JSON.parse(localStorage.getItem('aq.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('aq.'+k,JSON.stringify(v))}catch{}}};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- pictures ---------- */
const flagFile=s=>s.flag?`flags/${s.flag}.webp`:'flags/AU.svg';          // Jervis Bay Territory flies the national flag
const plateFile=s=>`plates/${s.a}.webp`;
const PICS={ready:0,total:STATES.length*2,keep:[]};
const load=url=>new Promise(done=>{const i=new Image();i.onload=i.onerror=()=>done(i);i.src=url});
async function warm(){
  let n=0;const urls=STATES.flatMap(s=>[flagFile(s),plateFile(s)]);
  await Promise.all(Array.from({length:6},async()=>{while(n<urls.length){PICS.keep.push(await load(urls[n++]));PICS.ready++;progress()}}));
}
function progress(){const el=$('#dl');if(el)el.textContent=PICS.ready<PICS.total?`Loading pictures ${PICS.ready}/${PICS.total}…`:''}

const nickText=s=>s.nicks.map(([n,t])=>t==='historic'?`${n} (historic)`:n).join(' · ');
const SINCE={state:'State since',territory:'Territory since',external:'Australian since'};
const KIND_NAME={state:'State',territory:'Internal territory',external:'External territory'};
const flag=(s,secret)=>`<img class="flag" data-zoom="${s.a}" data-kind="flag"${secret?' data-secret="1"':''} src="${flagFile(s)}" alt="${secret?'Mystery flag':s.n+' flag'}" draggable="false">`;
const plate=s=>`<img class="plate" data-zoom="${s.a}" data-kind="plate" src="${plateFile(s)}" alt="${s.n} licence plate" draggable="false">`;
const capLine=s=>`Capital <b>${s.cap}</b>${s.cap_note?` (${s.cap_note})`:''} · ${SINCE[s.kind]} <b>${s.since}</b>`;
const card=s=>`<section class="card"><div class="art">${flag(s)}${plate(s)}</div>
<h2>${s.n}<span class="abbr">${s.a}</span><span class="nick">${nickText(s)}</span></h2>
<p class="facts">${capLine(s)}<span>${s.how}</span></p></section>`;
const row=(s,extra='',cls='',tag='div')=>`<${tag} class="row ${cls}" data-a="${s.a}"><span class="art">${flag(s)}${plate(s)}</span>
<span class="info"><b>${s.n}</b><span class="abbr">${s.a}</span> ${nickText(s)}<br>${capLine(s)}${extra}</span></${tag}>`;

/* tap a flag or plate to see it large */
document.addEventListener('click',e=>{
  if(e.target.closest('#viewer'))return $('#viewer').remove();
  const img=e.target.closest('[data-zoom]');
  if(!img)return;
  const s=BY[img.dataset.zoom],kind=img.dataset.kind,secret=img.dataset.secret;
  const what=secret?'Mystery flag':kind==='flag'?`Flag of ${s.n}`:`${s.n} licence plate`;
  const sub=kind==='flag'?(s.flag?`${KIND_NAME[s.kind]} flag`:'No flag of its own: it uses the Australian national flag'):s.plate.fmt;
  document.body.insertAdjacentHTML('beforeend',`<div id="viewer" role="dialog" aria-label="${what}">
<img class="${kind}" src="${kind==='flag'?flagFile(s):plateFile(s)}" alt="${what}"><b>${secret?'Which one?':s.n}</b><span>${sub}</span>
${kind==='plate'?`<small>Illustration, not a photo.${s.plate.approx?' The exact design is not confirmed.':''}</small>`:''}<em>Tap to close</em></div>`);
});

/* ---------- confetti ---------- */
function confetti(n=90){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const c=$('#confetti'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;
  const P=Array.from({length:n},()=>({x:c.width/2,y:c.height*.55,vx:(Math.random()-.5)*13,vy:-Math.random()*15-4,c:`hsl(${Math.random()*360} 85% 55%)`,r:Math.random()*6}));
  let f=0;cancelAnimationFrame(confetti.id);
  (function step(){x.clearRect(0,0,c.width,c.height);
    if(++f>80)return;
    for(const p of P){p.vy+=.55;p.x+=p.vx;p.y+=p.vy;x.fillStyle=p.c;x.fillRect(p.x,p.y,8,5+p.r*Math.abs(Math.sin(f/5+p.r)))}
    confetti.id=requestAnimationFrame(step)})();
}

/* ---------- map ---------- */
const NS='http://www.w3.org/2000/svg';
const {W:MW,H:MH,se:SE,ext:EXT,lead:LEAD,ref:REF}=LAYOUT;
const [WX,WY,WW,WH]=SE.win,[BX,BY0,BW,BH]=SE.box,K=SE.k;       // SE close-up: window on the main map -> box in the ocean
const mapIn=p=>[BX+(p[0]-WX)*K,BY0+(p[1]-WY)*K];
const inWin=p=>p[0]>=WX&&p[0]<=WX+WW&&p[1]>=WY&&p[1]<=WY+WH;
const INSET=['NSW','ACT','JBT'];
const starPts=(cx,cy,r)=>Array.from({length:10},(_,i)=>{const t=i*Math.PI/5-Math.PI/2,q=i%2?r*.42:r;return `${(cx+q*Math.cos(t)).toFixed(1)},${(cy+q*Math.sin(t)).toFixed(1)}`}).join(' ');
const f1=n=>(+n).toFixed(1);

function cityDot(c,[x,y],big){
  const r=c.kind==='national'?(big?11:9):c.kind==='state'?(big?7:6):(big?6:5);
  return c.kind==='national'
    ?`<polygon class="cd star" data-c="${c.n}" points="${starPts(x,y,r)}"/>`
    :`<circle class="cd ${c.kind==='state'?'cap':'town'}" data-c="${c.n}" cx="${f1(x)}" cy="${f1(y)}" r="${r}"/>`;
}
/* mode: 'state' and 'city' are the two games, 'info' is the static labelled map on the Territories page */
function mapSVG(mode){
  const shapes=list=>list.map(s=>`<path class="st t-${s.kind}" data-a="${s.a}" d="${s.d}"/>`).join('');
  const patterns=mode==='state'?STATES.map(s=>`<pattern id="fl-${s.a}" patternUnits="userSpaceOnUse" x="0" y="0" width="1" height="1"><image href="${flagFile(s)}" x="0" y="0" width="1" height="1" preserveAspectRatio="xMidYMid slice"/></pattern>`).join(''):'';
  const boxes=STATES.filter(s=>s.kind==='external').map(s=>{const [x,y,w,h]=EXT[s.a].box;return `<rect class="xb" x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/>`}).join('');
  const refs=REF.map(r=>{const left=r.at[0]>800;return `<circle class="ref" cx="${r.at[0]}" cy="${r.at[1]}" r="3.4"/><text class="reflbl" x="${r.at[0]+(left?-9:9)}" y="${r.at[1]+5}" text-anchor="${left?'end':'start'}">${r.n}</text>`}).join('');
  let dots='',insetDots='';
  if(mode==='state'){
    dots=STATES.filter(s=>s.a!=='JBT').map(s=>s.a==='ACT'?`<polygon class="cap-dot star" data-a="ACT" points="${starPts(...s.cp,5.5)}"/>`:`<circle class="cap-dot" data-a="${s.a}" cx="${s.cp[0]}" cy="${s.cp[1]}" r="5"/>`).join('');
    insetDots=INSET.filter(a=>a!=='JBT').map(a=>{const p=mapIn(BY[a].cp);return a==='ACT'?`<polygon class="cap-dot star" data-a="ACT" points="${starPts(p[0],p[1],11)}"/>`:`<circle class="cap-dot" data-a="${a}" cx="${f1(p[0])}" cy="${f1(p[1])}" r="6"/>`}).join('');
  }else if(mode==='city'){
    dots=CITIES.map(c=>cityDot(c,c.p,false)).join('');
    insetDots=CITIES.filter(c=>inWin(c.p)).map(c=>cityDot(c,mapIn(c.p),true)).join('');
  }
  const jp=mapIn(BY.JBT.cp);
  const halo=`<circle class="halo" data-a="JBT" cx="${f1(jp[0])}" cy="${f1(jp[1])}" r="11"/>`;
  return `<svg id="${mode==='info'?'infomap':'map'}" viewBox="0 0 ${MW} ${MH}" preserveAspectRatio="xMidYMid meet" aria-label="Map of Australia">
<defs><clipPath id="clipSE"><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}"/></clipPath>${patterns}</defs>
<g id="world"><rect class="ocean" width="${MW}" height="${MH}" rx="18"/>${boxes}
<g class="main">${shapes(STATES)}</g>${refs}<rect class="frame" x="${WX}" y="${WY}" width="${WW}" height="${WH}"/>${dots}<g class="labels"></g>
<g id="inset"><rect class="sea" x="${BX}" y="${BY0}" width="${BW}" height="${BH}" rx="14"/>
<g transform="translate(${BX-WX*K} ${BY0-WY*K}) scale(${K})"><g clip-path="url(#clipSE)">${shapes(INSET.map(a=>BY[a]))}</g></g>
${mode==='state'?halo:''}${insetDots}<rect class="frame" x="${BX}" y="${BY0}" width="${BW}" height="${BH}" rx="14"/>
<text class="inlbl" x="${BX+12}" y="${BY0+BH-12}">Close-up: Canberra &amp; Jervis Bay</text><g class="labels"></g></g></g></svg>`;
}

/* labels */
const lblT=(cls,x,y,t,anchor='middle',key='')=>`<text class="${cls}" data-l="${key}" x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}">${t}</text>`;
function stateLabel(a,full=false){          // -> [main markup, inset markup]
  const s=BY[a],t=full&&s.kind==='external'?s.n:a,cls=s.kind==='external'?'lbl xl':'lbl';
  if(a==='ACT'||a==='JBT'){
    const [lx,ly]=LEAD[a],[sx,sy]=a==='ACT'?s.c:s.cp;
    const m=`<g data-l="${a}"><line class="lead" x1="${f1(sx)}" y1="${f1(sy)}" x2="${f1(lx-24)}" y2="${f1(ly)}"/>${lblT(cls,lx,ly,a)}</g>`;
    const [ix,iy]=mapIn(sx&&a==='ACT'?s.c:s.cp);
    const i=a==='ACT'?lblT('lbl',ix,iy,a,'middle',a):`<g data-l="JBT"><line class="lead" x1="${f1(ix)}" y1="${f1(iy)}" x2="${f1(ix+30)}" y2="${f1(iy+14)}"/>${lblT('lbl',ix+58,iy+14,'JBT','middle')}</g>`;
    return [m,i];
  }
  return [lblT(cls,s.c[0],s.c[1],t,'middle',a),inWin(s.c)?lblT(cls,...mapIn(s.c),t,'middle',a):''];
}
function cityLabel(name){
  const c=CITY[name],[x,y]=c.p,end=x>700;
  const ix=mapIn(c.p);
  return [lblT('clbl',x+(end?-9:9),y-8,name,end?'end':'start',name),inWin(c.p)?lblT('clbl',ix[0]+(ix[0]>BX+BW*.6?-12:12),ix[1]-10,name,ix[0]>BX+BW*.6?'end':'start',name):''];
}

function createMap(host,onPick,mode='state'){
  host.innerHTML=mapSVG(mode);
  const svg=$('#map',host),isState=mode==='state';
  const [mainLabels,insetLabels]=svg.querySelectorAll('.labels');
  // Size each flag pattern to its place's bounding box; "slice" then scales it evenly (no stretching).
  if(isState)svg.querySelectorAll('.main>.st').forEach(e=>{
    const b=e.getBBox(),pt=svg.querySelector(`#fl-${e.dataset.a}`);
    pt.setAttribute('x',b.x);pt.setAttribute('y',b.y);
    for(const n of [pt,pt.firstChild]){n.setAttribute('width',b.width);n.setAttribute('height',b.height)}
  });
  const main=[...svg.querySelectorAll('.main>.st')].filter(e=>BY[e.dataset.a].kind!=='external').reverse();   // top-most first (ACT and Jervis Bay sit on top of NSW)
  const halo=$('.halo',svg),insetEl=$('#inset',svg);
  const lens=document.createElementNS(NS,'svg');lens.innerHTML='<use href="#world"/>';loupe.replaceChildren(lens);
  let locked=false,down=false,current=null,blocked=new Set();

  const toSvg=(cx,cy)=>new DOMPoint(cx,cy).matrixTransform(svg.getScreenCTM().inverse());
  const toScr=(x,y)=>new DOMPoint(x,y).matrixTransform(svg.getScreenCTM());
  const inInset=p=>p.x>=BX&&p.x<=BX+BW&&p.y>=BY0&&p.y<=BY0+BH;
  const inBox=(p,b)=>p.x>=b[0]&&p.x<=b[0]+b[2]&&p.y>=b[1]&&p.y<=b[1]+b[3];
  function hitState(p){
    for(const a in EXT)if(inBox(p,EXT[a].box))return a;
    let q=p;
    if(inInset(p)){
      if(Math.hypot(p.x-+halo.getAttribute('cx'),p.y-+halo.getAttribute('cy'))<=+halo.getAttribute('r'))return 'JBT';
      q=new DOMPoint(WX+(p.x-BX)/K,WY+(p.y-BY0)/K);
    }else if(p.y>MH||p.y<0||p.x<0||p.x>MW)return null;
    return main.find(e=>e.isPointInFill(q))?.dataset.a??null;
  }
  function pickState(cx,cy){
    const direct=hitState(toSvg(cx,cy));
    if(direct)return blocked.has(direct)?null:direct;    // a used place never snaps to a neighbour
    for(let r=4;r<=14;r+=5)for(let i=0;i<12;i++){
      const a=hitState(toSvg(cx+r*Math.cos(i*Math.PI/6),cy+r*Math.sin(i*Math.PI/6)));
      if(a&&!blocked.has(a))return a;
    }
    return null;
  }
  // City game: the nearest city dot (as drawn on screen) wins, if it is close enough to the finger.
  const TOL=DESKTOP?15:24;
  function pickCity(cx,cy){
    const p=toSvg(cx,cy),ins=inInset(p);
    let best=null,bd=TOL;
    for(const c of CITIES){
      const q=ins?(inWin(c.p)?mapIn(c.p):null):c.p;
      if(!q)continue;
      const s=toScr(q[0],q[1]),d=Math.hypot(s.x-cx,s.y-cy);
      if(d<bd){bd=d;best=c.n}
    }
    return best&&blocked.has(best)?null:best;
  }
  const paint=(a,cls,on=true)=>svg.querySelectorAll(`.st[data-a="${a}"],.halo[data-a="${a}"]`).forEach(e=>e.classList.toggle(cls,on));
  const paintC=(n,cls,on=true)=>svg.querySelectorAll(`.cd[data-c="${n}"]`).forEach(e=>e.classList.toggle(cls,on));
  const mark=isState?paint:paintC;
  const unlabel=k=>svg.querySelectorAll(`[data-l="${k}"]`).forEach(e=>e.remove());
  const labelled=k=>!!svg.querySelector(`[data-l="${k}"]`);
  function label(k){
    if(labelled(k))return;
    const [m,i]=isState?stateLabel(k):cityLabel(k);
    mainLabels.insertAdjacentHTML('beforeend',m);insetLabels.insertAdjacentHTML('beforeend',i);
  }
  function select(k){
    if(k===current)return;
    if(current)mark(current,'sel',false);
    if(k)mark(k,'sel');
    current=k;onPick(k);
  }
  function move(e){
    const p=toSvg(e.clientX,e.clientY);
    select(isState?pickState(e.clientX,e.clientY):pickCity(e.clientX,e.clientY));
    if(DESKTOP)return;                       // the mouse pointer is precise enough, no magnifier
    const size=150,span=size/(svg.getScreenCTM().a*1.45);
    lens.setAttribute('viewBox',`${p.x-span/2} ${p.y-span/2} ${span} ${span}`);
    let top=e.clientY-size-44,left=e.clientX-size/2;
    if(top<6){top=Math.max(6,e.clientY-size/2);left=e.clientX+(e.clientX>innerWidth/2?-size-40:40)}
    loupe.style.top=top+'px';loupe.style.left=Math.min(innerWidth-size-6,Math.max(6,left))+'px';
  }
  const end=()=>{down=false;loupe.hidden=true};
  svg.addEventListener('pointerdown',e=>{if(locked||!e.isPrimary)return;e.preventDefault();down=true;svg.setPointerCapture(e.pointerId);loupe.hidden=DESKTOP;move(e)});
  svg.addEventListener('pointermove',e=>{if(down&&e.isPrimary)move(e)});
  svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);
  const clearAll=()=>{
    svg.querySelectorAll('.st,.halo,.cd').forEach(e=>{e.classList.remove('sel','ok','bad','done-ok','done-bad');e.style.fill=''});
    svg.querySelectorAll('.cap-dot').forEach(e=>e.style.display='');
    mainLabels.innerHTML=insetLabels.innerHTML='';
  };
  const showFlag=(a,on)=>{
    svg.querySelectorAll(`.st[data-a="${a}"]`).forEach(e=>e.style.fill=on?`url(#fl-${a})`:'');
    svg.querySelectorAll(`.cap-dot[data-a="${a}"]`).forEach(e=>e.style.display=on?'none':'');
  };
  return {
    // Show places already used: tinted and labelled, and they cannot be picked again.
    // With flags on, a used place shows its flag and loses its capital dot and label.
    setDone(done,flags=false){
      clearAll();blocked=new Set(Object.keys(done));
      for(const [k,ok] of Object.entries(done)){
        if(isState&&flags)showFlag(k,true);
        else{mark(k,ok?'done-ok':'done-bad');label(k)}
      }
      if(current&&blocked.has(current))select(null);
    },
    reveal(target,picked,flags=false){
      locked=true;end();mark(picked,'sel',false);
      mark(target,'done-ok',false);mark(target,'done-bad',false);
      if(isState)showFlag(target,false);
      if(picked!==target){mark(picked,'bad');label(picked)}
      mark(target,'ok');
      if(isState&&flags){showFlag(target,true);unlabel(target)}else label(target);
    },
    reset(){locked=false;current=null;clearAll();blocked=new Set()}
  };
}

/* ---------- screens ---------- */
function screen(cls,html){loupe.hidden=true;$('#viewer')?.remove();document.documentElement.classList.toggle('at-home',cls==='home');app.innerHTML=`<div class="screen ${cls}">${html}</div>`;return app.firstChild}
const GO_IDLE='Slide on the map to pick';
const verdict=(ok,s,button)=>`<div class="verdict ${ok?'':'no'}">${flag(s)}${plate(s)}<div><b>${ok?'Correct!':`That's ${s.n}`}</b>${s.a} · ${s.cap}</div><button>${button}</button></div>`;
const cityVerdict=(ok,c,button)=>`<div class="verdict plain ${ok?'':'no'}"><div><b>${ok?'Correct!':`That's ${c.n}`}</b>${BY[c.st].n}</div><button>${button}</button></div>`;
const cityKind=c=>c.kind==='national'?`National capital, in the ${BY[c.st].n}`:c.kind==='state'?`Capital of ${BY[c.st].n}`:`City in ${BY[c.st].n}`;
const cityCard=(c,shown)=>shown
  ?`<section class="card citycard"><h2>${c.n}<span class="abbr">${c.st}</span></h2><p class="facts"><b>${cityKind(c)}</b><span>${c.note}</span></p></section>`
  :`<section class="card citycard"><p class="ask">Slide on the map to find</p><h2 class="big-name">${c.n}</h2></section>`;

const QUIZ={
  abbr:{title:'Abbreviation',ask:'Which state or territory has this abbreviation?',clue:s=>`<p class="clue-text">${s.a}</p>`},
  flag:{title:'Flag',ask:'Whose flag is this?',clue:s=>flag(s,true)},
  cap:{title:'Capital',ask:'Which state or territory has this capital?',clue:s=>`<p class="clue-text">${s.cap}</p>`}
};
const ICON={
  abbr:'<svg viewBox="0 0 40 32"><rect x="2" y="5" width="36" height="22" rx="4" fill="#012169"/><text x="20" y="21.5" text-anchor="middle" font-family="Overpass,system-ui,sans-serif" font-weight="900" font-size="14" fill="#fff" letter-spacing=".5">NSW</text></svg>',
  flag:'<svg viewBox="0 0 40 32"><path d="M5 2v29" stroke="#5b4a32" stroke-width="3" stroke-linecap="round"/><path d="M7 4q8-4 16 0t15 0v17q-7 4-15 0t-16 0Z" fill="#012169"/><path d="M12 8l1 2.4 2.5.3-1.9 1.7.5 2.5-2.1-1.3-2.1 1.3.5-2.5-1.9-1.7 2.5-.3Z" fill="#fff"/><circle cx="29" cy="9" r="1.3" fill="#fff"/><circle cx="26" cy="14" r="1.3" fill="#fff"/><circle cx="32" cy="14.5" r="1.3" fill="#fff"/></svg>',
  cap:'<svg viewBox="0 0 40 32"><path d="M20 1v4" stroke="#0f6b4c" stroke-width="2"/><path d="M11 17q0-12 9-12t9 12Z" fill="#0f6b4c"/><path d="M8 17h24v4H8Zm2 5h3v6h-3Zm6 0h3v6h-3Zm6 0h3v6h-3Zm5 0h3v6h-3ZM4 28h32v3H4Z" fill="#0f6b4c"/></svg>'
};
const bestKey={state:'state',city:'city'};
function home(){
  const g1=store.get('g1'),g2=store.get('g2'),best=store.get('best',{});
  const standalone=navigator.standalone||matchMedia('(display-mode:standalone)').matches;
  const status=(g,mode,idle,total)=>g?.results?`Resume ${g.i+1}/${g.order.length}`:best[mode]!=null?`Best ${best[mode]}/${total}`:idle;
  const stamp=m=>{const g=store.get('q.'+m);return `<button class="stamp" data-q="${m}">${ICON[m]}<b>${QUIZ[m].title}</b><em>${g?`${g.i+1}/${QSET.length}`:best[m]!=null?`Best ${best[m]}`:'Play'}</em></button>`};
  screen('home',`<div class="menu">
<section class="sign" aria-label="Map games"><h2><i>AU</i>Map Road Trip</h2><div>
<button class="exit" id="m1"><b>State</b><em>${status(g1,'state','Random place',STATES.length)}</em></button>
<button class="exit" id="m2"><b>City</b><em>${status(g2,'city','Random city',CITIES.length)}</em></button></div></section>
<section class="postcard" aria-label="Guess the state or territory"><div><h2>Greetings from…</h2><p>Guess the place from one clue</p>
<div class="stamps">${Object.keys(QUIZ).map(stamp).join('')}</div></div></section>
<div class="foot"><button class="cline" id="mh" aria-label="History of statehood"><i></i>Statehood history<b>›</b></button>
<button class="cline" id="mt" aria-label="Territories"><i></i>Territories<b>›</b></button></div>
<p class="hint" id="dl"></p>${standalone?'':'<p class="hint install">iPhone: in Safari tap Share, then “Add to Home Screen”.</p>'}</div>`);
  progress();fitScene();dragMenu($('.menu'));
  $('#m1').onclick=()=>{const g=store.get('g1');g?.results?play('state',g):newGame('state')};
  $('#m2').onclick=()=>{const g=store.get('g2');g?.results?play('city',g):newGame('city')};
  $('#mh').onclick=history;$('#mt').onclick=territories;
  app.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>quiz(b.dataset.q));
}

/* The menu follows a drag in any direction with growing resistance, like an iOS bounce, then springs back. */
const band=(o,dim)=>Math.sign(o)*(1-1/(Math.abs(o)*.55/dim+1))*dim;
const unband=(o,dim)=>Math.sign(o)*(1/(1-Math.min(.95,Math.abs(o)/dim))-1)*dim/.55;
function dragMenu(menu){
  const safeTop=parseFloat(getComputedStyle(app).paddingTop)+8;
  const range=()=>{const top=menu.offsetTop,bottom=top+menu.offsetHeight;return [Math.min(0,innerHeight-bottom),Math.max(0,safeTop-8-top)]};
  const current=()=>{const [x='0',y='0']=getComputedStyle(menu).translate.replace('none','0px').split(' ');return [parseFloat(x),parseFloat(y)]};
  const put=(x,y)=>menu.style.translate=`${x}px ${y}px`;
  let id=null,start,from,moved=false;
  menu.addEventListener('pointerdown',e=>{
    if(!e.isPrimary)return;
    const [x,y]=current(),[lo,hi]=range(),over=y-Math.min(hi,Math.max(lo,y));
    id=e.pointerId;start=[e.clientX,e.clientY];moved=false;
    from=[unband(x,innerWidth),y-over+unband(over,innerHeight)];
    menu.style.transition='none';put(x,y);
  });
  menu.addEventListener('pointermove',e=>{
    if(e.pointerId!==id)return;
    const dx=e.clientX-start[0],dy=e.clientY-start[1];
    if(!moved&&Math.hypot(dx,dy)<8)return;
    if(!moved){moved=true;menu.setPointerCapture(id)}
    const [lo,hi]=range(),y=from[1]+dy,inside=Math.min(hi,Math.max(lo,y));
    put(band(from[0]+dx,innerWidth),inside+band(y-inside,innerHeight));
  });
  const end=e=>{
    if(e.pointerId!==id)return;
    id=null;
    const [lo,hi]=range(),[,y]=current();
    menu.style.transition='translate .45s cubic-bezier(.2,.8,.2,1)';
    put(0,Math.min(hi,Math.max(lo,y)));
  };
  menu.addEventListener('pointerup',end);menu.addEventListener('pointercancel',end);
  menu.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
}

/* ---------- clue quizzes: abbreviation, flag or capital -> state or territory ---------- */
function options(answer){
  return shuffle([answer,...shuffle(QSET.map(s=>s.a).filter(a=>a!==answer)).slice(0,3)]);
}
const newQuiz=()=>({order:shuffle(QSET.map(s=>s.a)),i:0,score:0,opts:null,wrong:[]});
function quiz(mode,g=store.get('q.'+mode)??newQuiz()){
  const Q=QUIZ[mode],target=BY[g.order[g.i]],last=g.i===g.order.length-1;
  if(!g.opts)g.opts=options(target.a);
  store.set('q.'+mode,g);
  const el=screen('play quiz',`<header><button class="pill" id="back">‹ Home</button><span>${g.i+1} / ${g.order.length}</span><span><button class="pill" id="re" aria-label="Start over">↺</button> <span class="pill" id="score">⭐ ${g.score}</span></span></header>
<div class="bar"><i style="width:${g.i/g.order.length*100}%"></i></div>
<div class="body"><section class="card clue q-${mode}"><p class="ask">${Q.ask}</p>${Q.clue(target)}</section>
<div class="choices">${g.opts.map(a=>`<button class="choice" data-a="${a}"${g.wrong.includes(a)?' disabled':''}>${BY[a].n}</button>`).join('')}</div></div>
<div class="dock"><button class="big" id="go" disabled>Choose one</button></div>`);
  const go=$('#go');let picked=null;
  $('#back').onclick=home;
  $('#re').onclick=()=>{if(confirm('Start this round again?'))quiz(mode,newQuiz())};
  el.querySelectorAll('.choice').forEach(b=>b.onclick=()=>{
    picked=b.dataset.a;
    el.querySelectorAll('.choice').forEach(c=>c.classList.toggle('on',c===b));
    go.disabled=false;go.textContent='Confirm';
  });
  go.onclick=()=>{
    if(!picked)return;
    if(picked!==target.a){
      const b=$(`.choice[data-a="${picked}"]`,el);b.classList.remove('on');b.disabled=true;
      g.wrong.push(picked);store.set('q.'+mode,g);
      picked=null;go.disabled=true;go.textContent='Not quite. Try again';return;
    }
    const first=!g.wrong.length;
    if(first)g.score++;
    const next={...g,i:g.i+1,opts:null,wrong:[]};
    store.set('q.'+mode,last?null:next);
    reveal(target,first,g,last,()=>last?quizResult(mode,next):quiz(mode,next));
    confetti(first?90:40);
  };
}
/* everything about the place, including where it is */
function reveal(s,first,g,last,onward){
  const el=screen('play answer',`<header><button class="pill" id="back">‹ Home</button><span>${first?'✅ Correct!':'👍 Got it'}</span><span class="pill">⭐ ${g.score}</span></header>
${card(s)}<div class="mapwrap"></div><div class="dock"><button class="big" id="next">${last?'Finish':'Next ›'}</button></div>`);
  createMap($('.mapwrap',el),()=>{}).reveal(s.a,s.a);
  $('#back').onclick=home;$('#next').onclick=onward;
}
function quizResult(mode,g){
  const best=store.get('best',{}),record=best[mode]==null||g.score>best[mode],n=QSET.length;
  if(record){best[mode]=g.score;store.set('best',best)}
  screen('',`<header><button class="pill" id="back">‹ Home</button></header><div class="score" style="margin-top:22vh">${g.score}/${n}</div>
<p class="center">${QUIZ[mode].title} round: right on the first try.${record?' New best! 🎉':''}</p><button class="big" id="again">Play again</button>`);
  $('#back').onclick=home;$('#again').onclick=()=>quiz(mode,newQuiz());
  if(g.score>=n*.8)confetti(180);
}

/* ---------- map games: State (left) and City (right), always in random order ---------- */
const GAME={
  state:{key:'g1',ids:()=>STATES.map(s=>s.a),get:id=>BY[id]},
  city:{key:'g2',ids:()=>CITIES.map(c=>c.n),get:id=>CITY[id]}
};
const newGame=(mode,order=shuffle(GAME[mode].ids()),practice=false)=>play(mode,{order,i:0,score:0,streak:0,missed:[],results:{},practice});
function play(mode,g){
  const C=GAME[mode],isState=mode==='state';
  store.set(C.key,g);
  const el=screen('play',`<header><button class="pill" id="back">‹ Home</button><span id="count"></span><span><button class="pill" id="re" aria-label="Start over">↺</button> <span class="pill" id="score"></span></span></header>
<div class="bar"><i></i></div><section class="card"></section>
<div class="tracks"><button class="track" id="track" role="switch"><span>Mark asked</span><i></i></button>${isState?'<button class="track" id="flagsw" role="switch"><span>Show flags</span><i></i></button>':''}</div>
<div class="mapwrap"></div><div class="dock"><button class="big" id="go" disabled></button></div>`);
  let picked=null,target,map,answered=false,track=store.get('track',true),flags=isState&&store.get('flags',false);
  const go=$('#go');
  const showTracked=()=>{if(!answered)map.setDone(track?g.results:{},flags)};
  function ask(){
    target=C.get(g.order[g.i]);picked=null;answered=false;
    $('.card',el).outerHTML=isState?card(target):cityCard(target,false);
    $('.verdict',el)?.remove();
    go.hidden=false;go.disabled=true;go.textContent=GO_IDLE;
    map??=createMap($('.mapwrap',el),k=>{picked=k;go.disabled=!k;go.textContent=k?'Confirm':GO_IDLE},mode);
    map.reset();showTracked();head();
  }
  function head(){
    $('#count').textContent=`${g.i+1} / ${g.order.length}`;
    $('#score').textContent=`⭐ ${g.score}${g.streak>1?`  🔥${g.streak}`:''}`;
    $('.bar i',el).style.width=g.i/g.order.length*100+'%';
  }
  const sw=$('#track');sw.setAttribute('aria-checked',track);
  sw.onclick=()=>{track=!track;store.set('track',track);sw.setAttribute('aria-checked',track);showTracked()};
  if(isState){const fsw=$('#flagsw');fsw.setAttribute('aria-checked',flags);
    fsw.onclick=()=>{flags=!flags;store.set('flags',flags);fsw.setAttribute('aria-checked',flags);showTracked()}}
  $('#back').onclick=home;
  $('#re').onclick=()=>{if(confirm('Start this round again?'))newGame(mode)};
  go.onclick=()=>{
    if(!picked)return;
    const id=isState?target.a:target.n,ok=picked===id,p=C.get(picked),last=g.i===g.order.length-1;
    answered=true;map.reveal(id,picked,flags);
    g.results[id]=ok;
    if(ok){g.score++;g.streak++;confetti(g.streak>4?160:70)}else{g.streak=0;g.missed.push(id)}
    head();
    store.set(C.key,last?null:{...g,i:g.i+1});
    if(!isState)$('.card',el).outerHTML=cityCard(target,true);
    go.hidden=true;
    go.insertAdjacentHTML('afterend',(isState?verdict:cityVerdict)(ok,p,last?'Finish':'Next ›'));
    $('.verdict button',el).onclick=()=>{if(last)return result(mode,g);g.i++;ask()};
  };
  ask();
}
function result(mode,g){
  const isState=mode==='state',C=GAME[mode],n=g.order.length,best=store.get('best',{});
  const record=!g.practice&&(best[mode]==null||g.score>best[mode]);
  if(record){best[mode]=g.score;store.set('best',best)}
  const missed=g.missed.map(id=>isState?row(BY[id],'','no'):`<div class="row no"><span class="info"><b>${id}</b><span class="abbr">${CITY[id].st}</span><br>${cityKind(CITY[id])}</span></div>`).join('');
  screen('list',`<header><button class="pill" id="back">‹ Home</button></header><div class="score">${g.score}/${n}</div>
<p class="center">${g.score===n?'Perfect round! 🏆':record?'New best! 🎉':'Good effort. Keep going!'}</p>
<div class="scroll">${missed?'<p class="sub">Missed</p>'+missed:''}</div>
${missed?'<button class="big alt" id="prac">Practice missed</button>':''}<button class="big" id="again">Play again</button>`);
  $('#back').onclick=home;
  $('#again').onclick=()=>newGame(mode);
  if(missed)$('#prac').onclick=()=>newGame(mode,shuffle([...g.missed]),true);
  if(g.score/n>=.8)confetti(180);
}

/* ---------- statehood history ---------- */
const JOIN_ORDER=['NSW','VIC','QLD','SA','WA','TAS','NT','ACT','NF','JBT','CC','CX'];
function history(){
  const el=screen('info',`<header><button class="pill" id="back">‹ Home</button><span>Statehood history</span><span class="pill" aria-hidden="true" style="visibility:hidden">‹ Home</span></header>
<div class="scroll pages">
<section class="hcard"><h3>Federation, 1 January 1901</h3><p>Six British colonies joined together as the Commonwealth of Australia. They became <b>states</b> on the same day: New South Wales, Victoria, Queensland, South Australia, Western Australia and Tasmania. Land that the Commonwealth later took over became <b>territories</b>.</p></section>
<section class="hcard"><h3>When each one joined</h3><ol class="when">${JOIN_ORDER.map(a=>{const s=BY[a];return `<li><span class="dotk ${s.kind}"></span><b>${s.since}</b><span>${s.n}<em>${KIND_NAME[s.kind]}</em></span></li>`}).join('')}</ol></section>
${JOIN_ORDER.map(a=>{const s=BY[a];return `<section class="hcard"><div class="hhead">${flag(s)}<div><h3>${s.n}</h3><p class="mini">${KIND_NAME[s.kind]} · ${s.since}</p></div></div><p>${s.how}</p>
<ol class="hist">${s.hist.map(([y,t])=>`<li><b>${y}</b><span>${t}</span></li>`).join('')}</ol></section>`}).join('')}
</div>`);
  $('#back',el).onclick=home;
}

/* ---------- territories: internal and external ---------- */
function territories(){
  const el=screen('info',`<header><button class="pill" id="back">‹ Home</button><span>Territories</span><span class="pill" aria-hidden="true" style="visibility:hidden">‹ Home</span></header>
<div class="scroll pages">
<section class="hcard"><div class="tmap">${mapSVG('info')}</div>
<div class="legend"><span><i class="k-state"></i>State</span><span><i class="k-territory"></i>Internal territory</span><span><i class="k-external"></i>External territory</span><span><span class="stark">★</span>National capital</span></div>
<p class="mini">External territories are drawn in boxes, not to scale or position. The close-up shows Canberra and Jervis Bay.</p></section>
<section class="hcard"><h3>Internal territories</h3><p>Part of the Australian mainland, but not states. The <b>Northern Territory</b> and the <b>Australian Capital Territory</b> have their own parliaments. <b>Jervis Bay Territory</b> is a small piece of coast belonging to the national capital, run directly by the federal government.</p></section>
${['NT','ACT','JBT'].map(a=>row(BY[a])).join('')}
<section class="hcard"><h3>External territories</h3><p>Islands outside the mainland that Australia governs. Three of them are inhabited and have flags and plates; the Australian Antarctic Territory and the other uninhabited ones are listed below.</p></section>
${['NF','CX','CC'].map(a=>row(BY[a])).join('')}
<section class="hcard"><h3>Other external territories</h3>${OTHER_TERRITORIES.map(t=>`<div class="oth"><b>${t.n}</b><span class="mini">${t.where} · since ${t.since}</span><p>${t.text}</p></div>`).join('')}</section>
</div>`);
  const svg=$('#infomap',el);
  const [ml,il]=svg.querySelectorAll('.labels');
  for(const s of STATES){const [m,i]=stateLabel(s.a,true);ml.insertAdjacentHTML('beforeend',m);il.insertAdjacentHTML('beforeend',i)}
  const [,i]=cityLabel('Canberra');il.insertAdjacentHTML('beforeend',i);
  const cc=CITY.Canberra,cp=mapIn(cc.p);
  il.insertAdjacentHTML('beforeend',`<polygon class="cd star on" points="${starPts(cp[0],cp[1],11)}"/>`);
  ml.insertAdjacentHTML('beforeend',`<polygon class="cd star on" points="${starPts(cc.p[0],cc.p[1],6)}"/>`);
  $('#back',el).onclick=home;
}

home();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
warm();
