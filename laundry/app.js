import {business,models} from './config.js?v=62';
const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>[...root.querySelectorAll(s)];
const icon=(name)=>`<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
$$('[data-phone]').forEach(a=>a.href=business.phoneHref);
$$('[data-whatsapp]').forEach(a=>a.href=business.whatsapp);
$$('[data-privacy]').forEach(a=>{if(business.privacy)a.href=business.privacy});
$$('[data-accessibility]').forEach(a=>{if(business.accessibility)a.href=business.accessibility});
const socials=[['facebook','פייסבוק'],['instagram','אינסטגרם'],['tiktok','טיקטוק'],['youtube','YouTube']];
function socialHtml(labels=false){return socials.map(([key,label])=>{const temporary=key==='instagram'||key==='tiktok';return `<a href="${business[key]}" target="_blank" rel="noopener" aria-label="${label}${temporary?' (קישור זמני)':''}" ${temporary?'title="קישור דמה — יוחלף בקישור הרשמי"':''}>${icon(key)}${labels?`<span>${label}</span>`:''}</a>`;}).join('');}
$$('[data-social]').forEach(el=>el.innerHTML=socialHtml(el.dataset.social==='labels'));
const mobileSocial=document.createElement('div'); mobileSocial.className='mobile-social';mobileSocial.innerHTML=socialHtml(true);$('#navigation').append(mobileSocial);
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
 if(order){const select=$('#contact-model');if([...select.options].some(o=>o.value===order.dataset.order)){select.value=order.dataset.order;$('#order-form-title').textContent=`הזמנת ${order.dataset.order==='אדיר'||order.dataset.order==='יסמין'?'דגם ':''}${order.dataset.order}`;}}
});
const catalog=[
 {name:'קבוע ישר',type:'דגם קבוע',img:'assets/catalog-v77/fixed-straight.webp',description:'פתרון פשוט לתליית כביסה, בהתקנה קבועה על הקיר.'},
 {name:'קבוע בהטיה 35°',type:'דגם קבוע',img:'assets/catalog-v77/fixed-tilt.webp',description:'מתלה קבוע בהטיה של 35 מעלות, בהתאם לתנאי ההתקנה.'},
 {name:'קבוע מקיר לקיר',type:'דגם קבוע',img:'assets/catalog-v77/fixed-wall.webp',description:'פתרון תלייה קבוע בין שני קירות, בהתאם למבנה החלל.'},
 {name:'רקפת',type:'מתלה כביסה מתקפל',img:'assets/catalog-v77/rakefet.webp',description:'דגם נוסף למרפסת, לחצר ולגג. יש לברר זמינות במלאי לפני הזמנה.'},
];
$('#catalog').innerHTML=catalog.map((m,i)=>`<article class="extra-product"><div class="extra-image"><img class="${i<3?'product-cutout':'product-photo'}" src="${m.img}" width="${i<3?1920:2048}" height="${i<3?633:2048}" alt="${m.type} ${m.name}" loading="lazy"><div class="extra-tags"><span>${m.type}</span></div></div><div class="extra-copy"><h3>${m.name}</h3><p>${m.description}</p><a class="extra-order" href="#contact" data-order="${m.name}">לפרטים והזמנה ${icon('left')}</a></div></article>`).join('');

const mediaDialog=$('#media-dialog'),mediaContent=$('#media-content');
function showMedia(el,title){mediaContent.replaceChildren(el);$('#media-title').textContent=title;mediaDialog.showModal();document.body.classList.add('modal-open');}
function playVideo(key){
 const m=models[key];let media,title;
 if(key==='adir'){
  media=document.createElement('video');media.src=m.video;media.controls=true;media.autoplay=true;media.playsInline=true;media.preload='metadata';title='דגם אדיר — הסרטון להמחשה בלבד';
 }else{
  const id=key==='about'?'14DFpLQNoEQ':m.video;
  media=document.createElement('iframe');media.src=`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;media.allow='autoplay; fullscreen; picture-in-picture; encrypted-media';media.referrerPolicy='strict-origin-when-cross-origin';media.allowFullscreen=true;media.title=key==='about'?'סרטון התדמית של תמנון הופ':`הדגמת דגם ${m.name}`;title=key==='about'?'הכירו את תמנון הופ':`דגם ${m.name} — הסרטון להמחשה בלבד`;
 }
 if(key==='about')media.dataset.mediaKind='company';
 showMedia(media,title);
 if(media.tagName==='VIDEO'){media.play().catch(()=>{});media.addEventListener('error',()=>{const note=document.createElement('p');note.className='video-error';note.textContent='הסרטון אינו זמין כרגע. אפשר להמשיך לקרוא על הדגם או לפנות אלינו.';mediaContent.replaceChildren(note);},{once:true});}
}
document.addEventListener('click',e=>{
 const v=e.target.closest('[data-video]');if(v)playVideo(v.dataset.video);
 const proof=e.target.closest('[data-review-proof]');if(proof){const img=document.createElement('img');img.src=proof.dataset.reviewProof;img.alt=`צילום ההמלצה המקורית: ${proof.dataset.reviewAuthor}`;img.className='review-proof-image';showMedia(img,`ההמלצה המקורית — ${proof.dataset.reviewAuthor}`);}
 const photo=e.target.closest('[data-photo]');if(photo){const img=document.createElement('img');img.src=photo.dataset.photo;img.alt=$('img',photo).alt;showMedia(img,photo.dataset.photoTitle||'מתקני הכביסה של תמנון הופ');}
});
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
 const name=e.target.value;$('#order-form-title').textContent=name?`הזמנת ${name==='אדיר'||name==='יסמין'?'דגם ':''}${name}`:'איזה דגם תרצו להזמין?';
});
const laundryObserver=new IntersectionObserver(entries=>entries.forEach(entry=>entry.target.classList.toggle('in-view',entry.isIntersecting)),{rootMargin:'60px'});
$$('.laundry-divider').forEach(el=>laundryObserver.observe(el));



// Hero starts immediately and loops continuously. Only explicit pause controls stop it.
const heroVideo=document.querySelector('#hero-video');
const heroMotion=document.querySelector('.hero-motion');
if(heroVideo&&heroMotion){
 let localPaused=false,globalPaused=false,retries=0,retryTimer;
 heroVideo.muted=true;heroVideo.defaultMuted=true;heroVideo.autoplay=true;heroVideo.loop=true;heroVideo.playsInline=true;
 const showState=()=>{const paused=localPaused||globalPaused||heroVideo.paused;heroMotion.setAttribute('aria-pressed',String(paused));heroMotion.setAttribute('aria-label',paused?'הפעלת וידאו':'עצירת וידאו');heroMotion.hidden=false;};
 const syncHero=()=>{if(localPaused||globalPaused){heroVideo.pause();showState();return;}heroVideo.play().then(showState).catch(showState);};
 heroVideo.addEventListener('playing',()=>{heroVideo.parentElement.classList.add('video-ready');retries=0;showState();});
 heroVideo.addEventListener('canplay',syncHero);
 heroVideo.addEventListener('ended',()=>{if(!localPaused&&!globalPaused){heroVideo.currentTime=0;syncHero();}});
 heroVideo.addEventListener('error',()=>{heroVideo.parentElement.classList.remove('video-ready');showState();if(retries++<2){clearTimeout(retryTimer);retryTimer=setTimeout(()=>{heroVideo.load();syncHero();},2000);}});
 heroMotion.addEventListener('click',()=>{localPaused=!localPaused;if(!localPaused){globalPaused=false;if(heroVideo.error)heroVideo.load();}syncHero();});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncHero();});
 document.addEventListener('laundry-motion-change',()=>{globalPaused=document.body.classList.contains('motion-paused');localPaused=false;syncHero();});
 document.addEventListener('pointerdown',()=>{if(!localPaused&&!globalPaused)syncHero();},{once:true});
 syncHero();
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

// Field photographs reuse the existing accessible media dialog; native touch scrolling stays available.
const fieldViewport=document.querySelector('.field-gallery-viewport');
if(fieldViewport){
 const photos=[...fieldViewport.querySelectorAll('.field-photo')];
 const controls=document.querySelector('.field-gallery-controls');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const move=step=>{
  const distance=photos.length>1?Math.abs(photos[1].getBoundingClientRect().right-photos[0].getBoundingClientRect().right):0;
  const current=Math.round(Math.abs(fieldViewport.scrollLeft)/distance);
  let next=current+step;if(next<0)next=photos.length-1;if(next>=photos.length)next=0;
  if(step>0&&Math.abs(fieldViewport.scrollLeft)>=fieldViewport.scrollWidth-fieldViewport.clientWidth-2)next=0;
  fieldViewport.scrollTo({left:-next*distance,behavior:reduced.matches?'instant':'smooth'});
 };
 document.querySelectorAll('[data-field-step]').forEach(button=>button.addEventListener('click',()=>move(Number(button.dataset.fieldStep))));
 fieldViewport.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?1:-1);}});
 new ResizeObserver(()=>{controls.hidden=fieldViewport.scrollWidth<=fieldViewport.clientWidth+2;}).observe(fieldViewport);
}
