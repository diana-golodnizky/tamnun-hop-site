{
// The page is one film. Scroll position picks the frame; the words sit on top at fixed moments.
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t, span=(x,a,b)=>clamp((x-a)/(b-a)), out=t=>1-Math.pow(1-t,3);
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const upright=()=>innerWidth/innerHeight<=1, narrow=upright;
const secs=$$('main>section'), nav=$$('#chapters a'), steps=$$('.steps li'), shades=$$('#shade i');
const beats=$$('.beat').map(e=>({e,i:secs.indexOf(e.closest('section')),r:e.dataset.r.split(',').map(Number),wall:e.dataset.wall,behind:e.classList.contains('behind')}));

// Clip K goes in through the helicopter's window, where 1987 stands in the reflection.
// Clip X comes out of the hall to the city, Y flies on to the terrace on the nearest roof, all in one movement; W moves in to the stone wall that faces the camera, where the words are, and then up to the pergola.
// Clip J joins F to S: the opening profiles of F with the hall of S behind them, so the hall only ever moves forward.
// F is used up to where J starts and S from where J ends ("cut" in film.json: pictures left out at the start of a clip).
// [chapter, place in chapter 0-1, clip, second in clip]. Two stops on the same second hold the picture while people read.
const STOPS=[
 [0,0,'A',0],[0,.14,'A',.35],[0,.52,'A',5],[0,.82,'A',5],
 [1,.0,'K',1.7],[1,.46,'K',5.6],[1,.8,'K',6],
 [2,0,'C',1.7],[2,.46,'C',6.6],[2,.82,'C',7],
 [3,0,'D',2.6],[3,.32,'D',6],[3,.44,'E',.7],[3,.8,'E',4.9],[3,.9,'E',5],
 [4,0,'F',2.8],[4,.22,'J',1.08],[4,.46,'S',1.6],[4,.86,'S',4.3],
 [5,0,'X',0],[5,.3,'X',2.7],[5,.84,'X',3],
 [6,0,'Y',1.5],[6,.31,'Y',5.5],[6,.54,'W',3.42],[6,.88,'W',3.58],
 [7,0,'W',4],[7,.52,'W',7.46],[7,1,'W',7.5]];
// how dark the scrim behind the words is, per chapter: right, bottom, top, centre
const SHADE=[[.6,.25,0,0],[0,.6,0,0],[.6,0,0,0],[0,0,0,0],[0,0,0,1],[0,.95,.55,0],[0,0,0,0],[0,.9,0,.45]];
const LIGHT=[0,0,0,1,0,0,1,0];

// ---------- decoder: turns frame numbers into pictures ----------
const cv=$('#film'), g=cv.getContext('2d',{alpha:false});
let clips=[], total=0, dec=null, busy=0, want=0, dir=1, shown=-1;
const pics=new Map(), queued=new Set(), AHEAD=20, BACK=8;
const clipAt=f=>clips.find(c=>f<c.from+c.n)||clips[clips.length-1];
function keep(f){return dir>0?f>=want-BACK-12&&f<=want+AHEAD+12:f<=want+BACK+12&&f>=want-AHEAD-12}
function tidy(){for(const[f,p]of pics)if(!keep(f)){p.close();pics.delete(f)}}
function start(){
  dec=new VideoDecoder({error(e){console.warn(e.message);dec=null;busy=0;queued.clear()},
    async output(v){const f=Math.round(v.timestamp/1000);if(!keep(f)||pics.has(f)){v.close();return}
      try{const b=await createImageBitmap(v);if(pics.has(f)||!keep(f))b.close();else pics.set(f,b)}catch(e){}v.close()}});
  dec.clip=null}
async function group(c,k){ // decode one group of 12 pictures, starting at its key picture
  const id=c.from+c.keys[k];if(queued.has(id))return;queued.add(id);busy++;
  try{if(!dec||dec.state==='closed')start();
    if(dec.clip!==c){if(dec.clip)await dec.flush();dec.configure({codec:c.codec,description:c.desc,optimizeForLatency:true});dec.clip=c}
    const end=c.keys[k+1]??c.n;
    for(let i=c.keys[k];i<end;i++)dec.decode(new EncodedVideoChunk({type:i===c.keys[k]?'key':'delta',timestamp:(c.from+i)*1000,data:c.data.subarray(c.at[i],c.at[i]+c.size[i])}));
    await dec.flush();
  }catch(e){dec=null;if(c.data)mend(c)}
  queued.delete(id);busy--}
// a clip that will not decode is fetched afresh, and after that played as an ordinary video: the film never stands still
async function mend(c){if(c.mending)return;c.bad=(c.bad||0)+1;if(c.bad<2)return;c.mending=true;c.data=null;c.plain=c.again;c.again=true;c.bad=0;
  try{await load(c,true)}catch(e){}tried.clear();c.mending=false}
let running=false;
async function pump(){ // nearest missing pictures first, then ahead in the direction of the scroll
  if(running)return;running=true;
  for(;;){let next=null;
    for(let d=0;d<=AHEAD&&!next;d++)for(const f of d&&d<=BACK?[want+d*dir,want-d*dir]:[want+d*dir]){
      if(f<0||f>=total||pics.has(f))continue;const c=clipAt(f);if(!c.data)continue;
      let k=0;while(k<c.keys.length-1&&c.keys[k+1]<=f-c.from)k++;const id=c.from+c.keys[k];if(tried.get(id)>2)continue;next=[c,k,id];break}
    if(!next)break;tried.set(next[2],(tried.get(next[2])||0)+1);await group(next[0],next[1]);await 0;tidy();
    for(const[id]of tried)if(id!==next[2])tried.delete(id)}
  running=false}
const tried=new Map();

// ---------- loading: the chapter on screen first, then the rest in order ----------
const hasDecoder='VideoDecoder' in self&&'createImageBitmap' in self;
// film.json holds byte positions, so a clip and film.json must be of the same day: every clip's address carries its own stamp (?v=).
async function load(c,again){c.loading=true;
  const r=await fetch('./'+c.file+'?v='+c.v,again?{cache:'reload'}:{});if(!r.ok)throw Error(c.file);
  if(hasDecoder&&!c.plain)c.data=new Uint8Array(await r.arrayBuffer());
  else{const v=document.createElement('video');v.muted=v.playsInline=true;v.preload='auto';v.src=URL.createObjectURL(await r.blob());await new Promise(d=>{v.onloadeddata=d;v.onerror=d;v.load()});c.video=v}}
async function loadAll(){let left=clips.slice();
  const lane=async()=>{while(left.length){const here=clips.indexOf(clipAt(want));left.sort((a,b)=>rank(a,here)-rank(b,here));const c=left.shift();
    for(let i=0;i<3;i++)try{await load(c);break}catch(e){await new Promise(r=>setTimeout(r,800*(i+1)))}}};
  const rank=(c,h)=>{const d=clips.indexOf(c)-h;return d>=0?d:20-d};
  await Promise.all([lane(),lane()])}

// ---------- drawing ----------
let W=0,H=0,D=1;
function size(){D=Math.min(devicePixelRatio||1,narrow()?2:1.5);W=innerWidth;H=narrow()?cv.clientHeight||innerHeight:innerHeight;const w=Math.round(W*D),h=Math.round(H*D);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}shown=-1;for(const b of beats)if(b.wall){b.e.classList.toggle('flat',narrow()&&!upright());b.e.classList.toggle('up',upright())}}
addEventListener('resize',size);size();
// Phones have a film of their own, upright and framed around its subjects (tools/about-upright.py): it covers the screen.
// wide screens: [chapter, zoom, move right, move down] makes room for the words
const CAM=[[0,1.13,0,-.06],[.14,1.13,0,-.06],[.4,1.025,0,0],[2.2,1.025,0,0],[2.46,1.15,-.12,0],[2.84,1.15,-.12,0],[3.1,1.025,0,0],[8,1.025,0,0]];
// 1987: while its words are on screen the camera stands back, so the whole number fits between them in any window
const BACKUP={from:1.34,full:1.52,hold:1.87,to:2.05,zoom:1,down:.014};
function stepBack(ch){const t=ch<BACKUP.hold?span(ch,BACKUP.from,BACKUP.full):1-span(ch,BACKUP.hold,BACKUP.to);return t*t*(3-2*t)}
// where the picture ends before the window does, the dark hall goes on: its outermost pixels, drawn out and dimmed
function beyond(p,w,h,cw,chh){
  const {x,y,w:rw,h:rh}=rect,l=x,t=y,r=cw-x-rw,b=chh-y-rh;if(Math.max(l,t,r,b)<=0)return;
  const e=16,X=[[0,e,0,x+1],[0,w,x,rw],[w-e,e,x+rw-1,r+1]],Y=[[0,e,0,y+1],[0,h,y,rh],[h-e,e,y+rh-1,b+1]];
  X.forEach(([a,aw,dx,dw],i)=>Y.forEach(([c,ch,dy,dh],j)=>{if((i!==1||j!==1)&&dw>1&&dh>1)g.drawImage(p,a,c,aw,ch,dx,dy,dw,dh)}));
  const dim=(gap,x0,y0,x1,y1)=>{if(gap<=0)return;const a=g.createLinearGradient(x0,y0,x1,y1);a.addColorStop(0,'#080f16');a.addColorStop(1,'#080f1600');g.fillStyle=a;g.fillRect(0,0,cw,chh)};
  dim(l,0,0,l*1.35,0);dim(r,cw,0,cw-r*1.35,0);dim(t,0,0,0,t*1.35);dim(b,0,chh,0,chh-b*1.35)}
// a slow move in through every chapter, taken back before the next one starts so that the picture never jumps
function creep(p){const t=span(p,.8,1);return .03*p*(1-t*t*(3-2*t))}
function paint(p,ch,push){
  const w=p.width||p.videoWidth||p.naturalWidth,h=p.height||p.videoHeight||p.naturalHeight,cw=cv.width,chh=cv.height;
  if(narrow()){const s=Math.max(cw/w,chh/h);rect=null;up=upright()&&{s,x:(cw-w*s)/2,y:(chh-h*s)/2};g.drawImage(p,(cw-w*s)/2,(chh-h*s)/2,w*s,h*s)
  }else{let i=0;while(i<CAM.length-2&&ch>=CAM[i+1][0])i++;const a=CAM[i],b=CAM[i+1],k=span(ch,a[0],b[0]),e=k*k*(3-2*k),back=stepBack(ch),over=Math.max(cw/w,chh/h)*(mix(a[1],b[1],e)+push),
      // no further sideways than the picture reaches, so that the move ends softly in every window
      side=c=>Math.max(c[2],-(w*Math.max(cw/w,chh/h)*c[1]/cw-1)/2),
      // where words are laid on a wall, the frame moves over just enough for them to stay inside it
      onStone=span(ch,3.06,3.34)*(1-span(ch,3.92,4)),onWall=Math.max(onStone,span(ch,6.2,6.48)*(1-span(ch,6.92,7))),room=Math.min(0,cw*.965-(cw/2+(1822-960)*over*w/1920)),
      right=onWall*onWall*(3-2*onWall)*room+mix(side(a),side(b),e)*cw,
      // the carved heading sits high on the wall: in low, wide windows the picture keeps its top, clear of the menu
      down=mix(a[3],b[3],e)*chh+onStone*onStone*(3-2*onStone)*Math.max(0,h*over-chh)/2;
    // normally the picture covers the window; standing back it fits inside. Between the two it moves in one straight glide
    const fit=Math.min(cw/w,chh/h)*(BACKUP.zoom+push*.5);
    const at=(size,full,shift,more)=>{const m=(size-full*over)/2;return mix(clamp(m+shift,2*m,0),(size-full*fit)/2+shift+more,back)},s=mix(over,fit,back);
    rect={x:at(cw,w,right,0),y:at(chh,h,down,BACKUP.down*w*fit),w:w*s,h:h*s};g.drawImage(p,rect.x,rect.y,rect.w,rect.h);if(back)beyond(p,w,h,cw,chh)}}
let rect=null,up=null;
// Two upright joints would cut through the carved words. While the words show, the stone beside each joint is drawn over it.
// Film pixels: left, top, width, height, and how far to the side the clean stone is taken from.
const JOINTS=[[1595,349,24,189,26],[1393,548,24,179,26]],stone=document.createElement('canvas');
function close(p,k){if(!rect||k<.01)return;const s=rect.w/1920,q=(p.width||p.videoWidth||p.naturalWidth)/1920,x=stone.getContext('2d');
  for(const[l,t,w,h,by]of JOINTS){stone.width=w*2;stone.height=h*2;x.drawImage(p,(l+by)*q,t*q,w*q,h*q,0,0,w*2,h*2);
    x.globalCompositeOperation='destination-in';const a=x.createLinearGradient(0,0,w*2,0);a.addColorStop(0,'#0000');a.addColorStop(.25,'#000');a.addColorStop(.75,'#000');a.addColorStop(1,'#0000');x.fillStyle=a;x.fillRect(0,0,w*2,h*2);
    g.globalAlpha=k;g.drawImage(stone,rect.x+l*s,rect.y+t*s,w*s,h*s);g.globalAlpha=1}}
// behind the opening message the picture is out of focus: drawn small and back up, which costs far less than a filter
const tiny=[4,20].map(by=>({by,c:document.createElement('canvas')}));
function soften(k){const w=cv.width,h=cv.height;let from=cv;
  for(const t of tiny){const tw=Math.ceil(w/t.by),th=Math.ceil(h/t.by);if(t.c.width!==tw||t.c.height!==th){t.c.width=tw;t.c.height=th}const x=t.c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(from,0,0,tw,th);from=t.c}
  const mid=tiny[0].c;mid.getContext('2d').drawImage(tiny[1].c,0,0,mid.width,mid.height);
  g.save();g.globalAlpha=k;g.imageSmoothingQuality='high';g.drawImage(mid,0,0,w,h);g.restore()}

// ---------- words inside the picture ----------
// 1. cut-outs: the helicopter, the tower and the skyline are drawn again in front of the words that stand behind them
const fv=$('#front'),fg=fv.getContext('2d'),mats=new Map(),cuts=new Map();let matData=null,frontOn=false,frontKey='',slow=.016,moving=false;
const matReady=(async()=>{if(narrow())return;for(const[f,d]of Object.entries(await(await fetch('matte.json')).json()))mats.set(+f,d);matData=true})().catch(()=>{});
function cut(f){for(const[k,b]of cuts)if(Math.abs(k-f)>26){b?.close?.();cuts.delete(k)}
  for(let d=0;d<14;d++)for(const k of d?[f+d*dir,f-d*dir]:[f])if(mats.has(k)&&!cuts.has(k)&&cuts.size<60){cuts.set(k,null);createImageBitmap(new Blob([Uint8Array.from(atob(mats.get(k)),x=>x.charCodeAt(0))],{type:'image/webp'})).then(b=>cuts.has(k)?cuts.set(k,b):b.close())}
  for(let d=0;d<4;d++)for(const k of[f-d,f+d]){const b=cuts.get(k);if(b)return b}return null}
function front(p,f){const need=rect&&matData&&beats.some(b=>b.behind&&b.v>.01),m=need&&mats.has(f)?cut(f):null;
  if(!m){if(frontOn){fg.setTransform(1,0,0,1,0,0);fg.clearRect(0,0,fv.width,fv.height);frontOn=false}return}
  const q=slow>.021&&moving?.6:1,tw=Math.round(cv.width*q),th=Math.round(cv.height*q);if(fv.width!==tw||fv.height!==th){fv.width=tw;fv.height=th;frontKey=''}
  const key=[f,!!cuts.get(f),rect.x,rect.y,rect.w,shades.map(s=>s.style.opacity)].join();if(frontOn&&key===frontKey)return;frontKey=key;
  const w=cv.width,h=cv.height;frontOn=true;fg.setTransform(tw/w,0,0,th/h,0,0);fg.globalCompositeOperation='copy';fg.drawImage(m,rect.x,rect.y,rect.w,rect.h);
  fg.globalCompositeOperation='source-in';fg.drawImage(p,rect.x,rect.y,rect.w,rect.h);fg.globalCompositeOperation='source-atop';
  // the same scrims as on the film itself
  const sh=(o,c,x0,y0,x1,y1)=>{if(o<.01)return;const a=fg.createLinearGradient(x0,y0,x1,y1);a.addColorStop(0,c+Math.round(o*255*(c==='#0a2536'?.8:c0)).toString(16).padStart(2,'0'));a.addColorStop(1,c+'00');fg.fillStyle=a;fg.fillRect(0,0,w,h)};
  let c0=.702;sh(+shades[0].style.opacity,'#080f16',w,0,w*.48,0);c0=.878;sh(+shades[1].style.opacity,'#080f16',0,h,0,h*.42);sh(+shades[2].style.opacity,'#0a2536',0,0,0,h*.62)}
// 2. walls: a flat sheet of type is laid on the stone and on the plaster, and moves with them. Corners in film pixels (1920 x 1080).
// The stone sheet follows the joints: its corners are where they meet.
// On upright screens the rack hangs lower and the words stand above it, straight, on the plain stone over it.
const SHEET={E:[400,800],H:[540,540],up:[710,672]},UPQUAD=[[320,-484],[1030,-484],[1030,188],[320,188]],
// where the wide picture stands inside the upright one while the words show: left, top, size (P in tools/about-upright.py)
CROP={E:[26,410,.58],H:[-805,0,.9]},QUAD={E:[[1405,153],[1843,110],[1843,996],[1405,929]]};
// where the words lie on the terrace wall: picture number (from the start of clip W), then the four corners
const TRACK=[[0,1057.0,424.0,1247.0,424.0,1247.0,614.0,1057.0,614.0],[4,1057.4,423.5,1248.4,423.5,1248.4,614.6,1057.4,614.6],[8,1058.4,422.1,1252.5,422.1,1252.5,616.2,1058.4,616.2],[12,1060.1,419.8,1259.1,419.8,1259.1,618.8,1060.1,618.8],[16,1062.5,416.7,1268.1,416.7,1268.1,622.3,1062.5,622.3],[20,1065.4,412.7,1279.4,412.7,1279.4,626.8,1065.4,626.8],[24,1068.9,408.0,1293.0,408.0,1293.0,632.1,1068.9,632.1],[28,1073.0,402.5,1308.8,402.5,1308.8,638.3,1073.0,638.3],[32,1077.6,396.3,1326.6,396.3,1326.6,645.4,1077.6,645.4],[36,1082.7,389.4,1346.4,389.4,1346.4,653.2,1082.7,653.2],[40,1088.3,381.9,1368.0,381.9,1368.0,661.7,1088.3,661.7],[44,1094.2,373.9,1391.1,373.9,1391.1,670.8,1094.2,670.8],[48,1100.5,365.5,1415.4,365.5,1415.4,680.3,1100.5,680.3],[52,1107.0,356.8,1440.4,356.8,1440.4,690.2,1107.0,690.2],[56,1113.5,348.0,1465.6,348.0,1465.6,700.1,1113.5,700.1],[60,1119.9,339.4,1490.4,339.4,1490.4,709.9,1119.9,709.9],[64,1126.0,331.2,1513.9,331.2,1513.9,719.1,1126.0,719.1],[68,1131.5,323.8,1535.3,323.8,1535.3,727.5,1131.5,727.5],[72,1136.2,317.4,1553.5,317.4,1553.5,734.7,1136.2,734.7],[76,1139.9,312.5,1567.7,312.5,1567.7,740.3,1139.9,740.3],[80,1142.3,309.3,1576.9,309.3,1576.9,743.9,1142.3,743.9],[84,1143.1,308.2,1580.1,308.2,1580.1,745.2,1143.1,745.2],[88,1144.5,310.6,1581.1,310.6,1581.2,747.2,1144.5,747.2],[92,1148.5,317.7,1583.9,317.4,1584.3,752.8,1148.6,752.8],[96,1154.9,328.7,1588.4,328.1,1589.3,761.7,1155.1,761.8],[100,1163.3,343.3,1594.5,342.3,1595.9,773.4,1163.7,773.7],[104,1173.5,360.8,1601.8,359.4,1604.0,787.7,1174.1,788.1],[108,1185.1,380.7,1610.3,378.9,1613.4,804.1,1186.0,804.5],[112,1198.0,402.5,1619.8,400.3,1623.8,822.1,1199.2,822.6],[116,1211.7,425.6,1630.0,423.0,1635.2,841.5,1213.4,842.0],[120,1226.1,449.7,1640.9,446.7,1647.2,861.8,1228.3,862.4],[124,1241.0,474.3,1652.3,471.0,1659.8,882.8,1243.7,883.3],[128,1256.0,499.0,1664.0,495.5,1672.8,904.1,1259.4,904.5],[132,1271.1,523.5,1675.8,519.8,1685.9,925.5,1275.2,925.6]];
function moved(f){let i=0;while(i<TRACK.length-2&&f>TRACK[i+1][0])i++;const a=TRACK[i],b=TRACK[i+1],k=clamp((f-a[0])/(b[0]-a[0]));return[1,3,5,7].map(j=>[mix(a[j],b[j],k),mix(a[j+1],b[j+1],k)])}
function lay(b,f){const c=up&&CROP[b.wall],box=c?{x:up.x+c[0]*up.s,y:up.y+c[1]*up.s,w:1920*c[2]*up.s}:rect,flat=!box;b.e.classList.toggle('flat',flat);if(flat){b.e.style.transform='';return}
  const k=box.w/1920/D,[SW,SH]=SHEET[c&&b.wall==='E'?'up':b.wall],[p0,p1,p2,p3]=(b.wall==='H'?moved(f-clips.find(c=>c.name==='W').from):c?UPQUAD:QUAD.E).map(([x,y])=>[x*k+box.x/D,y*k+box.y/D]);
  // unit square -> quad
  const dx1=p1[0]-p2[0],dx2=p3[0]-p2[0],dx3=p0[0]-p1[0]+p2[0]-p3[0],dy1=p1[1]-p2[1],dy2=p3[1]-p2[1],dy3=p0[1]-p1[1]+p2[1]-p3[1],q=dx1*dy2-dx2*dy1,G=(dx3*dy2-dx2*dy3)/q,Hh=(dx1*dy3-dx3*dy1)/q;
  const m=[p1[0]-p0[0]+G*p1[0],p1[1]-p0[1]+G*p1[1],0,G,p3[0]-p0[0]+Hh*p3[0],p3[1]-p0[1]+Hh*p3[1],0,Hh,0,0,1,0,p0[0],p0[1],0,1];
  for(const i of[0,1,3])m[i]/=SW;for(const i of[4,5,7])m[i]/=SH;b.e.style.transform=`matrix3d(${m.map(v=>+v.toFixed(8)).join()})`}


// ---------- scroll ----------
let tops=[],hs=[];
function measure(){tops=secs.map(s=>s.offsetTop);hs=secs.map(s=>s.offsetHeight)}measure();addEventListener('resize',measure);addEventListener('load',measure);
function chapter(){const y=scrollY;let i=secs.length-1;while(i&&y<tops[i])i--;const room=i===secs.length-1?Math.max(1,hs[i]-innerHeight):hs[i];return i+clamp((y-tops[i])/room,0,i===7?1:.9999)}
let table=[];
function build(){const by=Object.fromEntries(clips.map(c=>[c.name,c]));table=STOPS.map(([i,p,n,t])=>[i+p,by[n].from+Math.min(by[n].n-1,t*24-(by[n].cut||0))]);
  const m=table.map(()=>0),d=table.map((a,i)=>i<table.length-1?(table[i+1][1]-a[1])/(table[i+1][0]-a[0]):0); // smooth curve through the stops
  for(let i=1;i<table.length-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);m[0]=d[0];table.m=m}
function frameAt(ch){let i=0;while(i<table.length-2&&ch>=table[i+1][0])i++;const[a,b]=[table[i],table[i+1]],h=b[0]-a[0],t=clamp((ch-a[0])/h),t2=t*t,t3=t2*t;
  return (2*t3-3*t2+1)*a[1]+(t3-2*t2+t)*h*table.m[i]+(-2*t3+3*t2)*b[1]+(t3-t2)*h*table.m[i+1]}
let cur=chapter(),last=0,on=-1,ready=false,frame=.016;
const wordsReady=new Promise(r=>addEventListener('words-ready',r,{once:true}));
Promise.race([Promise.all([matReady,wordsReady]),new Promise(r=>setTimeout(r,3000))]).then(()=>setTimeout(()=>ready=true,150));
function words(ch){
  const i=Math.min(7,Math.floor(ch)),p=ch-i;
  const push=still||narrow()?1:1+creep(ch%1);
  for(const b of beats){const q=ch-b.i,a=b.r[0],z=b.wall==='E'&&upright()?.84:b.r[1], // gone before the rack comes up to them
    on=a<0?ready&&q<z+.06&&q<1:q>=a&&q<z+.06&&q<=1,o=z>1?0:span(q,z,z+.07);
    if(on!==b.on){b.on=on;b.e.classList.toggle('on',on);b.e.dispatchEvent(new CustomEvent('beat',{detail:on}))}
    // the scrim and the cut-outs follow the words in and out
    b.k=still?+on:clamp((b.k||0)+(on?1:-1)*frame/.6);b.v=b.k*(1-o);
    const seen=b.v>.004;if(seen!==b.seen){b.e.style.visibility=seen?'visible':'hidden';b.seen=seen}if(!seen)continue;
    b.e.style.opacity=b.on?1-o:Math.min(1-o,b.k);
    // the words are held by the same camera as the picture
    if(!b.wall||narrow()&&!upright())b.e.style.transform=`scale(${(push*(1-o*.1)).toFixed(4)})`}
  $('#about').style.opacity=1-span(ch,.005,.035);$('#veil').style.opacity=beats[0].v;
  document.body.classList.toggle('moved',ch>.05);document.body.classList.toggle('ended',i===7&&p>.96);
  shades.forEach((s,k)=>{let v=0;for(const b of beats)if(b!==beats[0])v=Math.max(v,b.v*(k<3&&b.i!==5&&upright()?0:k===3&&b.i===7&&upright()?.9:SHADE[b.i][k])*(b===beats[1]&&k===0?0:1));s.style.opacity=v});
  const e=span(p,.44,.8);if(i===3)$('#deg').textContent=LOCKS.findLast(a=>DEG(frameAt(ch))>=a-3)+'°';
  if(i===4){const m=clamp(Math.floor(span(p,.52,.85)*5),0,4);steps.forEach((l,k)=>l.classList.toggle('on',k===m))}
  const c=Math.min(i,6);document.body.classList.toggle('hero-on-stage',narrow()?!(i===3&&p>.24||i===4&&p<.1):!(LIGHT[i]===1&&p>.2||i===4&&p<.08||i===7&&p<.1));document.body.classList.toggle('over',i===7&&p>.35);
  if(c!==on){on=c;nav.forEach((a,k)=>a.classList.toggle('on',k===c));const n=$('#chapters'),a=nav[c];n.scrollTo({left:a.offsetLeft-(n.clientWidth-a.offsetWidth)/2,behavior:still?'auto':'smooth'})}
}
// from the opening message to the first title, and from there on a little over one screen at a time
$$('.go').forEach(b=>b.addEventListener('click',()=>scrollTo({top:chapter()<.06?hs[0]*.12:scrollY+innerHeight*1.2,behavior:still?'auto':'smooth'})));
// The number shows the last locking angle the rack has reached. It also locks at 180, but in the film it opens to 150.
const LOCKS=[0,90,130,150];
// angle of the rack in the film, read off the clip: second in clip E -> degrees
const ANG=[[0,0],[.7,0],[1.3,18],[1.7,35],[2,55],[2.35,85],[2.7,105],[3,120],[3.35,130],[3.7,138],[4.2,146],[4.8,150],[9,150]];
function DEG(f){const c=clips.find(c=>c.name==='E');if(!c)return 0;const t=(f-c.from)/24;if(t<=0)return 0;let i=0;while(i<ANG.length-2&&t>ANG[i+1][0])i++;return mix(ANG[i][1],ANG[i+1][1],span(t,ANG[i][0],ANG[i+1][0]))}
function tick(now){requestAnimationFrame(tick);const dt=Math.min(.1,(now-last)/1000||.016);last=now;if(total)slow=Math.max(mix(slow,dt,.03),slow>.021?.0211:0);
  const goal=chapter(),was=cur;cur=still?goal:Math.abs(goal-cur)>1.2?goal:mix(cur,goal,1-Math.exp(-dt*9));if(Math.abs(goal-cur)<.00005)cur=goal;moving=cur!==was;
  frame=dt;
  words(cur);if(!total)return;
  const c=Math.min(7.9999,cur),f=clamp(Math.round(frameAt(cur)),0,total-1);
  if(f!==want){dir=f>want?1:-1;want=f}
  if(hasDecoder)pump();
  let pic=pics.get(f),clip=clipAt(f),seen=f;
  if(!pic&&clip.video){const v=clip.video,t=(f-clip.from+(clip.cut||0)+.5)/24;if(!v.seeking&&Math.abs(v.currentTime-t)>.02)v.currentTime=t;if(v.readyState>=2)pic=v}
  if(!pic&&clip.data){let best=99;for(const[k,p]of pics)if(Math.abs(k-f)<best&&clipAt(k)===clip){best=Math.abs(k-f);pic=p;seen=k}}
  if(!pic&&!clip.data&&!clip.video&&clip.img?.complete&&clip.img.naturalWidth){const n=clips[clips.indexOf(clip)+1];pic=(f-clip.from)/clip.n>.6&&n?.img.complete&&n.img.naturalWidth?n.img:clip.img}
  if(pic){const push=still?0:creep(cur%1);paint(pic,c,push);if(beats[0].v>.004)soften(beats[0].v);front(pic,seen);close(pic,beats.find(b=>b.wall==='E').v);for(const b of beats)if(b.wall&&b.seen)lay(b,seen);self.__film={f,exact:pics.has(f),pics:pics.size,rect}}
}
let films=null,playing='';
const kind=()=>upright()?'v':narrow()||Math.min(screen.width,screen.height)<600?'s':'l';
function open(){ // also when the phone is turned: the upright and the wide film hold the same moments, picture for picture
  const list=films[playing=kind()];let from=0;for(const p of pics.values())p.close();pics.clear();tried.clear();try{dec?.close()}catch(e){}dec=null;
  clips=list.map(c=>{const o={...c,name:c.file[2],n:c.at.length,from,desc:Uint8Array.from(atob(c.head),x=>x.charCodeAt(0)),img:new Image()};from+=o.n;return o});
  build();want=Math.round(frameAt(cur));const first=clipAt(want);first.img.src='./'+first.poster+'?v='+first.v;total=from;
  first.img.decode?.().catch(()=>{}).finally(()=>{for(const c of clips)c.img.src||='./'+c.poster+'?v='+c.v});
  loadAll();
}
addEventListener('resize',()=>{if(films&&(playing==='v')!==upright())open()});
(async()=>{films=await(await fetch('film.json?v=5f9db5cf')).json();open()})().catch(e=>console.error('film',e.message));
requestAnimationFrame(tick);
}
