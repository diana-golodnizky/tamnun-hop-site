// The company CTA is the motion reference for every action: stationary labels, icon re-entry.
const actionSelector='button,a.btn,a.extra-order,.hero-model-link,.sticky-contact a,.back-top';
function enhanceAction(action){
 action.classList.add('boa-action');
 if(action.matches('.btn,.extra-order'))action.querySelectorAll(':scope > svg.icon').forEach(icon=>{
  const cell=document.createElement('span');cell.className='cta-arrow';cell.setAttribute('aria-hidden','true');icon.before(cell);cell.append(icon);
 });
 action.querySelectorAll('svg.icon').forEach(icon=>{
  if(icon.closest('.boa-icon-window'))return;
  const window=document.createElement('i');window.className='boa-icon-window';window.setAttribute('aria-hidden','true');
  const copy=icon.cloneNode(true);copy.classList.add('boa-icon-copy');copy.setAttribute('aria-hidden','true');
  icon.before(window);window.append(icon,copy);
 });
}
function enhance(root){
 if(root.nodeType!==Node.ELEMENT_NODE)return;
 if(root.matches(actionSelector))enhanceAction(root);
 root.querySelectorAll(actionSelector).forEach(enhanceAction);
}
enhance(document.body);
// Covers lazy media controls and labels updated by the motion toggle.
new MutationObserver(records=>{
 const actions=new Set();
 for(const record of records)for(const node of record.addedNodes){
  if(node.nodeType===Node.ELEMENT_NODE)enhance(node);
  const action=(node.parentElement||record.target)?.closest?.(actionSelector);
  if(action)actions.add(action);
 }
 actions.forEach(enhanceAction);
}).observe(document.body,{childList:true,subtree:true});
