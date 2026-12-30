'use strict';
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)];
const media='img/new/';
const works=[
{id:'lion',name:'Instinto',style:'Realismo',desc:'Força e expressão em sombras profundas e texturas que seguem o movimento do braço.'},
{id:'fern',name:'Raiz',style:'Fine Line',desc:'Uma composição botânica em linhas delicadas, inspirada na leveza da natureza.'},
{id:'geometry',name:'Simetria',style:'Blackwork',tags:['Geométrico'],desc:'Contrastes marcantes e formas ornamentais constroem uma composição de equilíbrio.'},
{id:'dragon',name:'Guardião',style:'Oriental',desc:'Um dragão em movimento, em uma interpretação original de traços orientais.'},
{id:'statue',name:'O Olimpo',style:'Realismo',desc:'A expressão de uma escultura clássica reinterpretada em preto e cinza.'},
{id:'anime',name:'Lua Carmim',style:'Anime',tags:['Coloridas'],desc:'Uma personagem original de inspiração gráfica japonesa, com contrastes em vermelho e preto.'},
{id:'koi',name:'Correnteza',style:'Oriental',tags:['Coloridas'],desc:'Uma carpa em movimento, com cor, ritmo e formas fluidas.'},
{id:'raven',name:'Corvo',style:'Realismo',desc:'Asas, penumbra e textura em um estudo de realismo.'},
{id:'moon',name:'Noite Silenciosa',style:'Fine Line',desc:'Astros pequenos e delicados, com espaço e leveza.'},
{id:'sacred',name:'Geometria Viva',style:'Geométrico',tags:['Blackwork'],desc:'Linhas e padrões abstratos construídos com precisão visual.'},
{id:'flower',name:'Crisântemo',style:'Coloridas',desc:'Pétalas expressivas em tons vivos, numa composição original.'}
];
const categories=['Todos','Realismo','Fine Line','Blackwork','Oriental','Geométrico','Anime','Coloridas'];
const imgPath=id=>media+id+'.webp';
const get=(k,f)=>{try{return localStorage.getItem(k)||f}catch{return f}};
const put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const fine=matchMedia('(pointer:fine)');
let motionOff=reduced.matches || get('mdr-motion','on')==='off';
let mode=get('mdr-mode','immersive')==='gallery'?'gallery':'immersive',category='Todos',page='home';
let menuOpen=false,routeTimer,lastScroll=window.scrollY,opener=null,activePhoto=null,photoList=works,opening=false;
let quoteStep=0,quote={style:'',region:'',size:'',idea:'',reference:''};
const navbar=$('#navbar'), menu=$('#menu'), menuBtn=$('#menu-toggle'), dialog=$('#lightbox'), photoFull=$('#photo-full'), cursor=$('#cursor');
function setMotion(){document.body.classList.toggle('paused',motionOff);$('#motion-toggle').textContent=motionOff?'▶':'Ⅱ';$('#motion-toggle').setAttribute('aria-label',motionOff?'Retomar animações':'Pausar animações');$('#motion-toggle').setAttribute('aria-pressed',String(motionOff));}
setMotion();
$('#motion-toggle').onclick=()=>{motionOff=!motionOff;put('mdr-motion',motionOff?'off':'on');setMotion()};
reduced.addEventListener('change',e=>{if(e.matches){motionOff=true;setMotion()}});
function setMenu(open){menuOpen=open;menu.hidden=!open;menuBtn.setAttribute('aria-expanded',String(open));navbar.classList.remove('retracted');document.body.style.overflow=open?'hidden':'';if(open)requestAnimationFrame(()=>menu.querySelector('a').focus());else menuBtn.focus()}
menuBtn.onclick=()=>setMenu(!menuOpen);
$$('#menu nav a').forEach(a=>{a.addEventListener('pointerenter',()=>{$('#menu-photo').src=imgPath(a.dataset.preview)});a.addEventListener('focus',()=>{$('#menu-photo').src=imgPath(a.dataset.preview)});a.addEventListener('click',()=>setMenu(false))});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menuOpen)setMenu(false);if(menuOpen&&e.key==='Tab'){const els=[menuBtn,...$$('#menu a')],i=els.indexOf(document.activeElement);if(e.shiftKey&&i===0){e.preventDefault();els.at(-1).focus()}else if(!e.shiftKey&&i===els.length-1){e.preventDefault();els[0].focus()}}});
function applyRoute(){
 const hash=decodeURIComponent(location.hash.slice(1)||'inicio'),wanted=hash==='portfolio'?'portfolio':hash==='orcamento'?'quote':'home';
 const old=page;page=wanted;$('#home').hidden=page!=='home';$('#portfolio-page').hidden=page!=='portfolio';$('#quote-page').hidden=page!=='quote';
 document.title=page==='portfolio'?'INK GLASS | Studio MDR Tattoo':page==='quote'?'Orçamento | Studio MDR Tattoo':'Studio MDR Tattoo — Arte na pele';
 if(page==='home'){const target=document.getElementById(hash)||$('#inicio');requestAnimationFrame(()=>target.scrollIntoView({behavior:'instant',block:'start'}))}
 else{window.scrollTo({top:0,behavior:'instant'});if(page==='portfolio')renderWorks();else renderQuote()}
 navbar.classList.remove('retracted');lastScroll=window.scrollY;observeSections();if(old!==wanted)window.scrollTo(0,0);
 if(page==='home'&&hash!=='inicio')requestAnimationFrame(()=>document.getElementById(hash)?.scrollIntoView({behavior:'instant'}));
}
function route(){clearTimeout(routeTimer);const hash=location.hash.slice(1),wanted=hash==='portfolio'?'portfolio':hash==='orcamento'?'quote':'home';if(wanted!==page&&!motionOff){const ink=$('#ink-transition');ink.classList.remove('active');void ink.offsetWidth;ink.classList.add('active');routeTimer=setTimeout(applyRoute,310)}else applyRoute()}
window.addEventListener('hashchange',route);
function navigate(hash){if(location.hash==='#'+hash)applyRoute();else location.hash=hash}
let ticking=false;window.addEventListener('scroll',()=>{if(ticking)return;ticking=true;requestAnimationFrame(()=>{const y=window.scrollY;if(y<45||menuOpen||navbar.contains(document.activeElement)){navbar.classList.remove('retracted');lastScroll=y}else if(Math.abs(y-lastScroll)>7){navbar.classList.toggle('retracted',y>lastScroll);lastScroll=y}if(page==='home')updateProcess();ticking=false})},{passive:true});
navbar.addEventListener('focusin',()=>navbar.classList.remove('retracted'));
let observer;function observeSections(){if(observer)observer.disconnect();observer=new IntersectionObserver(entries=>{for(const e of entries){e.target.classList.toggle('offscreen',!e.isIntersecting);if(e.isIntersecting)$$('.reveal',e.target).forEach(el=>el.classList.add('in-view'))}},{rootMargin:'100px'});$$('.page:not([hidden]) section, .footer-visual').forEach(el=>observer.observe(el))}
function viewTransition(update){if(document.startViewTransition&&!motionOff){try{return document.startViewTransition(update)}catch{}}update();return null}
function createWork(w,index,clazz='work'){const el=document.createElement('button');el.type='button';el.className=clazz;el.dataset.id=w.id;el.setAttribute('aria-label','Ver '+w.name+' — '+w.style);const image=document.createElement('img');image.src=imgPath(w.id);image.alt='Tatuagem demonstrativa: '+w.name;image.loading=clazz==='pan-card'?'eager':'lazy';image.decoding='async';el.append(image);if(clazz==='work'){const label=document.createElement('span');label.textContent=w.name;const small=document.createElement('small');small.textContent=w.style;label.append(small);el.append(label)}el.addEventListener('click',()=>{if(clazz==='pan-card'&&dragged)return;openPhoto(w,el,clazz==='work'?filteredWorks():works)});return el}
function filteredWorks(){return works.filter(w=>category==='Todos'||w.style===category||w.tags?.includes(category))}
const worksEl=$('#works');const layouts=[[1,4,1,4,-4,1.1],[5,4,1,3,4,.65],[9,4,1,4,-5,1],[2,4,5,4,4,.9],[6,3,4,4,-6,.6],[9,4,6,4,5,1.25],[1,4,9,4,-4,.85],[5,4,8,4,3,.8],[9,3,10,4,-5,.7],[2,4,13,4,5,.9],[7,5,13,4,-3,1.1]];
function renderFilters(){const f=$('#filters');f.replaceChildren();categories.forEach(c=>{const b=document.createElement('button');b.textContent=c;b.setAttribute('aria-pressed',String(c===category));b.onclick=()=>{category=c;updateGallery(true)};f.append(b)})}
function renderWorks(){worksEl.className='works '+mode;$('#immersive').setAttribute('aria-pressed',String(mode==='immersive'));$('#gallery').setAttribute('aria-pressed',String(mode==='gallery'));renderFilters();worksEl.replaceChildren();const list=filteredWorks();list.forEach((w,i)=>{const el=createWork(w,i);const l=layouts[i%layouts.length];el.style.gridColumn=l[0]+'/span '+l[1];el.style.gridRow=l[2]+'/span '+l[3];el.style.setProperty('--rot',l[4]+'deg');el.style.setProperty('--depth',l[5]);el.style.setProperty('--ratio',[.86,1.05,.88,.95,1.18,.86][i%6]);el.style.setProperty('--delay',(-i*.6)+'s');el.style.setProperty('--duration',(5.5+i%4)+'s');el.style.viewTransitionName='work-'+w.id;worksEl.append(el)});if(list.length===1)worksEl.style.minHeight='400px';else worksEl.style.minHeight=''}
function updateGallery(animate=false){if(animate)viewTransition(renderWorks);else renderWorks()}
$('#immersive').onclick=()=>{if(mode==='immersive')return;mode='immersive';put('mdr-mode',mode);updateGallery(true)};
$('#gallery').onclick=()=>{if(mode==='gallery')return;mode='gallery';put('mdr-mode',mode);updateGallery(true)};
$('#portfolio-page').addEventListener('pointermove',e=>{if(!fine.matches||motionOff||mode!=='immersive'||dialog.open)return;let r=worksEl.getBoundingClientRect();worksEl.style.setProperty('--mx',((e.clientX-r.left-r.width/2)/r.width*25)+'px');worksEl.style.setProperty('--my',((e.clientY-r.top-r.height/2)/r.height*22)+'px')});
$('#portfolio-page').addEventListener('pointerleave',()=>{if(dialog.open)return;worksEl.style.setProperty('--mx','0px');worksEl.style.setProperty('--my','0px')});
function setPhoto(w){activePhoto=w;photoFull.src=imgPath(w.id);photoFull.alt='Tatuagem demonstrativa '+w.name;$('#photo-category').textContent=w.style;$('#photo-title').textContent=w.name;$('#photo-description').textContent=w.desc;$('#photo-count').textContent=(photoList.indexOf(w)+1)+' / '+photoList.length}
// The native dialog lives in the browser's top layer. Animate only one image there,
 // rather than taking competing document-wide snapshots of the floating gallery.
let sourcePhoto=null, previousOverflow='';
function imageRect(element,reference){
 const r=element.getBoundingClientRect(),nw=reference.naturalWidth||1,nh=reference.naturalHeight||1;
 const scale=Math.min(r.width/nw,r.height/nh),w=nw*scale,h=nh*scale;
 return {left:r.left+(r.width-w)/2,top:r.top+(r.height-h)/2,width:w,height:h};
}
function visibleRect(r){return r.width>2&&r.height>2&&r.bottom!==0&&r.left+r.width>0&&r.top+r.height>0&&r.left<innerWidth&&r.top<innerHeight}
async function flyPhoto(src,from,to,duration,reverse=false){
 const flyer=document.createElement('img');flyer.className='photo-flight';flyer.alt='';flyer.setAttribute('aria-hidden','true');flyer.src=src;
 Object.assign(flyer.style,{left:to.left+'px',top:to.top+'px',width:to.width+'px',height:to.height+'px'});
 dialog.append(flyer);
 const start='translate3d('+(from.left-to.left)+'px,'+(from.top-to.top)+'px,0) scale('+from.width/to.width+','+from.height/to.height+')';
 try{await flyer.animate([{transform:start,borderRadius:reverse?'0px':'8px'},{transform:'none',borderRadius:reverse?'6px':'0px'}],{duration,easing:'cubic-bezier(.22,.78,.22,1)',fill:'forwards'}).finished}catch{}finally{flyer.remove()}
}
function releasePhoto(){
 if(sourcePhoto){sourcePhoto.classList.remove('photo-source');sourcePhoto=null}
 document.body.classList.remove('photo-open');
 document.body.style.overflow=previousOverflow;
 dialog.classList.remove('photo-animating','photo-opening','photo-closing','photo-ready');
 $$('.photo-flight',dialog).forEach(el=>el.remove());
 opening=false;
}
async function openPhoto(w,el,list){
 if(dialog.open||opening)return;
 opening=true;opener=el;photoList=list;setPhoto(w);
 const src=el.querySelector('img'),from=src.getBoundingClientRect();
 previousOverflow=document.body.style.overflow;sourcePhoto=el;
 document.body.classList.add('photo-open');document.body.style.overflow='hidden';
 const animated=!motionOff&&visibleRect(from)&&typeof src.animate==='function';
 if(animated)dialog.classList.add('photo-animating','photo-opening');
 try{
  dialog.showModal();sourcePhoto.classList.add('photo-source');
  if(animated){
   const to=imageRect(photoFull,src);
   if(visibleRect(to))await flyPhoto(src.currentSrc||src.src,from,to,540);
  }
  dialog.classList.remove('photo-animating','photo-opening');dialog.classList.add('photo-ready');
  $('#modal-close').focus({preventScroll:true});
 }catch(err){if(dialog.open)dialog.close();releasePhoto();console.error('Falha ao abrir fotografia:',err)}
 finally{opening=false}
}
async function closePhoto(){
 if(!dialog.open||opening)return;
 opening=true;const el=opener;
 // When the viewer advances to another work, return to that work if it is still visible.
 const target=(el?.dataset.id===activePhoto?.id?el:(page==='portfolio'?worksEl.querySelector('[data-id="'+activePhoto?.id+'"]'):track.querySelector('[data-id="'+activePhoto?.id+'"]')));
 const dest=target?.querySelector('img'),to=dest?.getBoundingClientRect(),from=imageRect(photoFull,photoFull);
 try{
  if(!motionOff&&dest&&to&&visibleRect(to)&&visibleRect(from)&&typeof photoFull.animate==='function'){
   target.classList.add('photo-source');dialog.classList.add('photo-animating','photo-closing');dialog.classList.remove('photo-ready');
   await flyPhoto(photoFull.currentSrc||photoFull.src,from,to,490,true);
  }else if(!motionOff){
   try{await $('.dialog-inner',dialog).animate([{opacity:1},{opacity:0}],{duration:190,fill:'forwards'}).finished}catch{}
  }
 }finally{
  target?.classList.remove('photo-source');
  if(dialog.open)dialog.close();
  $('.dialog-inner',dialog).getAnimations().forEach(a=>a.cancel());
  releasePhoto();
  el?.focus({preventScroll:true});
 }
}
function movePhoto(diff){
 if(!dialog.open||opening)return;
 let i=photoList.indexOf(activePhoto);setPhoto(photoList[(i+diff+photoList.length)%photoList.length]);
 if(!motionOff)photoFull.animate([{opacity:.35},{opacity:1}],{duration:260});
}
$('#modal-close').onclick=closePhoto;
$('#photo-prev').onclick=()=>movePhoto(-1);$('#photo-next').onclick=()=>movePhoto(1);
dialog.addEventListener('click',e=>{if(e.target===dialog)closePhoto()});
dialog.addEventListener('cancel',e=>{e.preventDefault();closePhoto()});
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();movePhoto(-1)}if(e.key==='ArrowRight'){e.preventDefault();movePhoto(1)}});
$('#photo-quote').onclick=()=>{if(opening)return;const w=activePhoto;dialog.close();releasePhoto();quote={style:w.style,region:'',size:'',idea:'',reference:w.name};quoteStep=0;navigate('orcamento')};
const pan=$('#panorama'),track=$('#panorama-track');let panOffset=0,velocity=0,targetVelocity=0,dragging=false,dragged=false,lastX=0,downX=0,panVisible=true,orbitVisible=false;const panItems=works.map((w,i)=>{const el=createWork(w,i,'pan-card');track.append(el);return el});
function renderPan(){if(page!=='home'||!panVisible)return;const w=pan.clientWidth,card=panItems[0].offsetWidth||180,space=card*.86,period=space*panItems.length;panItems.forEach((el,i)=>{let x=((i*space+panOffset+period/2)%period+period)%period-period/2;const norm=Math.min(1,Math.abs(x)/(w*.55));el.style.transform='translate(-50%,-50%) translate3d('+x+'px,'+(norm*18)+'px,'+(-norm*150)+'px) rotateY('+(-Math.sign(x)*norm*44)+'deg) scale('+(1-norm*.12)+')';el.style.zIndex=String(Math.round(100-norm*50));el.style.visibility=Math.abs(x)>w/2+card?'hidden':'visible'})}
pan.addEventListener('pointermove',e=>{const r=pan.getBoundingClientRect();if(dragging){const d=e.clientX-lastX;panOffset+=d;velocity=d*.85;lastX=e.clientX;if(Math.abs(e.clientX-downX)>7)dragged=true;renderPan()}else if(fine.matches&&!motionOff){let x=(e.clientX-r.left-r.width/2)/(r.width/2);targetVelocity=Math.abs(x)<.12?0:-Math.max(0,Math.abs(x)-.12)*Math.sign(x)*4.8}});
pan.addEventListener('pointerleave',()=>{targetVelocity=0;if(!dragging)velocity*=.7});pan.addEventListener('pointerdown',e=>{dragging=true;dragged=false;downX=lastX=e.clientX;targetVelocity=0;velocity=0});window.addEventListener('pointerup',()=>{if(dragging){dragging=false;targetVelocity=0;setTimeout(()=>dragged=false,250)}});pan.addEventListener('pointercancel',()=>{dragging=false;velocity=0});pan.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();panOffset+=e.key==='ArrowLeft'?150:-150;renderPan()}});
const orbit=$('#orbit-field');const orbitPics=['dragon','fern','statue','koi','geometry','anime'].map(id=>{const img=document.createElement('img');img.className='orbit-pic';img.src=imgPath(id);img.alt='';img.loading='lazy';orbit.append(img);return img});let orbitTime=0;
function renderOrbit(){if(!orbitVisible||page!=='home')return;const width=orbit.clientWidth,height=orbit.clientHeight;const narrow=width<620;orbitPics.forEach((el,i)=>{const a=i*Math.PI*2/orbitPics.length+orbitTime;const rx=narrow?Math.max(0,width/2-el.offsetWidth/2-13):width*.37,ry=narrow?height*.35:height*.33;const x=width/2+Math.cos(a)*rx,y=height/2+Math.sin(a)*ry+Math.sin(orbitTime*7+i)*10;el.style.transform='translate3d('+(x-el.offsetWidth/2)+'px,'+(y-el.offsetHeight/2)+'px,0) rotate('+(Math.sin(a)*7)+'deg) scale('+(0.85+Math.sin(a+i)*.12)+')';el.style.opacity=.83})}
new IntersectionObserver(entries=>{for(const e of entries){if(e.target===pan){panVisible=e.isIntersecting;if(panVisible)renderPan()}else {orbitVisible=e.isIntersecting;if(orbitVisible)renderOrbit()}}}).observe(pan);
const oi=new IntersectionObserver(e=>{orbitVisible=e[0].isIntersecting;if(orbitVisible)renderOrbit()});oi.observe(orbit);
let lastFrame=performance.now();
function frame(t){const dt=Math.min(2,(t-lastFrame)/16.67);lastFrame=t;if(!dragging&&page==='home'&&panVisible&&!motionOff&&!dialog.open){velocity+=(targetVelocity-velocity)*.07*dt;panOffset+=velocity*dt;if(Math.abs(velocity)>.01)renderPan()}if(orbitVisible&&!motionOff&&!dialog.open&&page==='home'){orbitTime+=.0011*dt;renderOrbit()}requestAnimationFrame(frame)}requestAnimationFrame(frame);window.addEventListener('resize',()=>{renderPan();renderOrbit();if(page==='home')updateProcess()});
const styleMap={Realismo:'lion','Fine Line':'fern',Blackwork:'geometry',Oriental:'dragon',Geométrico:'sacred',Anime:'anime',Coloridas:'flower'};
Object.entries(styleMap).forEach(([c,id])=>{const a=document.createElement('a');a.href='#portfolio';a.className='style-panel';a.innerHTML='<img src="'+imgPath(id)+'" alt="" loading="lazy"><span>'+c+'</span>';a.onclick=e=>{e.preventDefault();category=c;navigate('portfolio')};$('#styles-track').append(a)});
for(let c=0;c<5;c++){const col=document.createElement('div');col.className='mosaic-col';for(let j=0;j<4;j++){const img=document.createElement('img');img.src=imgPath(works[(c*3+j*2)%works.length].id);img.alt='';img.loading='lazy';col.append(img)}$('#mosaic').append(col)}
const stepTexts=['O desenho nasce no papel, onde proporção e intenção se encontram.','O estêncil transfere o desenho para a pele, orientando posicionamento e composição.','A arte final transforma as linhas em uma expressão pessoal.'];
let processStep=-1;function setProcess(i){if(i===processStep)return;processStep=i;$$('#process-frame img').forEach((img,j)=>img.classList.toggle('active',i===j));$$('#process-steps button').forEach((b,j)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',String(i===j))});$('#step-text').textContent=stepTexts[i]}
function processPin(){const p=$('#processo'),sticky=p.querySelector('.process-sticky');return {p,sticky,enabled:!motionOff&&getComputedStyle(sticky).position==='sticky',travel:Math.max(1,p.offsetHeight-sticky.offsetHeight)}}
function updateProcess(){const {p,enabled,travel}=processPin();if(!enabled)return;const r=p.getBoundingClientRect(),progress=Math.max(0,Math.min(.999,-r.top/travel));setProcess(Math.floor(progress*3))}
$$('#process-steps button').forEach(b=>b.onclick=()=>{const i=+b.dataset.step;setProcess(i);const {p,enabled,travel}=processPin();if(enabled){window.scrollTo({top:p.getBoundingClientRect().top+window.scrollY+travel*(i+.5)/3,behavior:'smooth'})}});setProcess(0);
const faqs=[['Fazer tatuagem dói?','A sensibilidade varia de acordo com a região, o tamanho e a tolerância individual. Converse com o profissional sobre a sua experiência.'],['Como é definido o orçamento?','O valor depende do tamanho, da complexidade, do estilo e da região do corpo. Envie uma descrição da ideia para receber uma avaliação personalizada.'],['Preciso levar uma referência?','Você pode trazer fotos, desenhos ou apenas uma ideia. As referências ajudam a definir a composição, sem precisar copiar uma tatuagem existente.'],['Como cuidar da tatuagem?','Siga as orientações de cicatrização do profissional, mantenha a higiene e evite exposição solar durante a recuperação. Procure assistência médica se houver sintomas preocupantes.'],['Como agendar uma sessão?','Entre em contato pelo WhatsApp para apresentar a sua ideia, consultar o orçamento e combinar a disponibilidade.']];
let faqIndex=0,faqX=0;faqs.forEach(([q,a],i)=>{const el=document.createElement('article');el.className='faq-slide';el.dataset.number=String(i+1).padStart(2,'0');el.innerHTML='<p class="eyebrow">Pergunta '+String(i+1).padStart(2,'0')+'</p><h3>'+q+'</h3><p>'+a+'</p>';$('#faq-track').append(el);const dot=document.createElement('button');dot.setAttribute('aria-label','Pergunta '+(i+1));dot.onclick=()=>setFaq(i);$('#faq-dots').append(dot)});
function setFaq(i){faqIndex=(i+faqs.length)%faqs.length;$('#faq-track').style.transform='translateX('+(-faqIndex*100)+'%)';$('#faq-count').textContent=String(faqIndex+1).padStart(2,'0')+' / 05';$$('.faq-dots button').forEach((b,j)=>{b.classList.toggle('active',j===faqIndex);b.setAttribute('aria-pressed',String(j===faqIndex))});$$('.faq-slide').forEach((s,j)=>s.setAttribute('aria-hidden',String(j!==faqIndex)))}
$('#faq-prev').onclick=()=>setFaq(faqIndex-1);$('#faq-next').onclick=()=>setFaq(faqIndex+1);$('#faq-carousel').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();setFaq(faqIndex+(e.key==='ArrowLeft'?-1:1))}});$('#faq-carousel').addEventListener('pointerdown',e=>faqX=e.clientX);$('#faq-carousel').addEventListener('pointerup',e=>{if(Math.abs(e.clientX-faqX)>45)setFaq(faqIndex+(e.clientX<faqX?1:-1))});setFaq(0);
const regions=['Braço','Antebraço','Ombro','Peito','Costas','Perna','Outra'];
function options(items,key){return '<div class="quote-options">'+items.map(x=>'<button type="button" class="quote-option" data-choice="'+x+'" data-key="'+key+'" aria-pressed="'+(quote[key]===x)+'">'+x+'</button>').join('')+'</div>'}
let bodySide='front';
function bodyMap(){
 const part=(region,d)=>'<path '+(region?'data-region="'+region+'"':'')+' d="'+d+'"/>';
 function silhouette(back){
  return '<svg class="body-face '+(back?'body-rear':'body-front')+'" viewBox="0 0 120 254" aria-hidden="true">'+
    '<path class="neutral" d="M45 26 Q45 8 60 8 Q75 8 75 26 L72 39 Q67 45 65 45 L65 49 H55 V45 Q48 42 47 39Z"/>'+
    '<path class="neutral" d="M55 45 L65 45 L68 51 L52 51Z"/>'+
    part('Ombro','M52 49 Q38 49 30 56 Q26 62 25 70 L38 77 L43 63 L52 57Z M68 49 Q82 49 90 56 Q94 62 95 70 L82 77 L77 63 L68 57Z')+
    (back?part('Costas','M52 49 H68 L77 63 L82 77 Q77 97 78 111 L80 124 Q70 130 60 130 Q50 130 40 124 L42 111 Q43 97 38 77 L43 63Z'):(part('Peito','M52 49 H68 L77 63 L82 77 Q76 94 60 94 Q44 94 38 77 L43 63Z')+'<path class="neutral" d="M43 92 Q51 96 60 96 Q69 96 77 92 L78 111 L80 124 Q70 130 60 130 Q50 130 40 124 L42 111Z"/>'))+
    part('Braço','M25 70 L38 77 L31 106 L19 103Z M95 70 L82 77 L89 106 L101 103Z')+
    part('Antebraço','M19 103 L31 106 L22 135 L12 132Z M101 103 L89 106 L98 135 L108 132Z')+
    '<path class="neutral" d="M12 132 L22 135 L20 145 Q15 151 10 145 L8 140Z M108 132 L98 135 L100 145 Q105 151 110 145 L112 140Z"/>'+
    '<path class="neutral" d="M40 124 Q50 130 60 130 Q70 130 80 124 L83 144 L76 150 L65 150 L60 141 L55 150 L44 150 L37 144Z"/>'+
    part('Perna','M44 150 L55 150 L58 189 L54 231 L43 231 L40 188 L37 144Z M76 150 L65 150 L62 189 L66 231 L77 231 L80 188 L83 144Z')+
    '<path class="neutral" d="M43 231 H54 L55 242 Q47 247 34 244 L35 239Z M66 231 H77 L85 239 L86 244 Q73 247 65 242Z"/>'+
    (back?'<path class="body-detail" d="M60 56 L60 119 M47 70 Q51 82 57 85 M73 70 Q69 82 63 85"/>':'<path class="body-detail" d="M60 55 V92 M45 81 Q53 85 60 83 Q67 85 75 81 M50 106 Q60 109 70 106"/>')+'</svg>';
 }
 return '<div class="body-diagram"><div class="body-side-switch" aria-label="Vista do corpo"><button type="button" data-side="front">Frente</button><button type="button" data-side="back">Costas</button></div><div class="body-perspective"><div class="body-turn">'+silhouette(false)+silhouette(true)+'</div></div><p class="body-view-label" aria-live="polite"></p></div>';
}
function syncBody(){
 const turn=$('.body-turn',qcontent);if(!turn)return;
 turn.classList.toggle('is-back',bodySide==='back');
 $$('.body-side-switch button',qcontent).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.side===bodySide)));
 $('.body-view-label',qcontent).textContent=bodySide==='back'?'Vista traseira':'Vista frontal';
 $$('[data-region]',qcontent).forEach(p=>p.classList.toggle('selected',p.dataset.region===quote.region));
 $$('[data-key="region"]',qcontent).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.choice===quote.region)));
 $('#quote-next').disabled=!quote.region;
}
function selectRegion(region){
 quote.region=region;
 if(region==='Costas')bodySide='back';
 else if(region==='Peito')bodySide='front';
 syncBody();
}
const qcontent=$('#quote-content');
function renderQuote(){let labels=['Estilo','Região','Tamanho','Sua ideia','Referências','Resumo'];$('#quote-progress').textContent='Etapa '+(quoteStep+1)+' de 6 · '+labels[quoteStep];$('#quote-bar').style.width=(quoteStep+1)/6*100+'%';$('#quote-back').hidden=quoteStep===0;$('#quote-next').textContent=quoteStep===5?'Enviar pelo WhatsApp':'Continuar';
if(quoteStep===0)qcontent.innerHTML='<h2 class="quote-question">Qual estilo você deseja?</h2>'+options([...categories.slice(1),'Piercing','Ainda não decidi'],'style');
if(quoteStep===1){if(quote.region==='Costas')bodySide='back';else if(quote.region==='Peito')bodySide='front';qcontent.innerHTML='<h2 class="quote-question">Em qual região do corpo?</h2><div class="body-selector">'+bodyMap()+options(regions,'region')+'</div>';}
if(quoteStep===2)qcontent.innerHTML='<h2 class="quote-question">Qual o tamanho aproximado?</h2>'+options(['Pequena','Média','Grande','Ainda não sei'],'size');
if(quoteStep===3){qcontent.innerHTML='<h2 class="quote-question"><label for="idea">Conte sua ideia.</label></h2><textarea id="idea" placeholder="Desenho, símbolos, cores, medidas…" maxlength="1000"></textarea>';$('#idea').value=quote.idea;$('#idea').oninput=e=>quote.idea=e.target.value}
if(quoteStep===4)qcontent.innerHTML='<h2 class="quote-question">Tem imagens de referência?</h2><p>Você pode enviar suas fotografias diretamente na conversa do WhatsApp depois de enviar a mensagem de orçamento. Não é necessário anexá-las aqui.</p>';
if(quoteStep===5){qcontent.innerHTML='<h2 class="quote-question">Seu projeto</h2><dl class="summary-list" id="summary-list"></dl><p class="quote-note">O orçamento será combinado pelo WhatsApp. Este site é demonstrativo.</p>';for(const [l,v] of [['Estilo',quote.style],['Região',quote.region],['Tamanho',quote.size],['Ideia',quote.idea||'A definir'],['Referência',quote.reference||'A enviar']]){const div=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=l;dd.textContent=v;div.append(dt,dd);$('#summary-list').append(div)}}
$$('[data-choice]',qcontent).forEach(b=>b.onclick=()=>{if(b.dataset.key==='region'){selectRegion(b.dataset.choice);return}quote[b.dataset.key]=b.dataset.choice;renderQuote()});$$('[data-region]',qcontent).forEach(p=>p.onclick=()=>selectRegion(p.dataset.region));$$('[data-side]',qcontent).forEach(b=>b.onclick=()=>{bodySide=b.dataset.side;syncBody()});if(quoteStep===1)syncBody();$('#quote-next').disabled=(quoteStep===0&&!quote.style)||(quoteStep===1&&!quote.region)||(quoteStep===2&&!quote.size)}
$('#quote-back').onclick=()=>{if(quoteStep>0){quoteStep--;renderQuote()}};
$('#quote-form').onsubmit=e=>{e.preventDefault();if($('#quote-next').disabled)return;if(quoteStep<5){quoteStep++;renderQuote();return}const msg='Olá! Gostaria de solicitar um orçamento pelo Studio MDR Tattoo.\nEstilo: '+quote.style+'\nRegião: '+quote.region+'\nTamanho: '+quote.size+'\nDescrição: '+(quote.idea||'A definir')+(quote.reference?'\nReferência demonstrativa: '+quote.reference:'');window.open('https://wa.me/5527992325642?text='+encodeURIComponent(msg),'_blank','noopener,noreferrer')};
const audio=$('#ambient');audio.src=media+'ambient.mp3?v=2';audio.volume=.45;const snd=$('#sound-toggle');snd.hidden=false;snd.onclick=async()=>{if(audio.paused){try{await audio.play();snd.setAttribute('aria-pressed','true');snd.setAttribute('aria-label','Desativar som ambiente');snd.textContent='♫'}catch{snd.setAttribute('aria-label','Som indisponível; tentar novamente')}}else{audio.pause();snd.setAttribute('aria-pressed','false');snd.setAttribute('aria-label','Ativar som ambiente');snd.textContent='♪'}};
let scrollTimer;document.addEventListener('pointermove',e=>{if(fine.matches){document.documentElement.classList.toggle('scroll-show',innerWidth-e.clientX<18);if(!motionOff&&!e.target.closest('.panorama, #lightbox')&&!dialog.open){cursor.classList.add('visible');cursor.style.left=e.clientX+'px';cursor.style.top=e.clientY+'px';const photo=e.target.closest('.work,.pan-card'),car=e.target.closest('.panorama,.faq-carousel');cursor.classList.toggle('large',!!(photo||car));cursor.querySelector('span').textContent=photo?'VER':car?'ARRASTE':''}else cursor.classList.remove('visible')}},{passive:true});document.addEventListener('pointerleave',()=>cursor.classList.remove('visible'));window.addEventListener('scroll',()=>{document.documentElement.classList.add('scroll-show');clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>document.documentElement.classList.remove('scroll-show'),800)},{passive:true});
applyRoute();renderPan();renderQuote();
const settings=$('#settings-panel'),settingsBtn=$('#audio-settings'),volume=$('#volume'),cursorSetting=$('#cursor-setting');let cursorEnabled=get('mdr-cursor','on')!=='off';cursorSetting.checked=cursorEnabled;let vol=Math.max(0,Math.min(100,Number(get('mdr-volume','45'))));volume.value=vol;audio.volume=vol/100;volume.oninput=()=>{audio.volume=Number(volume.value)/100;put('mdr-volume',volume.value)};cursorSetting.onchange=()=>{cursorEnabled=cursorSetting.checked;put('mdr-cursor',cursorEnabled?'on':'off');cursor.hidden=!cursorEnabled};cursor.hidden=!cursorEnabled;settingsBtn.onclick=()=>{settings.hidden=!settings.hidden;settingsBtn.setAttribute('aria-expanded',String(!settings.hidden));navbar.classList.remove('retracted')};document.addEventListener('click',e=>{if(!settings.hidden&&!settings.contains(e.target)&&!settingsBtn.contains(e.target)){settings.hidden=true;settingsBtn.setAttribute('aria-expanded','false')}});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!settings.hidden){settings.hidden=true;settingsBtn.setAttribute('aria-expanded','false');settingsBtn.focus()}});
const fx=new Audio(media+'transition.mp3');fx.preload='none';
function playFx(){if(audio.paused)return;fx.volume=Math.min(.5,audio.volume*.65);fx.currentTime=0;fx.play().catch(()=>{})}
document.addEventListener('click',e=>{if(e.target.closest('.work,.pan-card,#modal-close,#photo-prev,#photo-next,#immersive,#gallery,a[href="#portfolio"],a[href="#orcamento"]'))playFx()});
function setupLoading(root=document){$$('.work img,.pan-card img,.style-panel img',root).forEach(img=>{if(img.dataset.loadWatch)return;img.dataset.loadWatch='1';if(!img.complete){img.parentElement.classList.add('loading-image');const done=()=>img.parentElement?.classList.remove('loading-image');img.addEventListener('load',done,{once:true});img.addEventListener('error',done,{once:true})}})}
setupLoading();new MutationObserver(()=>setupLoading(worksEl)).observe(worksEl,{childList:true});
