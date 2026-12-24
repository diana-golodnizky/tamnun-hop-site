/* Keep the tailored crop correct when a device rotates or crosses the breakpoint. */
(() => {
 const video=document.getElementById('hero-video');
 if(!video)return;
 const compact=matchMedia('(max-width:900px)');
 compact.addEventListener('change',()=>{
  const wasPlaying=!video.paused;
  video.autoplay=wasPlaying;
  video.src=compact.matches?'assets/hero-composition-mobile-v109.mp4':'assets/hero-composition-v109.mp4';
  video.poster=compact.matches?'assets/hero-composition-mobile-v109.webp':'assets/hero-composition-v109.webp';
  video.addEventListener('loadeddata',()=>{
   if(!wasPlaying)video.pause();
   video.autoplay=true;
  },{once:true});
  video.load();
 });
})();
