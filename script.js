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


 // Creative Archive — content is managed in Pages CMS (content/archive.json).
const archiveGrid = $("#archiveGrid");
const archiveLabels = {design:"DESIGN",video:"SHORT-FORM",photo:"PHOTOGRAPHY",writing:"WRITING",film:"FILM DIARY",other:"MISCELLANEOUS"};
function archiveEscape(value=""){return String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));}
function renderArchive(items){
  if(!archiveGrid)return;
  if(!Array.isArray(items)||!items.length){archiveGrid.innerHTML='<p class="archive-empty">Nothing in the camera roll just yet. Check back soon. ✳</p>';return;}
  archiveGrid.innerHTML=items.map((item,index)=>{
    const category=archiveLabels[item.category]?item.category:"other";
    const path=archiveEscape(item.asset||"");
    const title=archiveEscape(item.title||"Untitled creative");
    const description=archiveEscape(item.description||"");
    const alt=archiveEscape(item.alt||item.title||"Creative archive upload");
    const isVideo=/\.(mp4|webm|mov|m4v)(?:[?#].*)?$/i.test(item.asset||"");
    const media=isVideo?'<video src="'+path+'" muted playsinline preload="metadata" controls aria-label="'+alt+'"></video>':'<img src="'+path+'" alt="'+alt+'" loading="lazy">';
    const link=item.link?'<a class="asset-note archive-open-link" href="'+archiveEscape(item.link)+'" target="_blank" rel="noopener noreferrer">OPEN PROJECT ↗</a>':'<a class="asset-note archive-open-link" href="'+path+'" target="_blank" rel="noopener noreferrer">VIEW CREATIVE ↗</a>';
    return '<article class="archive-card '+(item.featured?'archive-card-large':'')+'" data-archive-type="'+category+'"><div class="archive-visual">'+media+'<span class="archive-sticker">'+String(index+1).padStart(2,"0")+' / '+archiveLabels[category]+'</span></div><div class="archive-card-copy"><span class="archive-meta">'+archiveLabels[category]+'</span><h3>'+title+'</h3><p>'+description+'</p>'+link+'</div></article>';
  }).join("");
  $$(".archive-card",archiveGrid).forEach(card=>card.addEventListener("click",e=>{if(e.target.closest("a,video,button"))return;showToast("a little something from my creative archive ✳");}));
  if(canTilt)$$(".archive-card",archiveGrid).forEach(card=>{
    card.addEventListener("pointermove",e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;card.style.transform=`perspective(900px) rotateX(${(0.5-y)*5}deg) rotateY(${(x-0.5)*6}deg) translateY(-4px)`;});
    card.addEventListener("pointerleave",()=>card.style.transform="");
  });
}
const archiveUrl = new URL("/portfolio/content/archive.json", window.location.origin);
fetch(archiveUrl.toString(), {cache:"no-store"}).then(response=>{
  if(!response.ok)throw new Error("Archive request failed: "+response.status);
  return response.json();
}).then(renderArchive).catch(error=>{
  console.error("Creative Archive:", error);
  if(archiveGrid)archiveGrid.innerHTML='<p class="archive-empty">The archive could not load just now. Please check back in a moment.</p>';
});

// Archive category filters
$$('.archive-tab').forEach(btn=>btn.addEventListener('click',()=>{
  const type=btn.dataset.archive;
  $$('.archive-tab').forEach(b=>b.classList.toggle('active',b===btn));
  $$('.archive-card').forEach(card=>{card.hidden=type!=='all'&&card.dataset.archiveType!==type;});
  tone(590,.05);
}));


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
