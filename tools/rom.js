// revised romanization with sound rules, tuned to the app's stored readings
const I=["g","kk","n","d","tt","r","m","b","pp","s","ss","","j","jj","ch","k","t","p","h"],V=["a","ae","ya","yae","eo","e","yeo","ye","o","wa","wae","oe","yo","u","wo","we","wi","yu","eu","ui","i"];
const F=["","ㄱ","ㄲ","ㄳ","ㄴ","ㄵ","ㄶ","ㄷ","ㄹ","ㄺ","ㄻ","ㄼ","ㄽ","ㄾ","ㄿ","ㅀ","ㅁ","ㅂ","ㅄ","ㅅ","ㅆ","ㅇ","ㅈ","ㅊ","ㅋ","ㅌ","ㅍ","ㅎ"];
const IN=[..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"];
const R={ㄱ:"k",ㄲ:"k",ㅋ:"k",ㄳ:"k",ㄺ:"k",ㄴ:"n",ㄵ:"n",ㄶ:"n",ㄷ:"t",ㅅ:"t",ㅆ:"t",ㅈ:"t",ㅊ:"t",ㅌ:"t",ㅎ:"t",ㄹ:"l",ㄼ:"l",ㄽ:"l",ㄾ:"l",ㅀ:"l",ㅁ:"m",ㄻ:"m",ㅂ:"p",ㅍ:"p",ㅄ:"p",ㄿ:"p",ㅇ:"ng"};
const SP={ㄳ:["ㄱ","ㅅ"],ㄵ:["ㄴ","ㅈ"],ㄶ:["ㄴ",""],ㄺ:["ㄹ","ㄱ"],ㄻ:["ㄹ","ㅁ"],ㄼ:["ㄹ","ㅂ"],ㄽ:["ㄹ","ㅅ"],ㄾ:["ㄹ","ㅌ"],ㄿ:["ㄹ","ㅍ"],ㅀ:["ㄹ",""],ㅄ:["ㅂ","ㅅ"]};
const HY=(()=>{const fs=require("fs"),c={};for(const f of ["K2","K4","K5","K6","K7","LS"])for(const b of require(require("path").join(__dirname,"../data/"+f+".json")))for(const w of [...b.w,...(b.f||[])])for(const [k,r] of [[w[0],w[1]],...(w[3]||[]).flatMap(e=>(e[3]||[]).map(g=>[g[0],g[1]]))]){if(!/^[가-힣]+$/.test(k)||!r)continue;for(let i=0;i+1<k.length;i++){const a=k.charCodeAt(i)-0xac00,d=k.charCodeAt(i+1)-0xac00;if(a%28||Math.floor(d/588)!==11)continue;const x=V[Math.floor(a%588/28)],y=V[Math.floor(d%588/28)],q=c[x+"|"+y]=c[x+"|"+y]||[0,0];if(r.includes(x+"-"+y))q[1]++;else if(r.includes(x+y))q[0]++}}
 return Object.fromEntries(Object.entries(c).map(([k,q])=>[k,q[1]>q[0]]))})();
function word(w){const s=[...w].map(c=>{const n=c.charCodeAt(0)-0xac00;return n>=0&&n<11172?{i:IN[Math.floor(n/588)],v:Math.floor(n%588/28),f:F[n%28]}:{x:c}});
 for(let k=0;k<s.length-1;k++){const a=s[k],b=s[k+1];if(a.x||b.x||!a.f)continue;let f=a.f,i=b.i;
  if(i==="ㅇ"){if(f==="ㅇ")continue;if(f==="ㅎ"){a.f="";continue}if((f==="ㄷ"||f==="ㅌ")&&b.v===20){a.f="";b.i=f==="ㄷ"?"ㅈ":"ㅊ";continue}if(f==="ㄾ"&&b.v===20){a.f="ㄹ";b.i="ㅊ";continue}
   if(SP[f]){a.f=SP[f][0];if(SP[f][1])b.i=SP[f][1];else{b.i=a.f;a.f=""}}else{a.f="";b.i=f}if(a.f==="")b.link=1;else b.link=0;continue}
  if(i==="ㅎ"){const m={ㄱ:"ㅋ",ㄷ:"ㅌ",ㅂ:"ㅍ",ㅈ:"ㅊ",ㅅ:"ㅌ",ㅊ:"ㅌ",ㅌ:"ㅌ",ㅆ:"ㅌ",ㄺ:"ㅋ",ㄵ:"ㅊ",ㄼ:"ㅍ"}[f];if(m){a.f=SP[f]?SP[f][0]:"";b.i=m;}continue}
  if("ㅎㄶㅀ".includes(f)){const m={ㄱ:"ㅋ",ㄷ:"ㅌ",ㅈ:"ㅊ",ㅅ:"ㅆ"}[i];const rest=f==="ㅎ"?"":SP[f][0];if(m){b.i=m;a.f=rest;continue}if(f==="ㅎ"&&i==="ㄴ"){a.f="ㄴ";continue}a.f=rest||a.f;f=a.f}
  const r=R[f];if(i==="ㄴ"||i==="ㅁ"){if(r==="k")a.f="ㅇ";if(r==="t")a.f="ㄴ";if(r==="p")a.f="ㅁ";if(r==="l"&&i==="ㄴ")b.ll=1}
  else if(i==="ㄹ"){if(r==="l"||r==="n"){a.f="ㄹ";b.ll=1}else if(r==="k"){a.f="ㅇ";b.i="ㄴ"}else if(r==="t"){a.f="ㄴ";b.i="ㄴ"}else if(r==="p"){a.f="ㅁ";b.i="ㄴ"}else if(r==="m"||r==="ng")b.i="ㄴ"}}
 let o="";s.forEach((c,k)=>{if(c.x){o+=c.x;return}let ini=c.ll?"l":I[IN.indexOf(c.i)],v=V[c.v];const p=s[k-1];
  if(c.v===7&&c.i!=="ㅇ"&&c.i!=="ㄹ")v="e";if(c.v===19&&(k>0||c.i!=="ㅇ")&&!(k>0&&c.i==="ㅇ"&&p&&p.x))v="i";if(c.v===6&&"ㅈㅉㅊ".includes(c.i))v="eo";
  if(p&&!p.x&&p.f&&"ktp".includes(R[p.f])&&!c.link&&{g:1,d:1,b:1}[ini])ini={g:"k",d:"t",b:"p"}[ini];
  if(p&&!p.x&&!ini){if(!p.f){const P=V[p.v],key=(HY[P+"|"+v]);if(key===undefined?!/^[yw]/.test(v):(key&&!/^[yw]/.test(v)))o+="-"}}
  if(p&&!p.x&&p.f==="ㄴ"&&ini==="g")o+="-";
  o+=ini+v+(c.f?R[c.f]:"")});return o}
const rom=t=>t.replace(/["'“”‘’()]/g,"").split(/\s+/).map((w,i,A)=>{const r=word(w);if(i&&/^거/.test(w)&&/[가-힣]$/.test(A[i-1])&&(A[i-1].charCodeAt(A[i-1].length-1)-0xac00)%28===8)return "kk"+r.slice(1);return r}).join(" ").replace(/[.!…](?=\s|$)/g,"").trim();
module.exports=rom;
if(require.main===module){const G=new Map(),fs=require("fs");let ok=0,n=0,bad={};const mis=[];for(const f of ["K2","K4","K5","K6","K7","LS"])for(const b of require(require("path").join(__dirname,"../data/"+f+".json"))){const t=(k,r)=>{if(!r||!/[가-힣]/.test(k)||/[0-9]/.test(k))return;n++;const g=rom(k);if(g===r)ok++;else mis.push(k+" | "+r+" | "+g)};
for(const w of [...b.w,...(b.f||[])]){t(w[0],w[1]);for(const e of w[3]||[]){t(e[0],e[1]);for(const g of e[3]||[])t(g[0],g[1])}}for(const d of b.dl||[])t(d[1],d[4])}
console.log(ok,n);const u=[...new Set(mis)];console.log(u.length);for(let i=0;i<u.length;i+=Math.ceil(u.length/70))console.log(u[i])}
