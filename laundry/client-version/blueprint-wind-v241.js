import {sourceBreeze} from '../blueprint-wind-curve-v83.js';
// Actual baked morph-weight sampler from the original laundry-rack.glb.
export function sampleBreeze(time){
  const t=((time+.75)%sourceBreeze.period+sourceBreeze.period)%sourceBreeze.period;
  const a=sourceBreeze.times,w=sourceBreeze.weights;if(t<=a[0])return [w[0],w[1]];
  let i=1;while(i<a.length-1&&a[i]<t)i++;const f=(t-a[i-1])/(a[i]-a[i-1]);
  return [w[(i-1)*2]*(1-f)+w[i*2]*f,w[(i-1)*2+1]*(1-f)+w[i*2+1]*f];
}
export function createBlueprintWind(canvas,image){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power',preserveDrawingBuffer:true});
  if(!gl)throw new Error('WebGL2 unavailable');
  const compile=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};
  const vertex=`#version 300 es
  in vec2 a_uv;out vec2 v_uv;uniform vec2 u_fit;uniform vec2 u_breeze;
  void main(){
    // The raised rack's lowest pegs and left bracket end at 55% of the image.
    v_uv=a_uv;float t=clamp((a_uv.y-.56)/.38,0.,1.);
    float mask=smoothstep(.20,.23,a_uv.x)*(1.-smoothstep(.84,.87,a_uv.x));
    float signedWind=u_breeze.x-u_breeze.y;float fold=sin(a_uv.x*22.+t*5.);
    vec2 delta=vec2(signedWind*(14.*t*t+4.5*fold*t)/1692.,
      ((u_breeze.x+u_breeze.y)*1.4*sin(a_uv.x*28.)*t*t+signedWind*5.*t*t)/930.);
    vec2 p=a_uv+delta*mask;gl_Position=vec4((p*2.-1.)*vec2(1.,-1.)*u_fit,0.,1.);
  }`;
  const fragment=`#version 300 es
  precision highp float;in vec2 v_uv;uniform sampler2D u_image;out vec4 color;
  void main(){
    // Preserve the photographed silver, olive hardware and fabric colors.
    color=texture(u_image,v_uv);
  }`;
  const program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));gl.useProgram(program);
  const vertices=[],nx=128,ny=80;
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const l=x/nx,r=(x+1)/nx,t=y/ny,b=(y+1)/ny;vertices.push(l,t,l,b,r,t,r,t,l,b,r,b)}
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  const attr=gl.getAttribLocation(program,'a_uv');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
  const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);
  const fit=gl.getUniformLocation(program,'u_fit'),breeze=gl.getUniformLocation(program,'u_breeze');let current=0;
  const renderAt=time=>{current=time;const pair=sampleBreeze(time);gl.uniform2f(breeze,pair[0],pair[1]);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,vertices.length/2);canvas.dataset.windTime=time.toFixed(3);canvas.dataset.windWeights=pair.map(n=>n.toFixed(4)).join(',')};
  const resize=()=>{const rect=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(rect.width*dpr));canvas.height=Math.max(1,Math.round(rect.height*dpr));gl.viewport(0,0,canvas.width,canvas.height);const ratio=(image.naturalWidth||1692)/(image.naturalHeight||930),area=rect.width/rect.height;gl.uniform2f(fit,Math.min(1,ratio/area),Math.min(1,area/ratio));renderAt(current)};
  resize();return {renderAt,resize,dispose(){gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program)}};
}
function mountWebsite(){
  const host=document.querySelector('#laundry-scene[data-state="blueprint-wind"]');if(!host)return;
  const image=host.querySelector('.scene-poster'),reduced=matchMedia('(prefers-reduced-motion: reduce)');let started=false;
  const start=async()=>{
    if(started)return;started=true;
    try{
      // Native load is sufficient for texImage2D. Some browsers reject decode() on
      // a lazy image even though it subsequently loads and paints successfully.
      if(!image.complete)await new Promise((resolve,reject)=>{
        image.addEventListener('load',resolve,{once:true});
        image.addEventListener('error',()=>reject(new Error('Rack image could not load')),{once:true});
      });
      if(!image.naturalWidth)throw new Error('Rack image is empty');
      const canvas=document.createElement('canvas');canvas.className='blueprint-wind-canvas';canvas.setAttribute('aria-hidden','true');host.append(canvas);
      const renderer=createBlueprintWind(canvas,image);host.dataset.windReady='true';host.dataset.windCycle=String(sourceBreeze.period);
      let raf=0,last=0,elapsed=0,visible=true;
      const paused=()=>reduced.matches||navigator.connection?.saveData||document.body.classList.contains('motion-paused');
      function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0}
      function tick(now){raf=0;if(paused()||!visible||document.hidden)return;const delta=last?Math.min((now-last)/1000,.06):0;if(delta&&delta<1/30){raf=requestAnimationFrame(tick);return}last=now;elapsed+=delta;renderer.renderAt(elapsed);raf=requestAnimationFrame(tick)}
      function sync(){stop();host.dataset.windPaused=String(paused());if(!paused()&&visible&&!document.hidden)raf=requestAnimationFrame(tick)}
      new ResizeObserver(()=>renderer.resize()).observe(host);
      new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{rootMargin:'120px'}).observe(host);
      document.addEventListener('laundry-motion-change',sync);document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
      canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();stop();host.dataset.windReady='false'});sync();
    }catch(error){host.dataset.windReady='false';console.warn('Blueprint animation fallback:',error.message)}
  };
  new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))start()},{rootMargin:'350px'}).observe(host);
}
if(!document.querySelector('[data-composition-id]'))mountWebsite();
