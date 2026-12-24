// Keeps the original customer screenshots and their existing enlargement dialog.
const wall=document.querySelector('.reviews-wall');
if(wall){
  const track=wall.querySelector('.reviews-track');
  const viewport=wall.querySelector('.reviews-viewport');
  const originals=[...track.querySelectorAll('.customer-review')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const wide=matchMedia('(max-width: 1500px)');
  const desktop=matchMedia('(max-width: 1300px)');
  const tablet=matchMedia('(max-width: 1000px)');
  const mobile=matchMedia('(max-width: 600px)');
  let inView=false,hovered=false,keyboardReading=false;
  function sync(){
    const stopped=reduced.matches||document.body.classList.contains('motion-paused');
    wall.dataset.stopped=String(stopped||!inView||hovered||document.hidden||document.body.classList.contains('modal-open')||keyboardReading);
    wall.dataset.reading=String(reduced.matches||keyboardReading);
  }
  function layout(){
    const count=mobile.matches?1:tablet.matches?2:desktop.matches?3:wide.matches?4:5;
    const columns=Array.from({length:count},(_,i)=>{
      const column=document.createElement('div');column.className='review-column';
      const stream=document.createElement('div');stream.className='review-stream';
      stream.style.setProperty('--review-duration',`${[44,54,48,50,46][i]*(3/count)}s`);
      stream.style.setProperty('--review-delay',`${[0,-14,-7,-20,-11][i]}s`);
      const group=document.createElement('div');group.className='review-group';
      stream.append(group);column.append(stream);return column;
    });
    originals.forEach((card,i)=>columns[i%count].querySelector('.review-group').append(card));
    for(const column of columns){
      const group=column.querySelector('.review-group');
      const copy=group.cloneNode(true);copy.setAttribute('aria-hidden','true');
      copy.querySelectorAll('button').forEach(button=>button.tabIndex=-1);
      column.querySelector('.review-stream').append(copy);
    }
    track.replaceChildren(...columns);viewport.scrollTop=0;sync();
  }
  wall.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'){hovered=true;sync();}});
  wall.addEventListener('pointerleave',()=>{hovered=false;sync();});
  viewport.addEventListener('focusin',event=>{
    if(event.target===viewport||event.target.matches(':focus-visible')){keyboardReading=true;sync();}
  });
  wall.addEventListener('focusout',()=>queueMicrotask(()=>{
    if(!wall.contains(document.activeElement)){keyboardReading=false;sync();}
  }));
  new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;sync();},{threshold:.1}).observe(wall);
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
  document.addEventListener('laundry-motion-change',sync);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  wide.addEventListener('change',layout);desktop.addEventListener('change',layout);tablet.addEventListener('change',layout);mobile.addEventListener('change',layout);
  layout();
}
