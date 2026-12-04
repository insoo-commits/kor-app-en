/* core stickmap v1.0 (from kor-app; copy, do not edit here). Shared by PhasaKAO and JeyCampus. = SpeakWorld v1.65.0 (RYU 2026-12-04 chose option B):
   the sticky menu bar's side maps on a wide computer screen (CSS: core design §53). The map follows the hero map (--hmap url …/map-<code>.svg):
   img/stick/<code>-w.svg / -r.svg (tools/stick-map.mjs) carry stand-in colours (#010101 …) that get the theme's accent / sheet / muted / bar colours here.
   Shown only when the room beside the menu is at least 200px (about 1700px windows and wider). */
(function(){const mq=matchMedia("(hover:hover) and (pointer:fine) and (min-width:900px)"),st=document.getElementById("stick"),app=document.getElementById("app");if(!st||!app)return;
 const si=st.querySelector(".stin");if(!si)return;let svg=null,key="",busy=false;
 const code=()=>{const m=(getComputedStyle(document.documentElement).getPropertyValue("--hmap")||"").match(/map-([a-z]+)\.svg/);return m?m[1]:""};
 const probe=(p,v)=>{const t=document.createElement("i");t.style.cssText="position:absolute;width:0;height:0;"+p+":var("+v+")";app.appendChild(t);const cs=getComputedStyle(t),r=p==="color"?cs.color:cs.backgroundColor;t.remove();return r};
 const paint=()=>{if(!svg)return;const k=[probe("color","--accent"),probe("color","--sheet"),probe("color","--muted"),probe("background","--tbar")],kk=k.join();if(kk===key)return;key=kk;
  const f=s=>'url("data:image/svg+xml,'+encodeURIComponent(s.replace(/#010101/g,k[0]).replace(/#020202/g,k[0]).replace(/#030303/g,k[1]).replace(/#040404/g,k[2]).replace(/#050505/g,k[3]))+'")';
  st.style.setProperty("--sbw",f(svg[0]));st.style.setProperty("--sbr",f(svg[1]))};
 const side=()=>{if(!mq.matches||st.hidden)return;const r=si.getBoundingClientRect();if(!r.width)return;const z=si.offsetWidth/r.width,sd=(document.documentElement.clientWidth-r.width)/2*z;
  st.style.setProperty("--side",sd.toFixed(1)+"px");const on=sd>=200;st.classList.toggle("sbmap",on&&!!svg);const c=code();
  if(on&&!svg&&!busy&&c){busy=true;Promise.all(["w","r"].map(x=>fetch("img/stick/"+c+"-"+x+".svg").then(q=>q.ok?q.text():Promise.reject()))).then(a=>{svg=a;paint();side()}).catch(()=>{})}};
 new MutationObserver(()=>{side();paint()}).observe(st,{attributes:true,attributeFilter:["hidden"]});
 new MutationObserver(()=>{key="";paint()}).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme","class"]});
 try{matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{key="";paint()})}catch(e){}
 addEventListener("resize",side,{passive:true})})();
