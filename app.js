'use strict';
const $=(s,el=document)=>el.querySelector(s);
const DESKTOP=matchMedia('(hover:hover) and (pointer:fine)').matches;     // mouse, not a phone
const app=$('#app'),loupe=$('#loupe');
const BY=Object.fromEntries(STATES.map(s=>[s.a,s]));
const CITY=Object.fromEntries(CITIES.map(c=>[c.n,c]));
const store={get(k,d){try{return JSON.parse(localStorage.getItem('aq.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('aq.'+k,JSON.stringify(v))}catch{}}};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- pictures ---------- */
const flagFile=s=>s.flag?`flags/${s.flag}.svg`:'flags/AU.svg';             // places without a flag of their own use the national flag
const plateFile=s=>`plates/${s.a}.webp`;
const cityFlagFile=c=>`cityflags/${c.flag}`;
const PICS={ready:0,total:0,keep:[]};
const load=url=>new Promise(done=>{const i=new Image();i.onload=i.onerror=()=>done(i);i.src=url});
async function warm(){
  const urls=[...STATES.flatMap(s=>[flagFile(s),...(s.plate?[plateFile(s)]:[])]),...CITIES.filter(c=>c.flag).map(cityFlagFile)];
  PICS.total=urls.length;let n=0;
  await Promise.all(Array.from({length:6},async()=>{while(n<urls.length){PICS.keep.push(await load(urls[n++]));PICS.ready++;progress()}}));
}
function progress(){const el=$('#dl');if(el)el.textContent=PICS.ready<PICS.total?`Loading pictures ${PICS.ready}/${PICS.total}…`:''}

// Official names as tags; former official ones, then informal ones, each on a quieter line.
const nickHTML=s=>{
  const of=tag=>s.nicks.filter(n=>(n[1]||'')===tag).map(n=>n[0]);
  const line=(label,names)=>names.length?`<span class="was">${label} ${names.map(n=>`<span>${n.replace(/^The /,'')}</span>`).join(', ')}</span>`:'';
  const now=of('').map(n=>`<span>${n}</span>`).join('');
  return (now?`<span class="nicks">${now}</span>`:'')+line('Formerly',of('historic'))+line('Informal:',of('informal'));
};
const SINCE={state:'State since',territory:'Territory since',external:'Australian since'};
const KIND_NAME={state:'State',territory:'Internal territory',external:'External territory'};
const kindName=s=>s.kindname||KIND_NAME[s.kind];
const fmtPop=n=>n>=1e6?`${(n/1e6).toFixed(2)} million`:n>=10000?(Math.round(n/1000)*1000).toLocaleString('en-AU'):n.toLocaleString('en-AU');
const popLine=s=>s.pop?`Population <b>${fmtPop(s.pop)}</b> (${s.popnote})`:s.popnote;
const flag=(s,secret)=>`<img class="flag" data-zoom="${s.a}" data-kind="flag"${secret?' data-secret="1"':''} src="${flagFile(s)}" alt="${secret?'Mystery flag':s.n+' flag'}" draggable="false">`;
const plate=s=>s.plate?`<img class="plate" data-zoom="${s.a}" data-kind="plate" src="${plateFile(s)}" alt="${s.n} licence plate" draggable="false">`:'';
const capLine=s=>[s.cap?`Capital <b>${s.cap}</b>${s.cap_note?` (${s.cap_note})`:''}`:'',`${s.sincelabel||SINCE[s.kind]} <b>${s.since}</b>`].filter(Boolean).join(' · ');
// The long text and the population only appear once the answer is confirmed (full = true).
const card=(s,full)=>`<section class="card"><div class="art">${flag(s)}${plate(s)}</div>
<h2>${s.n}<span class="abbr">${s.a}</span></h2>${nickHTML(s)}
<p class="facts">${capLine(s)}${full?`<span>${s.how}</span><span class="pop">${popLine(s)}</span>`:''}</p></section>`;
const row=(s,extra='',cls='',tag='div')=>`<${tag} class="row ${cls}" data-a="${s.a}"><span class="art">${flag(s)}${plate(s)}</span>
<span class="info"><b>${s.n}</b><span class="abbr">${s.a}</span>${nickHTML(s)}${capLine(s)}<br>${s.how}<br>${popLine(s)}${extra}</span></${tag}>`;

/* tap a flag or plate to see it large */
document.addEventListener('click',e=>{
  if(e.target.closest('#viewer'))return $('#viewer').remove();
  const img=e.target.closest('[data-zoom]');
  if(!img)return;
  let html;
  if(img.dataset.zoom.startsWith('city:')){
    const c=CITY[img.dataset.zoom.slice(5)];
    html=`<img class="flag" src="${cityFlagFile(c)}" alt="Flag of ${c.n}"><b>${c.n}</b><span>City flag</span>`;
  }else{
    const s=BY[img.dataset.zoom],kind=img.dataset.kind,secret=img.dataset.secret;
    const sub=kind==='flag'?(s.flag?`${kindName(s)} flag`:'No flag of its own: it uses the Australian national flag'):s.plate.fmt;
    html=`<img class="${kind}" src="${kind==='flag'?flagFile(s):plateFile(s)}" alt=""><b>${secret?'Which one?':s.n}</b><span>${sub}</span>
${kind==='plate'&&s.plate.illus?`<small>Drawn to match the ACT design, not a photo.</small>`:''}`;
  }
  document.body.insertAdjacentHTML('beforeend',`<div id="viewer" role="dialog">${html}<em>Tap to close</em></div>`);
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
const {W:MW,H:MH,insets:INS,ext:EXT,lead:LEAD,ext2:X2}=LAYOUT;
const EXT2=X2.boxes;
const ENTS_IN={SE:['NSW','ACT','JBT'],SEQ:['QLD','NSW']};
const insetsFor=mode=>mode==='city'?['SE','SEQ']:mode==='state'||mode==='info'?['SE']:[];
const mapIn=(id,p)=>{const {win:[wx,wy],box:[bx,by],k}=INS[id];return [bx+(p[0]-wx)*k,by+(p[1]-wy)*k]};
const inWin=(id,p)=>{const [wx,wy,ww,wh]=INS[id].win;return p[0]>=wx&&p[0]<=wx+ww&&p[1]>=wy&&p[1]<=wy+wh};
const isExt=s=>s.kind==='external';
const EXTS=STATES.filter(isExt),MAINS=STATES.filter(s=>!isExt(s));
const SHORT={CX:'Christmas Island',CC:'Cocos (Keeling) Is.',NF:'Norfolk Island',LHI:'Lord Howe Island',HIMI:'Heard & McDonald Is.',ACI:'Ashmore & Cartier Is.',CSI:'Coral Sea Islands',AAT:'Australian Antarctic Territory'};
// Where the emblem sits on each flag (x, y, radius as fractions of the flag's width and height; flags are 2:1). Used for the round badges.
const EMB={NSW:[.75,.5,.25],VIC:[.75,.47,.36],QLD:[.75,.5,.23],SA:[.75,.5,.23],WA:[.75,.5,.23],TAS:[.75,.5,.22],NT:[.667,.5,.27],ACT:[.667,.5,.38],NF:[.5,.5,.45],CX:[.5,.5,.21],CC:[.174,.285,.22],AU:[.75,.5,.4]};
const starPts=(cx,cy,r)=>Array.from({length:10},(_,i)=>{const t=i*Math.PI/5-Math.PI/2,q=i%2?r*.42:r;return `${(cx+q*Math.cos(t)).toFixed(1)},${(cy+q*Math.sin(t)).toFixed(1)}`}).join(' ');
const f1=n=>(+n).toFixed(1);

function cityDot(c,[x,y],big){
  const r=c.kind==='national'?(big?11:9):c.kind==='state'?(big?7:6):(big?6:5);
  return c.kind==='national'
    ?`<polygon class="cd star" data-c="${c.n}" points="${starPts(x,y,r)}"/>`
    :`<circle class="cd ${c.kind==='state'?'cap':'town'}" data-c="${c.n}" cx="${f1(x)}" cy="${f1(y)}" r="${r}"/>`;
}
const cityHalo=([x,y],c)=>`<circle class="csel" data-c="${c.n}" cx="${f1(x)}" cy="${f1(y)}" r="30"/>`;
/* mode: 'state', 'city' and 'ext' are the three games, 'info' is the static labelled map on the Territories page */
function mapSVG(mode){
  const ins=insetsFor(mode),showExt=mode==='ext'||mode==='info',E2=mode==='ext',EB=E2?EXT2:EXT;
  const drawn=showExt?STATES:MAINS;
  const ctx=s=>mode==='ext'&&!isExt(s);
  const shape=s=>`<path id="sh-${s.a}" class="st t-${s.kind}${ctx(s)?' ctx':''}"${ctx(s)?'':` data-a="${s.a}"`} d="${E2&&isExt(s)?s.d2:s.d}"/>`;
  const insetShape=a=>`<path class="st t-${BY[a].kind}" data-a="${a}" d="${BY[a].d}"/>`;
  const boxes=showExt?EXTS.map(s=>{const [x,y,w,h]=EB[s.a].box;return `<rect class="xb" data-a="${s.a}" x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/>`}).join(''):'';
  const clips=(mode==='state'||mode==='ext'?drawn.filter(s=>!ctx(s)).map(s=>`<clipPath id="cp-${s.a}"><use href="#sh-${s.a}"/></clipPath>`).join(''):'')+(E2?EXTS.map(s=>{const [x,y,w,h]=EXT2[s.a].box;return `<clipPath id="cpb-${s.a}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/></clipPath>`}).join(''):'');
  const lines=E2?`<g class="elines">${X2.lines.map(l=>`<line class="eline" x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}"/><text class="ekm" transform="translate(${l.tx} ${l.ty}) rotate(${l.ang})" y="-8" text-anchor="middle">≈ ${l.km.toLocaleString('en-US')} km</text>`).join('')}</g>`:'';
  let dots='',insetDots='',halos='';
  if(mode==='state'){
    dots=MAINS.filter(s=>s.a!=='JBT').map(s=>s.a==='ACT'?`<polygon class="cap-dot star" data-a="ACT" points="${starPts(...s.cp,5.5)}"/>`:`<circle class="cap-dot" data-a="${s.a}" cx="${s.cp[0]}" cy="${s.cp[1]}" r="5"/>`).join('');
    insetDots=['ACT','NSW'].map(a=>{const p=mapIn('SE',BY[a].cp);return a==='ACT'?`<polygon class="cap-dot star" data-a="ACT" points="${starPts(p[0],p[1],11)}"/>`:`<circle class="cap-dot" data-a="${a}" cx="${f1(p[0])}" cy="${f1(p[1])}" r="6"/>`}).join('');
    const jp=mapIn('SE',BY.JBT.cp);halos=`<circle class="halo" data-a="JBT" cx="${f1(jp[0])}" cy="${f1(jp[1])}" r="11"/>`;
  }else if(mode==='ext'){
    dots=EXTS.filter(s=>E2?s.cp2:s.cp).map(s=>`<circle class="cap-dot" data-a="${s.a}" cx="${(E2?s.cp2:s.cp)[0]}" cy="${(E2?s.cp2:s.cp)[1]}" r="5"/>`).join('');
  }else if(mode==='city'){
    dots=CITIES.map(c=>cityHalo(c.p,c)).join('')+CITIES.map(c=>cityDot(c,c.p,false)).join('');
    insetDots=ins.map(id=>CITIES.filter(c=>inWin(id,c.p)).map(c=>cityHalo(mapIn(id,c.p),c)+cityDot(c,mapIn(id,c.p),true)).join('')).join('');
  }
  const insetsSvg=ins.map(id=>{
    const {win:[wx,wy,ww,wh],box:[bx,by,bw,bh],k}=INS[id];
    return `<clipPath id="clip-${id}"><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}"/></clipPath>
<rect class="frame" x="${wx}" y="${wy}" width="${ww}" height="${wh}"/>
<g id="inset-${id}"><rect class="sea" x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="14"/>
<g transform="translate(${bx-wx*k} ${by-wy*k}) scale(${k})"><g clip-path="url(#clip-${id})">${ENTS_IN[id].map(insetShape).join('')}<g class="iflags"></g></g></g>
<rect class="frame" x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="14"/></g>`}).join('');
  return `<svg id="${mode==='info'?'infomap':'map'}" viewBox="0 0 ${MW} ${MH}" preserveAspectRatio="xMidYMid meet" aria-label="Map of Australia">
<defs>${clips}</defs>
<g id="world"><rect class="ocean" width="${MW}" height="${MH}" rx="18"/>${boxes}<g id="bflags"></g>
${lines}<g class="main">${E2?`<g class="ctxg" transform="translate(${X2.main.tx} ${X2.main.ty}) scale(${X2.main.k})">${drawn.filter(ctx).map(shape).join('')}</g>${drawn.filter(s=>!ctx(s)).map(shape).join('')}`:drawn.map(shape).join('')}</g><g id="flags"></g>${dots}<g class="labels"></g>
${insetsSvg}${halos}${insetDots}<g class="ilabels"></g></g></svg>`;
}

/* labels */
const lblT=(cls,x,y,t,anchor='middle',key='')=>`<text class="${cls}" data-l="${key}" x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}">${t}</text>`;
function stateLabel(a,full=false,e2=false){          // -> [markup on the main map, markup over the close-up]
  const s=BY[a];
  if(a==='ACT'||a==='JBT'){
    const [lx,ly]=LEAD[a],[sx,sy]=a==='ACT'?s.c:s.cp;
    const m=`<g data-l="${a}"><line class="lead" x1="${f1(sx)}" y1="${f1(sy)}" x2="${f1(lx-24)}" y2="${f1(ly)}"/>${lblT('lbl',lx,ly,a)}</g>`;
    const [ix,iy]=mapIn('SE',a==='ACT'?s.c:s.cp);
    const i=a==='ACT'?lblT('lbl',ix,iy+22,a,'middle',a):`<g data-l="JBT"><line class="lead" x1="${f1(ix)}" y1="${f1(iy)}" x2="${f1(ix+30)}" y2="${f1(iy+14)}"/>${lblT('lbl',ix+58,iy+14,'JBT','middle')}</g>`;
    return [m,i];
  }
  if(isExt(s)){
    const t=full?(SHORT[a]||s.n):a;
    const c=e2?s.c2:s.c;return [lblT(full?'lbl xl xs':'lbl xl',c[0],c[1],t,'middle',a),''];
  }
  return [lblT('lbl',s.c[0],s.c[1],a,'middle',a),inWin('SE',s.c)?lblT('lbl',...mapIn('SE',s.c),a,'middle',a):''];
}
function cityLabel(name){
  const c=CITY[name],[x,y]=c.p,end=x>700;
  let ins='';
  for(const id of ['SE','SEQ'])if(inWin(id,c.p)){
    const [ix,iy]=mapIn(id,c.p),[bx,,bw]=INS[id].box,left=ix>bx+bw*.55;
    ins+=lblT('clbl',ix+(left?-12:12),iy-10,name,left?'end':'start',name);
  }
  return [ins?'':lblT('clbl',x+(end?-9:9),y-8,name,end?'end':'start',name),ins];   // cities with a close-up are labelled there only
}

function createMap(host,onPick,mode='state'){
  host.innerHTML=mapSVG(mode);
  const svg=$('#map',host),isCity=mode==='city',isExtMode=mode==='ext';
  const mainLabels=$('.labels',svg),insetLabels=$('.ilabels',svg);
  const insets=insetsFor(mode).map(id=>({id,...INS[id]}));
  // "Show flags": every place is filled edge to edge with its flag, cut to the border (nothing spills out, no land left uncovered).
  // The flag is scaled just enough to cover the shape and slid so its emblem sits as near the middle as that allows.
  (function buildFlags(){
    let m='',im='',bm='';
    for(const s of (isExtMode?EXTS:MAINS)){
      const [ex,ey]=EMB[s.flag||'AU'];
      if(isExtMode){          // Ext. Territory game: the flag fills the dashed box behind the island, the island is drawn on top of it
        const [bx,by,bw,bh]=EXT2[s.a].box,fh=Math.max(bh,bw/2),fw=2*fh;
        const x=Math.min(bx,Math.max(bx+bw-fw,bx+bw/2-ex*fw)),y=Math.min(by,Math.max(by+bh-fh,by+bh/2-ey*fh));
        bm+=`<g class="fo" data-a="${s.a}" clip-path="url(#cpb-${s.a})"><image href="${flagFile(s)}" x="${f1(x)}" y="${f1(y)}" width="${f1(fw)}" height="${f1(fh)}" preserveAspectRatio="none"/></g>`;
        continue;
      }
      const el=svg.querySelector(`.main>.st[data-a="${s.a}"]`),b=el.getBBox();
      const fh=Math.max(b.height,b.width/2),fw=2*fh;
      const [tx,ty]=(isExt(s)||s.a==='ACT'||s.a==='JBT')?[b.x+b.width/2,b.y+b.height/2]:s.c;
      let x=Math.min(b.x,Math.max(b.x+b.width-fw,tx-ex*fw)),y=Math.min(b.y,Math.max(b.y+b.height-fh,ty-ey*fh)),under='';
      let FW=fw,FH=fh;
      if(s.a==='NSW'){FH=Math.max(b.height,b.width)*1.04;FW=2*FH;x=b.x+b.width-FW;y=b.y+(b.height-FH)/2;}   // jack hidden off the left edge
      else if(s.a==='VIC'){FH=b.height*1.05;FW=2*FH;x=b.x-.5*FW-14;y=b.y+(b.height-FH)/2;
        under=`<rect x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.width)}" height="${f1(b.height)}" fill="#012169"/>`;}
      else if(s.a==='SA'){FH=fh*1.3;FW=2*FH;x=b.x+b.width-FW;y=Math.min(b.y,Math.max(b.y+b.height-FH,ty-ey*FH-50));}
      const g=`<g class="fo" data-a="${s.a}" clip-path="url(#cp-${s.a})">${under}<image href="${flagFile(s)}" x="${f1(x)}" y="${f1(y)}" width="${f1(FW)}" height="${f1(FH)}" preserveAspectRatio="none"/></g>`;
      m+=g;
      if(s.a==='ACT'||s.a==='JBT'||s.a==='NSW')im+=g;      // also over the close-up
    }
    $('#flags',svg).innerHTML=m;const bf=$('#bflags',svg);if(bf)bf.innerHTML=bm;
    const ic=$('.iflags',svg);if(ic)ic.innerHTML=im;
  })();
  const main=[...svg.querySelectorAll('.main>.st[data-a]')].filter(e=>!isExt(BY[e.dataset.a])).reverse();   // top-most first (ACT and Jervis Bay sit on top of NSW)
  const halo=$('.halo',svg);
  const lens=document.createElementNS(NS,'svg');lens.innerHTML='<use href="#world"/>';loupe.replaceChildren(lens);
  let locked=false,down=false,current=null,blocked=new Set();

  const toSvg=(cx,cy)=>new DOMPoint(cx,cy).matrixTransform(svg.getScreenCTM().inverse());
  const toScr=(x,y)=>new DOMPoint(x,y).matrixTransform(svg.getScreenCTM());
  const insetAt=p=>insets.find(i=>p.x>=i.box[0]&&p.x<=i.box[0]+i.box[2]&&p.y>=i.box[1]&&p.y<=i.box[1]+i.box[3]);
  const inBox=(p,b)=>p.x>=b[0]&&p.x<=b[0]+b[2]&&p.y>=b[1]&&p.y<=b[1]+b[3];
  function hitState(p){
    if(isExtMode){for(const a in EXT2)if(inBox(p,EXT2[a].box))return a;return null}
    const ins=insetAt(p);let q=p;
    if(ins){
      if(halo&&Math.hypot(p.x-+halo.getAttribute('cx'),p.y-+halo.getAttribute('cy'))<=+halo.getAttribute('r'))return 'JBT';
      q=new DOMPoint(ins.win[0]+(p.x-ins.box[0])/ins.k,ins.win[1]+(p.y-ins.box[1])/ins.k);
    }else if(p.y>MH||p.y<0||p.x<0||p.x>MW)return null;
    return main.find(e=>e.isPointInFill(q))?.dataset.a??null;
  }
  function pickState(cx,cy){
    const direct=hitState(toSvg(cx,cy));
    if(direct)return blocked.has(direct)?null:direct;    // a used place never snaps to a neighbour
    if(isExtMode)return null;
    for(let r=4;r<=14;r+=5)for(let i=0;i<12;i++){
      const a=hitState(toSvg(cx+r*Math.cos(i*Math.PI/6),cy+r*Math.sin(i*Math.PI/6)));
      if(a&&!blocked.has(a))return a;
    }
    return null;
  }
  // City game: the nearest city dot (as drawn on screen) wins, if it is close enough to the finger.
  const TOL=DESKTOP?15:24;
  function pickCity(cx,cy){
    const ins=insetAt(toSvg(cx,cy));
    let best=null,bd=TOL;
    for(const c of CITIES){
      let q=c.p;
      if(ins){if(!inWin(ins.id,c.p))continue;q=mapIn(ins.id,c.p)}
      const s=toScr(q[0],q[1]),d=Math.hypot(s.x-cx,s.y-cy);
      if(d<bd){bd=d;best=c.n}
    }
    return best&&blocked.has(best)?null:best;
  }
  const paint=(a,cls,on=true)=>svg.querySelectorAll(`.st[data-a="${a}"],.halo[data-a="${a}"],.xb[data-a="${a}"]`).forEach(e=>e.classList.toggle(cls,on));
  const paintC=(n,cls,on=true)=>svg.querySelectorAll(`.cd[data-c="${n}"],.csel[data-c="${n}"]`).forEach(e=>e.classList.toggle(cls,on));
  const mark=isCity?paintC:paint;
  const unlabel=k=>svg.querySelectorAll(`[data-l="${k}"]`).forEach(e=>e.remove());
  const labelled=k=>!!svg.querySelector(`[data-l="${k}"]`);
  function label(k){
    if(labelled(k))return;
    const [m,i]=isCity?cityLabel(k):stateLabel(k,false,isExtMode);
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
    select(isCity?pickCity(e.clientX,e.clientY):pickState(e.clientX,e.clientY));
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
    svg.querySelectorAll('.st,.halo,.cd,.csel,.xb').forEach(e=>e.classList.remove('sel','ok','bad','done-ok','done-bad'));
    svg.querySelectorAll('.fo').forEach(e=>e.style.display='');
    svg.querySelectorAll('.cap-dot').forEach(e=>e.style.display='');
    mainLabels.innerHTML=insetLabels.innerHTML='';
  };
  const showFlag=(a,on)=>{
    svg.querySelectorAll(`.fo[data-a="${a}"]`).forEach(e=>e.style.display=on?'inline':'');
    svg.querySelectorAll(`.cap-dot[data-a="${a}"]`).forEach(e=>e.style.display=on?'none':'');
  };
  return {
    // Show places already used: tinted and labelled, and they cannot be picked again.
    // With flags on, a used place shows its flag (or emblem) and loses its capital dot and label.
    setDone(done,flags=false){
      clearAll();blocked=new Set(Object.keys(done));svg.classList.toggle('flagson',flags);
      for(const [k,ok] of Object.entries(done)){
        mark(k,ok?'done-ok':'done-bad');
        if(!isCity&&flags)showFlag(k,true);else label(k);
      }
      if(current&&blocked.has(current))select(null);
      else if(current)mark(current,'sel');      // clearAll wiped the highlight, so put it back
    },
    reveal(target,picked,flags=false){
      locked=true;end();mark(picked,'sel',false);
      mark(target,'done-ok',false);mark(target,'done-bad',false);
      if(!isCity)showFlag(target,false);
      if(picked!==target){mark(picked,'bad');label(picked)}
      mark(target,'ok');
      if(!isCity&&flags){showFlag(target,true);unlabel(target)}else label(target);
    },
    reset(){locked=false;current=null;clearAll();blocked=new Set()}
  };
}

/* ---------- screens ---------- */
function screen(cls,html){loupe.hidden=true;$('#viewer')?.remove();document.documentElement.classList.toggle('at-home',cls==='home');app.innerHTML=`<div class="screen ${cls}">${html}</div>`;return app.firstChild}
const GO_IDLE='Slide on the map to pick';
const verdict=(ok,s,button)=>`<div class="verdict ${s.plate?'':'plain'} ${ok?'':'no'}">${flag(s)}${plate(s)}<div><b>${ok?'Correct!':`That's ${s.n}`}</b>${s.a}${s.cap?' · '+s.cap:''}</div><button>${button}</button></div>`;
const cityVerdict=(ok,c,button)=>`<div class="verdict plain ${ok?'':'no'}"><div><b>${ok?'Correct!':`That's ${c.n}`}</b>${BY[c.st].n}</div><button>${button}</button></div>`;
const cityKind=c=>c.kind==='national'?`National capital, in the ${BY[c.st].n}`:c.kind==='state'?`Capital of ${BY[c.st].n}`:`City in ${BY[c.st].n}`;
const cityCard=(c,shown)=>shown
  ?`<section class="card citycard${c.flag?' has-flag':''}">${c.flag?`<img class="cflag" data-zoom="city:${c.n}" src="${cityFlagFile(c)}" alt="Flag of ${c.n}" draggable="false">`:''}<div class="ctext"><h2>${c.n}<span class="abbr">${c.st}</span></h2><p class="facts"><b>${cityKind(c)}</b><span>${c.note}</span><span class="pop">${popLine(c)}</span></p></div></section>`
  :`<section class="card citycard${c.flag?' has-flag':''}">${c.flag?`<img class="cflag" data-zoom="city:${c.n}" src="${cityFlagFile(c)}" alt="Flag of ${c.n}" draggable="false">`:''}<div class="ctext"><p class="ask">Slide on the map to find</p><h2 class="big-name">${c.n}</h2><p class="facts"><span class="pop">${popLine(c)}</span></p></div></section>`;

const NSET=MAINS.filter(s=>s.quiz),QSET=STATES.filter(s=>s.quiz);          // nickname quiz: 8 states and territories; flag and capital: the 11 with a flag
const MODE_SET={nick:NSET,flag:QSET,cap:QSET};
const QUIZ={
  nick:{title:'Nickname',ask:'Which state or territory has this nickname?',clue:(s,g)=>`<p class="clue-text">${g.clue}</p>`},
  flag:{title:'Flag',ask:'Whose flag is this?',clue:s=>flag(s,true)},
  cap:{title:'Capital',ask:'Which state or territory has this capital?',clue:s=>`<p class="clue-text">${s.cap}</p>`}
};
const ICON={
  nick:'<svg viewBox="0 0 40 32"><path d="M4 3h32a3 3 0 0 1 3 3v15a3 3 0 0 1-3 3H18l-9 7v-7H4a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z" fill="#c8323c"/><path d="m20 6 2.3 5 5.5.6-4.1 3.7 1.2 5.4-4.9-2.8-4.9 2.8 1.2-5.4-4.1-3.7 5.5-.6Z" fill="#fff"/></svg>',
  flag:'<svg viewBox="0 0 40 32"><path d="M5 2v29" stroke="#5b4a32" stroke-width="3" stroke-linecap="round"/><path d="M7 4q8-4 16 0t15 0v17q-7 4-15 0t-16 0Z" fill="#012169"/><path d="M12 8l1 2.4 2.5.3-1.9 1.7.5 2.5-2.1-1.3-2.1 1.3.5-2.5-1.9-1.7 2.5-.3Z" fill="#fff"/><circle cx="29" cy="9" r="1.3" fill="#fff"/><circle cx="26" cy="14" r="1.3" fill="#fff"/><circle cx="32" cy="14.5" r="1.3" fill="#fff"/></svg>',
  cap:'<svg viewBox="0 0 40 32"><path d="M20 1v4" stroke="#0f6b4c" stroke-width="2"/><path d="M11 17q0-12 9-12t9 12Z" fill="#0f6b4c"/><path d="M8 17h24v4H8Zm2 5h3v6h-3Zm6 0h3v6h-3Zm6 0h3v6h-3Zm5 0h3v6h-3ZM4 28h32v3H4Z" fill="#0f6b4c"/></svg>'
};
// Three map games. State = the 6 states plus NT, ACT and Jervis Bay; City = 18 cities; Ext. Territory = the external territories and Lord Howe Island.
const GAME={
  state:{key:'g1',ids:()=>MAINS.map(s=>s.a),get:id=>BY[id]},
  city:{key:'g2',ids:()=>CITIES.map(c=>c.n),get:id=>CITY[id]},
  ext:{key:'g3',ids:()=>EXTS.map(s=>s.a),get:id=>BY[id]}
};
const savedGame=mode=>{const g=store.get(GAME[mode].key),ok=GAME[mode].ids();return g?.results&&g.order.every(id=>ok.includes(id))?g:null};
function home(){
  const best=store.get('best',{});
  const standalone=navigator.standalone||matchMedia('(display-mode:standalone)').matches;
  const status=(mode,idle)=>{const g=savedGame(mode),total=GAME[mode].ids().length;return g?`Resume ${g.i+1}/${g.order.length}`:best[mode]!=null?`Best ${best[mode]}/${total}`:idle};
  const stamp=m=>{const g=store.get('q.'+m);return `<button class="stamp" data-q="${m}">${ICON[m]}<b>${QUIZ[m].title}</b><em>${g?.order?`${g.i+1}/${g.order.length}`:best[m]!=null?`Best ${best[m]}`:'Play'}</em></button>`};
  screen('home',`<div class="menu">
<section class="sign" aria-label="Map games"><h2><i>AU</i>Map Road Trip</h2><div>
<button class="exit" id="m1"><b>State</b><em>${status('state','Random')}</em></button>
<button class="exit" id="m2"><b>City</b><em>${status('city','Random')}</em></button>
<button class="exit" id="m3"><b>Ext. Territory</b><em>${status('ext','Random')}</em></button></div></section>
<section class="postcard" aria-label="Guess the state or territory"><div><h2>Greetings from…</h2><p>Guess the place from one clue</p>
<div class="stamps">${Object.keys(QUIZ).map(stamp).join('')}</div></div></section>
<div class="foot"><button class="cline" id="mh" aria-label="History of statehood"><i></i>Statehood history<b>›</b></button>
<button class="cline" id="mt" aria-label="Territories"><i></i>Territories<b>›</b></button></div>
<p class="hint" id="dl"></p>${standalone?'':'<p class="hint install">iPhone: in Safari tap Share, then “Add to Home Screen”.</p>'}</div>`);
  progress();fitScene();dragMenu($('.menu'));
  for(const [id,mode] of [['m1','state'],['m2','city'],['m3','ext']])$('#'+id).onclick=()=>{const g=savedGame(mode);g?play(mode,g):newGame(mode)};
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

/* ---------- clue quizzes: nickname, flag or capital -> state or territory ---------- */
const options=(mode,answer)=>shuffle([answer,...shuffle(MODE_SET[mode].map(s=>s.a).filter(a=>a!==answer)).slice(0,3)]);
const newQuiz=mode=>({order:shuffle(MODE_SET[mode].map(s=>s.a)),i:0,score:0,opts:null,wrong:[],clue:null});
function quiz(mode,g){
  g??=store.get('q.'+mode);
  if(!g?.order||!g.order.every(a=>MODE_SET[mode].some(s=>s.a===a)))g=newQuiz(mode);
  const Q=QUIZ[mode],target=BY[g.order[g.i]],last=g.i===g.order.length-1;
  if(!g.opts){g.opts=options(mode,target.a);if(mode==='nick')g.clue=target.nicks[Math.random()*target.nicks.length|0][0]}
  store.set('q.'+mode,g);
  const el=screen('play quiz',`<header><button class="pill" id="back">‹ Home</button><span>${g.i+1} / ${g.order.length}</span><span><button class="pill" id="re" aria-label="Start over">↺</button> <span class="pill" id="score">⭐ ${g.score}</span></span></header>
<div class="bar"><i style="width:${g.i/g.order.length*100}%"></i></div>
<div class="body"><section class="card clue q-${mode}"><p class="ask">${Q.ask}</p>${Q.clue(target,g)}</section>
<div class="choices">${g.opts.map(a=>`<button class="choice" data-a="${a}"${g.wrong.includes(a)?' disabled':''}>${BY[a].n}</button>`).join('')}</div></div>
<div class="dock"><button class="big" id="go" disabled>Choose one</button></div>`);
  const go=$('#go');let picked=null;
  $('#back').onclick=home;
  $('#re').onclick=()=>{if(confirm('Start this round again?'))quiz(mode,newQuiz(mode))};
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
    const next={...g,i:g.i+1,opts:null,wrong:[],clue:null};
    store.set('q.'+mode,last?null:next);
    reveal(target,first,g,last,()=>last?quizResult(mode,next):quiz(mode,next));
    confetti(first?90:40);
  };
}
/* everything about the place, including where it is */
function reveal(s,first,g,last,onward){
  const el=screen('play answer',`<header><button class="pill" id="back">‹ Home</button><span>${first?'✅ Correct!':'👍 Got it'}</span><span class="pill">⭐ ${g.score}</span></header>
${card(s,true)}<div class="mapwrap"></div><div class="dock"><button class="big" id="next">${last?'Finish':'Next ›'}</button></div>`);
  createMap($('.mapwrap',el),()=>{},isExt(s)?'ext':'state').reveal(s.a,s.a);
  $('#back').onclick=home;$('#next').onclick=onward;
}
function quizResult(mode,g){
  const best=store.get('best',{}),record=best[mode]==null||g.score>best[mode],n=g.order.length;
  if(record){best[mode]=g.score;store.set('best',best)}
  screen('',`<header><button class="pill" id="back">‹ Home</button></header><div class="score" style="margin-top:22vh">${g.score}/${n}</div>
<p class="center">${QUIZ[mode].title} round: right on the first try.${record?' New best! 🎉':''}</p><button class="big" id="again">Play again</button>`);
  $('#back').onclick=home;$('#again').onclick=()=>quiz(mode,newQuiz(mode));
  if(g.score>=n*.8)confetti(180);
}

/* ---------- map games, always in random order ---------- */
const newGame=(mode,order=shuffle(GAME[mode].ids()),practice=false)=>play(mode,{order,i:0,score:0,streak:0,missed:[],results:{},practice});
function play(mode,g){
  const C=GAME[mode],isCity=mode==='city';
  store.set(C.key,g);
  const el=screen('play',`<header><button class="pill" id="back">‹ Home</button><span id="count"></span><span><button class="pill" id="re" aria-label="Start over">↺</button> <span class="pill" id="score"></span></span></header>
<div class="bar"><i></i></div><section class="card"></section>
<div class="tracks"><button class="track" id="track" role="switch"><span>Mark asked</span><i></i></button>${isCity?'':'<button class="track" id="flagsw" role="switch"><span>Show flags</span><i></i></button>'}</div>
<div class="mapwrap"></div><div class="dock"><button class="big" id="go" disabled></button></div>`);
  let picked=null,target,map,answered=false,track=store.get('track',true),flags=!isCity&&store.get('flags',false);
  const go=$('#go');
  const showTracked=()=>{if(!answered)map.setDone(track?g.results:{},flags)};
  function ask(){
    target=C.get(g.order[g.i]);picked=null;answered=false;
    $('.card',el).outerHTML=isCity?cityCard(target,false):card(target,false);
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
  if(!isCity){const fsw=$('#flagsw');fsw.setAttribute('aria-checked',flags);
    fsw.onclick=()=>{flags=!flags;store.set('flags',flags);fsw.setAttribute('aria-checked',flags);showTracked()}}
  $('#back').onclick=home;
  $('#re').onclick=()=>{if(confirm('Start this round again?'))newGame(mode)};
  go.onclick=()=>{
    if(!picked)return;
    const id=isCity?target.n:target.a,ok=picked===id,p=C.get(picked),last=g.i===g.order.length-1;
    answered=true;map.reveal(id,picked,flags);
    g.results[id]=ok;
    if(ok){g.score++;g.streak++;confetti(g.streak>4?160:70)}else{g.streak=0;g.missed.push(id)}
    head();
    store.set(C.key,last?null:{...g,i:g.i+1});
    $('.card',el).outerHTML=isCity?cityCard(target,true):card(target,true);     // the full text appears only now
    go.hidden=true;
    go.insertAdjacentHTML('afterend',(isCity?cityVerdict:verdict)(ok,p,last?'Finish':'Next ›'));
    $('.verdict button',el).onclick=()=>{if(last)return result(mode,g);g.i++;ask()};
  };
  ask();
}
function result(mode,g){
  const isCity=mode==='city',n=g.order.length,best=store.get('best',{});
  const record=!g.practice&&(best[mode]==null||g.score>best[mode]);
  if(record){best[mode]=g.score;store.set('best',best)}
  const missed=g.missed.map(id=>isCity?`<div class="row no"><span class="info"><b>${id}</b><span class="abbr">${CITY[id].st}</span><br>${cityKind(CITY[id])}</span></div>`:row(BY[id],'','no')).join('');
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
const JOIN_ORDER=['NSW','VIC','QLD','SA','WA','TAS','NT','ACT','NF','JBT','AAT','ACI','HIMI','CC','CX','CSI','LHI'];
function history(){
  const el=screen('info',`<header><button class="pill" id="back">‹ Home</button><span>Statehood history</span><span class="pill" aria-hidden="true" style="visibility:hidden">‹ Home</span></header>
<div class="scroll pages">
<section class="hcard"><h3>Federation, 1 January 1901</h3><p>Six British colonies joined together as the Commonwealth of Australia. They became <b>states</b> on the same day: New South Wales, Victoria, Queensland, South Australia, Western Australia and Tasmania. Land that the Commonwealth later took over became <b>territories</b>.</p></section>
<section class="hcard"><h3>When each one joined</h3><ol class="when">${JOIN_ORDER.map(a=>{const s=BY[a];return `<li><span class="dotk ${s.kind}"></span><b>${s.since}</b><span>${s.n}<em>${kindName(s)}</em></span></li>`}).join('')}</ol></section>
${JOIN_ORDER.map(a=>{const s=BY[a];return `<section class="hcard"><div class="hhead">${flag(s)}<div><h3>${s.n}</h3><p class="mini">${kindName(s)} · ${s.since}</p></div></div><p>${s.how}</p>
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
<p class="mini">External territories are drawn in boxes, enlarged, not to scale or position. The close-up shows Canberra and Jervis Bay.</p></section>
<section class="hcard"><h3>Internal territories</h3><p>Part of the Australian mainland, but not states. The <b>Northern Territory</b> and the <b>Australian Capital Territory</b> have their own parliaments. <b>Jervis Bay Territory</b> is a small piece of coast belonging to the national capital, run directly by the federal government.</p></section>
${['NT','ACT','JBT'].map(a=>row(BY[a])).join('')}
<section class="hcard"><h3>External territories</h3><p>Islands and land outside the mainland that Australia governs. Lord Howe Island is not a territory (it belongs to New South Wales) but sits out in the Tasman Sea, so it is shown here too.</p></section>
${['NF','CX','CC','HIMI','ACI','CSI','AAT','LHI'].map(a=>row(BY[a])).join('')}
</div>`);
  const svg=$('#infomap',el);
  const ml=$('.labels',svg),il=$('.ilabels',svg);
  for(const s of STATES){const [m,i]=stateLabel(s.a,true);ml.insertAdjacentHTML('beforeend',m);il.insertAdjacentHTML('beforeend',i)}
  const [,i]=cityLabel('Canberra');il.insertAdjacentHTML('beforeend',i);
  const cc=CITY.Canberra,cp=mapIn('SE',cc.p);
  il.insertAdjacentHTML('beforeend',`<polygon class="cd star on" points="${starPts(cp[0],cp[1],11)}"/>`);
  ml.insertAdjacentHTML('beforeend',`<polygon class="cd star on" points="${starPts(cc.p[0],cc.p[1],6)}"/>`);
  $('#back',el).onclick=home;
}

home();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
warm();
