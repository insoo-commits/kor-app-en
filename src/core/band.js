/* core band v1.0 (from kor-app; copy, do not edit here). Shared by PhasaKAO and JeyCampus. = SpeakWorld v1.72.0 (RYU 2026-12-04 chose option B):
   the title band reaches both screen edges and the very top (CSS: core design §70). Measures the room beside/above the header in header px (the header sits
   inside the PC zoom) and picks the wide map img/hero/band-<code>.svg wherever the hero shows map-<code>.svg (PC, iPad landscape). */
(function(){const go=()=>{
(function(){const R=document.documentElement,h=document.querySelector("#app .top");if(!h)return;let busy=false;
 const fit=()=>{if(busy)return;busy=true;R.classList.remove("hband","hbw");
  const b=getComputedStyle(h,"::before"),img=b.backgroundImage||"",px=b.backgroundPositionX||"",rc=h.getBoundingClientRect();
  if(!rc.width||!h.offsetWidth){busy=false;return}
  const s=rc.width/h.offsetWidth,side=Math.max(0,(R.clientWidth-rc.width)/2/s),top=Math.max(0,(rc.top-R.getBoundingClientRect().top)/s),hh=h.offsetHeight;
  h.style.setProperty("--bs",side.toFixed(2)+"px");h.style.setProperty("--bt",top.toFixed(2)+"px");h.style.setProperty("--bh",hh+"px");
  const m=/^url\("?(.*)\/map-([a-z]+)\.svg"?\)$/.exec(img);
  if(m){h.style.setProperty("--bimg",'url("'+m[1]+"/band-"+m[2]+'.svg")');h.style.setProperty("--bx",(hh*1820/320).toFixed(1)+"px");R.classList.add("hbw")}
  else{const q=/100% - ([\d.]+)px/.exec(px);h.style.setProperty("--bx",(q?-q[1]:0)+"px")}
  R.classList.add("hband");busy=false};
 let t=0;const later=()=>{clearTimeout(t);t=setTimeout(fit,60)};
 fit();addEventListener("resize",later,{passive:true});addEventListener("pageshow",later);
 if(window.ResizeObserver)new ResizeObserver(later).observe(h);
 document.fonts&&document.fonts.ready.then(later)})();
};if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go()})();
