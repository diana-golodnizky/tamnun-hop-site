

const $=(s,r=document)=>r.querySelector(s);
const header=$('.site-header'),backTop=$('.back-top'),menu=$('.menu-toggle'),nav=$('#navigation'),backdrop=$('.nav-backdrop');
let cancelHeroScroll=()=>{};
function returnToHero(event){
 event.preventDefault();
 cancelHeroScroll();
 const hero=$('#hero'); // inner pages have no hero section and return to the top
 const target=()=>hero?hero.getBoundingClientRect().top+window.scrollY:0;
 if(hero)history.replaceState(history.state,'','#hero');
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){window.scrollTo({top:target(),behavior:'instant'});return;}
 // ScrollTrigger refreshes during chapter changes interrupt native smooth scroll.
 // Drive this return explicitly so it reaches the hero through every chapter.
 const start=window.scrollY,started=performance.now();
 let frame=0;
 const stop=()=>{cancelAnimationFrame(frame);removeEventListener('wheel',stop);removeEventListener('touchstart',stop);removeEventListener('keydown',onKey);};
 const onKey=e=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(e.key))stop();};
 const step=now=>{
  const progress=Math.min(1,(now-started)/1200),ease=1-Math.pow(1-progress,3);
  window.scrollTo({top:start+(target()-start)*ease,behavior:'instant'});
  if(progress<1)frame=requestAnimationFrame(step);else stop();
 };
 cancelHeroScroll=stop;
 addEventListener('wheel',stop,{passive:true});addEventListener('touchstart',stop,{passive:true});addEventListener('keydown',onKey);
 frame=requestAnimationFrame(step);
}
backTop?.addEventListener('click',returnToHero);
document.querySelector('[data-home-link]')?.addEventListener('click',returnToHero);
let scrollFrame=false;
function updateScroll(){if(scrollFrame)return;scrollFrame=true;requestAnimationFrame(()=>{const y=scrollY,showBackTop=y>650;header.classList.toggle('scrolled',y>12);if(backTop){backTop.classList.toggle('visible',showBackTop);backTop.setAttribute('aria-hidden',String(!showBackTop));backTop.tabIndex=showBackTop?0:-1}scrollFrame=false})}
addEventListener('scroll',updateScroll,{passive:true});updateScroll();
// Floating buttons never cover content. Beside a full-width picture or card they step aside;
// on phones, where there is no margin, the way back to the top shows while scrolling up and leaves when reading.
const rail=$('.sticky-contact'),phone=matchMedia('(max-width: 900px)');
const fills='.pg-windows,.pg-track,.pg-belt,.architecture-world,.company-portrait,.engineering-media,.partner-box,.testimonials-marquee,.footer-follow,.footer-brand';
let asideFrame=0,lastY=scrollY,idle=0;
function stepAside(){
 asideFrame=0;
 const boxes=[...document.querySelectorAll(fills)].map(item=>item.getBoundingClientRect());
 for(const control of [rail,backTop]){
  if(!control||(control===backTop&&phone.matches))continue;
  const own=control.getBoundingClientRect();if(!own.width)continue;
  control.classList.toggle('is-aside',boxes.some(box=>box.width&&box.left<own.right+4&&box.right>own.left-4&&box.top<own.bottom+8&&box.bottom>own.top-8));
 }
}
const queueAside=()=>{asideFrame||=requestAnimationFrame(stepAside)};
function phoneBackTop(){
 const y=scrollY,up=y<lastY-2,down=y>lastY+2,end=y+innerHeight>=document.documentElement.scrollHeight-60;
 if(!up&&!down)return;
 lastY=y;clearTimeout(idle);
 backTop.classList.toggle('is-aside',!up&&!end);
 if(up&&!end)idle=setTimeout(()=>{if(phone.matches&&document.activeElement!==backTop)backTop.classList.add('is-aside')},1800);
}
if(rail&&backTop&&header){
 const refresh=()=>{clearTimeout(idle);if(phone.matches)backTop.classList.add('is-aside');queueAside()};
 addEventListener('scroll',()=>{if(phone.matches)phoneBackTop();queueAside()},{passive:true});
 addEventListener('resize',queueAside);addEventListener('load',queueAside);phone.addEventListener('change',refresh);refresh();
}
const triggers=[...document.querySelectorAll('.nav-trigger')],panels=[...document.querySelectorAll('.mega-panel')],mobile=matchMedia('(max-width: 1100px)');
document.querySelector('[data-open-products]')?.addEventListener('click',()=>{
 const productsTrigger=document.querySelector('[aria-controls="mega-products"].nav-trigger');
 if(productsTrigger.getAttribute('aria-expanded')!=='true')productsTrigger.click();
 document.querySelector('#mega-products .pm-cat[href]').focus({preventScroll:true});
});
let activeTrigger=null;
function syncBackdrop(){const open=!!activeTrigger||nav.classList.contains('open');backdrop.hidden=!open;document.body.classList.toggle('navigation-open',open);document.body.classList.toggle('mobile-navigation-open',mobile.matches&&open)}
function closePanel(returnFocus=false){const previous=activeTrigger;panels.forEach(p=>p.hidden=true);triggers.forEach(t=>t.setAttribute('aria-expanded','false'));activeTrigger=null;header.classList.remove('submenu-open');syncBackdrop();if(returnFocus&&previous)previous.focus()}
function closeMenu(returnFocus=false){closePanel();nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','פתיחת תפריט');syncBackdrop();if(returnFocus)menu.focus()}
triggers.forEach(trigger=>trigger.addEventListener('click',event=>{const wasOpen=trigger===activeTrigger;closePanel();if(wasOpen)return;activeTrigger=trigger;trigger.setAttribute('aria-expanded','true');const panel=document.getElementById(trigger.getAttribute('aria-controls'));panel.hidden=false;header.classList.add('submenu-open');syncBackdrop();if(mobile.matches)panel.querySelector('.mega-back').focus();else if(event.detail===0)panel.querySelector('a[href]')?.focus({preventScroll:true})}));
menu.addEventListener('click',()=>{if(nav.classList.contains('open')){closeMenu();return}nav.classList.add('open');menu.setAttribute('aria-expanded','true');menu.setAttribute('aria-label','סגירת תפריט');syncBackdrop()});
// The words beside the arrows open the same menu; they lead to no page.
document.querySelectorAll('.nav-split>a:not([href])').forEach(word=>word.addEventListener('click',()=>word.nextElementSibling.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:1}))));
document.querySelectorAll('.mega-back').forEach(button=>button.addEventListener('click',()=>closePanel(true)));
backdrop.addEventListener('click',()=>closeMenu());
header.addEventListener('click',e=>{if(e.target.closest('a[href]'))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(activeTrigger)closePanel(true);else if(nav.classList.contains('open'))closeMenu(true)});
header.addEventListener('focusout',e=>{if(!mobile.matches&&e.relatedTarget&&!header.contains(e.relatedTarget))closeMenu()});
mobile.addEventListener('change',()=>closeMenu());
const headerSocials=$('.header-socials'),headerActions=$('.header-actions');
function placeHeaderSocials(){if(mobile.matches)nav.append(headerSocials);else headerActions.prepend(headerSocials)}
mobile.addEventListener('change',placeHeaderSocials);placeHeaderSocials();
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const needs=[...document.querySelectorAll('#needs .need')];
needs.forEach(item=>item.addEventListener('toggle',()=>{if(item.open)needs.forEach(other=>{if(other!==item)other.open=false})}));
const policyDialog=$('#footer-policy-dialog');
const footerPolicies={shipping:{title:'משלוחים',text:'אפשרות למשלוח עד הבית לכל חלקי הארץ. המתקנים מסופקים כערכות להרכבה עצמית.',extra:'עלות המשלוח, אזורי השירות, זמני האספקה ואפשרות איסוף עצמי יאושרו מול החברה בעת ההזמנה.'},warranty:{title:'אחריות',text:'האחריות בדגמי אדיר ויסמין היא על המנגנון בלבד.',extra:'משך האחריות, התנאים, החריגים והוראות השימוש יימסרו על ידי החברה. מומלץ לקבל את תנאי האחריות המלאים לפני הרכישה.'}};
document.querySelectorAll('[data-policy]').forEach(button=>button.addEventListener('click',()=>{const policy=footerPolicies[button.dataset.policy];$('#footer-policy-title').textContent=policy.title;$('#footer-policy-content').replaceChildren(...[policy.text,policy.extra].map(text=>{const p=document.createElement('p');p.textContent=text;return p}));policyDialog.showModal()}));
if(policyDialog)$('.dialog-close',policyDialog).addEventListener('click',()=>policyDialog.close());
policyDialog?.addEventListener('click',e=>{if(e.target!==policyDialog)return;const rect=policyDialog.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)policyDialog.close()});
