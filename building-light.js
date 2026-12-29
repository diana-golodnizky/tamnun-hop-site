// Evening falls on the building of the "solutions" section and its products light up in turn,
// then the day returns. The canvas sits over the still image and under the hover highlight.
// Masks in assets/architecture/light are registered to overview-retreat.png (1942x809):
// m1 pergolas/railings/screens, m2 racks/fences/cladding, g1 and g2 their spill, w windows.
const W=1942,H=809,BASE='assets/architecture/light/',CYCLE=19;
const ORDER=[4,1,0,3,2,5]; // categories, from the roof to the ground
const VERT='attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}';
const FRAG=`precision highp float;varying vec2 u;
uniform sampler2D img,m1,m2,g1,g2,win;uniform float night,rooms;uniform vec3 onA,onB;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
 vec3 c=texture2D(img,u).rgb;float l=dot(c,vec3(.3,.59,.11));
 vec3 a=texture2D(m1,u).rgb,b=texture2D(m2,u).rgb,ga=texture2D(g1,u).rgb,gb=texture2D(g2,u).rgb;
 float x=u.x*2.4005;
 // evening grade: cool and deep, lamps that are already warm stay warm
 vec3 dusk=c*mix(vec3(.17,.25,.42),vec3(.30,.36,.50),l)+vec3(.004,.010,.024);
 float lamp=smoothstep(.12,.42,c.r-c.b)*smoothstep(.62,.80,u.y)*smoothstep(.35,.75,l);
 dusk=mix(dusk,c*vec3(1.05,.92,.75),lamp*.85);
 dusk+=texture2D(win,u).r*rooms*(c*vec3(1.15,.72,.34)+vec3(.12,.07,.02));
 vec3 o=mix(c,dusk,night),amber=vec3(1.,.66,.30);
 float slats=a.r*onA.r+b.b*onB.b+a.b*onA.b,metal=b.r*onB.r+b.g*onB.g,glass=a.g*onA.g;
 // slats: light follows the material, the gaps between them stay dark
 o+=slats*(c*mix(vec3(1.05,.92,.72),vec3(1.35,.95,.55),smoothstep(.03,.25,c.r-c.b))+amber*.13*smoothstep(.12,.5,l));
 o+=metal*(c*1.2+amber*.34*(.45+l));
 // glass: a cool sheet of light with fine diagonal streaks
 float st=.55+.45*sin((x*1.6+u.y*3.2)*46.)*sin((x-u.y*.6)*17.+1.3);
 o+=glass*(c*.55+vec3(.55,.74,.86)*(.10+.17*st));
 // light that spills from the products on their surroundings
 o+=(dot(ga*vec3(1.,.35,1.),onA)+dot(gb,onB))*(c*vec3(.75,.50,.24)+amber*.035)*(1.-.35*night);
 o=mix(o,1.-exp(-o*1.25),smoothstep(.55,1.15,max(o.r,max(o.g,o.b))));
 gl_FragColor=vec4(o+(hash(gl_FragCoord.xy)-.5)/255.,1.);}`;
const ramp=(t,a,b)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x);};
const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src;});

async function mount(world){
 const image=world.querySelector('.architecture-overview'),stage=world.closest('.architecture-stage');
 const canvas=document.createElement('canvas');canvas.className='architecture-light';canvas.setAttribute('aria-hidden','true');
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
 if(!gl)return; // the still image stays
 const pictures=await Promise.all([load(image.currentSrc||image.src),...['m1','m2','g1','g2','w'].map(n=>load(BASE+n+'.webp'))]);
 const program=gl.createProgram();
 for(const [type,source] of [[gl.VERTEX_SHADER,VERT],[gl.FRAGMENT_SHADER,FRAG]]){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);gl.attachShader(program,s);}
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const corner=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(corner);gl.vertexAttribPointer(corner,2,gl.FLOAT,false,0,0);
 const uniform=Object.fromEntries(['night','rooms','onA','onB'].map(n=>[n,gl.getUniformLocation(program,n)]));
 pictures.forEach((picture,i)=>{
  gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,picture);
  for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  gl.uniform1i(gl.getUniformLocation(program,['img','m1','m2','g1','g2','win'][i]),i);
 });
 const still=matchMedia('(prefers-reduced-motion: reduce)');
 let clock=0,last=0,frame=0,visible=false,calm=1,lost=false;
 function draw(now){
  const dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;clock+=dt;
  const width=Math.min(W,Math.round(world.clientWidth*Math.min(devicePixelRatio||1,2)));
  if(canvas.width!==width){canvas.width=width;canvas.height=Math.round(width*H/W);gl.viewport(0,0,canvas.width,canvas.height);}
  const t=still.matches?12:clock,p=t%CYCLE,back=1-ramp(p,14.8,18.2),night=ramp(p,.8,4.2)*back;
  // step back while a category is highlighted, so the hover stays clear
  calm+=((stage.classList.contains('is-highlighting')?.3:1)-calm)*(1-Math.exp(-dt*7));
  const on=[];
  ORDER.forEach((category,i)=>{const start=3+i*1.05,flare=Math.exp(-(((p-start-.9)/.5)**2))*.35;
   on[category]=calm*(.12+(ramp(p,start,start+.9)*.98+flare)*back*(.95+.05*Math.sin(t*1.6+i*2)));});
  gl.uniform1f(uniform.night,night);gl.uniform1f(uniform.rooms,ramp(p,3,7)*back*.55);
  gl.uniform3f(uniform.onA,...on.slice(0,3));gl.uniform3f(uniform.onB,...on.slice(3));
  gl.drawArrays(gl.TRIANGLES,0,3);
  world.style.setProperty('--night',night.toFixed(3)); // for the sky drawn above the image on phones
 }
 const loop=now=>{frame=0;if(lost)return;draw(now);if(visible&&!still.matches)frame=requestAnimationFrame(loop);};
 const wake=()=>{if(!frame)frame=requestAnimationFrame(loop);};
 canvas.addEventListener('webglcontextlost',()=>{lost=true;canvas.remove();world.classList.remove('has-light');});
 image.after(canvas);last=performance.now();draw(last);world.classList.add('has-light');
 // Runs only while the building is on screen
 new IntersectionObserver(entries=>{visible=entries.at(-1).isIntersecting;if(visible){last=performance.now();wake();}}).observe(world);
 addEventListener('resize',wake);still.addEventListener('change',wake);
}
const world=document.querySelector('#solutions .architecture-world');
if(world)new IntersectionObserver((entries,observer)=>{
 if(!entries.some(entry=>entry.isIntersecting))return;
 observer.disconnect();mount(world).catch(()=>{/* the still image stays */});
},{rootMargin:'600px'}).observe(world);
