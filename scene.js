// Main-menu artwork: Uluru at sunset, the Sydney Opera House and the Sydney Harbour Bridge over the sea,
// with the Australian flag flying from the top of the bridge arch.
const SCENE=(()=>{
  /* ---------- sky ---------- */
  const stars=Array.from({length:34},(_,i)=>`<circle cx="${(i*97)%560-80}" cy="${(i*53)%140}" r="${i%5?1:1.8}" fill="#fff" opacity="${.35+(i%4)*.18}"/>`).join('');
  const farStars=Array.from({length:60},(_,i)=>`<circle cx="${i<30?-600+(i*97)%520:480+(i*89)%520}" cy="${(i*53)%140}" r="${i%5?1:1.8}" fill="#fff" opacity="${.35+(i%4)*.18}"/>`).join('');

  /* ---------- Uluru ---------- */
  const rock='M-40 350C-24 344-8 334 6 318C14 308 22 296 36 290C60 280 96 274 130 274C166 274 196 280 214 292C226 300 232 314 244 328C256 342 276 348 300 350Z';
  const uluru=`<g transform="translate(-34 -6)"><defs><linearGradient id="rk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e07a45"/><stop offset=".55" stop-color="#bf5230"/><stop offset="1" stop-color="#8f3a22"/></linearGradient></defs>
<path d="${rock}" fill="url(#rk)"/>
<path d="M150 274C166 274 196 280 214 292C226 300 232 314 244 328C256 342 276 348 300 350L170 350C176 320 168 296 150 274Z" fill="#5e2316" opacity=".42"/>
<path d="M50 292C46 312 52 332 46 350M78 284C74 310 80 334 74 350M108 278C106 306 112 332 108 350M140 276C144 306 138 332 142 350M176 282C184 310 178 334 184 350M208 292C214 312 210 336 216 350" stroke="#6e2a18" stroke-width="2.2" fill="none" opacity=".5"/>
<path d="M36 290C60 280 96 274 130 274C150 274 166 275 180 278" stroke="#ffb27a" stroke-width="3" fill="none" opacity=".55"/></g>`;
  const scrub=Array.from({length:26},(_,i)=>{const x=-220+i*21+(i*13%9),y=344+(i*7%6);return `<ellipse cx="${x}" cy="${y}" rx="${5+(i%4)*2}" ry="${2.6+(i%3)}" fill="${i%3?'#5d5a2c':'#46512a'}"/>`}).join('');
  const desert=`<path d="M-800 352Q-300 338 0 348T240 346T520 350V366H-800Z" fill="#8b4125"/><path d="M-800 356Q-200 346 100 354T520 356V372H-800Z" fill="#6f3320"/>${scrub}`;
  // extra scenery either side, only shown on wide desktop screens (see style.css)
  const wideLand=`<g class="wide"><path d="M-800 350V318L-700 304L-620 322L-520 296L-440 318L-340 300L-240 322L-200 330V350Z" fill="#a0502e"/>
<path d="M470 366Q520 340 580 346T690 332T800 344T980 330T1200 342V366Z" fill="#4f4a72" opacity=".8"/>
<g fill="#3a3a5e" opacity=".85"><rect x="560" y="300" width="14" height="66"/><rect x="578" y="276" width="18" height="90"/><rect x="600" y="312" width="12" height="54"/><rect x="616" y="288" width="16" height="78"/><rect x="636" y="322" width="22" height="44"/><rect x="662" y="300" width="12" height="66"/><path d="M590 276h4l1-52h-6z"/><circle cx="592" cy="222" r="7"/></g></g>`;

  /* ---------- Sydney Harbour Bridge ---------- */
  const DECK=396,Y=(t,top)=>top?DECK-368*t*(1-t):DECK+10-360*t*(1-t);
  const bridgeParts=(()=>{
    let hang='',diag='';
    for(let i=1;i<24;i++){
      const t=i/24,t2=(i+1)/24,x=22+356*t,x2=22+356*t2;
      const yt=Y(t,1),yb=Y(t,0);
      if(yb<DECK-3)hang+=`M${x.toFixed(1)} ${yb.toFixed(1)}V${DECK}`;
      diag+=i%2?`M${x.toFixed(1)} ${yb.toFixed(1)}L${x2.toFixed(1)} ${Y(t2,1).toFixed(1)}`:`M${x.toFixed(1)} ${yt.toFixed(1)}L${x2.toFixed(1)} ${Y(t2,0).toFixed(1)}`;
    }
    return {hang,diag};
  })();
  const pylon=x=>`<g transform="translate(${x} 0)"><path d="M-13 424L-10 350H10L13 424Z" fill="#b8956a"/><path d="M2 350H10L13 424H2Z" fill="#8e6e48"/><path d="M-13 350H13L10 340H-10Z" fill="#c9a97d"/><path d="M-6 340V330H6V340Z" fill="#a98558"/></g>`;
  const bridge=`<g id="bridge"><g stroke="#8d93a8" fill="none" stroke-linecap="butt">
<path d="M22 ${DECK}Q200 212 378 ${DECK}" stroke-width="4.2"/><path d="M22 ${DECK+10}Q200 226 378 ${DECK+10}" stroke-width="3"/>
<path d="${bridgeParts.diag}" stroke-width="1.3" opacity=".9"/><path d="${bridgeParts.hang}" stroke-width="1.3" opacity=".9"/></g>
${pylon(22)}${pylon(378)}<rect x="-10" y="${DECK}" width="420" height="7" fill="#9aa0b5"/><rect x="-10" y="${DECK+7}" width="420" height="3" fill="#585d73"/>
<path d="M-10 ${DECK-4}H410" stroke="#9aa0b5" stroke-width="1.2" opacity=".7"/></g>`;
  const wideBridge=`<g class="wide"><rect x="-800" y="${DECK}" width="790" height="7" fill="#9aa0b5"/><rect x="410" y="${DECK}" width="790" height="7" fill="#9aa0b5"/></g>`;

  /* ---------- Sydney Opera House ---------- */
  const shell=(w,h,x,flip,col)=>`<g transform="translate(${x} 0)${flip?` scale(-1 1) translate(${-w} 0)`:''}"><path d="M0 0Q${-w*.06} ${-h*.62} ${w*.06} ${-h}Q${w*.78} ${-h*.82} ${w} 0Z" fill="${col}"/>
<path d="M${w*.06} ${-h}Q${w*.5} ${-h*.7} ${w*.62} 0L${w} 0Q${w*.78} ${-h*.82} ${w*.06} ${-h}Z" fill="#d7c6a8" opacity=".75"/>
<path d="M${w*.06} ${-h}Q${w*.34} ${-h*.5} ${w*.3} 0M${w*.06} ${-h}Q${w*.5} ${-h*.55} ${w*.5} 0" stroke="#bda57f" stroke-width=".8" fill="none" opacity=".8"/></g>`;
  const operaHouse=`<g transform="translate(232 440)">
<path d="M-6 0V-12H176V0Z" fill="#d9c6a1"/><path d="M-6-12H176L168-18H2Z" fill="#c5ad84"/>
${shell(54,64,92,true,'#efe5d2')}${shell(64,76,98,false,'#f7f0e4')}
${shell(60,88,30,true,'#efe5d2')}${shell(74,100,38,false,'#fbf6ec')}
${shell(46,50,128,true,'#efe5d2')}${shell(52,60,134,false,'#f7f0e4')}
${shell(30,26,-2,false,'#f4ecdd')}${shell(24,20,26,false,'#ebe0cb')}
<path d="M-10 0H180" stroke="#7f6b4c" stroke-width="2"/></g>`;
  const point=`<ellipse cx="320" cy="448" rx="110" ry="10" fill="#0c1d33" opacity=".45"/>
<path d="M222 440Q238 428 276 432Q334 422 400 434Q420 440 420 448Q388 462 322 462Q244 462 222 440Z" fill="#2f4a3a"/>
<path d="M222 440Q244 462 322 462Q388 462 420 448Q404 468 322 468Q240 468 222 440Z" fill="#8d7b63"/>
<path d="M250 474h120M276 486h66" stroke="#f7efe3" stroke-width="3" stroke-linecap="round" opacity=".28"/>`;

  /* ---------- the Australian flag, to the Flags Act 1953 dimensions (hoist 1, fly 2) ---------- */
  // Cut into vertical slices that wave in waveFlag() below, with shading that follows the folds.
  const FLAG={x:201.1,y:238,h:38,slices:38};
  FLAG.w=FLAG.h*2;
  const auFlat=(()=>{
    const H=FLAG.h,ra=4/9;
    const star=(cx,cy,dia,n)=>{const R=dia/2;return `<polygon points="${Array.from({length:2*n},(_,i)=>{const a=-Math.PI/2+i*Math.PI/n,q=i%2?R*ra:R;return `${(cx+q*Math.cos(a)).toFixed(2)},${(cy+q*Math.sin(a)).toFixed(2)}`}).join(' ')}"/>`};
    const jack=`<svg x="0" y="0" width="${H}" height="${H/2}" viewBox="0 0 60 30" overflow="hidden"><clipPath id="auj"><path d="M30 15h30v15zv15h-30zh-30v-15zv-15h30z"/></clipPath>
<path d="M0 0v30h60V0z" fill="#012169"/><path d="M0 0L60 30M60 0L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0L60 30M60 0L0 30" clip-path="url(#auj)" stroke="#e4002b" stroke-width="4"/>
<path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#e4002b" stroke-width="6"/></svg>`;
    return `<g id="auf"><rect width="${H*2}" height="${H}" fill="#012169"/>${jack}<g fill="#fff">${star(.5*H,.75*H,.3*H,7)}${star(1.5*H,H-H/6,H/7,7)}${star(1.5*H-H/4,.5*H-H/16,H/7,7)}${star(1.5*H,H/6,H/7,7)}${star(1.5*H+2*H/9,.5*H-H/16-H/15,H/7,7)}${star(1.5*H+H/10,.5*H+H/24,H/12,5)}</g></g>`;
  })();
  const flagSlices=Array.from({length:FLAG.slices},(_,i)=>{
    const dx=FLAG.w/FLAG.slices;
    return `<clipPath id="fc${i}"><rect x="${(i*dx-.25).toFixed(3)}" y="-30" width="${(dx+.5).toFixed(3)}" height="${FLAG.h+60}"/></clipPath><g class="fs"><g clip-path="url(#fc${i})"><use href="#auf"/><rect x="${(i*dx-.25).toFixed(3)}" y="0" width="${(dx+.5).toFixed(3)}" height="${FLAG.h}" fill="#000" opacity="0"/></g></g>`;
  }).join('');
  const auFlag=`<g id="auflag" role="img" aria-label="Australian flag"><defs>${auFlat}<linearGradient id="pole" x1="0" x2="1"><stop offset="0" stop-color="#f4f1e6"/><stop offset=".55" stop-color="#b8b4a8"/><stop offset="1" stop-color="#6f6c64"/></linearGradient></defs>
<path d="M${FLAG.x-2.2} ${FLAG.y-1.5}h2.2V306h-2.2Z" fill="url(#pole)"/><circle cx="${FLAG.x-1.1}" cy="${FLAG.y-3}" r="2.6" fill="#e9c35b"/><circle cx="${FLAG.x-1.8}" cy="${FLAG.y-3.7}" r=".9" fill="#fff" opacity=".7"/>
<g id="aufcloth" data-h="${FLAG.h}" transform="translate(${FLAG.x} ${FLAG.y})">${flagSlices}</g></g>`;

  return `<svg class="scene" viewBox="0 0 400 800" preserveAspectRatio="xMidYMin slice" role="img" aria-label="Uluru, the Sydney Opera House and the Sydney Harbour Bridge at sunset, with the Australian flag">
<defs><linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="390"><stop offset="0" stop-color="#101a3f"/><stop offset=".42" stop-color="#4b3b78"/><stop offset=".72" stop-color="#e8745a"/><stop offset="1" stop-color="#ffc56e"/></linearGradient>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d6a94"/><stop offset=".25" stop-color="#27507a"/><stop offset="1" stop-color="#0c1d33"/></linearGradient></defs>
<rect x="-800" y="-10" width="2000" height="420" fill="url(#sky)"/>${stars}<g class="wide">${farStars}</g><circle cx="330" cy="294" r="44" fill="#ffd98a" opacity=".88"/>
<g transform="translate(200 56)" text-anchor="middle" fill="#fff"><text font-family="Pacifico,cursive" font-size="46">Australia Quiz</text><text y="29" font-family="Overpass,system-ui,sans-serif" font-size="12.5" font-weight="900" letter-spacing="2.6" opacity=".88">STATES · TERRITORIES · CITIES</text></g>
${wideLand}${uluru}${desert}
<rect x="-800" y="352" width="2000" height="500" fill="url(#sea)"/>
<path d="M-800 352H1200" stroke="#ffc56e" stroke-width="1.5" opacity=".45"/>
${wideBridge}${bridge}${point}${operaHouse}${auFlag}
<path d="M24 430h64M106 452h92M36 488h86M226 506h98M300 470h70" stroke="#ffc56e" stroke-width="3" stroke-linecap="round" opacity=".33"/></svg>`;
})();
document.getElementById('scene').innerHTML=SCENE;
// Wave the flag: every slice is moved up or down along a travelling sine wave that grows from the pole to the
// free end, slices are pulled together where the cloth tilts, and the slope darkens or lightens each slice.
(function waveFlag(){
  const cloth=document.getElementById('aufcloth');if(!cloth)return;
  const sl=[...cloth.querySelectorAll('.fs')],N=sl.length,uses=sl.map(g=>g.querySelector('use')),shade=sl.map(g=>g.querySelector('rect'));
  const H=+cloth.dataset.h,dx=H*2/N,AMP=H*.095,dy=new Array(N);
  function draw(t){
    for(let i=0;i<N;i++){const u=i/(N-1);dy[i]=AMP*Math.pow(u,.85)*Math.sin(2*Math.PI*1.1*u-t*2.6)+AMP*.5*Math.pow(u,1.4)*Math.sin(2*Math.PI*.55*u-t*1.7)+u*u*H*.033}
    let pull=0;
    for(let i=0;i<N;i++){
      const slope=((dy[Math.min(N-1,i+1)]-dy[Math.max(0,i-1)])/(dx*(i===0||i===N-1?1:2)));
      if(i)pull+=dx*(1-1/Math.sqrt(1+slope*slope));
      sl[i].setAttribute('transform',`translate(${(-pull).toFixed(3)} 0)`);
      uses[i].setAttribute('transform',`translate(0 ${dy[i].toFixed(3)})`);
      shade[i].setAttribute('transform',`translate(0 ${dy[i].toFixed(3)})`);
      shade[i].setAttribute('fill',slope>0?'#0a0a30':'#fff');
      shade[i].setAttribute('opacity',Math.min(.34,Math.abs(slope)*(slope>0?.55:.4)).toFixed(3));
    }
  }
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  draw(1.1);if(still)return;
  let last=0;
  (function frame(now){
    requestAnimationFrame(frame);
    if(document.hidden||!document.documentElement.classList.contains('at-home')||now-last<33)return;
    last=now;draw(now/1000);
  })(0);
})();
// Scale the artwork so the Opera House's point always sits just above the menu.
function fitScene(){
  const svg=document.querySelector('.scene'),menu=document.querySelector('.menu');
  const desktop=matchMedia('(hover:hover) and (pointer:fine)').matches;
  if(!menu||(!desktop&&innerWidth>innerHeight))return svg.setAttribute('viewBox','0 0 400 800');
  const {width:w,height:h}=svg.getBoundingClientRect();
  const top=menu.offsetTop+menu.offsetParent.offsetTop;   // unaffected by the slide-in animation
  const k=desktop?Math.min(w/400,Math.max(.6,(top-4)/470)):Math.max(w/720,Math.min(w/400,(top-4)/466));
  svg.setAttribute('viewBox',`${200-w/k/2} 0 ${w/k} ${h/k}`);
}
addEventListener('resize',fitScene);
