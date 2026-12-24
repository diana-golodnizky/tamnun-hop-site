/* Normalize editorial dashes in this revision, including text created by dialogs. */
(() => {
 const normalize=root=>{
  if(root.nodeType===Node.TEXT_NODE){
   if(!root.parentElement?.closest('script,style')&&/[\u2013\u2014]/.test(root.nodeValue))root.nodeValue=root.nodeValue.replace(/[\u2013\u2014]/g,'-');
   return;
  }
  if(root.nodeType!==Node.ELEMENT_NODE)return;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(normalize);
 };
 normalize(document.body);
 new MutationObserver(records=>{
  for(const record of records){
   if(record.type==='characterData')normalize(record.target);
   else record.addedNodes.forEach(normalize);
  }
 }).observe(document.body,{subtree:true,childList:true,characterData:true});
})();
