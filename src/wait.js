/* v1.46 (RYU 2026-12-01, same as SpeakWorld v1.19): a screen while the app restarts in another explanation language.
   The language's colour, Jey saying 안녕하세요!, the message in the middle and one Korean phrase; shown about 3 s from the tap,
   even when the app is ready sooner (RYU: it feels more trustworthy than a flash). build.js puts this in index.html after #boot;
   __PAL__ / __BT__ are filled there. JC_WAIT(lang) is called by app.js and intro.js just before the reload. */
(function(){
var PAL=__PAL__,BT=__BT__,NM={en:"English",zh:"中文",vi:"Tiếng Việt",my:"မြန်မာ",uz:"Oʻzbekcha",bn:"বাংলা",ne:"नेपाली",mn:"Монгол",hi:"हिन्दी",lo:"ພາສາລາວ"};
var PH=[["감사합니다","gamsahamnida","Thank you"],["천천히 말해 주세요","cheoncheonhi malhae juseyo","Please speak slowly"],["다시 한번 말해 주세요","dasi hanbeon malhae juseyo","Please say it again"],
  ["화장실이 어디예요?","hwajangsiri eodiyeyo?","Where is the restroom?"],["괜찮아요","gwaenchanayo","It's okay"],["맛있어요","masisseoyo","It's delicious"],
  ["잘 부탁드립니다","jal butakdeurimnida","Nice to meet you (I look forward to working with you)"],["수고하셨습니다","sugohasyeosseumnida","Thank you for your hard work"]];
var MIN=2600,SW=2100,K="kolearn-en-v1";   /* SW = the language-change restart, 0.5 s shorter (RYU 2026-12-03, as SpeakWorld v1.50.8); MIN stays for the intro → lessons screen */
function st(){try{return JSON.parse(localStorage.getItem(K)||"{}")||{}}catch(e){return {}}}
function dark(s){var t=s.theme||"auto";try{return t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches)}catch(e){return false}}
/* first = on the old page (the phrase is not used up yet; the restarted page shows the same one and moves on) */
function build(L,first){var n=0;try{n=(+localStorage.getItem("jc-tip")||0)%PH.length;if(!first)localStorage.setItem("jc-tip",n+1)}catch(e){}
  var d=document.createElement("div"),p=PH[n];d.className="jw"+(dark(st())?" dk":"");d.style.setProperty("--wc",PAL[L]||"#005595");
  d.innerHTML='<div class="jw-mark" aria-hidden="true">한</div><div class="jw-c"><div class="jw-hi"><span class="jw-bub">안녕하세요!</span><img src="img/jey/jey.webp" alt="" width="80" height="112"></div>'+
    '<div class="jw-nm"><b>'+NM[L]+'</b> · 한국어</div><div class="jw-bar"><i></i></div><div class="jw-msg">'+(BT[L]||"Loading… please wait")+' · 불러오는 중</div></div>'+
    '<div class="jw-tip"><b>오늘의 한마디 · Korean phrase</b><span class="jw-ko">'+p[0]+'</span><span class="jw-rm">'+p[1]+'</span><span class="jw-en">'+p[2]+'</span></div>';
  return d}
window.JC_WAIT=function(L){try{sessionStorage.setItem("jc-wait",String(Date.now()))}catch(e){}
  try{var d=build(NM[L]?L:"en",1);d.style.cssText+=";z-index:2147483647;opacity:0;transition:opacity .18s";document.body.appendChild(d);document.documentElement.classList.add("jwcover");requestAnimationFrame(function(){d.style.opacity="1"})}catch(e){}};
/* v1.46.2 (RYU 2026-12-01): also when going from the intro into the lessons (no restart): the same screen for MIN, then it fades */
window.JC_WAITSHOW=function(L){try{var d=build(NM[L]?L:"en");document.body.appendChild(d);setTimeout(function(){d.classList.add("out");setTimeout(function(){d.remove()},400)},MIN)}catch(e){}};
/* after the restart: the same screen until the app's first render has taken the #boot pill away and MIN has passed */
var t=0;try{t=+sessionStorage.getItem("jc-wait")||0;sessionStorage.removeItem("jc-wait")}catch(e){}
if(!t||Date.now()-t>15000){launch();return;}
/* v1.60.0 (RYU 2026-12-02, 개선안 2-6): opening the home-screen app on iPhone / iPad shows a picture of this screen
   (img/splash, made by tools/splash.js, light or dark by the device). The page takes it over with the same screen and keeps it
   1.2 s more, then it fades, so a fast start is not a blink. Only the first page of a home-screen start
   (not a reload, not a browser tab, not the language-change restart above). */
function launch(){
  var sa=false;try{sa=navigator.standalone===true||matchMedia("(display-mode: standalone)").matches}catch(e){}
  try{if(!sa||sessionStorage.getItem("jc-launch"))return;sessionStorage.setItem("jc-launch","1")}catch(e){return}
  var dk=false;try{dk=matchMedia("(prefers-color-scheme: dark)").matches}catch(e){}
  var d=document.createElement("div");d.className="jw jl"+(dk?" dk":"");d.id="jlaunch";d.style.setProperty("--wc","#005595");d.style.zIndex="2147483646";try{var z=parseFloat(getComputedStyle(document.documentElement).zoom)||1;if(z!==1)d.style.zoom=String(1/z)}catch(e){}   /* v1.61.0: iPad Pro (html zoom 1.1) = same size as the picture */
  d.innerHTML='<div class="jw-mark" aria-hidden="true">한</div><div class="jw-c"><div class="jw-hi"><span class="jw-bub">안녕하세요!</span><img src="img/jey/jey.webp" alt="" width="80" height="112"></div>'+
    '<div class="jw-nm"><b>JeyCampus</b></div><div class="jw-msg">Korean for JJ Campus Life · 캠퍼스라이프 한국어</div></div>';
  document.body.appendChild(d);
  /* v1.61.3 (RYU 2026-12-02): it stays until the app (intro or lessons) is really there, at least 1.2 s, so a slow start shows nothing
     else in between; still waiting after 2.5 s → a small loading line (same in SpeakWorld v1.27.3, PhasaKAO v3.49.0) */
  var t0=Date.now(),gone=0,lm=0;function end(){if(gone)return;gone=1;clearInterval(iv);d.classList.add("out");setTimeout(function(){d.remove()},400)}
  var iv=setInterval(function(){var n=Date.now()-t0;if(n>=1200&&window.JC&&!document.getElementById("boot"))end();
    else if(n>2500&&!lm){lm=1;var m=document.createElement("div");m.className="jw-lm";m.textContent="Loading… · 불러오는 중";d.querySelector(".jw-c").appendChild(m)}},80);
  setTimeout(end,15000);
}
var L=st().lang||"en";if(!NM[L])L="en";
var d=build(L),R=document.documentElement;d.id="jwait";document.body.appendChild(d);R.classList.add("jwait");
var end=function(){clearInterval(iv);R.classList.remove("jwait");d.classList.add("out");setTimeout(function(){d.remove()},400)};
var iv=setInterval(function(){if(window.JC&&!document.getElementById("boot")&&Date.now()>=t+SW)end()},100);
setTimeout(end,14000);
})();
