// RIO's scroll-responsive client strip, using Tamnun's authentic six marks.
const grid=document.querySelector('#partners .partner-grid,.logo-strip .partner-grid');
if(grid){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const marquee=document.createElement('div');marquee.className='partner-marquee';marquee.setAttribute('role','region');marquee.setAttribute('aria-label','החברות שבחרו בתמנון הופ');marquee.tabIndex=0;
  const belt=document.createElement('div');belt.className='partner-belt';grid.before(marquee);marquee.append(belt);belt.append(grid);
  const duplicate=grid.cloneNode(true);duplicate.setAttribute('aria-hidden','true');duplicate.querySelectorAll('img').forEach(image=>{image.alt='';image.loading='eager'});belt.append(duplicate);
  let onScreen=false,hovered=false,focused=false,animation=null,lastY=scrollY,direction=1,frame=0;
  const sync=()=>{
    marquee.classList.toggle('is-paused',reduced.matches);
    if(!animation)return;
    animation.playbackRate=direction;
    if(reduced.matches||document.hidden||!onScreen||hovered||focused)animation.pause();else animation.play();
  };
  const build=()=>{
    const progress=animation?((animation.currentTime||0)/(animation.effect.getTiming().duration||1))%1:.5;
    animation?.cancel();
    if(reduced.matches){animation=null;belt.style.translate='none';sync();return}
    const duration=Math.max(18000,30000*grid.getBoundingClientRect().width/innerWidth);
    animation=belt.animate([{transform:'translateX(-50%)'},{transform:'translateX(0)'}],{duration,iterations:Infinity,easing:'linear'});
    // Start inside the infinite timeline so reverse scrolling also loops.
    animation.currentTime=(1000+progress)*duration;
    sync();
  };
  const draw=()=>{frame=0;if(reduced.matches||!onScreen)return;const box=marquee.getBoundingClientRect();const p=Math.max(0,Math.min(1,(innerHeight-box.top)/(innerHeight+box.height)));belt.style.translate=`${(p*2-1)*innerWidth*.05}px 0`};
  addEventListener('scroll',()=>{const delta=scrollY-lastY;if(Math.abs(delta)>1){direction=delta>0?1:-1;lastY=scrollY;sync()}if(!frame&&onScreen)frame=requestAnimationFrame(draw)},{passive:true});
  marquee.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'){hovered=true;sync()}});
  marquee.addEventListener('pointerleave',()=>{hovered=false;sync()});
  marquee.addEventListener('focusin',()=>{focused=true;sync()});
  marquee.addEventListener('focusout',event=>{focused=marquee.contains(event.relatedTarget);sync()});
  reduced.addEventListener('change',build);document.addEventListener('visibilitychange',sync);
  if('IntersectionObserver'in window)new IntersectionObserver(entries=>{onScreen=entries[0].isIntersecting;sync();draw()},{rootMargin:'100px'}).observe(marquee);else onScreen=true;
  if('ResizeObserver'in window)new ResizeObserver(build).observe(grid);else addEventListener('resize',build);
  build();
}
