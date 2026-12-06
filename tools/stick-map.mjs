// PC sticky menu bar side maps (core design v1.54 §53 + core stickmap v1.0, RYU 2026-12-04 chose SpeakWorld v1.65.0 option B).
// Left: small dotted world with Korea's yellow pin; right: dashed route from the learner's country to Korea (yellow pin, name 한국).
// Needs: npm i world-atlas@2.0.2 topojson-client@3.1.0 d3-geo@3.1.1   Run: node stick-map.mjs <out folder> <codes...>
// A code with no place below (e.g. en) shows Korea alone. Colours are stand-ins that core stickmap swaps for the theme's colours:
// #010101 dots, #020202 route + start dot (accent), #030303 pin ring (sheet), #040404 name (muted), #050505 name halo (bar colour).
import fs from "fs"; import {feature} from "topojson-client"; import {geoContains} from "d3-geo";
const T=JSON.parse(fs.readFileSync("node_modules/world-atlas/land-110m.json"));const land=feature(T,T.objects.land);
const P={kr:[126.98,37.57],lo:[102.6,17.97],zh:[116.4,39.9],vi:[105.85,21.03],my:[96.16,16.8],uz:[69.24,41.3],bn:[90.41,23.81],ne:[85.32,27.72],th:[100.5,13.75],km:[104.92,11.55],mn:[106.92,47.92],hi:[77.21,28.61],id:[106.85,-6.21]};
const [OUT,...codes]=process.argv.slice(2);
const has=(lon,lat)=>{const l=lon>180?lon-360:lon<-180?lon+360:lon;return lat>-57&&lat<80&&geoContains(land,[l,lat])};
const dots=(rows,W,f)=>{let d="";for(let r=0;r<rows;r++)for(let q=0;q<W;q++){const [lon,lat]=f(q+.5,r+.5);if(has(lon,lat))d+=`<circle cx="${q+.5}" cy="${r+.5}" r=".36"/>`}return d};
const f=n=>n.toFixed(2),pin=(x,y,s)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${1.7*s}" fill="#F2B200" opacity=".3"/><circle cx="${f(x)}" cy="${f(y)}" r="${.8*s}" fill="#F2B200" stroke="#030303" stroke-width="${.25*s}"/>`;
const RW=20,DW=132/RW,WW=Math.round(360/DW),WD=dots(RW,WW,(x,y)=>[-160+x*DW,76-y*DW]),K=P.kr;
const world=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WW} ${RW}"><g fill="#010101" fill-opacity=".5">${WD}</g>${pin((K[0]+160)/DW,(76-K[1])/DW,.8)}</svg>\n`;
for(const c of codes){
  fs.writeFileSync(`${OUT}/${c}-w.svg`,world);
  const b=P[c]||null,a=K,lo0=b?Math.min(a[0],b[0]):a[0]-20,lo1=b?Math.max(a[0],b[0]):a[0]+6,la0=b?Math.min(a[1],b[1]):a[1]-6,la1=b?Math.max(a[1],b[1]):a[1]+6;
  const rows=18,span=Math.max(la1-la0,10)*1.9,dl=span/rows,top=(la0+la1)/2+span/2;
  const pad=Math.max(10,(56-(lo1-lo0)/dl)/2),L=lo0-dl*pad,W=Math.round((lo1-lo0)/dl+2*pad);
  const d=dots(rows,W,(x,y)=>[L+x*dl,top-y*dl]);const pr=ll=>[(ll[0]-L)/dl,(top-ll[1])/dl];const[kx,ky]=pr(a);
  let route="";if(b){const[tx,ty]=pr(b),mx=(kx+tx)/2,my=Math.max(Math.min(ky,ty)-Math.hypot(kx-tx,ky-ty)*.3,(4-ky-ty)/2);
    route=`<path d="M${f(tx)},${f(ty)} Q${f(mx)},${f(my)} ${f(kx)},${f(ky)}" stroke="#020202" stroke-width=".32" fill="none" stroke-dasharray=".9 .7" stroke-linecap="round"/><circle cx="${f(tx)}" cy="${f(ty)}" r=".7" fill="#020202"/>`}
  const e=!b||kx>pr(b)[0];
  fs.writeFileSync(`${OUT}/${c}-r.svg`,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${rows}"><g fill="#010101" fill-opacity=".5">${d}</g>${route}${pin(kx,ky,1)}<text x="${f(kx+(e?1.8:-1.8))}" y="${f(ky+.9)}" text-anchor="${e?"start":"end"}" font-family="IBM Plex Sans KR,Noto Sans KR,sans-serif" font-weight="700" font-size="3.1" fill="#040404" stroke="#050505" stroke-width=".9" paint-order="stroke" stroke-linejoin="round">한국</text></svg>\n`);
}
