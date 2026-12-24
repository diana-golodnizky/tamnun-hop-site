// Landing-page reference: stationary labels and a 450ms icon exit/re-entry.
const actionSelector='button,a.button,a.text-link,.sticky-contact>a,.back-top,a:has(svg.brand-social-icon),.contact-direct-links>a,[data-boa]';
function sizeWindow(window){
 const svg=window.querySelector('svg:not(.boa-icon-copy)');if(!svg)return;
 const style=getComputedStyle(svg);
 window.style.setProperty('--boa-icon-width',style.width);
 window.style.setProperty('--boa-icon-height',style.height);
}
function enhanceAction(action){
 if(action.classList.contains('architecture-pin'))return;
 if(action.querySelector('svg.brand-social-icon'))action.classList.add('social-action');
 if(action.matches('.contact-direct-links>a'))action.classList.add('contact-action');
 action.classList.add('boa-action');
 for(const svg of action.querySelectorAll('svg')){
  if(svg.closest('.boa-icon-window,.pg-empty'))continue;
  const style=getComputedStyle(svg),window=document.createElement('span');
  window.className='boa-icon-window';window.setAttribute('aria-hidden','true');
  window.style.setProperty('--boa-icon-width',style.width);
  window.style.setProperty('--boa-icon-height',style.height);
  window.style.setProperty('--boa-rest-transform',style.transform==='none'?'translate(0,0)':style.transform);
  const copy=svg.cloneNode(true);copy.classList.add('boa-icon-copy');copy.setAttribute('aria-hidden','true');
  svg.before(window);window.append(svg,copy);
 }
}
function enhance(root){
 if(root.nodeType!==Node.ELEMENT_NODE)return;
 if(root.matches(actionSelector))enhanceAction(root);
 root.querySelectorAll(actionSelector).forEach(enhanceAction);
}
enhance(document.body);
new MutationObserver(records=>{
 const actions=new Set();
 for(const record of records)for(const node of record.addedNodes){
  enhance(node);
  const action=(node.parentElement||record.target)?.closest?.(actionSelector);
  if(action)actions.add(action);
 }
 actions.forEach(enhanceAction);
}).observe(document.body,{childList:true,subtree:true});
let resizeFrame=0;
addEventListener('resize',()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>document.querySelectorAll('.boa-icon-window').forEach(sizeWindow))});
