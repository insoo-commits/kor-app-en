/* core iph v1.1 (from kor-app; copy, do not edit here) (RYU 2026-12-12 "윗쪽 흐림", same as SpeakWorld v1.165.0; RYU tested on iPhone: "흐림없어졌다").
   iPhone only. iOS 26 draws a soft blur over the page top unless a full-width opaque fixed bar sits at the very top
   (WebKit fixed-container edge: hit test at top centre 4px down, width >= 90%, solid background-color, no backdrop-filter).
   #ipedge = 12px bar; while the title band (header.top) is under it, it shows the band (solid colour = band's middle colour,
   v1.1 RYU "둘 다": ONE solid colour, same as the status bar fill, + a short fade under it into the band); after that it takes the sticky band's colour. #stick moves down 12px,
   the phone logo row (.pband) goes 2px up. ?iph=1 / ?iph=0 turns it on / off for this tab (tests). */
(function(){const H=document.documentElement;try{const q=/[?&]iph=([01])/.exec(location.search);if(q)sessionStorage.setItem("ko-iph",q[1]);const f=sessionStorage.getItem("ko-iph");if(!(f==="1"||(f!=="0"&&/iPhone|iPod/.test(navigator.userAgent))))return}catch(e){return}
 H.classList.add("iph");
 const st=document.createElement("style");st.textContent='#ipedge{display:none}html.iph #ipedge{display:block;position:fixed;top:0;left:0;right:0;height:12px;z-index:30;pointer-events:none;background-repeat:no-repeat}html.iph.iph-up #ipedge::after{content:"";position:absolute;left:0;right:0;top:12px;height:22px;background:linear-gradient(180deg,var(--ipc),color-mix(in srgb,var(--ipc) 0%,transparent))}html.iph body #stick{top:12px!important}html.iph:not(.vcwait) #vcdim{visibility:hidden}@media (max-width:600px){html.iph body #app#app#app#app#app#app header.top .pband{padding-top:calc(17px + env(safe-area-inset-top,0px))!important}}@media (min-width:601px){html.iph #ipedge{display:none}html.iph body #stick{top:0!important}}';document.head.appendChild(st);
 const go=()=>{const e=document.createElement("div");e.id="ipedge";document.body.insertBefore(e,document.body.firstChild);
  const C=/(rgba?\([^)]*\)|color\([^)]*\)|#[0-9a-f]{3,8})/gi;let last="";
  const f=()=>{const hd=document.querySelector("#app header.top"),r=hd&&hd.offsetParent!==null?hd.getBoundingClientRect():null,up=!!r&&r.bottom>12;
   let bg,img="none",sz="",pos="";
   if(up){const s=getComputedStyle(hd),im=s.backgroundImage;
    const L=im.slice(Math.max(im.lastIndexOf("radial-gradient"),im.lastIndexOf("linear-gradient"))),lc=L.match(C)||[];bg=s.backgroundColor!=="rgba(0, 0, 0, 0)"?s.backgroundColor:(/^radial/.test(L)?lc[1]:lc[0])||"#000"}
   else{const sk=document.getElementById("stick"),c=sk?getComputedStyle(sk).backgroundColor:"";bg=c&&c!=="rgba(0, 0, 0, 0)"?c:getComputedStyle(document.body).backgroundColor}
   const k=[bg,img,sz,pos].join("|");if(k===last)return;last=k;e.style.backgroundColor=bg;e.style.setProperty("--ipc",bg);e.style.backgroundImage=img;e.style.backgroundSize=sz;e.style.backgroundPosition=pos};
  addEventListener("scroll",f,{passive:true});addEventListener("resize",f);new MutationObserver(f).observe(H,{attributes:true,attributeFilter:["class","data-theme"]});
  try{matchMedia("(prefers-color-scheme:dark)").addEventListener("change",f)}catch(x){}f();setTimeout(f,800);setTimeout(f,2500)};
 if(document.body)go();else document.addEventListener("DOMContentLoaded",go)})();
