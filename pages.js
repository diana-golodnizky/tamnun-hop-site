// Behaviour of the inner pages. Entrances reuse the home page's vocabulary:
// hero letters and picture from site-intro.js, text from rio-motion.js.
import {rioMotion} from './rio-motion.js';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const page=$('.pg');
const pad=n=>String(n).padStart(2,'0');
// Texts that enter like the home page's texts. Marked here, before rio-motion.js starts reading the page.
// Copy that is replaced in place (data-live) plays through playText instead.
for(const [type,selector]of Object.entries({
 words:'.pg-card h3,.pg-row h3,.pg-ask h3,.pg-aside-help h3,.pg-block h3,.pg-more h3,.pg-model-row>b',
 lines:'.pg-row p,.pg-ask p,.pg-aside-help p,.pg-window-copy small,.pg-block figcaption',
}))$$(selector,page).forEach(text=>{if(!text.closest('[data-rio],[data-rio-text],[data-live]')&&!text.hasAttribute('data-d'))text.dataset.rioText=type});
$$('.pg-card time,.pg-card .pg-read,.pg-more .pg-read,.pg-aside nav a,.pg-rows-side>.pg-btn,.pg-reel-side>.pg-btn,.pg-reviews-head>.pg-btn,.pg-ask .pg-btn,.pg-aside-help .pg-btn,.pg-actions>.pg-btn,.pg-list-head .pg-chip,.pg-article-meta>*',page).forEach(item=>{if(!item.closest('[data-rio]'))item.dataset.rio='fade'});
$$('.pg-cards b',page).forEach(item=>{if(!item.closest('[data-rio]'))item.dataset.rio='rise'});
const ready=(async()=>{
 if(document.readyState!=='complete'&&!(window.gsap&&window.ScrollTrigger&&window.SplitText))await new Promise(done=>{
  document.addEventListener('DOMContentLoaded',done,{once:true});addEventListener('load',done,{once:true});
 });
 await Promise.race([document.fonts.ready,new Promise(done=>setTimeout(done,1200))]);
 const {gsap,ScrollTrigger,SplitText}=window;
 if(!gsap||!ScrollTrigger||!SplitText)return null;
 gsap.registerPlugin(ScrollTrigger,SplitText);
 return {gsap,ScrollTrigger,SplitText};
})();

/* ---- Opening: letters, lead lines and picture ---- */
const title=$('.pg h1');
async function opening(){
 const tools=await ready;
 if(!tools||reduce.matches){title.dataset.ready='';return}
 const {gsap,SplitText}=tools;
 const label=title.textContent.replace(/\s+/g,' ').trim(),words=label.split(' ');
 title.setAttribute('aria-label',label);title.setAttribute('role','heading');title.setAttribute('aria-level','1');
 const source=title.innerHTML;
 title.replaceChildren(...words.flatMap((word,w)=>{
  const box=document.createElement('span');box.className='pg-word';box.setAttribute('aria-hidden','true');
  box.append(...[...word].map(letter=>{const mask=document.createElement('span'),glyph=document.createElement('span');mask.className='pg-char';glyph.textContent=letter;mask.append(glyph);return mask}));
  return w?[' ',box]:[box];
 }));
 title.dataset.ready='';
 // Long article titles use a tighter stagger, so the opening keeps its length.
 const pace=Math.min(.125,1.1/Math.max(...words.map(word=>word.length)));
 const letters=gsap.timeline({onComplete(){title.innerHTML=source}});
 $$('.pg-word',title).forEach((word,w)=>letters.from($$('.pg-char>span',word),{xPercent:125,duration:1.5,ease:'expo.out',stagger:pace},w*.1));
 $$('[data-lead] p,.pg-top-lead').forEach(copy=>{
  const split=SplitText.create(copy,{type:'lines',mask:'lines',linesClass:'pg-lead-line',aria:'none'});
  gsap.from(split.lines,{xPercent:100,scale:.5,duration:1.75,delay:.35,ease:'expo.out',stagger:.125,onComplete:()=>split.revert()});
 });
}
async function pictures(){
 const tools=await ready;
 if(!tools||reduce.matches)return;
 const {gsap}=tools;
 // The home hero picture settles from 1.25 to 1 over three seconds.
 $$('[data-settle]').forEach(picture=>{
  const first=picture.getBoundingClientRect().top<innerHeight;
  gsap.from(picture,{scale:1.25,duration:3,ease:'power3.out',clearProps:'transform',...(first?{}:{scrollTrigger:{trigger:picture.parentElement,start:'top 90%',once:true}})});
 });
}
$$('.pg-rule').forEach(rule=>{
 if(reduce.matches||!('IntersectionObserver'in window))return;
 rule.classList.add('is-waiting');
 new IntersectionObserver(([entry],watch)=>{if(entry.isIntersecting){rule.classList.remove('is-waiting');watch.disconnect()}},{threshold:.2}).observe(rule);
});
if(title)void opening().catch(()=>{title.dataset.ready=''});
void pictures().catch(()=>{});

/* ---- Text that is replaced in place (details of a model, photo or job) ---- */
const live=new Map();
async function playText(element,type='words'){
 const tools=await ready;
 if(!tools||reduce.matches||!element.textContent.trim())return;
 live.get(element)?.revert();
 const split=tools.SplitText.create(element,{type,mask:type,wordsClass:'rio-word',linesClass:'rio-line',aria:'none'});live.set(element,split);
 tools.gsap.from(split[type],{...rioMotion[type],delay:0,onComplete:()=>{if(live.get(element)===split){split.revert();live.delete(element)}}});
}
function setText(element,text,type){
 if(!element)return;
 live.get(element)?.revert();live.delete(element);
 if(element.textContent===text)return;
 element.textContent=text;void playText(element,type);
}
function swapPicture(frame,src,alt){
 const old=$('img',frame);if(!old||old.getAttribute('src')===src)return;
 const next=new Image();next.alt=alt||'';next.src=src;
 const token=frame.dataset.want=src;
 const show=async()=>{
  if(frame.dataset.want!==token)return;
  const olds=$$('img',frame);olds.at(-1).after(next);
  const tools=await ready;
  if(!tools||reduce.matches){olds.forEach(image=>image.remove());return}
  tools.gsap.fromTo(next,{opacity:0},{opacity:1,duration:.6,ease:'power1.out',onComplete:()=>olds.forEach(image=>image.remove())});
  tools.gsap.fromTo(next,{scale:1.25},{scale:1,duration:3,ease:'power3.out'});
 };
 next.decode().then(show,show);
}
$$('[data-live]').forEach(element=>{
 if(reduce.matches)return;
 new IntersectionObserver(([entry],watch)=>{if(entry.isIntersecting){watch.disconnect();void playText(element,element.dataset.live)}},{rootMargin:'0px 0px -10% 0px'}).observe(element);
});
// Stepped by hand: a native smooth scroll is cut off when ScrollTrigger
// refreshes, which happens each time a lazy picture loads on the way.
let gliding=0;
const stopGlide=()=>{cancelAnimationFrame(gliding);gliding=0};
for(const type of ['wheel','touchstart','keydown','pointerdown'])addEventListener(type,stopGlide,{passive:true});
function glide(target){
 if(!target)return;
 stopGlide();
 const aim=()=>Math.min(document.documentElement.scrollHeight-innerHeight,target.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(target).scrollMarginTop)||0));
 if(reduce.matches){scrollTo({top:aim(),behavior:'instant'});return}
 const from=scrollY,started=performance.now(),length=Math.min(1400,700+Math.abs(aim()-from)*.25);
 const tick=now=>{
  const t=Math.max(0,Math.min(1,(now-started)/length)),eased=t<.5?4*t**3:1-(2-2*t)**3/2;
  scrollTo({top:from+(aim()-from)*eased,behavior:'instant'});
  gliding=t<1?requestAnimationFrame(tick):0;
 };
 gliding=requestAnimationFrame(tick);
}

/* ---- Carousel, with or without a details section under it ---- */
$$('.pg-reel').forEach(reel=>{
 const track=$('.pg-track',reel),cards=$$('.pg-model',track),count=$('.pg-count',reel),line=$('.pg-line',reel);
 const details=$('#details'),items=details&&JSON.parse($('#details-data')?.textContent||'null');
 const buttons=[...$$('.pg-nav button',reel),...(details?$$('.pg-nav button',details):[])];
 let current=0;
 function follow(){
  const seat=cards[current],edge=track.getBoundingClientRect().right-parseFloat(getComputedStyle(track).paddingRight);
  track.scrollTo({left:track.scrollLeft-(edge-seat.getBoundingClientRect().right),behavior:reduce.matches?'instant':'smooth'});
 }
 function select(index,{move=true}={}){
  current=Math.max(0,Math.min(cards.length-1,index));
  if(items)cards.forEach((card,i)=>{
   card.setAttribute('aria-pressed',String(i===current));
   $('[data-state]',card).textContent=i===current?items.open:items.closed;
  });
  count.textContent=`${pad(current+1)} / ${pad(cards.length)}`;
  const width=line.clientWidth,seg=$('i',line).offsetWidth;
  line.style.setProperty('--shift',`${-(width-seg)*current/Math.max(1,cards.length-1)}px`);
  buttons.forEach(button=>{button.disabled=button.hasAttribute('data-next')?current===cards.length-1:current===0});
  if(move)follow();
  if(items){
   const item=items.list[current];
   setText($('[data-d=crumb]',details),item.crumb,'lines');setText($('[data-d=title]',details),item.title,'words');
   setText($('[data-d=text]',details),item.text,'lines');
   if(item.action)$('[data-d=action]',details).textContent=item.action;
   swapPicture($('.pg-details-photo',details),item.image,item.title);
  }
 }
 buttons.forEach(button=>button.addEventListener('click',()=>select(current+(button.hasAttribute('data-next')?1:-1))));
 if(items)cards.forEach((card,index)=>card.addEventListener('click',()=>{select(index);glide(details)}));
 const named=()=>cards.findIndex(card=>card.id&&`#${card.id}`===decodeURIComponent(location.hash));
 const openNamed=()=>{const index=named();if(index>=0){select(index);setTimeout(()=>glide(details),150)}};
 addEventListener('hashchange',openNamed);
 addEventListener('resize',()=>select(current,{move:false}));
 select(0,{move:false});
 if(named()>=0){if(document.readyState==='complete')openNamed();else addEventListener('load',()=>setTimeout(openNamed,600),{once:true})}
});
$$('[data-glide]').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();glide($(link.getAttribute('href')))}));

/* ---- Articles and projects: topics and "more" ---- */
$$('.pg-list').forEach(list=>{
 const grid=$('.pg-grid',list),cards=$$('.pg-card',grid),chips=$$('.pg-chip',list),more=$('[data-more]',list),status=$('[data-status]',list),line=$('.pg-line',list);
 const step=7,featured=list.dataset.featured==='counted';
 let topic='all',limit=step;
 function layout(items){
  // The design's rhythm: wide + small, three small, small + wide.
  items.forEach((card,index)=>{
   const block=Math.floor(index/step)*step,size=Math.min(step,items.length-block),place=index-block;
   const wide=size===step?[0,6]:size===1?[]:size===2?[0]:size===4?[0,3]:size===5?[0]:[];
   card.classList.toggle('is-wide',wide.includes(place)||size===1);card.classList.toggle('is-full',size===1);
  });
 }
 async function show(added){
  // The featured article is already open above the full list; a topic includes it.
  const pool=cards.filter(card=>topic==='all'?!card.hasAttribute('data-featured'):card.dataset.topic===topic);
  const extra=topic==='all'&&featured?1:0,total=pool.length+extra;
  const visible=pool.slice(0,limit),seen=new Set(visible);
  cards.forEach(card=>{card.hidden=!seen.has(card)});layout(visible);
  const shown=visible.length+extra;
  status.textContent=shown<total?`מוצגים ${shown} מתוך ${total} ${list.dataset.noun}`:`מוצגים כל ${total} ה${list.dataset.noun}`;
  line.style.setProperty('--done',String(shown/total));more.hidden=shown>=total;
  const tools=await ready;if(!tools)return;
  const fresh=added===undefined?[]:visible.slice(added);
  if(fresh.length&&!reduce.matches)fresh.forEach((card,index)=>{
   // opacity only: a moving card would give its texts a wrong starting line
   tools.gsap.from(card,{...rioMotion.fade,delay:(index%4)*.125,clearProps:'opacity'});
   const picture=$('.pg-card-photo>*',card);if(picture)tools.gsap.from(picture,{scale:1.25,duration:3,ease:'power3.out',clearProps:'transform'});
  });
  tools.ScrollTrigger.refresh();
 }
 function pick(name,animate){
  topic=name;limit=step;chips.forEach(chip=>chip.setAttribute('aria-pressed',String(chip.dataset.topic===topic)));
  void show(animate?0:undefined);
 }
 chips.forEach(chip=>chip.addEventListener('click',()=>{pick(chip.dataset.topic,true);history.replaceState(history.state,'',topic==='all'?location.pathname:`#${topic}`)}));
 more.addEventListener('click',()=>{
  const before=limit,pool=cards.filter(card=>topic==='all'?!card.hasAttribute('data-featured'):card.dataset.topic===topic);
  limit+=step;if(pool.length-limit<3)limit=pool.length>limit?pool.length:limit;
  void show(before);cards.filter(card=>!card.hidden)[before]?.focus({preventScroll:true});
 });
 const fromHash=()=>{const chip=chips.find(chip=>`#${chip.dataset.topic}`===location.hash);if(!chip)return false;pick(chip.dataset.topic);return true};
 if(!fromHash())pick('all');
 addEventListener('hashchange',()=>{if(fromHash())glide(list)});
 if(location.hash)addEventListener('load',()=>setTimeout(()=>{if(chips.some(chip=>`#${chip.dataset.topic}`===location.hash))glide(list)},600),{once:true});
});

/* ---- Projects: a click opens the large photo with the project's name; the arrows go through the chosen topic ----
   A card may carry data-photos (more photos), data-large (a better first photo) and data-about
   (its own line of text; empty shows placeholder text). */
const viewer=$('.pg-viewer');
if(viewer){
 const about={
  pergolas:'פרגולות אלומיניום למרפסת, לגינה ולמרחבים משותפים, בהתאמה למבנה ולרמת ההצללה הרצויה',
  screens:'מסתורי אלומיניום לאזורי כביסה ולמערכות מיזוג, המשתלבים בחזית המבנה',
  cladding:'חיפויי אלומיניום לקירות פנים וחוץ, ללובי ולמעטפת המבנה, בהתאמה לתכנון האדריכלי',
  railings:'מעקות אלומיניום, זכוכית ופלדה, בהתאמה לפרויקט ועם תשומת לב לבטיחות ולגמר',
  shades:'הצללות מאלומיניום בהתאמה אישית לבית, לעסק ולמוסדות',
 };
 const missing='לורם איפסום דולור סיט אמט, קונסקטורר אדיפיסינג אלית';
 const cards=$$('.pg-grid .pg-card'),photo=$('.pg-viewer-photo>img',viewer),thumbs=$('.pg-viewer-thumbs',viewer),name=$('h2',viewer),text=$('.pg-viewer-text p',viewer),count=$('.pg-viewer-side>span',viewer);
 let pool=[],current=0;
 function show(src,alt){
  turn++;land();
  photo.src=src;photo.alt=alt;
  $$('button',thumbs).forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.src===src)));
  if(!reduce.matches)photo.animate([{opacity:0},{opacity:1}],{duration:450,easing:'ease-out'});
 }
 const at=file=>`../assets/pages/${file}`;
 const photosOf=card=>{
  const {large,photos}=card.dataset;
  return [large?at(large):$('.pg-card-photo img',card).getAttribute('src'),...(photos?photos.split(' ').map(at):[])];
 };
 function fill(index,first){
  current=(index+pool.length)%pool.length;
  const card=pool[current],data=card.dataset,title=$('h3',card).textContent.trim(),photos=photosOf(card);
  name.textContent=title;text.textContent=(data.about??about[data.topic])||missing;
  count.textContent=`${pad(current+1)} / ${pad(pool.length)}`;
  thumbs.hidden=photos.length<2;
  thumbs.replaceChildren(...(photos.length<2?[]:photos).map((src,n)=>{
   const button=document.createElement('button'),image=new Image();
   button.type='button';button.dataset.src=src;button.setAttribute('aria-label',`תמונה ${n+1} מתוך ${photos.length}`);
   image.src=src;image.alt='';button.append(image);button.addEventListener('click',()=>show(src,title));return button;
  }));
  show(photos.includes(first)?first:photos[0],title);
  for(const side of [1,-1])new Image().src=photosOf(pool[(current+side+pool.length)%pool.length])[0];
 }
 // The card's own picture grows into the window, and shrinks back to its card on closing.
 const plate=document.createElement('div'),glides='showPopover' in plate;let flight=null,turn=0;
 plate.className='pg-flight';plate.popover='manual';plate.setAttribute('aria-hidden','true');plate.append(new Image());page.append(plate);
 const fitted=()=>{
  const box=photo.getBoundingClientRect(),w=photo.naturalWidth||3,h=photo.naturalHeight||2,k=Math.min(box.width/w,box.height/h);
  return {left:box.left+(box.width-w*k)/2,top:box.top+(box.height-h*k)/2,width:w*k,height:h*k,radius:0};
 };
 const spot=element=>{const box=element.getBoundingClientRect();return {left:box.left,top:box.top,width:box.width,height:box.height,radius:8}};
 const seen=box=>box.width>0&&box.top<innerHeight-40&&box.top+box.height>40;
 const frame=({left,top,width,height,radius})=>({left:`${left}px`,top:`${top}px`,width:`${width}px`,height:`${height}px`,borderRadius:`${radius}px`});
 function land(){flight?.cancel();flight=null;photo.style.visibility='';if(plate.matches(':popover-open'))plate.hidePopover()}
 function fly(src,from,to,duration){
  land();plate.classList.toggle('is-home',!viewer.open);plate.firstChild.src=src;plate.showPopover();
  const now=flight=plate.animate([frame(from),frame(to)],{duration,easing:'cubic-bezier(.6,0,.15,1)',fill:'both'});
  now.finished.then(()=>{if(flight===now)land()}).catch(()=>{});
 }
 async function grow(source){
  const from=spot(source),src=source.currentSrc||source.src,mine=turn;photo.style.visibility='hidden';
  // the window's picture must be known before its place is
  await Promise.race([photo.decode().catch(()=>{}),new Promise(done=>setTimeout(done,400))]);
  if(mine!==turn||!viewer.open)return;
  photo.getAnimations().forEach(animation=>animation.cancel());
  fly(src,from,fitted(),720);photo.style.visibility='hidden';
 }
 function shut(){
  if(!viewer.open)return;
  turn++;land();const card=pool[current],home=card&&!card.hidden&&$('.pg-card-photo',card),src=photo.currentSrc||photo.src,from=fitted();
  viewer.close();
  if(glides&&!reduce.matches&&home){const to=spot(home);if(seen(to))fly(src,from,to,520)}
 }
 function open(card,first,source){
  const topic=first?'all':$('.pg-chip[aria-pressed=true]')?.dataset.topic||'all';
  pool=cards.filter(item=>topic==='all'||item.dataset.topic===topic);
  land();viewer.classList.toggle('is-growing',glides&&!reduce.matches);
  viewer.showModal();viewer.scrollTop=0;fill(pool.indexOf(card),first);
  if(glides&&!reduce.matches)void grow(source);
 }
 const actionable=(control,run)=>{
  control.setAttribute('role','button');control.tabIndex=0;control.setAttribute('aria-haspopup','dialog');
  control.addEventListener('click',run);
  control.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();run()}});
 };
 cards.forEach(card=>actionable(card,()=>open(card,undefined,$('.pg-card-photo img',card))));
 // The featured project is one of the cards; it opens on its own large photo.
 const feature=$('.pg-feature'),twin=cards.find(card=>$('h3',card).textContent.trim()===$('h2',feature).textContent.trim());
 if(twin)actionable($('.pg-btn',feature),()=>{const large=$('.pg-hero-photo>img');open(twin,large.getAttribute('src'),large)});
 $('[data-next]',viewer).addEventListener('click',()=>fill(current+1));$('[data-prev]',viewer).addEventListener('click',()=>fill(current-1));
 viewer.addEventListener('keydown',event=>{if(event.key==='ArrowLeft')fill(current+1);else if(event.key==='ArrowRight')fill(current-1)});
 viewer.addEventListener('click',event=>{if(event.target===viewer||event.target.closest('[data-close]'))shut()});
 viewer.addEventListener('cancel',event=>{event.preventDefault();shut()});
 let from=null;
 $('.pg-viewer-photo',viewer).addEventListener('touchstart',event=>{from=event.touches.length===1?event.touches[0].clientX:null},{passive:true});
 $('.pg-viewer-photo',viewer).addEventListener('touchend',event=>{if(from===null)return;const move=event.changedTouches[0].clientX-from;from=null;if(Math.abs(move)>45)fill(current+(move>0?1:-1))},{passive:true});
}

/* ---- Article: reading progress and the current heading ---- */
const body=$('.pg-content');
if(body){
 const links=$$('.pg-aside nav a'),blocks=links.map(link=>$(link.getAttribute('href')));let frame=0;
 const update=()=>{
  frame=0;const box=body.getBoundingClientRect(),read=Math.max(0,Math.min(1,(innerHeight*.5-box.top)/box.height));
  page.style.setProperty('--read',read.toFixed(4));
  const now=Math.max(0,blocks.findLastIndex(block=>block.getBoundingClientRect().top<innerHeight*.4));
  links.forEach((link,index)=>index===now?link.setAttribute('aria-current','true'):link.removeAttribute('aria-current'));
 };
 const plan=()=>{if(!frame)frame=requestAnimationFrame(update)};
 addEventListener('scroll',plan,{passive:true});addEventListener('resize',plan);update();
 links.forEach((link,index)=>link.addEventListener('click',event=>{event.preventDefault();glide(blocks[index])}));
}

/* ---- Client logos: a still grid where every other logo, in a zigzag across the rows, fades into one waiting.
   By itself every few seconds, or with the arrows, which also lead back the way it came ---- */
const logos=$('.pg-logos');
if(logos){
 const images=$$('img',logos),cells=$$('li',logos).slice(0,8),zigzag={4:[[0,5,2,7],[4,1,6,3]],2:[[0,3,4,7],[1,2,5,6]]},arrows=$('.pg-clients .pg-hero-photo>.pg-nav');
 const shown=images.slice(0,8);let waiting=images.slice(8),turn=0,held=false,seen=false,timer,running=[];
 logos.setAttribute('aria-label',`לקוחות: ${images.map(image=>image.alt).join(', ')}`);
 const settle=()=>{running.splice(0).forEach(animation=>animation.cancel());cells.forEach((cell,place)=>{if(cell.children.length>1)cell.replaceChildren(shown[place])})};
 const step=(way,time)=>{
  settle();
  const columns=getComputedStyle(logos).gridTemplateColumns.split(' ').length;
  if(way<0)turn--;
  const group=zigzag[columns][Math.abs(turn%2)],next=waiting;if(way>0)turn++;
  waiting=group.map((place,index)=>{
   const old=shown[place],image=next[index],ease={duration:time,easing:'cubic-bezier(.215,.61,.355,1)',fill:'both'};
   const from=getComputedStyle(old).opacity;cells[place].append(image);shown[place]=image;
   running.push(image.animate([{opacity:0},{opacity:1}],{...ease,delay:time/3}),old.animate([{opacity:from},{opacity:0}],ease));
   return old;
  });
  Promise.all(running.map(animation=>animation.finished)).then(settle,()=>{});
 };
 const plan=()=>{clearInterval(timer);if(seen)timer=setInterval(()=>{if(!held&&!document.hidden&&!reduce.matches)step(1,1200)},3500)};
 // with motion turned off all twelve are in view, so there is nothing to page through
 const still=()=>{settle();arrows.hidden=reduce.matches;if(reduce.matches)[...shown,...waiting].forEach((image,place)=>$$('li',logos)[place].replaceChildren(image))};
 still();reduce.addEventListener('change',still);
 $$('button',arrows).forEach(button=>button.addEventListener('click',()=>{step(button.hasAttribute('data-next')?1:-1,700);plan()}));
 [logos,arrows].forEach(area=>{area.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')held=true});area.addEventListener('pointerleave',()=>{held=false})});
 new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;plan()},{threshold:.3}).observe(logos);
}

/* ---- Reviews: pairs of opposite belts that pause, and a zoom window ---- */
const lightbox=$('.pg-lightbox:not(.pg-viewer)');
$$('.pg-belt').forEach((belt,place)=>{
 const index=place%2;
 const strip=$('div',belt),row=$('ul',strip),copy=row.cloneNode(true);
 copy.setAttribute('aria-hidden','true');$$('button',copy).forEach(button=>{button.tabIndex=-1});$$('img',copy).forEach(image=>{image.alt=''});strip.append(copy);
 let animation,seen=false,held=false;
 const sync=()=>{if(!animation)return;if(seen&&!held&&!document.hidden&&!lightbox.open)animation.play();else animation.pause()};
 const build=()=>{
  animation?.cancel();animation=null;belt.style.overflowX=reduce.matches?'auto':'';copy.hidden=reduce.matches;
  if(reduce.matches)return;
  const time=64000;
  const frames=[{transform:'translateX(0)'},{transform:'translateX(-50%)'}];
  animation=strip.animate(index?frames.reverse():frames,{duration:time,iterations:Infinity,easing:'linear'});
  const start=(index?340:200)/row.offsetWidth;
  animation.currentTime=time*(index?1-start:start);sync();
 };
 belt.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'){held=true;sync()}});belt.addEventListener('pointerleave',()=>{held=false;sync()});
 belt.addEventListener('focusin',()=>{held=true;sync()});belt.addEventListener('focusout',event=>{held=belt.contains(event.relatedTarget);sync()});
 document.addEventListener('visibilitychange',sync);lightbox.addEventListener('close',sync);reduce.addEventListener('change',build);
 new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;sync()},{rootMargin:'100px'}).observe(belt);
 if(document.readyState==='complete')build();else addEventListener('load',build,{once:true});
 belt.addEventListener('click',event=>{
  const review=event.target.closest('.pg-review');if(!review)return;
  const image=$('img',review),large=$('img',lightbox);large.src=image.src;large.alt=image.alt||'צילום ההמלצה';lightbox.showModal();sync();
 });
});
if(lightbox)lightbox.addEventListener('click',event=>{if(event.target===lightbox||event.target.closest('button'))lightbox.close()});

/* ---- Jobs: one choice drives the details and the form ---- */
const jobs=$('#jobs-data')&&JSON.parse($('#jobs-data').textContent);
if(jobs){
 const details=$('#details'),windows=$$('[data-job]');
 const choose=(name,scroll)=>{
  const job=jobs[name];
  $$('.pg-chips [data-pick]',details).forEach(chip=>chip.setAttribute('aria-pressed',String(chip.dataset.pick===name)));
  const field=$(`input[name=job][value="${job.title}"]`);if(field)field.checked=true;
  setText($('[data-d=crumb]',details),job.crumb,'lines');setText($('[data-d=title]',details),job.title,'words');setText($('[data-d=text]',details),job.text,'lines');
  $$('.pg-cards li',details).forEach((card,index)=>{setText($('h3',card),job.cards[index][0],'words');setText($('p',card),job.cards[index][1],'lines')});
  swapPicture($('.pg-details-photo',details),job.image,job.title);
  if(scroll)glide(details);
 };
 windows.forEach(button=>button.addEventListener('click',()=>choose(button.dataset.job,true)));
 $$('[data-pick]',details).forEach(chip=>chip.addEventListener('click',()=>choose(chip.dataset.pick)));
 $$('input[name=job]').forEach(input=>input.addEventListener('change',()=>choose(Object.keys(jobs).find(key=>jobs[key].title===input.value))));
}

/* ---- Forms: validated here, sent through WhatsApp like the home page ---- */
$$('form.pg-form').forEach(form=>{
 form.noValidate=true;
 const file=$('input[type=file]',form),drop=$('.pg-drop',form),jobsForm=form.dataset.kind==='jobs';
 const chosen=()=>file?.files?.[0]?.name||'';
 if(file){
  const label=$('[data-file]',drop),rest=label.textContent;
  file.addEventListener('change',()=>{label.textContent=chosen()||rest});
  for(const type of ['dragover','dragenter'])drop.addEventListener(type,event=>{event.preventDefault();drop.classList.add('is-over')});
  drop.addEventListener('dragleave',()=>drop.classList.remove('is-over'));
  drop.addEventListener('drop',event=>{event.preventDefault();drop.classList.remove('is-over');if(event.dataTransfer.files.length){file.files=event.dataTransfer.files;file.dispatchEvent(new Event('change'))}});
 }
 const fail=(input,text)=>{
  const box=input.closest('.pg-field')||input.closest('.pg-consent');box.classList.toggle('is-wrong',!!text);input.setAttribute('aria-invalid',String(!!text));
  const id=`${input.id}-error`;let note=document.getElementById(id);
  if(!text){note?.remove();input.removeAttribute('aria-describedby');return true}
  if(!note){note=document.createElement('p');note.id=id;note.className='pg-error';note.setAttribute('role','alert');box.matches('.pg-field')?box.append(note):box.after(note)}
  note.textContent=text;input.setAttribute('aria-describedby',id);return false;
 };
 const rules={
  name:value=>value.length>1?'':'יש למלא שם מלא',
  phone:value=>/^[\d\s()+-]+$/.test(value)&&value.replace(/\D/g,'').length>=9&&value.replace(/\D/g,'').length<=15?'':value?'יש למלא מספר טלפון תקין':'יש למלא מספר טלפון',
  email:value=>/^\S+@\S+\.\S+$/.test(value)?'':value?'יש למלא כתובת אימייל תקינה':'יש למלא כתובת אימייל',
 };
 const check=name=>{const input=form.elements[name];return !input||fail(input,rules[name](input.value.trim()))};
 for(const name of Object.keys(rules))form.elements[name]?.addEventListener('input',()=>{if(form.elements[name].getAttribute('aria-invalid')==='true')check(name)});
 const consent=form.elements.consent,checkConsent=()=>fail(consent,consent.checked?'':'יש לאשר את מדיניות הפרטיות');
 consent.addEventListener('change',checkConsent);
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const valid=[...Object.keys(rules).map(check),checkConsent()].every(Boolean);
  if(!valid){$('[aria-invalid=true]',form)?.focus();return}
  const data=new FormData(form),get=name=>String(data.get(name)||'').trim();
  const lines=jobsForm?[`שלום תמנון הופ, אשמח להגיש מועמדות למשרת ${get('job')}.`]:[`שלום תמנון הופ, אשמח לשוחח על ${get('subject')}.`];
  lines.push(`שם: ${get('name')}`,`טלפון: ${get('phone')}`);
  if(get('email'))lines.push(`אימייל: ${get('email')}`);
  if(get('message'))lines.push(`הודעה: ${get('message')}`);
  const url='https://wa.me/972548006030?text='+encodeURIComponent(lines.join('\n'));
  const sent=$('template',form).content.cloneNode(true);
  $('[data-open]',sent).href=url;
  const note=$('[data-cv]',sent);if(note)note.hidden=!chosen();
  form.style.minHeight=`${form.offsetHeight}px`;form.replaceChildren(sent);
  const heading=$('h2',form);heading.tabIndex=-1;heading.focus({preventScroll:true});glide(form);
  open(url,'_blank','noopener,noreferrer');
 });
});
