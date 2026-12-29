// Cards that pile up on scroll: the home page's process section, and [data-stack] on inner pages.
const section=document.querySelector('#engineering,[data-stack]');
if(section){
 const cards=[...section.querySelectorAll('.commitment-card,.pg-step,.pg-rows li')];
 const photos=[...section.querySelectorAll('.engineering-media img')];
 const desktop=matchMedia('(min-width:901px) and (min-height:601px)');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let frame=0,near=true;
 // inner pages keep the heading in place too: the cards stop right under it
 const head=section.querySelector('.pg-stack-head,.pg-rows-side');
 if(head)new ResizeObserver(()=>{section.style.setProperty('--stack-head',`${head.offsetHeight}px`);schedule()}).observe(head);
 function update(){
  frame=0;
  if(photos.length){
   // the picture follows the step that has come up into view
   let step=0;cards.forEach((card,index)=>{if(card.getBoundingClientRect().top<innerHeight*.62)step=index});
   photos.forEach((photo,index)=>photo.classList.toggle('is-on',index<=step));
  }
  const animate=desktop.matches&&!reduced.matches;
  cards.forEach((card,index)=>{
   const next=cards[index+1];
   const top=Number.parseFloat(getComputedStyle(card).top)||0;
   const depth=animate&&next?Math.max(0,Math.min(1,(top+card.offsetHeight-next.getBoundingClientRect().top)/card.offsetHeight)):0;
   card.style.setProperty('--card-depth',depth.toFixed(4));
  });
 }
 function schedule(){if(!frame&&(near||!desktop.matches||reduced.matches))frame=requestAnimationFrame(update)}
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule);
 desktop.addEventListener('change',schedule);
 reduced.addEventListener('change',schedule);
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{near=entries[0].isIntersecting;if(near)schedule()},{rootMargin:'200px'}).observe(section);
 schedule();
}
