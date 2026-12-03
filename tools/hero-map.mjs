// Main page hero background (RYU 2026-12-03, same design as SpeakWorld v1.37.0 option C): dotted world map + dashed route from the
// learner's country to Korea (yellow pin "한국"). Needs: npm i world-atlas@2.0.2 topojson-client@3.1.0 d3-geo@3.1.1
// Run: node hero-map.mjs <out folder> <codes...>   writes map-<code>.svg (PC, label) + mapp-<code>.svg (phone/iPad, no label).
// A code with no place below (e.g. en) shows Korea alone.
import fs from "fs"; import {feature} from "topojson-client"; import {geoContains} from "d3-geo";
const topo = JSON.parse(fs.readFileSync("node_modules/world-atlas/land-110m.json")); const land = feature(topo, topo.objects.land);
const P = {kr:[126.98,37.57], lo:[102.6,17.97], zh:[116.4,39.9], vi:[105.85,21.03], my:[96.16,16.8], uz:[69.24,41.3], bn:[90.41,23.81], ne:[85.32,27.72], th:[100.5,13.75], km:[104.92,11.55], mn:[106.92,47.92], id:[106.85,-6.21]};
const [OUT, ...codes] = process.argv.slice(2);
for (const [sfx,W,H,bx0,bx1,by0,by1,nx] of [["",1400,320,.56,.84,.1,.46,150],["p",640,400,.58,.84,.12,.44,58]])
for (const c of codes){
  const a = P[c] || null, k0 = P.kr;
  const dx = a ? Math.max(Math.abs(a[0]-k0[0]),4) : 40, dy = a ? Math.max(Math.abs(a[1]-k0[1]),4) : 18;
  const k = Math.min((bx1-bx0)*W/dx,(by1-by0)*H/dy);
  const cxp = (bx0+bx1)/2*W, cyp = (by0+by1)/2*H, cl = a ? (a[0]+k0[0])/2 : k0[0]-6, ct = a ? (a[1]+k0[1])/2 : k0[1]-6;
  const L = cl-cxp/k, T = ct+cyp/k, pr = ll => [(ll[0]-L)*k,(T-ll[1])*k], st = W/nx;
  let d = "";
  for (let y=st/2;y<H;y+=st) for (let x=st/2;x<W;x+=st){ const lon=L+x/k, lat=T-y/k, lo=lon>180?lon-360:lon;
    if (lat>-57&&lat<80&&geoContains(land,[lo,lat])) d += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(st*.27).toFixed(2)}"/>`; }
  const [kx,ky] = pr(k0), s = st; let route = "", qx = kx, qy = ky - 10;
  // the name sits on the side of the pin away from where the dashed route leaves it, so the route never crosses it
  const lab=(x,y,qx,qy,t,ex)=>{const vx=x-qx,vy=y-qy,n=Math.hypot(vx,vy)||1,ux=vx/n,uy=vy/n,lx=x+ux*s*2.6,ly=y+uy*s*2.6+s*.75,an=ux>.35?"start":ux<-.35?"end":"middle";return `<text x="${lx.toFixed(1)}" y="${(ly+(an==="middle"&&uy>0?s*.6:0)).toFixed(1)}" text-anchor="${an}"${ex}>${t}</text>`};
  if (a){ const [ox,oy] = pr(a), mx=(kx+ox)/2, my=Math.min(ky,oy)-Math.hypot(kx-ox,ky-oy)*.28; qx = mx; qy = my;
    route = `<path d="M${ox},${oy} Q${mx},${my} ${kx},${ky}" stroke="#fff" stroke-opacity=".9" stroke-width="${s*.32}" fill="none" stroke-dasharray="${s*.9} ${s*.7}" stroke-linecap="round"/>
<circle cx="${ox}" cy="${oy}" r="${s*1.9}" fill="#fff" opacity=".18"/><circle cx="${ox}" cy="${oy}" r="${s*.85}" fill="#fff"/>`; }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<g fill="#fff" fill-opacity=".26">${d}</g>${route}
<circle cx="${kx}" cy="${ky}" r="${s*3.2}" fill="#F2B200" opacity=".22"/><circle cx="${kx}" cy="${ky}" r="${s*1.9}" fill="#F2B200" opacity=".35"/><circle cx="${kx}" cy="${ky}" r="${s*1.05}" fill="#F2B200" stroke="#fff" stroke-width="${s*.35}"/>
${sfx?"":`<g font-family="IBM Plex Sans KR,Noto Sans KR,sans-serif" font-weight="700" font-size="${s*2.2}" fill="#fff">${lab(kx,ky,qx,qy,"한국","")}</g>`}
</svg>`;
  fs.writeFileSync(`${OUT}/map${sfx}-${c}.svg`, svg);
}
