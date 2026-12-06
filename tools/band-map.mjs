// Full-width title band map (RYU 2026-12-04 chose option B): the hero map (img/hero/map-<code>.svg) widened to both screen edges.
// The middle part is the hero map itself, unchanged; beside it the same dotted world map goes on (same grid, same projection),
// with a faint 15-degree latitude/longitude grid and glowing city dots joined by dashed lines in the side room (the "digital earth").
// The projection is read back from the map: Korea's pin and one route end are known places (table below).
// Needs: npm i world-atlas@2.0.2 topojson-client@3.1.0 d3-geo@3.1.1     Run (from a folder with the npm deps): node band-map.mjs <img/hero folder>   writes band-<code>.svg
import fs from "fs"; import path from "path"; import {feature} from "topojson-client"; import {geoContains} from "d3-geo";
const topo=JSON.parse(fs.readFileSync("node_modules/world-atlas/land-110m.json")); const land=feature(topo,topo.objects.land);
const KR=[126.98,37.57];
const PLACES=[[77.21,28.61],[102.6,17.97],[100.5,13.75],[104.92,11.55],[30.06,-1.95],[39.28,-6.8],[90.41,23.81],[105.85,21.03],[85.32,27.72],[106.85,-6.21],[106.92,47.92],[120.98,14.6],[270.8,13.69],[23.73,37.98],
  [116.4,39.9],[96.16,16.8],[69.24,41.3],[103.82,1.35],[260,40],[-100,40]];
const CITIES=[[-0.13,51.5],[2.35,48.86],[13.4,52.52],[37.62,55.75],[31.24,30.04],[28.98,41.01],[55.27,25.2],[72.88,19.08],[77.21,28.61],[-74,40.7],[-87.6,41.9],[-118.2,34.05],[-99.1,19.4],[-46.6,-23.5],[-58.4,-34.6],[3.38,6.52],[36.82,-1.29],[18.42,-33.92],[139.69,35.69],[151.2,-33.87],[144.96,-37.81],[174.76,-36.85],[121.47,31.23],[114.17,22.32],[103.82,1.35],[-157.86,21.3],[-149.9,61.2],[-123.1,49.3]];
const W=1400,H=320,E=Math.round(1.3*W),st=W/150,f1=v=>(Math.round(v*10)/10).toString();
const wrap=l=>((l+180)%360+360)%360-180;
const dir=process.argv[2]||".";
for(const fn of fs.readdirSync(dir).filter(f=>/^map-[a-z]+\.svg$/.test(f)).sort()){
  const svg=fs.readFileSync(path.join(dir,fn),"utf8"),c=fn.slice(4,-4);
  const ps=[...svg.matchAll(/<path d="M([-\d.]+),([-\d.]+) Q[-\d.]+,[-\d.]+ ([-\d.]+),([-\d.]+)"/g)].map(m=>m.slice(1,5).map(Number));
  if(!ps.length){console.log(fn,"no route: skipped");continue}
  // Korea = the end shared by all routes (one route: try both ends)
  let best=null;
  const ends=ps.length>1?[[ps[0][0]===ps[1][0]&&ps[0][1]===ps[1][1]?0:1]]:[[0],[1]];
  for(const [ki] of ends){const p=ps[0],kx=ki?p[2]:p[0],ky=ki?p[3]:p[1],ox=ki?p[0]:p[2],oy=ki?p[1]:p[3];
    for(const pl of PLACES){if(Math.abs(pl[0]-KR[0])<1)continue;const k=(kx-ox)/(KR[0]-pl[0]);if(!(k>0))continue;const err=Math.abs((oy-ky)-(KR[1]-pl[1])*k);if(!best||err<best.err)best={err,k,L:KR[0]-kx/k,T:KR[1]+ky/k}}}
  if(!best||best.err>1.5){console.log(fn,"projection not found",best&&best.err);continue}
  const {k,L,T}=best;
  const onland=(x,y)=>{const lat=T-y/k;return lat>-57&&lat<80&&geoContains(land,[wrap(L+x/k),lat])};
  let d="";for(let y=st/2;y<H;y+=st)for(let x=st/2-Math.ceil(E/st)*st;x<W+E;x+=st){if(x>0&&x<W)continue;if(onland(x,y))d+=`M${f1(x)} ${f1(y)}h0`;}
  let g="";for(let lon=Math.ceil((L-E/k)/15)*15;lon<L+(W+E)/k;lon+=15)g+=`M${f1((lon-L)*k)} 0V${H}`;
  for(let lat=-60;lat<=75;lat+=15){const y=(T-lat)*k;if(y>0&&y<H)g+=`M${-E} ${f1(y)}H${W+E}`;}
  const pts=[];for(const [lo,la] of CITIES)for(const sh of [-360,0,360]){const x=(lo+sh-L)*k,y=(T-la)*k;if(y>4&&y<H-4&&x>-E&&x<W+E&&(x<40||x>W-40))pts.push([x,y]);}
  let ln="";pts.forEach((p,i)=>{let b=null,bd=1e9;pts.forEach((q,j)=>{if(j<=i)return;const dd=Math.hypot(p[0]-q[0],p[1]-q[1]);if(dd<bd&&dd>30){bd=dd;b=q}});
    if(b&&bd<420)ln+=`M${f1(p[0])} ${f1(p[1])}Q${f1((p[0]+b[0])/2)} ${f1(Math.min(p[1],b[1])-bd*.22)} ${f1(b[0])} ${f1(b[1])}`});
  const nodes=pts.map(([x,y])=>`M${f1(x)} ${f1(y)}h0`).join("");
  const inner=svg.replace(/^[\s\S]*?<svg[^>]*>/,"").replace(/<\/svg>\s*$/,"");
  const out=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-E} 0 ${W+2*E} ${H}" preserveAspectRatio="xMidYMid slice">
<path d="${g}" stroke="#fff" stroke-opacity=".07" stroke-width="1" fill="none"/>
<path d="${ln}" stroke="#fff" stroke-opacity=".28" stroke-width="${f1(st*.16)}" fill="none" stroke-dasharray="${f1(st*.5)} ${f1(st*.5)}"/>
<path d="${nodes}" stroke="#fff" stroke-opacity=".10" stroke-width="${f1(st*3)}" stroke-linecap="round"/><path d="${nodes}" stroke="#fff" stroke-opacity=".75" stroke-width="${f1(st*1.1)}" stroke-linecap="round"/>
<path d="${d}" stroke="#fff" stroke-opacity=".26" stroke-width="${(st*.54).toFixed(2)}" stroke-linecap="round"/>${inner}</svg>`;
  fs.writeFileSync(path.join(dir,"band-"+c+".svg"),out);console.log(fn,"->","band-"+c+".svg",(out.length/1024).toFixed(0)+"KB err",best.err.toFixed(2));
}
