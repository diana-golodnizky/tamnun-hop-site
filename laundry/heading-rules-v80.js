// Match each existing rule to its heading's visible text, including multiline RTL headings.
// Measure text ranges rather than resizing the heading, so wrapping and layout stay unchanged.
const ids=['match-title','why-title','gallery-title','reviews-title','faq-title','more-title','about-title','contact-title'];
const headings=ids.map(id=>document.getElementById(id)).filter(Boolean);
const social=document.querySelector('.footer-follow h2');if(social)headings.push(social);
let scheduled=false;
function measure(){
  scheduled=false;
  headings.forEach(heading=>{
    const host=heading.parentElement.classList.contains('section-top')?heading.parentElement:heading;
    const bounds=host.getBoundingClientRect();
    const walker=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT);
    let left=Infinity,right=-Infinity;
    while(walker.nextNode()){
      const node=walker.currentNode,raw=node.textContent;
      if(!raw.trim())continue;
      const start=raw.search(/\S/),end=raw.trimEnd().length;
      const range=document.createRange();range.setStart(node,start);range.setEnd(node,end);
      for(const rect of range.getClientRects()){if(!rect.width)continue;left=Math.min(left,rect.left);right=Math.max(right,rect.right)}
    }
    if(!Number.isFinite(left)||right<=left)return;
    host.style.setProperty('--heading-rule-left',`${Math.max(0,left-bounds.left).toFixed(2)}px`);
    host.style.setProperty('--heading-rule-width',`${Math.min(bounds.width,right-left).toFixed(2)}px`);
    host.classList.add('heading-rule-host');
  });
}
function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(measure)}
document.fonts.ready.then(schedule);
window.addEventListener('resize',schedule,{passive:true});
const observer=new ResizeObserver(schedule);headings.forEach(h=>observer.observe(h));
// Other page modules split heading text into reveal words; remeasure when that completes.
const mutations=new MutationObserver(schedule);headings.forEach(h=>mutations.observe(h,{childList:true,subtree:true}));
schedule();
