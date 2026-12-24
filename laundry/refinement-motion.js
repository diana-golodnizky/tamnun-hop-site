// Original reference photos, animated through subtle camera movement only.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const globalToggle=document.querySelector('#motion-toggle');
const heroToggle=document.querySelector('.hero-motion');
const heroPhoto=document.querySelector('.hero-media>img');
const hasHeroVideo=!!document.querySelector('#hero-video');
let paused=false,heroPaused=false;
function sync(){
 const allPaused=paused||reduced.matches;
 document.body.classList.toggle('motion-paused',allPaused);
 globalToggle?.setAttribute('aria-pressed',String(allPaused));
 if(globalToggle){globalToggle.textContent=allPaused?'הפעלת אנימציה':'עצירת אנימציה';globalToggle.setAttribute('aria-label',globalToggle.textContent);}
 const localPaused=allPaused||heroPaused;
 if(heroPhoto)heroPhoto.style.animationPlayState=localPaused?'paused':'';
 if(heroToggle&&!hasHeroVideo){heroToggle.hidden=false;heroToggle.setAttribute('aria-pressed',String(localPaused));heroToggle.setAttribute('aria-label',localPaused?'הפעלת תנועת הרקע':'עצירת תנועת הרקע');}
 document.dispatchEvent(new CustomEvent('laundry-motion-change'));
}
globalToggle?.addEventListener('click',()=>{paused=!paused;sync();});
if(!hasHeroVideo)heroToggle?.addEventListener('click',()=>{heroPaused=!heroPaused;sync();});
reduced.addEventListener('change',sync);
const surfaces=[...document.querySelectorAll('.hero-photo,.reference-dark,.tone-dark,.contact-v8,.footer')];
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>entry.target.classList.toggle('is-animated-visible',entry.isIntersecting&&!document.hidden)),{rootMargin:'100px'});
surfaces.forEach(e=>observer.observe(e));
document.addEventListener('visibilitychange',()=>{if(document.hidden)surfaces.forEach(e=>e.classList.remove('is-animated-visible'));else surfaces.forEach(e=>{observer.unobserve(e);observer.observe(e);});});
// Retain BOA's existing section entrances, and apply the same restrained reveal to the added section.
const added=[...document.querySelectorAll('.who-copy,.who-photo')];
if(!reduced.matches){
 const entrance=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.removeAttribute('data-pending');entrance.unobserve(e.target);}}),{threshold:.08});
 added.forEach((e,i)=>{e.classList.add('boa-reveal');e.style.setProperty('--reveal-delay',`${i*80}ms`);e.setAttribute('data-pending','');entrance.observe(e);});
 const reveal=()=>{if(reduced.matches||document.body.classList.contains('motion-paused')){added.forEach(e=>e.removeAttribute('data-pending'));entrance.disconnect();}};
 document.addEventListener('laundry-motion-change',reveal);reduced.addEventListener('change',reveal);
}
sync();
