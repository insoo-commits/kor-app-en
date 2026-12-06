// Main page hero background (RYU 2026-12-03, same design as SpeakWorld v1.37.0 option C): dotted world map + dashed route from the
// learner's country to Korea (yellow pin "한국"). PC/iPad (map-*.svg) name both ends in Korean, like SpeakWorld; phone (mapp-*.svg) no names.
// English (many countries, RYU 2026-12-03): EN_V routes from places with no names. Needs: npm i world-atlas@2.0.2 topojson-client@3.1.0 d3-geo@3.1.1
// Run: node hero-map.mjs <out folder> [A|B]   (A = Asia 3 places, B = Europe, South Asia, America)
import fs from "fs"; import {feature} from "topojson-client"; import {geoContains} from "d3-geo";
const topo=JSON.parse(fs.readFileSync("node_modules/world-atlas/land-110m.json")); const land=feature(topo,topo.objects.land);
const P={kr:[126.98,37.57], lo:[102.6,17.97], zh:[116.4,39.9], vi:[105.85,21.03], my:[96.16,16.8], uz:[69.24,41.3], bn:[90.41,23.81], ne:[85.32,27.72], mn:[106.92,47.92], hi:[77.21,28.61]};
const NM={lo:"라오스",zh:"중국",vi:"베트남",my:"미얀마",uz:"우즈베키스탄",bn:"방글라데시",ne:"네팔",hi:"인도"};
// en: unnamed origins. B = where the English-track students come from (Greece, Pakistan, Uzbekistan, Nepal, Bangladesh, Myanmar, Singapore, USA)
const EN={A:[[69.24,41.3],[90.41,23.81],[103.82,1.35]], B:[[23.73,37.98],[90.41,23.81],[-100+360,40]]};
const ENF={A:[[69.24,41.3],[90.41,23.81],[103.82,1.35]], B:[[23.73,37.98],[90.41,23.81]]};   // the frame fits these (B: the American route comes in from the right edge)
const OUT=process.argv[2], EN_V=process.argv[3]||"A"; fs.mkdirSync(OUT,{recursive:true});
const FONT="IBM Plex Sans KR,Noto Sans KR,Apple SD Gothic Neo,Malgun Gothic,sans-serif";
function render(sfx,W,H,nx,L,T,k,origins,names){
  const pr=ll=>[(ll[0]-L)*k,(T-ll[1])*k], st=W/nx, s=st; let d="";
  for(let y=st/2;y<H;y+=st)for(let x=st/2;x<W;x+=st){const lon=L+x/k,lat=T-y/k,lo=lon>180?lon-360:lon;
    if(lat>-57&&lat<80&&geoContains(land,[lo,lat]))d+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(st*.27).toFixed(2)}"/>`;}
  const [kx,ky]=pr(P.kr); let routes="",qs=[],labs="";
  const lab=(x,y,qx,qy,t,ex)=>{const vx=x-qx,vy=y-qy,n=Math.hypot(vx,vy)||1,ux=vx/n,uy=vy/n,lx=x+ux*s*2.6,ly=y+uy*s*2.6+s*.75,an=ux>.35?"start":ux<-.35?"end":"middle";return `<text x="${lx.toFixed(1)}" y="${(ly+(an==="middle"&&uy>0?s*.6:0)).toFixed(1)}" text-anchor="${an}"${ex}>${t}</text>`};
  const many=origins.length>1;
  origins.forEach((a,i)=>{const [ox,oy]=pr(a),mx=(kx+ox)/2,my=Math.min(ky,oy)-Math.hypot(kx-ox,ky-oy)*(many?.22:.28); qs.push([mx,my]);
    routes+=`<path d="M${ox.toFixed(1)},${oy.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${kx.toFixed(1)},${ky.toFixed(1)}" stroke="#fff" stroke-opacity="${many?.7:.9}" stroke-width="${s*(many?.26:.32)}" fill="none" stroke-dasharray="${s*.9} ${s*.7}" stroke-linecap="round"/>
<circle cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="${s*(many?1.4:1.9)}" fill="#fff" opacity=".18"/><circle cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="${s*(many?.65:.85)}" fill="#fff"/>`;
    if(names&&names[i]) labs+=lab(ox,oy,mx,my,names[i],"");});
  const qx=qs.reduce((t,q)=>t+q[0],0)/qs.length, qy=qs.reduce((t,q)=>t+q[1],0)/qs.length;
  const kl=many?`<text x="${(kx+s*2.4).toFixed(1)}" y="${(ky-s*1.6).toFixed(1)}" text-anchor="start" opacity=".9">한국</text>`:lab(kx,ky,qx,qy,"한국",names?' opacity=".85"':"");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<g fill="#fff" fill-opacity=".26">${d}</g>${routes}
<circle cx="${kx}" cy="${ky}" r="${s*3.2}" fill="#F2B200" opacity=".22"/><circle cx="${kx}" cy="${ky}" r="${s*1.9}" fill="#F2B200" opacity=".35"/><circle cx="${kx}" cy="${ky}" r="${s*1.05}" fill="#F2B200" stroke="#fff" stroke-width="${s*.35}"/>
${sfx?"":`<g font-family="${FONT}" font-weight="700" font-size="${s*2.2}" fill="#fff">${kl}${labs}</g>`}
</svg>`;}
const V=[["",1400,320,.56,.84,.1,.46,150],["p",640,400,.58,.84,.12,.44,58]];
for(const [sfx,W,H,bx0,bx1,by0,by1,nx] of V){
  for(const c of Object.keys(NM)){const a=P[c],k0=P.kr,dx=Math.max(Math.abs(a[0]-k0[0]),4),dy=Math.max(Math.abs(a[1]-k0[1]),4);
    const k=Math.min((bx1-bx0)*W/dx,(by1-by0)*H/dy),cxp=(bx0+bx1)/2*W,cyp=(by0+by1)/2*H,cl=(a[0]+k0[0])/2,ct=(a[1]+k0[1])/2;
    fs.writeFileSync(`${OUT}/map${sfx}-${c}.svg`,render(sfx,W,H,nx,cl-cxp/k,ct+cyp/k,k,[a],[NM[c]]));}
  for(const v of [EN_V]){const pts=[P.kr,...ENF[v]],x0=Math.min(...pts.map(p=>p[0])),x1=Math.max(...pts.map(p=>p[0])),y0=Math.min(...pts.map(p=>p[1])),y1=Math.max(...pts.map(p=>p[1]));
    const ex0=sfx?.4:.46,ey0=.12,ey1=sfx?.8:.88,k=Math.min((bx1-ex0)*W/(x1-x0),(ey1-ey0)*H/(y1-y0)),cxp=(ex0+bx1)/2*W,cyp=(ey0+ey1)/2*H;
    fs.writeFileSync(`${OUT}/map${sfx}-en.svg`,render(sfx,W,H,nx,(x0+x1)/2-cxp/k,(y0+y1)/2+cyp/k,k,EN[v],null));}
}
