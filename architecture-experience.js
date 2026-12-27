// Client-rendered architecture: exact image coordinates, direct category navigation,
// and an accessible category list sharing one selection state.
const section=document.getElementById('solutions');
const experience=section?.querySelector('.architecture-experience');
async function mountArchitecture(){
 const response=await fetch('assets/architecture/categories.json');
 if(!response.ok)throw new Error('Category content unavailable');
 const items=await response.json();
 const stage=experience.querySelector('.architecture-stage');
 const details=experience.querySelector('.architecture-details');
 const title=details.querySelector('h3');
 const description=details.querySelector('.architecture-detail-description');
 const copy=details.querySelector('.architecture-detail-copy');
 const link=details.querySelector('.architecture-category-link');
 const live=experience.querySelector('.architecture-live');
 const controls=[...experience.querySelectorAll('[data-category]')];
 const outlines=[...experience.querySelectorAll('[data-outline]')];
 // One continuous shade spans beyond the registered image, avoiding joined side overlays.
 // The clear window and product highlight still share the exact original coordinates.
 const svg=experience.querySelector('.architecture-outlines');
 const svgNode=(name,attributes)=>{const node=document.createElementNS('http://www.w3.org/2000/svg',name);Object.entries(attributes).forEach(([key,value])=>node.setAttribute(key,value));return node;};
 // Preserve the precise product window, then feather its light into the shaded surroundings.
 const feather=svgNode('filter',{id:'architecture-spotlight-soft',x:-40,y:-40,width:2022,height:889,filterUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'});
 feather.append(svgNode('feMorphology',{in:'SourceGraphic',operator:'dilate',radius:3,result:'spread'}),svgNode('feGaussianBlur',{in:'spread',stdDeviation:7,result:'soft'}));
 const featherMerge=svgNode('feMerge',{});featherMerge.append(svgNode('feMergeNode',{in:'soft'}),svgNode('feMergeNode',{in:'SourceGraphic'}));feather.append(featherMerge);
 const detailFeather=feather.cloneNode(true);detailFeather.id='architecture-detail-soft';detailFeather.querySelector('feMorphology').setAttribute('radius','1');detailFeather.querySelector('feGaussianBlur').setAttribute('stdDeviation','2');svg.querySelector('defs').append(detailFeather);
 const auraFilter=svgNode('filter',{id:'architecture-aura-soft',x:-40,y:-40,width:2022,height:889,filterUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'});
 auraFilter.append(svgNode('feGaussianBlur',{stdDeviation:9,result:'soft'}),svgNode('feComposite',{in:'soft',in2:'SourceGraphic',operator:'out'}));svg.querySelector('defs').append(feather,auraFilter);
 // A single light pass moves inside the exact product silhouettes, never across the photograph.
 const sheenGradient=svgNode('linearGradient',{id:'architecture-sheen',x1:'-.45',y1:0,x2:'.05',y2:'.25'});
 [['0','#25d9f5','0'],['.36','#25d9f5','.24'],['.58','#d8fbff','.82'],['1','#25d9f5','0']].forEach(([offset,color,opacity])=>sheenGradient.append(svgNode('stop',{offset,'stop-color':color,'stop-opacity':opacity})));
 const sheenMotion=svgNode('animateTransform',{attributeName:'gradientTransform',type:'translate',from:'0 0',to:'1.5 0',dur:'1.2s',begin:'indefinite',repeatCount:1});
 sheenGradient.append(sheenMotion);svg.querySelector('defs').append(sheenGradient);
 outlines.forEach(outline=>{const surface=outline.querySelector('.architecture-surface');const aura=svgNode('path',{class:'architecture-aura',d:surface.getAttribute('d')});outline.insertBefore(aura,surface);outline.append(svgNode('path',{class:'architecture-sheen',d:surface.getAttribute('d')}));});
 const spotlight=svgNode('mask',{id:'architecture-spotlight',maskUnits:'userSpaceOnUse',x:-2000,y:-2000,width:5000,height:4625,'mask-type':'luminance'});
 spotlight.append(svgNode('rect',{x:-2000,y:-2000,width:5000,height:4625,fill:'white'}));
 const clearArea=svgNode('path',{fill:'black',filter:'url(#architecture-spotlight-soft)'});spotlight.append(clearArea);svg.querySelector('defs').append(spotlight);
 const shade=svgNode('rect',{class:'architecture-shade',x:-2000,y:-2000,width:5000,height:4625,mask:'url(#architecture-spotlight)'});
 svg.insertBefore(shade,outlines[0]);
 const fine=matchMedia('(hover: hover) and (pointer: fine)');
 let selected=-1,origin=null,leaveTimer,restoringFocus=false,keyboardPreview=false;
 let bridgeDistance=Infinity,bridgeActive=false,hoverTimer,pendingHover=null;
 const cancelHover=()=>{clearTimeout(hoverTimer);pendingHover=null;};
 const cancelClose=()=>{clearTimeout(leaveTimer);leaveTimer=null;bridgeActive=false;};
 const distanceToCard=event=>{const r=details.getBoundingClientRect();return Math.hypot(Math.max(r.left-event.clientX,0,event.clientX-r.right),Math.max(r.top-event.clientY,0,event.clientY-r.bottom));};
 const hasSelectionFocus=()=>keyboardPreview&&(details.contains(document.activeElement)||controls.some(button=>button===document.activeElement&&button.matches(':focus-visible')));
 const hasPointerPreview=()=>fine.matches&&(!details.hidden&&details.matches(':hover')||controls.some(button=>Number(button.dataset.category)===selected&&button.matches(':hover'))||outlines.some(outline=>Number(outline.dataset.outline)===selected&&outline.matches(':hover')));
 const armClose=(delay=280)=>{
   clearTimeout(leaveTimer);
   leaveTimer=setTimeout(()=>{leaveTimer=null;bridgeActive=false;if(!hasSelectionFocus()&&!hasPointerPreview())resetView();},delay);
 };
 function scheduleClose(event){
   cancelClose();
   if(hasSelectionFocus()||hasPointerPreview())return;
   bridgeDistance=details.hidden||event?.clientX==null?Infinity:distanceToCard(event);
   // Only leaving a category starts a safe route to its card. Leaving the card/section closes normally.
   const fromCategory=controls.includes(event?.currentTarget)||outlines.includes(event?.currentTarget);
   bridgeActive=fromCategory&&!details.hidden&&event?.clientX!=null&&!!event.relatedTarget&&experience.contains(event.relatedTarget);
   armClose(bridgeActive?450:280);
 }
 function deferHover(){
   clearTimeout(hoverTimer);
   hoverTimer=setTimeout(()=>{const next=pendingHover;pendingHover=null;if(next?.target.matches(':hover'))select(next.index,next.source);},220);
 }
 function hoverSelect(index,source,event){
   if(!fine.matches||event.pointerType==='touch')return;
   keyboardPreview=false;
   // A route to the card can cross another product; don't move the card away.
   if(bridgeActive&&index!==selected&&distanceToCard(event)<=bridgeDistance+8){
     pendingHover={index,source,target:event.currentTarget};deferHover();return;
   }
   select(index,source);
 }
 // Explicit activation navigates immediately; hover and focus only preview the product.
 function openCategory(index){
   if(!items[index]?.href)return; // a category without a page only previews
   cancelClose();cancelHover();
   window.location.assign(items[index].href);
 }
 let cardFrame=0;
 function placeCard(){
   cardFrame=0;
   // Keep the hover card and its action within the visible scene.
   if(details.hidden||selected<0||innerWidth<=1100){details.style.removeProperty('top');details.style.removeProperty('max-height');return;}
   const viewport=experience.querySelector('.architecture-viewport');
   details.style.maxHeight=Math.max(160,Math.min(viewport.clientHeight-96,innerHeight-140))+'px';
   const bounds=viewport.getBoundingClientRect();
   const pin=controls.find(button=>button.classList.contains('architecture-pin')&&Number(button.dataset.category)===selected)?.getBoundingClientRect();
   if(pin)stage.classList.toggle('card-on-right',pin.left+pin.width/2-bounds.left<bounds.width*.45);
   details.style.top=Math.max(72,Math.min(viewport.clientHeight-details.offsetHeight-16,innerHeight-20-bounds.top-details.offsetHeight))+'px';
 }
 const requestPlacement=()=>{if(!cardFrame&&selected>=0&&!details.hidden)cardFrame=requestAnimationFrame(placeCard);};
 addEventListener('scroll',requestPlacement,{passive:true});
 addEventListener('resize',requestPlacement);
 function setActionLabel(button,text){button.querySelector('.action-label').textContent=text;}
 function select(index,source){
   cancelClose();cancelHover();
   const replayHighlight=index!==selected||!stage.classList.contains('is-highlighting');
   stage.classList.add('is-highlighting');
   if(replayHighlight&&!matchMedia('(prefers-reduced-motion: reduce)').matches)sheenMotion.beginElement();
   details.hidden=false;
   if(index===selected){placeCard();return;}
   selected=index;origin=source;
   clearArea.setAttribute('d',outlines.find(outline=>Number(outline.dataset.outline)===index).querySelector('.architecture-hit').getAttribute('d'));
   clearArea.setAttribute('filter',index===5?'url(#architecture-detail-soft)':'url(#architecture-spotlight-soft)');
   stage.classList.add('has-selection');
   const item=items[index];
   stage.classList.remove('is-complete');
   title.textContent=item.title;
   description.textContent=item.description;copy.textContent=item.details;
   setActionLabel(link,item.cta);if(item.href)link.href=item.href;else link.removeAttribute('href');
   controls.forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.category)===index)));
   outlines.forEach(outline=>outline.classList.toggle('is-active',Number(outline.dataset.outline)===index));
   live.textContent=item.title+' — '+item.description;
   placeCard();
 }
 function resetView(restoreFocus=false){
   cancelClose();cancelHover();selected=-1;

   stage.classList.remove('is-focused','is-travelling','has-selection','is-highlighting','is-complete');
   details.hidden=true;
   controls.forEach(button=>button.setAttribute('aria-pressed','false'));
   outlines.forEach(outline=>outline.classList.remove('is-active'));
   live.textContent='מבט כללי על המבנה';
   if(restoreFocus && origin?.isConnected){restoringFocus=true;origin.focus({preventScroll:true});restoringFocus=false;}
 }
 // Returning with Back restores the overview and keeps the hover card usable.
 addEventListener('pageshow',event=>{if(event.persisted)resetView();});
 const clearHighlight=event=>{if(pendingHover?.target===event.currentTarget)cancelHover();stage.classList.remove('is-highlighting');scheduleClose(event);};
 controls.forEach(button=>{
   const index=Number(button.dataset.category);
   button.setAttribute('aria-controls','architecture-details');
   button.addEventListener('pointerenter',event=>hoverSelect(index,button,event));
   button.addEventListener('focus',()=>{if(!restoringFocus&&button.matches(':focus-visible')){keyboardPreview=true;select(index,button);}});
   button.addEventListener('click',()=>openCategory(index));
   button.addEventListener('pointerleave',clearHighlight);
   button.addEventListener('blur',clearHighlight);
 });
 // Entire product surfaces are hoverable, not only their labelled markers.
 outlines.forEach(outline=>{
   const index=Number(outline.dataset.outline);
   outline.addEventListener('pointerenter',event=>hoverSelect(index,controls.find(b=>Number(b.dataset.category)===index),event));
   outline.addEventListener('click',()=>openCategory(index));
   outline.addEventListener('pointerleave',clearHighlight);
 });
 details.querySelector('.architecture-close').addEventListener('click',()=>resetView(true));
 details.addEventListener('pointerenter',()=>{cancelClose();cancelHover();});
 details.addEventListener('pointerleave',scheduleClose);
 details.addEventListener('focusin',event=>{if(event.target.matches(':focus-visible'))keyboardPreview=true;cancelClose();});
 experience.addEventListener('focusout',event=>{if(!details.contains(event.relatedTarget)&&!controls.includes(event.relatedTarget))scheduleClose();});
 experience.addEventListener('pointerleave',scheduleClose);
 experience.addEventListener('pointermove',event=>{
   // Keep the gap traversable while the pointer progresses toward the card.
   const wasKeyboard=keyboardPreview;keyboardPreview=false;
   if(wasKeyboard&&!hasPointerPreview())scheduleClose(event);
   if(pendingHover)deferHover();
   if(bridgeActive){
     const distance=distanceToCard(event);
     if(distance+4<bridgeDistance){bridgeDistance=distance;armClose(450);}
   }
 },{passive:true});
 experience.addEventListener('keydown',event=>{
   keyboardPreview=true;
   if(event.key==='Escape'&&selected>=0){event.preventDefault();event.stopPropagation();resetView(true);}
 });
 section.querySelector('.architecture-fallback').hidden=true;
 experience.hidden=false;
}
if(experience)mountArchitecture().catch(()=>{/* Keep the original category content and links usable. */});

