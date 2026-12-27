import {business,models} from './config.js?v=283';
const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>[...root.querySelectorAll(s)];
const icon=(name)=>`<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
$$('[data-phone]').forEach(a=>a.href=business.phoneHref);
$$('[data-whatsapp]').forEach(a=>a.href=business.whatsapp);
$$('[data-privacy]').forEach(a=>{if(business.privacy)a.href=business.privacy});
$$('[data-accessibility]').forEach(a=>{if(business.accessibility)a.href=business.accessibility});
const socials=[['facebook','פייסבוק'],['instagram','אינסטגרם']];
const headerSocials=[...socials,['whatsapp','וואטסאפ','wa']];
function socialHtml(links, labels=false){
 return links.map(([key,label,iconName=key])=>{
  const temporary=key==='instagram';
  return `<a href="${business[key]}" target="_blank" rel="noopener" aria-label="${label}${temporary?' (קישור זמני)':''}" ${temporary?'title="קישור דמה - יוחלף בקישור הרשמי"':''}>${icon(iconName)}${labels?`<span>${label}</span>`:''}</a>`;
 }).join('');
}
$$('[data-social]').forEach(el=>{
 const labels=el.dataset.social==='labels';
 el.innerHTML=socialHtml(el.closest('.header')?headerSocials:socials,labels);
});
const footerNavigation = $('.footer-nav');
if (footerNavigation) {
 const sectionLinks = Array.from(document.querySelectorAll('#navigation > a[href]'));
 footerNavigation.replaceChildren(...sectionLinks.map(link => link.cloneNode(true)));
}
const mobileSocial=document.createElement('div');
mobileSocial.className='mobile-social';
mobileSocial.innerHTML=socialHtml(headerSocials,true);
$('#navigation').append(mobileSocial);
// Use the same icon roll on the corporate social marks and direct call link.
for (const use of $$('a use:is([href="#i-facebook"],[href="#i-instagram"],[href="#i-wa"],[href="#contact-call"])')) {
 const svg=use.closest('svg'), link=use.closest('a');
 link.classList.add('boa-action');
 svg.setAttribute('viewBox','0 0 24 24');
 svg.setAttribute('aria-hidden','true');
 if (use.getAttribute('href')!=='#contact-call') {
  link.classList.add('social-action');
  svg.classList.add('brand-social-icon');
 }
 if (svg.closest('.boa-icon-window')) continue;
 const frame=document.createElement('i');
 frame.className='boa-icon-window';
 frame.setAttribute('aria-hidden','true');
 const copy=svg.cloneNode(true);
 copy.classList.add('boa-icon-copy');
 svg.before(frame);
 frame.append(svg,copy);
}
const menu=$('.menu-toggle');
function closeMenu(){menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','פתיחת תפריט');$('#navigation').classList.remove('open');}
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'סגירת תפריט':'פתיחת תפריט');$('#navigation').classList.toggle('open',open);});
$('#navigation').addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
document.addEventListener('click',e=>{if(!e.target.closest('.header'))closeMenu();});

document.addEventListener('click',e=>{
 const link=e.target.closest('[data-model-link]');
 if(link){e.preventDefault();const key=link.dataset.modelLink;const targetId='detail-'+key;history.pushState(null,'','#'+targetId);document.getElementById(targetId)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});}
 const order=e.target.closest('[data-order]');
 if(order){
  const select=$('#contact-model');
  const model=order.dataset.order;
  const selectable=[...select.options].some(option=>option.value===model);
  select.value=selectable?model:'';
  select.dispatchEvent(new Event('change'));
  const message=$('textarea[name=message]',select.form);
  if(!selectable && message && (!message.value || message.value===message.dataset.inquiry)){
   const inquiry=`אשמח לפרטים על מתקן ${model}.`;
   message.value=inquiry;
   message.dataset.inquiry=inquiry;
  }
 }
});
const catalog=[
 {name:'קבוע ישר',type:'דגם קבוע',img:'../assets/catalog-v77/fixed-straight.webp',description:'מתקן קבוע ישר בזווית 90°, המתחבר לקיר מתחת לחלון.'},
 {name:'קבוע בהטיה 35°',type:'דגם קבוע',img:'../assets/catalog-v77/fixed-tilt.webp',description:'מתקן קבוע בהטיה של 35°, המתחבר לקיר מתחת לחלון.'},
 {name:'קבוע מקיר לקיר',type:'דגם קבוע',img:'../assets/catalog-v77/fixed-wall.webp',description:'מתקן קבוע הנמתח מצד לצד בין שני קירות, בהתאמה למבנה החלל.'},
];
$('#catalog').innerHTML=catalog.map((m,i)=>`<article class="extra-product"><div class="extra-image"><img class="${i<3?'product-cutout':'product-photo'}" src="${m.img}" width="${i<3?1920:2048}" height="${i<3?633:2048}" alt="${m.type} ${m.name}" loading="lazy"><div class="extra-tags"><span>${m.type}</span></div></div><div class="extra-copy"><h3>מתקן ${m.name}</h3><p>${m.description}</p><a class="extra-order" href="#contact" data-order="${m.name}">לפרטים והזמנה ${icon('left')}</a></div></article>`).join('');

const mediaDialog=$('#media-dialog'),mediaContent=$('#media-content');
function showMedia(el,title,{galleryPhoto=false}={}){
 mediaDialog.classList.toggle('gallery-photo-dialog',galleryPhoto);
 const caption=$('#media-title');
 caption.hidden=galleryPhoto;
 caption.textContent=galleryPhoto?'':title;
 mediaContent.replaceChildren(el);
 mediaDialog.showModal();
 document.body.classList.add('modal-open');
}
function playVideo(key){
 const m=models[key];let media,title;
 if(key==='adir-demo'){
  media=$('#adir-demo-player').content.querySelector('video').cloneNode(true);
  title='דגם אדיר בפעולה';
 }else if(key==='adir'){
  media=document.createElement('video');media.src=m.video;media.controls=true;media.autoplay=true;media.playsInline=true;media.preload='metadata';title='דגם אדיר - הסרטון להמחשה בלבד';
 }else{
  const id=key==='about'?'14DFpLQNoEQ':m.video;
  media=document.createElement('iframe');media.src=`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;media.allow='autoplay; fullscreen; picture-in-picture; encrypted-media';media.referrerPolicy='strict-origin-when-cross-origin';media.allowFullscreen=true;media.title=key==='about'?'סרטון התדמית של תמנון הופ':`הדגמת דגם ${m.name}`;title=key==='about'?'הכירו את תמנון הופ':`דגם ${m.name} - הסרטון להמחשה בלבד`;
 }
 if(key==='about')media.dataset.mediaKind='company';
 showMedia(media,title);
 if(media.tagName==='VIDEO'){media.play().catch(()=>{});media.addEventListener('error',()=>{const note=document.createElement('p');note.className='video-error';note.textContent='הסרטון אינו זמין כרגע. אפשר להמשיך לקרוא על הדגם או לפנות אלינו.';mediaContent.replaceChildren(note);},{once:true});}
}
document.addEventListener('click',e=>{
 const v=e.target.closest('[data-video]');if(v)playVideo(v.dataset.video);
 const proof=e.target.closest('[data-review-proof]');if(proof){const img=document.createElement('img');img.src=proof.dataset.reviewProof;img.alt=`צילום ההמלצה המקורית: ${proof.dataset.reviewAuthor}`;img.className='review-proof-image';showMedia(img,`ההמלצה המקורית - ${proof.dataset.reviewAuthor}`);}
 const photo=e.target.closest('[data-photo]');
 if(photo){
  const img=document.createElement('img');
  img.src=photo.dataset.photo;
  img.alt=$('img',photo).alt;
  const galleryPhoto=photo.classList.contains('field-photo');
  if(galleryPhoto){
   const frame=document.createElement('div');
   frame.className='installation-frame';
   frame.append(img);
   for(const overlay of photo.querySelectorAll('.field-photo-number,.rack-motion')){
    frame.append(overlay.cloneNode(true));
   }
   if(frame.querySelector('.rack-motion')) frame.append(rackMotionButton());
   showMedia(frame,img.alt,{galleryPhoto:true});
  }else showMedia(img,photo.dataset.photoTitle||'מתקני הכביסה של תמנון הופ');
 }
});
for (const trigger of $$('.duo-more')) {
 const guide=document.getElementById(trigger.getAttribute('aria-controls'));
 trigger.addEventListener('click',()=>{
  guide.showModal();
  $('dl',guide).scrollTop=0;
  document.body.classList.add('modal-open');
 });
 $('[data-order]',guide).addEventListener('click',()=>guide.close());
}
$$('dialog').forEach(d=>{
 $('.dialog-close',d).addEventListener('click',()=>d.close());
 d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});
 d.addEventListener('close',()=>{if(d===mediaDialog)mediaContent.replaceChildren();document.body.classList.remove('modal-open');});
});
const policies={
 shipping:{title:'משלוחים',text:'אפשרות למשלוח עד הבית לכל חלקי הארץ. המתקנים מסופקים כערכות להרכבה עצמית.',extra:'עלות המשלוח, אזורי השירות, זמני האספקה ואפשרות איסוף עצמי יאושרו מול החברה בעת ההזמנה.'},
 warranty:{title:'אחריות',text:'האחריות בדגמי אדיר ויסמין היא על המנגנון בלבד.',extra:'משך האחריות, התנאים, החריגים והוראות השימוש יימסרו על ידי החברה. מומלץ לקבל את תנאי האחריות המלאים לפני הרכישה.'},
};
$$('[data-policy]').forEach(b=>b.addEventListener('click',()=>{const p=policies[b.dataset.policy];$('#policy-title').textContent=p.title;$('#policy-content').innerHTML=`<p>${p.text}</p><p>${p.extra}</p><a class="btn primary" href="${business.phoneHref}">לבירור פרטים ${icon('phone')}</a>`;$('#policy-dialog').showModal();document.body.classList.add('modal-open');}));
let toastTimer;
function toast(message){$('.toast').textContent=message;$('.toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('.toast').classList.remove('show'),7000);}
$$('.lead-form').forEach(form=>form.addEventListener('submit',e=>{
 e.preventDefault();if(!form.reportValidity())return;
 const data=new FormData(form), name=String(data.get('name')||'').trim(),phone=String(data.get('phone')||'').trim();
 if(!name||phone.replace(/\D/g,'').length<9){toast('נא להזין שם ומספר טלפון תקין.');return;}
 const intro=form.dataset.intent==='contact'?'שלום תמנון הופ, אשמח ליצירת קשר ולפרטים.':'שלום תמנון הופ, אשמח לפרטים ולהזמנה.';
 const message=`${intro}\nשם: ${name}\nטלפון: ${phone}${data.get('model')?`\nדגם: ${data.get('model')}`:''}${data.get('message')?`\nהודעה: ${data.get('message')}`:''}`;
 // Official WhatsApp business number from the corporate website. No data is sent until the visitor submits in WhatsApp.
 const url=`https://api.whatsapp.com/send?phone=972548006030&text=${encodeURIComponent(message)}`;
 const win=window.open(url,'_blank');if(win)win.opener=null;else window.location.assign(url);
 toast('הפנייה מוכנה ב־WhatsApp. להשלמת השליחה לחצו שם על שליחה.');
}));
const backTop=$('.back-top');window.addEventListener('scroll',()=>backTop.classList.toggle('visible',window.scrollY>650),{passive:true});

// Technical details stay available without competing with the two product choices.
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]');if(!link||link.hasAttribute('data-model-link'))return;
 const target=document.getElementById(link.getAttribute('href').slice(1));if(!target)return;
 let drawer=target.closest('details');let opened=false;
 while(drawer){if(!drawer.open){drawer.open=true;opened=true;}drawer=drawer.parentElement.closest('details');}
 if(opened){e.preventDefault();target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
});
$('#contact-model').addEventListener('change',e=>{
 const name=e.target.value;
 $('#order-form-title').textContent=name?`הזמנת דגם ${name}`:'איזה דגם תרצו להזמין?';
 const message=$('textarea[name=message]',e.target.form);
 if(name && message && message.value===message.dataset.inquiry){
  message.value='';
  delete message.dataset.inquiry;
 }
});
const laundryObserver=new IntersectionObserver(entries=>entries.forEach(entry=>entry.target.classList.toggle('in-view',entry.isIntersecting)),{rootMargin:'60px'});
$$('.laundry-divider').forEach(el=>laundryObserver.observe(el));



// Background playback is independent of the full product demos.
const reduceFilms = matchMedia('(prefers-reduced-motion: reduce)');
for (const video of $$('.duo-film')) {
 const panel=video.closest('.duo-panel');
 const toggle=$('.duo-toggle',panel);
 const name=$('[data-order]',panel).dataset.order;
 let visible=false, stopped=reduceFilms.matches;
 video.muted=true;
 function reflect(){
  toggle.classList.toggle('is-playing',!video.paused);
  toggle.setAttribute('aria-label',(video.paused?'הפעלת':'עצירת')+' סרטון הרקע של דגם '+name);
 }
 function sync(){
  if(stopped||!visible||document.hidden||$('dialog[open]')) video.pause();
  else video.play().catch(reflect);
 }
 toggle.hidden=false;
 toggle.addEventListener('click',()=>{
  stopped=!video.paused;
  sync();
 });
 video.addEventListener('play',reflect);
 video.addEventListener('pause',reflect);
 function showPoster(){
  toggle.hidden=true;
  video.hidden=true;
  video.parentElement.style.background='center 54% / cover no-repeat url("'+video.poster+'")';
 }
 video.addEventListener('error',showPoster);
 if(video.error)showPoster();
 reduceFilms.addEventListener('change',()=>{stopped=reduceFilms.matches;sync()});
 document.addEventListener('visibilitychange',sync);
 const dialogObserver=new MutationObserver(sync);
 for (const dialog of $$('dialog')) dialogObserver.observe(dialog,{attributes:true,attributeFilter:['open']});
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(video);
 reflect();
}


// Review carousel: original client-supplied testimonials, with no inferred star ratings.
const reviewsCarousel=document.querySelector('.reviews-carousel');
if(reviewsCarousel&&!reviewsCarousel.classList.contains('reviews-wall')){
 const viewport=reviewsCarousel.querySelector('.reviews-viewport');
 const cards=[...reviewsCarousel.querySelectorAll('.customer-review')];
 const pause=reviewsCarousel.querySelector('.reviews-pause');
 const status=reviewsCarousel.querySelector('.reviews-status');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let index=0,direction=1,manuallyPaused=false,intersecting=false,hovered=false,timer;
 const limit=()=>Math.max(0,cards.length-Math.max(1,Math.floor((viewport.clientWidth+22)/(cards[0].getBoundingClientRect().width+22))));
 const canAnimate=()=>!manuallyPaused&&!reduced.matches&&!document.body.classList.contains('motion-paused')&&!document.body.classList.contains('modal-open')&&!document.hidden&&intersecting&&!hovered&&!reviewsCarousel.contains(document.activeElement)&&limit()>0;
 const schedule=()=>{
  clearTimeout(timer);
  const stopped=manuallyPaused||reduced.matches||document.body.classList.contains('motion-paused');
  pause.setAttribute('aria-pressed',String(stopped));
  pause.setAttribute('aria-label',stopped?'הפעלת תנועת ההמלצות':'עצירת תנועת ההמלצות');
  if(canAnimate())timer=setTimeout(()=>{if(index>=limit())direction=-1;if(index<=0)direction=1;move(index+direction,false);},5500);
 };
 const move=(next,announce=true)=>{
  index=Math.max(0,Math.min(limit(),next));
  const step=cards.length>1?Math.abs(cards[1].getBoundingClientRect().right-cards[0].getBoundingClientRect().right):0;
  viewport.scrollTo({left:-index*step,behavior:reduced.matches?'instant':'smooth'});
  if(announce)status.textContent=`המלצה ${index+1} מתוך ${cards.length}`;
  schedule();
 };
 reviewsCarousel.querySelectorAll('[data-review-step]').forEach(b=>b.addEventListener('click',()=>{const step=Number(b.dataset.reviewStep);move(index+step<0?limit():index+step>limit()?0:index+step);}));
 pause.addEventListener('click',()=>{manuallyPaused=!manuallyPaused;schedule();});
 viewport.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(index+(e.key==='ArrowLeft'?1:-1));}});
 viewport.addEventListener('scroll',()=>{const step=cards.length>1?Math.abs(cards[1].getBoundingClientRect().right-cards[0].getBoundingClientRect().right):1;index=Math.min(limit(),Math.round(Math.abs(viewport.scrollLeft)/step));},{passive:true});
 viewport.addEventListener('pointerdown',()=>{clearTimeout(timer);});
 viewport.addEventListener('pointerup',schedule);
 reviewsCarousel.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovered=true;schedule();}});
 reviewsCarousel.addEventListener('pointerleave',()=>{hovered=false;schedule();});
 reviewsCarousel.addEventListener('focusin',schedule);
 reviewsCarousel.addEventListener('focusout',()=>queueMicrotask(schedule));
 new IntersectionObserver(entries=>{intersecting=entries[0].isIntersecting;schedule();},{threshold:.15}).observe(reviewsCarousel);
 new ResizeObserver(()=>{index=Math.min(index,limit());viewport.scrollTo({left:-index*(cards.length>1?Math.abs(cards[1].getBoundingClientRect().right-cards[0].getBoundingClientRect().right):0),behavior:'instant'});schedule();}).observe(viewport);
 reduced.addEventListener('change',schedule);
 document.addEventListener('visibilitychange',schedule);
 document.addEventListener('laundry-motion-change',schedule);
 schedule();
}

// Field photographs reuse the existing accessible media dialog; the three original photos also form the mobile carousel.
function rackMotionButton(){
 const button=document.createElement('button');
 button.className='rack-toggle';
 button.type='button';
 button.setAttribute('aria-label','השהיית תנועת החצים');
 button.innerHTML='<svg class="icon" aria-hidden="true"><use href="#i-pause"></use></svg>';
 const sync=(control,paused)=>{
  control.setAttribute('aria-pressed',String(paused));
  control.querySelectorAll('use').forEach(icon=>icon.setAttribute('href',paused?'#i-play':'#i-pause'));
 };
 sync(button,document.body.classList.contains('rack-paused'));
 button.addEventListener('click',()=>{
  const paused=document.body.classList.toggle('rack-paused');
  document.querySelectorAll('.rack-toggle').forEach(control=>sync(control,paused));
 });
 return button;
}
const fieldViewport=document.querySelector('.field-gallery-viewport');
if(fieldViewport){
 const photos=[...fieldViewport.querySelectorAll('.field-photo')];
 // Start the motion cue only when the annotated photo enters the visible slide area.
 let placeToggle=()=>{};
 const annotated=photos.find(photo=>photo.querySelector('.rack-motion'));
 if(annotated && 'IntersectionObserver' in window){
  // Keep the control outside the photo button so it is independently focusable.
  const toggle=rackMotionButton();
  annotated.after(toggle);
  placeToggle=()=>{ toggle.style.left=(annotated.offsetLeft+annotated.offsetWidth-48)+'px'; };
  new ResizeObserver(placeToggle).observe(annotated);
  const cue=new IntersectionObserver(entries=>{
   for(const entry of entries) entry.target.classList.toggle('show-motion',entry.intersectionRatio>=.5);
  },{threshold:.5});
  cue.observe(annotated);
 }
 const mobile=matchMedia('(max-width: 767px)');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const gallery=fieldViewport.closest('#gallery');
 const track=fieldViewport.querySelector('.field-gallery-track');
 const status=gallery.querySelector('.gallery-status');
 let current=0, timer, animation, touch;
 let visible=false, hovering=false, manual=false;

 // Rotate the three real buttons, so the first picture peeks out after the last.
 function layout(){
  photos.forEach((photo,index)=>{
   const order=(index-current+photos.length)%photos.length;
   photo.style.order=mobile.matches?String(order):'';
   photo.inert=mobile.matches && order!==0;
  });
  placeToggle();
 }
 function schedule(){
  clearTimeout(timer);
  if(!mobile.matches || !visible || manual || reduced.matches || hovering || touch || animation ||
     document.hidden || document.body.matches('.motion-paused,.modal-open') ||
     gallery.querySelector(':focus-visible'))return;
  timer=setTimeout(()=>move(1,true),5000);
 }
 function move(step,automatic=false){
  if(!mobile.matches || animation)return;
  // After manual navigation, keep the chosen image until the visitor leaves the gallery.
  if(!automatic)manual=true;
  clearTimeout(timer);
  const next=(current+step+photos.length)%photos.length;
  const focusPhoto=fieldViewport.contains(document.activeElement) && document.activeElement!==fieldViewport;
  function select(){
   if(focusPhoto)fieldViewport.focus({preventScroll:true});
   current=next;
   layout();
   status.textContent=automatic || focusPhoto?'':'תמונה '+(current+1)+' מתוך '+photos.length+', '+photos[current].dataset.photoTitle;
   if(focusPhoto)photos[current].focus({preventScroll:true});
  }
  if(reduced.matches){select();return;}
  // In RTL the incoming picture moves right. Pre-position it for a reverse step.
  const stride=photos[current].getBoundingClientRect().width+parseFloat(getComputedStyle(track).columnGap);
  if(step<0)select();
  const frames=[{transform:'translateX(0)'},{transform:'translateX('+stride+'px)'}];
  animation=track.animate(step>0?frames:frames.reverse(),{duration:500,easing:'cubic-bezier(.25,.75,.25,1)'});
  animation.onfinish=()=>{
   animation=null;
   if(step>0)select();
   schedule();
  };
 }
 function resetGallery(){
  animation?.cancel();
  animation=null;
  touch=null;
  current=0;
  fieldViewport.classList.toggle('is-carousel',mobile.matches);
  manual=false;
  fieldViewport.tabIndex=mobile.matches?0:-1;
  status.textContent='';
  layout();
  schedule();
 }
 gallery.querySelectorAll('[data-field-step]').forEach(button=>{
  button.addEventListener('click',()=>move(Number(button.dataset.fieldStep)));
 });
 // A tap on the preview advances the carousel. The full photo opens the dialog.
 track.addEventListener('click',event=>{
  if(mobile.matches && event.target===track)move(1);
 });
 fieldViewport.addEventListener('keydown',event=>{
  if(!mobile.matches || !['ArrowLeft','ArrowRight'].includes(event.key))return;
  event.preventDefault();
  move(event.key==='ArrowLeft'?1:-1);
 });
 fieldViewport.addEventListener('touchstart',event=>{
  touch=event.touches.length===1?event.touches[0]:null;
  schedule();
 },{passive:true});
 fieldViewport.addEventListener('touchend',event=>{
  if(!touch)return;
  const end=event.changedTouches[0];
  const dx=end.clientX-touch.clientX,dy=end.clientY-touch.clientY;
  touch=null;
  if(Math.abs(dx)>30 && Math.abs(dx)>Math.abs(dy))move(dx>0?1:-1);
  schedule();
 },{passive:true});
 fieldViewport.addEventListener('touchcancel',()=>{touch=null;schedule();});
 fieldViewport.addEventListener('pointerenter',e=>{hovering=e.pointerType==='mouse';schedule();});
 fieldViewport.addEventListener('pointerleave',()=>{hovering=false;schedule();});
 gallery.addEventListener('focusin',schedule);
 gallery.addEventListener('focusout',()=>queueMicrotask(schedule));
 document.addEventListener('visibilitychange',schedule);
 document.addEventListener('laundry-motion-change',schedule);
 new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['class']});
 new IntersectionObserver(([entry])=>{
  visible=entry.intersectionRatio>=.25;
  if(!entry.isIntersecting)manual=false;
  schedule();
 },{threshold:[0,.25]}).observe(fieldViewport);
 mobile.addEventListener('change',resetGallery);
 reduced.addEventListener('change',resetGallery);
 resetGallery();
}
