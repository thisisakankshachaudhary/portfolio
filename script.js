const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const soundToggle=$("#soundToggle"), themeToggle=$("#themeToggle"), menuToggle=$("#menuToggle"), navLinks=$(".nav-links"), modal=$("#projectModal"), toast=$("#toast");
let soundOn=false, audioCtx=null, toastTimer;
function tone(freq=520,duration=.07,type="sine",volume=.035){if(!soundOn)return;try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.setValueAtTime(freq,audioCtx.currentTime);g.gain.setValueAtTime(volume,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+duration)}catch(e){}}
function ping(){tone(660,.06,"sine",.028);setTimeout(()=>tone(880,.08,"sine",.024),55)}
function cameraSound(){if(!soundOn)return;tone(1250,.035,"triangle",.035);setTimeout(()=>tone(520,.11,"triangle",.026),45);setTimeout(()=>tone(1650,.16,"sine",.012),80)}
function flipSound(){if(!soundOn)return;tone(260,.12,"sawtooth",.012);setTimeout(()=>tone(520,.10,"sine",.018),70);setTimeout(()=>tone(780,.14,"sine",.014),130)}
soundToggle.addEventListener("click",()=>{soundOn=!soundOn;soundToggle.setAttribute("aria-pressed",String(soundOn));soundToggle.innerHTML=soundOn?'♫ <span>sound on</span>':'♫ <span>sound off</span>';if(soundOn){ping();showToast("little sounds are on ♫")}else showToast("quiet mode activated")});
themeToggle.addEventListener("click",()=>{document.body.classList.toggle("night");tone(440,.08,"triangle");showToast(document.body.classList.contains("night")?"after-hours mode ✦":"back to the pink side ♡")});
menuToggle.addEventListener("click",()=>{navLinks.classList.toggle("open");tone(520,.05)});
$$(".nav-links a").forEach(a=>a.addEventListener("click",()=>navLinks.classList.remove("open")));
function showToast(message){toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2200)}
// Local clock
function updateClock(){const d=new Date();$("#clock").textContent="DELHI · "+d.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit",hour12:false})}updateClock();setInterval(updateClock,30000);
// Filterable Pinterest board
$$(".filter").forEach(btn=>btn.addEventListener("click",()=>{const f=btn.dataset.filter;$$(".filter").forEach(b=>b.classList.toggle("active",b===btn));$$(".pin-card").forEach(card=>{card.style.display=f==="all"||card.dataset.category===f?"inline-block":"none"});tone(570,.05)}));
// Project details modal
function openCard(card){$("#modalTitle").textContent=card.dataset.title;$("#modalDesc").textContent=card.dataset.desc;modal.classList.add("open");modal.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";ping()}
$$(".pin-card").forEach(card=>{card.addEventListener("click",()=>openCard(card));card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openCard(card)}})});
function closeModal(){modal.classList.remove("open");modal.setAttribute("aria-hidden","true");document.body.style.overflow=""}
$("#modalClose").addEventListener("click",closeModal);modal.addEventListener("click",e=>{if(e.target===modal)closeModal()});document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});
// Scroll reveals and back-to-top
const revealTargets=$$(".section-kicker,.intro-grid,.section-heading,.pin-card,.role,.tool-card,.contact-section>h2");
revealTargets.forEach(el=>el.classList.add("reveal"));
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");observer.unobserve(entry.target)}}),{threshold:.12});
revealTargets.forEach(el=>observer.observe(el));
const backTop=$("#backTop");window.addEventListener("scroll",()=>backTop.classList.toggle("show",window.scrollY>650),{passive:true});backTop.addEventListener("click",()=>{window.scrollTo({top:0,behavior:"smooth"});tone(720,.08)});
// Soft cursor glow on desktop
const glow=$(".cursor-glow");window.addEventListener("pointermove",e=>{glow.style.left=e.clientX+"px";glow.style.top=e.clientY+"px"},{passive:true});
// Tiny easter egg: click the logo 5 times
let logoClicks=0;$(".brand").addEventListener("click",e=>{logoClicks++;if(logoClicks>=5){e.preventDefault();showToast("you have excellent clicking instincts ✨");ping();logoClicks=0}});
// Subtle interface sounds on interactive elements when enabled
$$("a,button,.pin-card").forEach(el=>el.addEventListener("mouseenter",()=>tone(340,.025,"sine",.012)));


// Extra interaction layer: scroll progress, magnetic tilt, sparkle clicks and photo lightbox.
const progressBar = $("#scrollProgress");
function updateProgress(){
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
}
window.addEventListener("scroll", updateProgress, {passive:true});
updateProgress();

// Gentle pointer tilt on cards. Disabled on touch devices and reduced-motion preferences.
const canTilt = matchMedia("(hover:hover) and (pointer:fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches;
if(canTilt){
  $$(".archive-card,.tool-card,.pin-card").forEach(card=>{
    card.addEventListener("pointermove", e=>{
      const r=card.getBoundingClientRect(), x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
      card.style.transform=`perspective(900px) rotateX(${(0.5-y)*5}deg) rotateY(${(x-0.5)*6}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave",()=>{card.style.transform="";});
  });
}

// Tiny sparkle burst on deliberate clicks (not on every scroll/hover).
const sparkleLayer=$("#sparkleLayer");
document.addEventListener("click", e=>{
  if(e.target.closest("button,a,.pin-card,.archive-card")){
    const symbols=["✳","✦","♡","✧"];
    for(let i=0;i<5;i++){
      const s=document.createElement("span");s.className="sparkle";s.textContent=symbols[i%symbols.length];
      s.style.left=e.clientX+"px";s.style.top=e.clientY+"px";
      s.style.setProperty("--dx",(Math.random()*100-50)+"px");s.style.setProperty("--dy",(Math.random()*-100-15)+"px");
      sparkleLayer.appendChild(s);setTimeout(()=>s.remove(),850);
    }
  }
});

// Photo dump lightbox with keyboard navigation.
const lightbox=$("#lightbox"), lightboxImage=$("#lightboxImage"), lightboxCaption=$("#lightboxCaption");
const galleryPhotos=$$(".lightbox-trigger");
let activePhoto=0;
function showPhoto(index){
  if(!galleryPhotos.length)return;
  activePhoto=(index+galleryPhotos.length)%galleryPhotos.length;
  const a=galleryPhotos[activePhoto], img=$("img",a);
  lightboxImage.src=img.src;lightboxImage.alt=img.alt;lightboxCaption.textContent=a.querySelector("span")?.textContent||img.alt;
}
function openPhoto(index){showPhoto(index);lightbox.classList.add("open");lightbox.setAttribute("aria-hidden","false");document.body.classList.add("lightbox-open");ping();}
function closePhoto(){lightbox.classList.remove("open");lightbox.setAttribute("aria-hidden","true");document.body.classList.remove("lightbox-open");}
galleryPhotos.forEach((a,i)=>a.addEventListener("click",e=>{e.preventDefault();openPhoto(i)}));
$("#lightboxClose").addEventListener("click",closePhoto);
$("#lightboxPrev").addEventListener("click",()=>showPhoto(activePhoto-1));
$("#lightboxNext").addEventListener("click",()=>showPhoto(activePhoto+1));
lightbox.addEventListener("click",e=>{if(e.target===lightbox)closePhoto()});
document.addEventListener("keydown",e=>{
  if(!lightbox.classList.contains("open"))return;
  if(e.key==="Escape")closePhoto();
  if(e.key==="ArrowLeft")showPhoto(activePhoto-1);
  if(e.key==="ArrowRight")showPhoto(activePhoto+1);
});

// Archive tiles react as interactive destinations and reveal a small contextual toast.
$$(".archive-card").forEach(card=>{
  card.setAttribute("tabindex","0");
  card.setAttribute("role","button");
  const title=card.querySelector("h3")?.textContent||"creative archive";
  card.addEventListener("click",()=>showToast("the "+title+" folder is ready for your work ✳"));
  card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();showToast("the "+title+" folder is ready for your work ✳")}});
});

// The homepage Polaroid now flips with CSS hover/focus only. No click handler needed.


/* Layered mobile deck controller: bring each Polaroid to the front in turn. */
(function initPolaroidDeck(){
  function setup(){
    const grid=document.querySelector('.personal-gallery .photo-dump-grid');
    if(!grid || grid.dataset.deckReady==='true') return;
    grid.dataset.deckReady='true';
    const cards=Array.from(grid.querySelectorAll('.dump-photo'));
    if(!cards.length) return;
    let active=0, timer=null;
    const mq=window.matchMedia('(max-width:700px)');
    function paint(){
      cards.forEach((card,i)=>{
        card.classList.toggle('is-deck-active',i===active);
        card.classList.toggle('is-deck-behind',i!==active);
        card.style.setProperty('--deck-y',((i-active+cards.length)%cards.length)*5+'px');
        card.style.setProperty('--deck-x',((i-active+cards.length)%cards.length)*3+'px');
        card.style.zIndex=i===active?'10':String(5-((i-active+cards.length)%cards.length));
      });
    }
    function stop(){if(timer) clearInterval(timer);timer=null;}
    function start(){
      stop();
      if(mq.matches){
        paint();
        timer=setInterval(()=>{active=(active+1)%cards.length;paint();},2800);
      }else{
        cards.forEach(c=>c.classList.remove('is-deck-active','is-deck-behind'));
      }
    }
    mq.addEventListener?.('change',start);
    start();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',setup,{once:true});
  else setup();
})();

/* Expertise cards: scroll reveal, desktop magnetic spotlight/tilt, mobile tap-to-flip. */
(function initExpertisePlayground(){
 const cards=[...document.querySelectorAll('.expertise-section .expertise-card')];
 if(!cards.length)return;
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const fine=window.matchMedia('(hover:hover) and (pointer:fine)').matches;
 const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add('is-entered');reveal.unobserve(entry.target);}
 }),{threshold:.12});
 cards.forEach((card,i)=>{card.style.transitionDelay=reduce?'0ms':((i%6)*75)+'ms';reveal.observe(card);});
 if(fine&&!reduce){
  cards.forEach(card=>{
   card.addEventListener('pointermove',e=>{
    const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    card.style.setProperty('--tilt-y',((x-.5)*7)+'deg');
    card.style.setProperty('--tilt-x',((.5-y)*6)+'deg');
    card.style.setProperty('--mag-x',((x-.5)*5)+'px');
    card.style.setProperty('--mag-y',((y-.5)*5-4)+'px');
    card.style.setProperty('--spot-x',(x*100)+'%');card.style.setProperty('--spot-y',(y*100)+'%');
   });
   card.addEventListener('pointerleave',()=>{
    ['--tilt-x','--tilt-y','--mag-x','--mag-y'].forEach(p=>card.style.removeProperty(p));
    card.style.setProperty('--spot-x','50%');card.style.setProperty('--spot-y','50%');
   });
  });
 }else{
  cards.forEach(card=>{
   card.addEventListener('click',()=>{
    const next=!card.classList.contains('is-flipped');
    cards.forEach(other=>other.classList.remove('is-flipped'));
    card.classList.toggle('is-flipped',next);
   });
   card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();card.click();}});
  });
 }
})();


/* Reliable click/tap flip for expertise cards on every device. */
(function bindExpertiseFlip(){
 const bind=()=>{
  document.querySelectorAll('.expertise-section .expertise-card').forEach(card=>{
   if(card.dataset.flipBound==='1')return;
   card.dataset.flipBound='1';
   card.addEventListener('click',()=>{
    const shouldFlip=!card.classList.contains('is-flipped');
    document.querySelectorAll('.expertise-section .expertise-card.is-flipped').forEach(c=>c.classList.remove('is-flipped'));
    card.classList.toggle('is-flipped',shouldFlip);
   });
  });
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();
})();

/* Accessible explicit open state for rectangular expertise paper cards */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.expertise-section .expertise-card').forEach((card) => {
    if (card.dataset.paperRevealBound === '1') return;
    card.dataset.paperRevealBound = '1';
    const closeOthers = () => {
      document.querySelectorAll('.expertise-section .expertise-card.is-open').forEach((other) => {
        if (other !== card) other.classList.remove('is-open');
      });
    };
    card.addEventListener('mouseenter', () => { closeOthers(); card.classList.add('is-open'); });
    card.addEventListener('mouseleave', () => card.classList.remove('is-open'));
    card.addEventListener('focusin', () => { closeOthers(); card.classList.add('is-open'); });
    card.addEventListener('focusout', (event) => {
      if (!card.contains(event.relatedTarget)) card.classList.remove('is-open');
    });
    card.addEventListener('click', (event) => {
      if (event.target.closest('a,button')) return;
      const opening = !card.classList.contains('is-open');
      closeOthers();
      card.classList.toggle('is-open', opening);
    });
  });
});

/* Ensure paper reveal listeners bind whether script loads before or after DOM ready */
(function bindPaperRevealImmediately(){
 const bind=()=>{
  document.querySelectorAll('.expertise-section .expertise-card').forEach(card=>{
   if(card.dataset.paperRevealV2==='1')return;
   card.dataset.paperRevealV2='1';
   card.addEventListener('mouseenter',()=>card.classList.add('is-open'));
   card.addEventListener('mouseleave',()=>card.classList.remove('is-open'));
   card.addEventListener('focusin',()=>card.classList.add('is-open'));
   card.addEventListener('focusout',e=>{if(!card.contains(e.relatedTarget))card.classList.remove('is-open')});
   card.addEventListener('click',e=>{
    if(e.target.closest('a,button'))return;
    card.classList.toggle('is-open');
   });
  });
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();
})();
