// RIO's actual scroll entrance vocabulary, using the same GSAP3.15 engine.
export const rioMotion={
 words:{yPercent:115,duration:2,ease:'expo.out',stagger:{each:.05}},
 lines:{yPercent:125,duration:2,delay:.125,ease:'expo.out',stagger:{each:.1}},
 rise:{opacity:0,yPercent:15,duration:1.66,ease:'power3.out'},
 fade:{opacity:0,duration:1.66,ease:'power1.out'},
};
export const rioTextSelectors={
 words:'main h2:not([data-live]),#engineering .commitment-card h3,#contact .contact-form-panel h3,#needs summary h3,.project-topic-toggle>span:last-child,#solutions-accordion>.solution .solution-caption h3,[data-rio-text="words"],.copied-footer-scope .footer h2',
 // Copyright must remain visible even when the page ends before a reveal trigger.
 lines:'#solutions .section-lead,#projects .section-lead,#projects .project-topic-panel p,#company .company-story>p,.company-facts dd,#engineering .commitment-card li>span,#needs .section-lead,#needs .need-answer p,#contact .contact-intro,#partners .partners-subtitle,#reviews .section-lead,#solutions-accordion>.solution .solution-caption p,[data-rio-text="lines"],.copied-footer-scope .footer p:not(.footer-address > p):not(.footer-bottom p)',
};
const fadeSelector='#company .company-story>.button,#contact .contact-lines li,.hero-consent,#hero-lead-form,.copied-footer-scope .footer-brand img,.copied-footer-scope .footer-address>p,.copied-footer-scope .footer-hours-group,.copied-footer-scope .footer-policy>a,.copied-footer-scope .footer-policy>button,.copied-footer-scope .footer-contact>a,.copied-footer-scope .social-labels>a,.copied-footer-scope .footer-nav>a,#partners .partner-box img,.solution-column-number,.project-topic-number,.solution-page-link,.testimonials-marquee-controls,[data-rio="fade"]';
const riseSelector='#contact .form-row,#contact .contact-message-field,#contact .consent,#contact .button.submit,.project-topic-panel .button,.company-facts dt,.commitment-number,[data-rio="rise"]';

const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const entries=new Map();let context,gsap,ScrollTrigger,SplitText,refreshFrame=0;
// Every entrance plays once per visit: scrolling up and down again leaves it in place.
const scrollConfig=trigger=>{
 // Sticky content changes its viewport position during ScrollTrigger refreshes.
 // Reveal it from its stationary section, before the first card is encountered.
 const categorySection=trigger.closest('#solutions .section-heading')?.closest('#solutions');
 const engineeringSection=trigger.closest('#engineering .commitment-card,#engineering .engineering-header')?.closest('#engineering');
 const stationarySection=categorySection||engineeringSection;
 return stationarySection
  ?{trigger:stationarySection,start:'top 90%',once:true,toggleActions:'play none none none'}
  :{trigger,start:'top bottom',end:'top 90%',once:true,toggleActions:'none play none none'};
};
// Inline title leaves can have clientWidth=0 despite a visible measured box.
const isMeasurable=element=>element.getClientRects().length&&(element.clientWidth>0||element.getBoundingClientRect().width>0);
const isAvailable=element=>isMeasurable(element)&&!element.closest('[hidden],[inert],dialog:not([open]),.solution-detail[aria-hidden="true"]');
const canRevealText=element=>isAvailable(element)&&element.textContent.trim()&&!element.closest('.sr-only');

function registerText(element,type){
 if(entries.has(element)||!canRevealText(element))return;
 const entry={element,type,tween:null,split:null,started:false,done:false};entries.set(element,entry);element.dataset.rioType=type;
 entry.split=SplitText.create(element,{
  type,mask:type,wordsClass:'rio-word',linesClass:'rio-line',aria:'none',autoSplit:true,
  onSplit(self){
   // SplitText recreates measured lines after width/font changes and preserves
   // tween progress. Nested links, explicit line breaks and RTL copy survive.
   // A text that has already entered is only split again, never replayed.
   entry.tween?.scrollTrigger?.kill();
   if(entry.done){entry.tween=null;return;}
   entry.tween=gsap.from(self[type],{...rioMotion[type],
    onStart(){entry.started=true},onComplete(){entry.done=true},
    ...(entry.started||element.closest('.project-topic-panel')?{}:{scrollTrigger:scrollConfig(element)})});
   return entry.tween;
  },
 });
}

function registerSimple(element,type,delay=0,trigger=element){
 if(!element||entries.has(element)||!isAvailable(element))return;
 const entry={element,type,tween:null};entries.set(element,entry);element.dataset.rioType=type;
 entry.tween=gsap.from(element,{...rioMotion[type],delay,...(element.closest('.project-topic-panel')?{}:{scrollTrigger:scrollConfig(trigger)})});
}

function registerAll(){
 for(const [element,entry]of entries)if(!element.isConnected){entry.tween?.scrollTrigger?.kill();entry.tween?.kill();entry.split?.revert();entries.delete(element);}
 for(const [type,selector]of Object.entries(rioTextSelectors))document.querySelectorAll(selector).forEach(element=>registerText(element,type));
 // Text animates once, without an additional entrance on its parent container.
 document.querySelectorAll(fadeSelector).forEach((element,index)=>registerSimple(element,'fade',(index%6)*.05,element.closest('#partners,#reviews')||element));
 document.querySelectorAll(riseSelector).forEach((element,index)=>registerSimple(element,'rise',(index%4)*.125,element.closest('#contact-form')||element));
}

function refresh(){
 if(refreshFrame)return;
 refreshFrame=requestAnimationFrame(()=>{
  refreshFrame=0;if(!context||reduce.matches)return;
  context.add(registerAll);ScrollTrigger.refresh();
 });
}

function setup(){
 cancelAnimationFrame(refreshFrame);refreshFrame=0;context?.revert();entries.clear();context=null;
 if(!reduce.matches){context=gsap.context(registerAll);ScrollTrigger.refresh();}
 document.documentElement.dataset.rioMotion='ready';
}

async function start(){
 // Defer until the local GSAP plugins and fonts are ready. CSS never hides
 // content ahead of JS, so a failed plugin/font leaves the page readable.
 if(document.readyState!=='complete'&&(!window.gsap||!window.ScrollTrigger||!window.SplitText))await new Promise(resolve=>{
  document.addEventListener('DOMContentLoaded',resolve,{once:true});addEventListener('load',resolve,{once:true});
 });
 await document.fonts.ready;
 ({gsap,ScrollTrigger,SplitText}=window);
 if(!gsap||!ScrollTrigger||!SplitText)return;
 gsap.registerPlugin(ScrollTrigger,SplitText);setup();
 reduce.addEventListener('change',setup);
 document.addEventListener('toggle',refresh,true);
 document.addEventListener('site:intro-complete',()=>ScrollTrigger.refresh());
 document.addEventListener('focusin',event=>{
  for(const entry of entries.values())if(entry.element.contains(event.target)){
   entry.started=entry.done=true;entry.tween?.scrollTrigger?.kill(false,true);entry.tween?.progress(1).pause();
  }
 });
 for(const selector of ['#solutions-accordion','#testimonial-reel','#partners']){
  const root=document.querySelector(selector);if(root)new MutationObserver(records=>{
   // Ignore SplitText's own child nodes. Scan only opt-in text and controls and
   // actual visibility changes, including delayed React mounts and hover copy.
   const changedVisibility=records.some(record=>record.type==='attributes');
   const candidates=root.querySelectorAll(`${Object.values(rioTextSelectors).join(',')},${fadeSelector}`);
   if(changedVisibility||[...candidates].some(element=>!entries.has(element)&&isAvailable(element)&&(!element.matches('[data-rio-text]')||canRevealText(element))))refresh();
  }).observe(root,{childList:true,attributes:true,attributeFilter:['aria-hidden','data-phase'],subtree:true});
 }
 const projects=document.querySelector('.project-topic-list');
 if(projects)new MutationObserver(refresh).observe(projects,{attributes:true,attributeFilter:['hidden'],subtree:true});
 // A delegated listener also sees lazy images mounted after this module starts.
 document.addEventListener('load',event=>{if(event.target instanceof HTMLImageElement)refresh();},true);
 addEventListener('pageshow',()=>ScrollTrigger.refresh());
}
void start().catch(()=>{context?.revert();entries.clear();});
