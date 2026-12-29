const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const soundToggle=$("#soundToggle"), themeToggle=$("#themeToggle"), menuToggle=$("#menuToggle"), navLinks=$(".nav-links"), modal=$("#projectModal"), toast=$("#toast");
let soundOn=false, audioCtx=null, toastTimer;
function tone(freq=520,duration=.07,type="sine",volume=.035){if(!soundOn)return;try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.setValueAtTime(freq,audioCtx.currentTime);g.gain.setValueAtTime(volume,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+duration)}catch(e){}}
function ping(){tone(660,.06);setTimeout(()=>tone(880,.08),55)}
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
