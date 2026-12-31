/* KOVIDH · cinematic portfolio engine — photoreal edition. Animation grammar after Kage. */
(function () {
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [].slice.call(document.querySelectorAll(s));
const Q = new URLSearchParams(location.search);
const qs = (k, d) => Q.has(k) ? Q.get(k) : d;
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const COARSE = matchMedia('(pointer: coarse)').matches;
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const sat = v => clamp(v, 0, 1);
const smooth = (a, b, x) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const damp = (a, b, l, dt) => lerp(a, b, 1 - Math.exp(-l * dt));
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const vpW = () => document.documentElement.clientWidth || innerWidth;
const vpH = () => document.documentElement.clientHeight || innerHeight;
function cvs(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}

const PROJECTS = window.__PROJECTS || [];
const SKILLS = window.__SKILLS || [];
const LINKS = window.__LINKS || {};
const CAT_COLOR = {'Frontend':'#5fbf7a','Backend':'#39c6c0','AI/ML':'#d8b25a','Software Engineering':'#e0662c','Additional':'#b06ad8'};

const canvas = $('#gl');
let renderer, scene, camera, maxAniso = 1;
const LOW = COARSE || qs('q','high')==='low';
const WANT_POST = qs('post','1')!=='0';
const DPR_CAP = LOW ? 1.4 : 1.8;
const WORLD = { uT:{value:0}, doors3d:[], tex:{} };
const PERF = { scale:1, acc:0, n:0, locked: qs('adapt','1')==='0' };

function initGL(){
  if (qs('nogl','0')!=='0' || !window.THREE) throw new Error('webgl disabled');
  renderer = new THREE.WebGLRenderer({canvas, antialias:!WANT_POST, alpha:false, powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1, DPR_CAP));
  renderer.setSize(vpW(), vpH(), true);
  renderer.outputEncoding = WANT_POST ? THREE.LinearEncoding : THREE.sRGBEncoding;
  renderer.toneMapping = WANT_POST ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping;
  renderer.setClearColor(0x05070a,1);
  maxAniso = renderer.capabilities.getMaxAnisotropy();
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050a0e, 0.012);
  scene.background = new THREE.Color(0x060a0d);
  camera = new THREE.PerspectiveCamera(38, vpW()/vpH(), .35, 240);
  scene.add(camera);
}
function tx(c,o){o=o||{};const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=o.wrap||THREE.ClampToEdgeWrapping;t.anisotropy=Math.min(o.aniso||8,maxAniso);if(o.srgb!==false)t.encoding=THREE.sRGBEncoding;t.needsUpdate=true;return t;}
function loadTex(url){return new Promise((res,rej)=>{new THREE.TextureLoader().load(url,t=>{t.encoding=THREE.sRGBEncoding;t.anisotropy=Math.min(8,maxAniso);res(t);},undefined,rej);});}
/* cutout: derive alpha from luminance so black background becomes transparent */
function loadCutout(url){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>{const c=cvs(im.width,im.height);const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height);const p=d.data;for(let i=0;i<p.length;i+=4){const l=Math.max(p[i],p[i+1],p[i+2]);p[i+3]=clamp((l-14)*3.2,0,255);}x.putImageData(d,0,0);res(tx(c));};im.onerror=rej;im.src=url;});}
function texGlow(inner,mid){const S=128,c=cvs(S,S),x=c.getContext('2d');const g=x.createRadialGradient(S/2,S/2,0,S/2,S/2,S/2);g.addColorStop(0,inner);g.addColorStop(.4,mid);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,S,S);return c;}
function texLeaf(){const S=64,c=cvs(S,S),x=c.getContext('2d');x.translate(S/2,S/2);x.fillStyle='#fff';x.beginPath();x.ellipse(0,0,S*.18,S*.4,0,0,TAU);x.fill();return c;}

function buildLights(){
  scene.add(new THREE.HemisphereLight(0x53838f,0x060a08,.5));
  const key=new THREE.DirectionalLight(0xb6dbe4,1.4);key.position.set(4,22,6);scene.add(key);
  const warm=new THREE.PointLight(0xffa049,2.4,30,2);warm.position.set(0,6,-24);scene.add(warm);WORLD.warm=warm;
}
function buildBackdrop(){
  scene.background = WORLD.tex.env;
  document.documentElement.style.setProperty('--env', "url('assets/env-night.jpg')");
}
function buildDoors3D(){
  /* real 3D stone-arch doors with a lit room behind them (see doors3d.js).
     Geometry and materials only: the leaf node is handed to the existing rig, so the
     open/close motion below is unchanged. */
  const kit=window.__KOVIDH_DOORS3D;
  const n=PROJECTS.length;
  for(let i=0;i<n;i++){
    const side=i%2?1:-1;const row=Math.floor(i/2);
    const z=-12-row*5;const x=side*5.6;
    const grp=new THREE.Group();
    let leaf,glow;
    if(kit){
      const d=kit.build(i);
      grp.add(d.root);leaf=d.leaf;
      /* one warm glow per doorway, additive, so the interior reads at a distance */
      glow=new THREE.Sprite(new THREE.SpriteMaterial({map:tx(texGlow('rgba(255,190,120,.85)','rgba(224,110,50,.28)')),blending:THREE.AdditiveBlending,depthWrite:false}));
      glow.scale.set(3.1,4.2,1);glow.position.set(0,2.7,-.2);glow.material.opacity=0;grp.add(glow);
    }else{
      leaf=new THREE.Group();glow=new THREE.Sprite(new THREE.SpriteMaterial({opacity:0}));
    }
    grp.position.set(x,-1.2,z);grp.rotation.y=side>0?-0.32:0.32;
    if(PROJECTS[i]&&PROJECTS[i].featured)grp.scale.setScalar(1.22);
    grp.userData={leaf,glow,idx:i,open:0,target:0};
    scene.add(grp);WORLD.doors3d.push(grp);
  }
}
function buildTree3D(){
  const m=new THREE.MeshBasicMaterial({map:WORLD.tex.tree,transparent:true,depthWrite:false});
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(20,15.2),m);
  mesh.position.set(0,7.2,-44);scene.add(mesh);WORLD.tree=mesh;
}
function buildParticles(){
  const N=LOW?160:320;const pos=new Float32Array(N*3);const rnd=mulberry32(9);
  for(let i=0;i<N;i++){pos[i*3]=(rnd()-.5)*60;pos[i*3+1]=rnd()*16;pos[i*3+2]=-rnd()*70;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const m=new THREE.PointsMaterial({color:0xff8a4c,size:.14,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false,map:tx(texGlow('rgba(255,180,100,1)','rgba(255,120,40,.4)'))});
  const pts=new THREE.Points(g,m);scene.add(pts);WORLD.embers=pts;
  const NL=LOW?60:120;const lp=new Float32Array(NL*3);const rnd2=mulberry32(5);
  for(let i=0;i<NL;i++){lp[i*3]=(rnd2()-.5)*40;lp[i*3+1]=rnd2()*14;lp[i*3+2]=-30-rnd2()*30;}
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(lp,3));
  const lm=new THREE.PointsMaterial({color:0x6fbf7a,size:.3,transparent:true,opacity:.6,depthWrite:false,map:tx(texLeaf())});
  const lpts=new THREE.Points(lg,lm);scene.add(lpts);WORLD.leaves=lpts;
}
function buildWordmark(){
  const c=cvs(1024,256),x=c.getContext('2d');
  x.clearRect(0,0,1024,256);
  x.font='600 190px Wordmark, Onest, sans-serif';x.textAlign='center';x.textBaseline='middle';
  const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#8d9c92');g.addColorStop(1,'#46564d');
  x.fillStyle=g;x.fillText('KOVIDH',512,132);
  const m=new THREE.MeshBasicMaterial({map:tx(c),transparent:true,depthWrite:false,fog:false});
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(24,6),m);
  mesh.position.set(0,1.6,-26);scene.add(mesh);WORLD.word=mesh;
}

/* post (after Kage) */
const POST={levels:[]};
const QUAD_VS='varying vec2 vUv;\nvoid main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }';
function initPost(){
  POST.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  POST.quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),null);POST.quad.frustumCulled=false;
  POST.qScene=new THREE.Scene();POST.qScene.add(POST.quad);
  POST.up=new THREE.ShaderMaterial({uniforms:{tS:{value:null},uAmt:{value:1}},vertexShader:QUAD_VS,fragmentShader:'uniform sampler2D tS;uniform float uAmt;varying vec2 vUv;\nvoid main(){gl_FragColor=vec4(texture2D(tS,vUv).rgb*uAmt,1.0);}',blending:THREE.AdditiveBlending,transparent:true,depthTest:false,depthWrite:false});
  if(!WANT_POST)return;
  const w=renderer.domElement.width,h=renderer.domElement.height;
  const O={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,type:THREE.HalfFloatType,depthBuffer:false,stencilBuffer:false};
  POST.scene=new THREE.WebGLRenderTarget(w,h,Object.assign({},O,{depthBuffer:true,samples:LOW?0:2}));
  let lw=Math.max(2,w>>1),lh=Math.max(2,h>>1);
  for(let i=0;i<4;i++){POST.levels.push({a:new THREE.WebGLRenderTarget(lw,lh,O),b:new THREE.WebGLRenderTarget(lw,lh,O),w:lw,h:lh});lw=Math.max(2,lw>>1);lh=Math.max(2,lh>>1);}
  POST.bright=new THREE.ShaderMaterial({uniforms:{tS:{value:null},uThr:{value:.86},uKnee:{value:.5}},vertexShader:QUAD_VS,fragmentShader:'uniform sampler2D tS;uniform float uThr;uniform float uKnee;varying vec2 vUv;\nvoid main(){vec3 c=texture2D(tS,vUv).rgb;float l=dot(c,vec3(0.2126,0.7152,0.0722));float k=smoothstep(uThr,uThr+uKnee,l);gl_FragColor=vec4(c*k,1.0);}'});
  POST.blur=new THREE.ShaderMaterial({uniforms:{tS:{value:null},uDir:{value:new THREE.Vector2(1,0)}},vertexShader:QUAD_VS,fragmentShader:'uniform sampler2D tS;uniform vec2 uDir;varying vec2 vUv;\nvoid main(){vec3 c=texture2D(tS,vUv).rgb*0.2270270270;c+=texture2D(tS,vUv+uDir*1.3846153846).rgb*0.3162162162;c+=texture2D(tS,vUv-uDir*1.3846153846).rgb*0.3162162162;c+=texture2D(tS,vUv+uDir*3.2307692308).rgb*0.0702702703;c+=texture2D(tS,vUv-uDir*3.2307692308).rgb*0.0702702703;gl_FragColor=vec4(c,1.0);}'});
  POST.comp=new THREE.ShaderMaterial({uniforms:{tS:{value:null},tB:{value:null},uRes:{value:new THREE.Vector2(w,h)},uT:{value:0},uBloom:{value:.24},uCA:{value:.45},uGrain:{value:.006},uVig:{value:.62},uExp:{value:.82},uFade:{value:1},uSat:{value:1.05}},vertexShader:QUAD_VS,fragmentShader:
    'uniform sampler2D tS;uniform sampler2D tB;uniform vec2 uRes;uniform float uT,uBloom,uCA,uGrain,uVig,uExp,uFade,uSat;varying vec2 vUv;\n'+
    'vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}\n'+
    'void main(){vec2 d=vUv-0.5;float r2=dot(d,d);float ca=uCA*(0.30+r2*2.6)*0.0013;vec3 c;c.r=texture2D(tS,vUv+d*ca).r;c.g=texture2D(tS,vUv).g;c.b=texture2D(tS,vUv-d*ca).b;c+=texture2D(tB,vUv).rgb*uBloom;c*=uExp;c=aces(c);float l=dot(c,vec3(0.2126,0.7152,0.0722));c=mix(vec3(l),c,uSat);c=mix(c,c*vec3(0.74,1.03,1.11),smoothstep(0.55,0.0,l)*0.80);c=mix(c,c*vec3(1.035,0.995,0.968),smoothstep(0.50,1.0,l)*0.26);float v=smoothstep(1.22,0.26,length(d*vec2(1.0,0.94))*1.42);c*=mix(1.0,v,uVig);float g=fract(sin(dot(vUv*uRes+uT*137.0,vec2(12.9898,78.233)))*43758.5453);c+=(g-0.5)*uGrain;c*=uFade;vec3 e=pow(max(c,0.0),vec3(1.0/2.2));e=clamp((e-0.30)*1.00+0.30,0.0,1.0);gl_FragColor=vec4(e,1.0);}'});
}
function pass(mat,target,additive){POST.quad.material=mat;renderer.setRenderTarget(target||null);if(!additive)renderer.clear(true,false,false);renderer.render(POST.qScene,POST.cam);}
function renderPost(){
  const L=POST.levels;POST.bright.uniforms.tS.value=POST.scene.texture;pass(POST.bright,L[0].a);
  for(let i=0;i<L.length;i++){if(i>0){POST.up.blending=THREE.NoBlending;POST.up.uniforms.uAmt.value=1;POST.up.uniforms.tS.value=L[i-1].a;pass(POST.up,L[i].a);}POST.blur.uniforms.tS.value=L[i].a;POST.blur.uniforms.uDir.value.set(1/L[i].w,0);pass(POST.blur,L[i].b);POST.blur.uniforms.tS.value=L[i].b;POST.blur.uniforms.uDir.value.set(0,1/L[i].h);pass(POST.blur,L[i].a);}
  POST.up.blending=THREE.AdditiveBlending;POST.up.uniforms.uAmt.value=.52;
  for(let i=L.length-1;i>0;i--){POST.up.uniforms.tS.value=L[i].a;pass(POST.up,L[i-1].a,true);}
  POST.comp.uniforms.tS.value=POST.scene.texture;POST.comp.uniforms.tB.value=L[0].a;pass(POST.comp,null);
}

/* camera rig — 5 chapters */
const CAM=[
  {p:[0,4.2,14],t:[0,5.4,-16],fov:38},
  {p:[-4.5,3,9],t:[0,4.4,-12],fov:46},
  {p:[0,3.2,-1],t:[0,3.2,-20],fov:44},
  {p:[4.5,4,-27],t:[0,7,-44],fov:46},
  {p:[0,8,-48],t:[0,6,-72],fov:46}
];
const RIG={prog:0,smooth:0,mx:0,my:0,tmx:0,tmy:0,intro:0,focus:-1,focusAmt:0};
let curveP,curveT;
function buildRig(){
  curveP=new THREE.CatmullRomCurve3(CAM.map(c=>new THREE.Vector3(...c.p)),false,'catmullrom',.42);
  curveT=new THREE.CatmullRomCurve3(CAM.map(c=>new THREE.Vector3(...c.t)),false,'catmullrom',.42);
}
const _p=new THREE.Vector3(),_t=new THREE.Vector3(),_d=new THREE.Vector3();
function aspectFix(){return clamp((1.62-vpW()/vpH())/1.05,0,1);}
function applyCamera(){
  const N=CAM.length-1;const u=clamp(RIG.smooth/N,0,1);
  curveP.getPoint(u,_p);curveT.getPoint(u,_t);
  const i=clamp(Math.floor(RIG.smooth),0,N-1),f=clamp(RIG.smooth-i,0,1);
  let fov=lerp(CAM[i].fov,CAM[i+1].fov,f);
  const nf=aspectFix();
  if(nf>0){_d.subVectors(_p,_t).normalize();_p.addScaledVector(_d,nf*8);_p.y+=nf*1.1;fov*=(1+nf*.4);}
  const io=1-RIG.intro;_p.z+=io*5.6;_p.y+=io*.65;fov+=io*8;
  const par=1-smooth(0,1.6,RIG.smooth)*.55;
  _p.x+=RIG.mx*.62*par;_p.y+=RIG.my*.34*par;_t.x-=RIG.mx*.2*par;_t.y-=RIG.my*.12*par;
  camera.position.copy(_p);camera.lookAt(_t);
  if(Math.abs(camera.fov-fov)>1e-4){camera.fov=fov;camera.updateProjectionMatrix();}
}

const SECS=$$('[data-cam]');
let anchors=[],maxScroll=1,activeSec=0;
function measure(){
  maxScroll=Math.max(1,document.documentElement.scrollHeight-vpH());
  anchors=SECS.map((el,i)=>{if(i===0)return 0;if(i===SECS.length-1)return maxScroll;return clamp(el.offsetTop+el.offsetHeight*.5-vpH()*.5,0,maxScroll);});
  for(let i=1;i<anchors.length;i++)anchors[i]=Math.max(anchors[i],anchors[i-1]+1);
}
function progressFor(y){if(y<=anchors[0])return 0;for(let i=0;i<anchors.length-1;i++)if(y<=anchors[i+1])return i+(y-anchors[i])/(anchors[i+1]-anchors[i]);return anchors.length-1;}

const nav=$('#nav'),preEl=$('#pre'),preFill=$('#pre-fill'),prePct=$('#pre-pct');
function splitHeadingWords(){
  if(REDUCE)return;
  $$('h1.display,h2.display').forEach(h=>{
    const lines=h.querySelectorAll('.mask-line');const targets=lines.length?[].slice.call(lines):[h];
    targets.forEach(t=>{if(t.dataset.wordReady==='true')return;const phrase=t.textContent.replace(/\s+/g,' ').trim();if(!phrase)return;t.dataset.wordReady='true';t.classList.add('word-reveal');t.setAttribute('aria-label',phrase);t.textContent='';phrase.split(' ').forEach((w,i)=>{if(i)t.appendChild(document.createTextNode(' '));const m=document.createElement('span');const inner=document.createElement('span');m.className='word-mask';m.setAttribute('aria-hidden','true');inner.className='word';inner.textContent=w;inner.style.setProperty('--word-delay',(i*72)+'ms');m.appendChild(inner);t.appendChild(m);});});
  });
}
function wireReveals(){
  splitHeadingWords();
  const groups=new Map();const items=$$('[data-rv],.mask-line');
  items.forEach(el=>{const k=el.parentElement;const a=groups.get(k)||[];a.push(el);groups.set(k,a);});
  groups.forEach(a=>a.forEach((el,i)=>el.dataset.rvd=i*85));
  const io=new IntersectionObserver(es=>{es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const d=parseFloat(e.target.dataset.rvd||0);setTimeout(()=>e.target.classList.add('rv-in'),REDUCE?0:d);});},{rootMargin:'0px 0px -10% 0px',threshold:.04});
  items.forEach(el=>{if(!el.closest('#hero'))io.observe(el);});
}
function wireNav(){
  let last=0;const rail=$('#rail');
  const names=['Threshold','About','Projects','Skills','Contact'];
  SECS.forEach((s,i)=>{const b=document.createElement('button');b.innerHTML='<i></i>';b.dataset.label=names[i]||'';b.setAttribute('aria-label',names[i]||'section');b.addEventListener('click',()=>scrollTo({top:anchors[i],behavior:REDUCE?'auto':'smooth'}));rail.appendChild(b);});
  const dots=$$('#rail button');const links=$$('.nav-link');const burger=$('.nav-burger');
  const closeMenu=()=>{nav.classList.remove('menu-open');burger.classList.remove('active');burger.setAttribute('aria-expanded','false');};
  burger.setAttribute('aria-controls','navlinks');burger.setAttribute('aria-expanded','false');
  burger.addEventListener('click',()=>{const open=!nav.classList.contains('menu-open');nav.classList.toggle('menu-open',open);burger.classList.toggle('active',open);burger.setAttribute('aria-expanded',String(open));if(open)nav.classList.remove('hide');});
  links.forEach(l=>l.addEventListener('click',closeMenu));
  addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
  const linkSec=links.map(l=>SECS.indexOf(document.querySelector(l.getAttribute('href'))));
  addEventListener('scroll',()=>{const y=scrollY;nav.classList.toggle('stuck',y>40);nav.classList.toggle('hide',!nav.classList.contains('menu-open')&&y>last+4&&y>vpH()*.8);last=y;const a=Math.round(progressFor(y));if(a!==activeSec){activeSec=a;dots.forEach((d,i)=>d.classList.toggle('on',i===a));links.forEach((l,i)=>l.classList.toggle('on',linkSec[i]===a));}},{passive:true});
  $$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const t=document.querySelector(a.getAttribute('href'));if(!t)return;e.preventDefault();scrollTo({top:a.getAttribute('href')==='#top'?0:t.offsetTop-40,behavior:REDUCE?'auto':'smooth'});}));
}
function wireHeroExit(){
  const seq=[{el:$('.peek'),at:0,span:.26,blur:10},{el:$('.hero-cue'),at:.1,span:.3,shift:true},...$$('.chip').map((el,i)=>({el,at:.2+i*.1,span:.3,shift:true})),{el:$('.hero-side'),at:.7,span:.3}].filter(o=>o.el);
  let on=false;
  const apply=()=>{const t=clamp(scrollY/Math.max(1,vpH()*.58),0,1);if(t<=0){if(!on)return;seq.forEach(o=>{o.el.style.opacity='';o.el.style.transform='';o.el.style.filter='';o.el.style.pointerEvents='';o.el.style.transition='';});on=false;return;}on=true;seq.forEach(o=>{o.el.style.transition='none';const a=1-smooth(o.at,o.at+o.span,t);o.el.style.opacity=a.toFixed(3);if(o.shift)o.el.style.transform='translate3d(0,'+((1-a)*15).toFixed(1)+'px,0)';if(o.blur)o.el.style.filter=a>.999?'':'blur('+((1-a)*o.blur).toFixed(1)+'px)';o.el.style.pointerEvents=a<.05?'none':'';});};
  addEventListener('scroll',apply,{passive:true});addEventListener('resize',apply,{passive:true});apply();
}
function wireCursor(){
  const dot=$('#cursor');if(COARSE){dot.style.display='none';return;}
  let x=vpW()/2,y=vpH()/2,tx2=x,ty=y;
  addEventListener('pointermove',e=>{tx2=e.clientX;ty=e.clientY;RIG.tmx=(e.clientX/vpW())*2-1;RIG.tmy=-((e.clientY/vpH())*2-1);},{passive:true});
  $$('a,button,.door,.chip,.hang-tag').forEach(el=>{el.addEventListener('mouseenter',()=>dot.classList.add('act'));el.addEventListener('mouseleave',()=>dot.classList.remove('act'));});
  (function tick(){x=lerp(x,tx2,.18);y=lerp(y,ty,.18);dot.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)';requestAnimationFrame(tick);})();
}
function makeGrain(){const S=180,c=cvs(S,S),x=c.getContext('2d');const im=x.createImageData(S,S),d=im.data,r=mulberry32(9);for(let i=0;i<S*S;i++){const v=110+r()*90;d[i*4]=d[i*4+1]=d[i*4+2]=v;d[i*4+3]=255;}x.putImageData(im,0,0);$('#grain').style.backgroundImage='url('+c.toDataURL('image/png')+')';}

/* doors + modal */
function buildDoorsDOM(){
  const wrap=$('#doors');
  PROJECTS.forEach((p,i)=>{
    const d=document.createElement('article');d.className='door'+(p.featured?' featured':'');d.dataset.idx=i;d.setAttribute('data-rv','up');d.tabIndex=0;d.setAttribute('role','button');d.setAttribute('aria-label','Open project '+p.name);
    d.innerHTML='<div class="door-frame"><div class="glowdoor"></div><div class="door-room"><span class="cat">'+p.cat+'</span><h3>'+p.name+'</h3><p>'+p.tagline+'</p><span class="open-cta">View details →</span></div><div class="door-leaf"><span class="leaf-shade"></span>'+(p.featured?'<span class="feat-tag">Featured</span>':'')+'<span class="idx">'+String(i+1).padStart(2,'0')+'</span><span class="nm">'+p.name+'</span><span class="lang">'+(p.lang||'')+'</span></div></div>';
    const open=()=>{d.classList.add('open');const g=WORLD.doors3d[i];if(g)g.userData.target=1;setTimeout(()=>openModal(i),420);};
    d.addEventListener('click',open);
    d.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}});
    d.addEventListener('mouseenter',()=>{const g=WORLD.doors3d[i];if(g)g.userData.target=.4;});
    d.addEventListener('mouseleave',()=>{const g=WORLD.doors3d[i];if(g&&!d.classList.contains('open'))g.userData.target=0;});
    wrap.appendChild(d);
  });
}
let modalReturn=null,currentModal=0;
function openModal(i){
  currentModal=(i+PROJECTS.length)%PROJECTS.length;
  const p=PROJECTS[currentModal];const m=$('#modal');
  $('#modal-count').textContent=String(currentModal+1).padStart(2,'0')+' / '+String(PROJECTS.length).padStart(2,'0');
  $('#modal-cat').textContent=p.cat;
  $('#modal-title').textContent=p.name;
  $('#modal-desc').textContent=p.desc;
  $('#modal-stack').innerHTML=(p.stack||[]).map(s=>'<span>'+s+'</span>').join('');
  $('#modal-high').innerHTML=(p.highlights||[]).map(h=>'<li>'+h+'</li>').join('');
  const act=$('#modal-actions');act.innerHTML='';
  const repo=document.createElement('a');repo.className='btn flow';repo.href=p.repo;repo.target='_blank';repo.rel='noopener';repo.innerHTML='GitHub <svg viewBox="0 0 14 14" fill="none"><path d="M3 11 11 3M5 3h6v6" stroke="currentColor" stroke-width="1.3"/></svg>';act.appendChild(repo);
  if(p.live){const live=document.createElement('a');live.className='btn solid flow';live.href=p.live;live.target='_blank';live.rel='noopener';live.innerHTML='Live demo <svg viewBox="0 0 14 14" fill="none"><path d="M3 11 11 3M5 3h6v6" stroke="currentColor" stroke-width="1.3"/></svg>';act.appendChild(live);}
  modalReturn=document.activeElement;
  m.classList.add('open');document.body.classList.add('is-locked');
  $('#modal-close').focus();
}
function closeDoorOnly(){
  $$('.door.open').forEach(d=>{d.classList.remove('open');const g=WORLD.doors3d[+d.dataset.idx];if(g)g.userData.target=0;});
}
function closeModal(){
  const m=$('#modal');m.classList.remove('open');document.body.classList.remove('is-locked');
  closeDoorOnly();
  if(modalReturn)modalReturn.focus();
}
function wireModal(){
  $('#modal-close').addEventListener('click',closeModal);
  $('#modal .scrim').addEventListener('click',closeModal);
  $('#modal-prev').addEventListener('click',()=>{closeDoorOnly();openModal(currentModal-1);});
  $('#modal-next').addEventListener('click',()=>{closeDoorOnly();openModal(currentModal+1);});
  addEventListener('keydown',e=>{
    if(!$('#modal').classList.contains('open'))return;
    if(e.key==='Escape')closeModal();
    if(e.key==='ArrowLeft'){closeDoorOnly();openModal(currentModal-1);}
    if(e.key==='ArrowRight'){closeDoorOnly();openModal(currentModal+1);}
  });
}

/* hanging skill-name plaques over the real tree */
function buildHangTags(){
  const layer=$('#hang-layer');if(!layer)return;
  layer.setAttribute('role','list');layer.setAttribute('aria-label','Skills hanging from the tree');
  const clusters={'Frontend':13,'Backend':31,'AI/ML':50,'Software Engineering':69,'Additional':87};
  SKILLS.forEach(group=>{
    const cx0=clusters[group.cat]||50;const col=CAT_COLOR[group.cat];
    group.items.forEach((skill,i)=>{
      const x=cx0+(i%2?2.2:-2.2)+((i*7)%5-2)*.8;
      const y=11+i*9.8+(i%2)*1.6;
      const tag=document.createElement('div');tag.className='hang-tag';tag.tabIndex=0;tag.setAttribute('role','listitem');tag.setAttribute('aria-label',skill);tag.style.left=x+'%';tag.style.top=y+'%';tag.style.setProperty('--lc',col);tag.style.setProperty('--sway-delay',(i*.37)+'s');
      tag.innerHTML='<span class="string"></span><span class="plaque">'+skill+'</span>';
      layer.appendChild(tag);
    });
  });
  const legend=$('#tree-legend');
  SKILLS.forEach(group=>{
    const col=CAT_COLOR[group.cat];
    const div=document.createElement('div');div.className='legend-item';div.style.setProperty('--lc',col);div.setAttribute('data-rv','up');
    div.innerHTML='<b><i></i>'+group.cat+'</b><div class="chips">'+group.items.map(s=>'<span>'+s+'</span>').join('')+'</div>';
    legend.appendChild(div);
  });
}
function wireExtras(){
  const ce=$('#copy-email');
  if(ce)ce.addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(LINKS.EMAIL||'');}catch(e){}
    const old=ce.textContent;ce.textContent='Copied ✓';ce.classList.add('copied');
    setTimeout(()=>{ce.textContent=old;ce.classList.remove('copied');},1600);
  });
  const bar=$('#progress i');
  const upd=()=>{const max=Math.max(1,document.documentElement.scrollHeight-vpH());bar.style.width=(sat(scrollY/max)*100)+'%';};
  addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd,{passive:true});upd();
  $$('.hang-tag').forEach(f=>{
    const name=f.querySelector('.plaque').textContent;
    const chip=$$('.legend-item .chips span').find(s=>s.textContent===name);
    f.addEventListener('mouseenter',()=>{if(chip)chip.classList.add('hl');});
    f.addEventListener('mouseleave',()=>{if(chip)chip.classList.remove('hl');});
    f.addEventListener('focus',()=>{if(chip)chip.classList.add('hl');});
    f.addEventListener('blur',()=>{if(chip)chip.classList.remove('hl');});
  });
  $$('.legend-item .chips span').forEach(chip=>{
    const name=chip.textContent;
    const tag=$$('.hang-tag').find(f=>f.querySelector('.plaque').textContent===name);
    chip.addEventListener('mouseenter',()=>{if(tag)tag.classList.add('hl');});
    chip.addEventListener('mouseleave',()=>{if(tag)tag.classList.remove('hl');});
  });
}

/* foreground stages */
function wireForeground(){
  const pairs=$$('.sec .fg').map(stage=>({section:stage.closest('.sec'),stage})).filter(p=>p.section);
  if(!pairs.length)return;
  const sky=$('#fg-sky');const ratios=new Map(pairs.map(p=>[p.section,0]));const homes=new WeakMap(pairs.map(p=>[p.stage,p.section]));const timers=new WeakMap();let active=null;
  const lift=s=>{if(s.parentNode!==sky){sky.appendChild(s);void s.offsetWidth;}};
  const park=s=>{const h=homes.get(s);if(h&&s.parentNode!==h)h.insertBefore(s,h.firstChild);};
  const retire=s=>{if(!s||s===active)return;const p=timers.get(s);if(p)clearTimeout(p);s.classList.remove('fg-active');if(REDUCE){park(s);return;}s.classList.add('fg-retiring');timers.set(s,setTimeout(()=>{s.classList.remove('fg-retiring');timers.delete(s);park(s);},820));};
  const activate=s=>{if(!s||s===active)return;const p=timers.get(s);if(p)clearTimeout(p);s.classList.remove('fg-retiring');lift(s);s.classList.add('fg-active');const prior=active;active=s;retire(prior);};
  const io=new IntersectionObserver(es=>{es.forEach(e=>ratios.set(e.target,e.isIntersecting?e.intersectionRatio:0));const next=pairs.reduce((b,p)=>(ratios.get(p.section)||0)>(ratios.get(b.section)||0)?p:b);const nr=ratios.get(next.section)||0;if(nr>0)activate(next.stage);else if(active){const prior=active;active=null;retire(prior);}},{rootMargin:'-12% 0px -12% 0px',threshold:[0,.12,.32,.55]});
  pairs.forEach(p=>io.observe(p.section));
}

function resize(){
  const w=vpW(),h=vpH();document.documentElement.style.setProperty('--vw',w+'px');
  if(!renderer)return;
  const dpr=Math.min(devicePixelRatio||1,DPR_CAP)*PERF.scale;
  renderer.setPixelRatio(dpr);renderer.setSize(w,h,true);
  camera.aspect=w/h;camera.updateProjectionMatrix();
  if(WANT_POST&&POST.scene){const rw=Math.max(2,Math.floor(w*dpr)),rh=Math.max(2,Math.floor(h*dpr));POST.scene.setSize(rw,rh);let lw=Math.max(2,rw>>1),lh=Math.max(2,rh>>1);POST.levels.forEach(L=>{L.a.setSize(lw,lh);L.b.setSize(lw,lh);L.w=lw;L.h=lh;lw=Math.max(2,lw>>1);lh=Math.max(2,lh>>1);});POST.comp.uniforms.uRes.value.set(rw,rh);}
  measure();
}
let clock=0,tPrev=0,running=false,fadeIn=1;const INTRO={t0:0};
function updateWorld(dt){
  WORLD.uT.value=clock;
  if(WORLD.warm)WORLD.warm.intensity=2.4*(1+Math.sin(clock*.5)*.08);
  WORLD.doors3d.forEach(g=>{const u=g.userData;u.open=damp(u.open,u.target,5,dt);u.leaf.rotation.y=-u.open*1.9;u.glow.material.opacity=u.open*.8;});
  if(WORLD.tree)WORLD.tree.rotation.z=Math.sin(clock*.4)*.006;
  if(WORLD.word){const near=smooth(.02,.92,RIG.smooth);WORLD.word.material.opacity=(1-near)*RIG.intro*.5;WORLD.word.position.y=1.6-(1-RIG.intro)*1.2;}
  if(WORLD.embers){const p=WORLD.embers.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)+dt*.6;if(y>16)y=0;p.setY(i,y);}p.needsUpdate=true;}
  if(WORLD.leaves){const p=WORLD.leaves.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)-dt*.8;let x=p.getX(i)+Math.sin(clock+i)*dt*.3;if(y<0)y=14;p.setY(i,y);p.setX(i,x);}p.needsUpdate=true;}
}
function render(){
  renderer.setRenderTarget(WANT_POST?POST.scene:null);renderer.clear(true,true,false);renderer.render(scene,camera);
  renderer.setRenderTarget(null);
  if(WANT_POST){POST.comp.uniforms.uT.value=clock;POST.comp.uniforms.uFade.value=fadeIn;renderPost();}
}
function frame(now){
  if(!running)return;
  const raw=(now-tPrev)/1000||0;const dt=Math.min(raw,.05);tPrev=now;clock+=dt;
  fadeIn=INTRO.t0?sat((now-INTRO.t0)/700):1;
  if(!PERF.locked&&clock>2.2){PERF.acc+=raw;PERF.n++;if(PERF.n>=40||PERF.acc>.9){const avg=PERF.acc/PERF.n;PERF.acc=0;PERF.n=0;if(avg>.023&&PERF.scale>.55){PERF.scale=Math.max(.55,PERF.scale*(avg>.05?.64:.85));resize();}else if(avg<.0138&&PERF.scale<1){PERF.scale=Math.min(1,PERF.scale+.08);resize();}}}
  RIG.prog=progressFor(scrollY);
  RIG.smooth=REDUCE?RIG.prog:damp(RIG.smooth,RIG.prog,5.2,dt);
  RIG.mx=damp(RIG.mx,RIG.tmx,2.6,dt);RIG.my=damp(RIG.my,RIG.tmy,2.6,dt);
  if(INTRO.t0){const el=(now-INTRO.t0)/1000;RIG.intro=sat(el/2.4);}
  applyCamera();updateWorld(dt);render();
  requestAnimationFrame(frame);
}

const JOBS=[
  ['Reading the type',()=>document.fonts&&document.fonts.load('600 190px Wordmark')],
  ['Waking the renderer',()=>{initGL();buildRig();buildLights();}],
  ['Loading the night',()=>Promise.all([loadTex('assets/env-night.jpg'),loadTex('assets/door-hires.jpg'),loadCutout('assets/tree-night.jpg')]).then(t=>{WORLD.tex.env=t[0];WORLD.tex.door=t[1];WORLD.tex.tree=t[2];})],
  ['Painting the forest',()=>buildBackdrop()],
  ['Carving the doors',()=>buildDoors3D()],
  ['Growing the orchard',()=>buildTree3D()],
  ['Raising the mist',()=>buildParticles()],
  ['Cutting the word',()=>buildWordmark()],
  ['Polishing the light',()=>{initPost();measure();}]
];
function boot(){
  makeGrain();buildDoorsDOM();buildHangTags();wireModal();wireExtras();
  wireReveals();wireForeground();wireNav();wireHeroExit();wireCursor();
  document.body.classList.add('is-locked');
  let i=0;
  const step=()=>{
    const j=JOBS[i];
    const done=()=>{i++;const p=i/JOBS.length;preFill.style.right=((1-p)*100).toFixed(1)+'%';prePct.textContent=Math.round(p*100);const pj=$('#pre-job');if(pj&&JOBS[i])pj.textContent=JOBS[i][0];if(i<JOBS.length)setTimeout(step,16);else setTimeout(start,220);};
    let r;try{r=j[1]();}catch(err){if(i<=1){if(qs('nogl','0')==='0')console.error('[kovidh] job "'+j[0]+'" failed',err);return fallback(err);}}
    (r&&r.then)?r.then(done,done):done();
  };
  setTimeout(step,60);
}
function revealHero(){
  document.body.classList.remove('is-locked');
  $('#hero').querySelectorAll('[data-rv],.mask-line').forEach((e,i)=>setTimeout(()=>e.classList.add('rv-in'),REDUCE?0:120+i*95));
}
function openGate(){
  if(REDUCE){preEl.classList.add('open','done');revealHero();return;}
  preEl.classList.add('open');
  INTRO.t0=performance.now();
  setTimeout(()=>{preEl.classList.add('done');revealHero();},1000);
}
function fallback(err){
  document.documentElement.classList.add('no-webgl');document.body.classList.add('no-webgl');
  preEl.classList.add('open');setTimeout(()=>preEl.classList.add('done'),REDUCE?0:900);
  $$('[data-rv],.mask-line').forEach(e=>e.classList.add('rv-in'));
  window.__kovidh={fallback:true,error:String(err&&err.message||err)};
}
function start(){
  addEventListener('resize',()=>resize(),{passive:true});
  addEventListener('orientationchange',()=>setTimeout(resize,250));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)running=false;else if(!running){running=true;tPrev=performance.now();requestAnimationFrame(frame);}});
  resize();
  const shot=Q.get('shot');
  if(shot!==null){RIG.intro=1;fadeIn=1;INTRO.t0=0;const n=clamp(parseInt(shot,10)||0,0,SECS.length-1);scrollTo(0,anchors[n]);RIG.smooth=RIG.prog=progressFor(anchors[n]);$$('[data-rv],.mask-line').forEach(e=>e.classList.add('rv-in'));document.body.classList.remove('is-locked');preEl.classList.add('done');}
  else{setTimeout(openGate,REDUCE?0:300);}
  running=true;tPrev=performance.now();INTRO.t0=shot!==null?0:(REDUCE?performance.now()-4000:0);
  requestAnimationFrame(frame);
  window.__kovidh={RIG,WORLD,CAM,renderer,scene,camera,anchors:()=>anchors};
}
if(document.readyState==='complete'||document.readyState==='interactive')setTimeout(boot,0);
else addEventListener('DOMContentLoaded',boot);
})();
