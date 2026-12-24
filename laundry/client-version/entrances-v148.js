// Kononenko's live linereveal: 101% vertical line/word lift in a clipping mask.
// Preserve the approved 1550ms duration, 140ms stagger and exact easing.
// Stationary cards avoid doubling the line reveal with a parent opacity fade.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width:900px)');
const stopped = () => reduced.matches || document.body.classList.contains('motion-paused');
const timing = {duration:1550,easing:'cubic-bezier(.17,.84,.44,1)',fill:'backwards'};
const states = new Map();
const surfaces = new Map();
let entrancesReady = false;
let startupScheduled = false;
const textSelector = 'main h1,main h2,main h3,main h4,main p,.footer h2,.footer p,.footer dt,.footer dd,.model-question summary>span:first-child,.kit-list li>span,.kit-visual-list li>div,.kit-assurance>div,.extra-tags>span,.hero-field>span,.k148-action-label';
const actionSelector = '.btn,.extra-order,.hero-model-link,.duo-demo,.duo-more,#navigation>a,.footer a,.footer button';
const mediaSelector = '.model-media,.product-motion,.company-film,#gallery [data-photo],.extra-image,.partners-heading-logo';
const surfaceSelector = '.hero-offer,.header .brand,.nav-actions>.social-icons,.nav-phone';
// Keep RTL measurements, icons and mixed-size prices intact during the lift.
const lineSelector = '#contact :is(.order-path > li,.order-contact-links > a),#about .factory-details > *,#adir-demo .demo-steps > li,.duo-hero :is(.duo-name > span,.duo-specs > li,.duo-cost,.hero-consent)';
const contactSurfaceSelector = '#contact :is(' + [
  '.lead-form.full',
  '.lead-form.full > label',
  '.form-row > label',
  '.order-message > label',
  '.lead-form.full > button'
].join(',') + ')';

function restoreText(el,state) {
  state.overlay?.remove();
  if (state.source?.parentNode===el) state.source.replaceWith(...state.source.childNodes);
  el.classList.remove('k117-pending','k117-entering');
  el.classList.add('k117-complete');
}
function finish(el) {
  observer?.unobserve(el);
  footerObserver?.unobserve(el);
  const state=states.get(el)||surfaces.get(el);
  if (!state) return;
  state.done=true;
  (state.animations||[]).forEach(animation=>animation.cancel());
  state.animations=[];
  if (state.source) restoreText(el,state);
  else el.classList.remove('k117-pending','k148-media-pending');
}

function measureLines(el,state) {
  state.overlay?.remove();
  const source=state.source;
  if (!source.isConnected) return false;
  const bounds=el.getBoundingClientRect(),sourceBounds=source.getBoundingClientRect();
  if (!sourceBounds.width || !sourceBounds.height) return false;
  const rows=[];
  const walker=document.createTreeWalker(source,NodeFilter.SHOW_TEXT);
  while(walker.nextNode()) {
    const node=walker.currentNode;
    if (node.parentElement.closest('.sr-only,svg')) continue;
    for (const match of node.textContent.matchAll(/\S+/g)) {
      const range=document.createRange();
      range.setStart(node,match.index); range.setEnd(node,match.index+match[0].length);
      const rect=[...range.getClientRects()].find(r=>r.width>0&&r.height>0);
      if (!rect) continue;
      let row=rows.find(r=>Math.abs(r.y-rect.top)<4);
      if (!row) {row={y:rect.top,start:{node,offset:match.index},end:null};rows.push(row);}
      row.end={node,offset:match.index+match[0].length};
    }
  }
  if (!rows.length) return false;
  rows.sort((a,b)=>a.y-b.y);
  const overlay=document.createElement('span');
  overlay.className='k117-overlay';overlay.setAttribute('aria-hidden','true');
  const style=getComputedStyle(el);
  const lineHeight=Number.parseFloat(style.lineHeight)||sourceBounds.height/rows.length;
  const wordsMode=el.matches('main h2:not(#hero-form-title)');
  const parts=[];
  rows.forEach((row,index)=>{
    const range=document.createRange();
    range.setStart(row.start.node,row.start.offset);range.setEnd(row.end.node,row.end.offset);
    const mask=document.createElement('span'),line=document.createElement('span');
    mask.className='k117-line-mask';line.className='k117-line';
    mask.style.cssText=`top:${sourceBounds.top-bounds.top+row.y-rows[0].y}px;left:${sourceBounds.left-bounds.left}px;width:${sourceBounds.width}px;height:${lineHeight}px`;
    line.append(range.cloneContents());
    line.querySelectorAll('[id]').forEach(node=>node.removeAttribute('id'));
    line.querySelectorAll('a,button').forEach(node=>node.tabIndex=-1);
    if (wordsMode) {
      const textWalker=document.createTreeWalker(line,NodeFilter.SHOW_TEXT),nodes=[];
      while(textWalker.nextNode()) nodes.push(textWalker.currentNode);
      nodes.forEach(node=>{
        const fragment=document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(token=>{
          if (!token.trim()) {fragment.append(document.createTextNode(token));return;}
          const word=document.createElement('span');word.className='k117-word';word.textContent=token;fragment.append(word);parts.push(word);
        });
        node.replaceWith(fragment);
      });
    } else parts.push(line);
    mask.append(line);overlay.append(mask);
  });
  state.overlay=overlay;state.parts=parts;state.wordsMode=wordsMode;
  el.dataset.entranceMode=wordsMode?'words':'lines';
  el.dataset.entranceLines=String(rows.length);
  el.dataset.entranceDuration=String(timing.duration);
  el.append(overlay);
  return true;
}

function reveal(el) {
  const state=states.get(el)||surfaces.get(el);
  if (!state || state.done || document.hidden) return;
  if (stopped()) return finish(el);
  observer.unobserve(el);
  footerObserver?.unobserve(el);
  state.done=true;
  el.classList.remove('k117-pending');
  if (state.source) {
    // Re-measure at the trigger, after fonts, responsive wrapping and layout settle.
    if (!measureLines(el,state)) return finish(el);
    el.classList.add('k117-entering');
    state.animations=state.parts.map((part,index)=>part.animate([
      {transform:'translateY(101%)'},{transform:'translateY(0%)'}
    ],{...timing,delay:index*140}));
  } else if (el.matches(lineSelector)) {
    el.dataset.entranceMode='line-window';
    el.dataset.entranceDuration=String(timing.duration);
    // Pair the upward lift with a clip so the window stays in the original row.
    const delay=el.matches('.duo-specs > li') ? [...el.parentElement.children].indexOf(el)*140 : 0;
    state.animations=[el.animate([
      {clipPath:'inset(0 0 100% 0)',translate:'0 100%'},
      {clipPath:'inset(0 0 0% 0)',translate:'0 0'}
    ],{...timing,delay})];
  } else {
    const media=el.matches(mediaSelector);
    el.classList.remove('k148-media-pending');
    el.dataset.entranceMode=media?'media-mask':'opacity';
    el.dataset.entranceDuration=String(timing.duration);
    state.animations=[el.animate(media ? [
      {clipPath:'inset(0 0 100% 0)',translate:'0 28px'},
      {clipPath:'inset(0 0 0% 0)',translate:'0 0'}
    ] : [{opacity:0},{opacity:1}],timing)];
  }
  const animations=state.animations;
  Promise.all(animations.map(a=>a.finished.catch(()=>{}))).then(()=>{
    if (state.animations!==animations) return;
    state.animations=[];
    if (state.source) restoreText(el,state);
  });
}
const observer='IntersectionObserver' in window ? new IntersectionObserver(entries=>{
  entries.forEach(({target,isIntersecting})=>{
    if (!isIntersecting) return;
    // Reveal the carousel as one row. Offscreen slides may stay clipped
    // when the viewport scrolls horizontally to its final snap point.
    if (target.matches('.field-photo')) {
      target.parentElement.querySelectorAll('.field-photo').forEach(reveal);
    } else reveal(target);
  });
},{threshold:0,rootMargin:mobile.matches?'0px':'0px 0px -15% 0px'}) : null;

// Footer content must enter against the whole viewport: the final rows cannot
// reach the main observer's 15% inset once the document reaches its end.
const footerObserver='IntersectionObserver' in window ? new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting)reveal(entry.target);});
},{threshold:0,rootMargin:'0px'}) : null;

function watch(el,state) {
  if (!observer||stopped()) return finish(el);
  if (state.source&&!measureLines(el,state)) return finish(el);
  el.classList.add(state.source?'k117-pending':el.matches(mediaSelector)?'k148-media-pending':'k117-pending');
  (el.closest('.footer, .duo-hero')||el.matches('.k148-action-label') ? footerObserver : observer).observe(el);
}
function text(el) {
  if (states.has(el)||el.parentElement?.closest('.k117-text')||el.closest('[aria-hidden="true"],dialog,.reference-ambient,.partner-grid')) return;
  if (el.querySelector('svg,input,select')) {surface(el);return;}
  const state={text:el.textContent,done:false,animations:[]};
  const source=document.createElement('span');source.className='k117-source';
  source.append(...el.childNodes);el.append(source);el.classList.add('k117-text');
  state.source=source;states.set(el,state);watch(el,state);
}
function surface(el) {
  if (surfaces.has(el)||states.has(el)||el.closest('[aria-hidden="true"],dialog'))return;
  const state={done:false,animations:[]};surfaces.set(el,state);watch(el,state);
}
function prepare() {
  if (!entrancesReady) return;
  document.querySelectorAll(actionSelector).forEach(action=>{
    // Preserve the interactive element and its icon cell; mask only its label.
    if(action.closest('[aria-hidden="true"],dialog')||action.querySelector('.k148-action-label'))return;
    [...action.childNodes].forEach(node=>{
      if(node.nodeType===Node.TEXT_NODE&&node.textContent.trim()){
        const label=document.createElement('span');label.className='k148-action-label';
        node.before(label);label.append(node);
      }else if(node.nodeType===Node.ELEMENT_NODE&&node.tagName==='SPAN'&&!node.querySelector('svg,input')&&node.textContent.trim()){
        node.classList.add('k148-action-label');
      }
    });
  });
  document.querySelectorAll(textSelector).forEach(text);
  document.querySelectorAll(`${surfaceSelector},${mediaSelector},${contactSurfaceSelector},${lineSelector},#quick-contact .hero-field input`).forEach(surface);
}
const catalog=document.querySelector('#catalog');
if(catalog)new MutationObserver(prepare).observe(catalog,{childList:true});
const orderHeading=document.querySelector('#order-form-title');
if(orderHeading)new MutationObserver(()=>{
  const state=states.get(orderHeading);
  const current=state?.source?.parentNode===orderHeading?state.source.textContent:orderHeading.textContent;
  if(!state||current===state.text)return;
  finish(orderHeading);states.delete(orderHeading);text(orderHeading);finish(orderHeading);
}).observe(orderHeading,{childList:true});
document.addEventListener('focusin',event=>{
  for(const el of [...states.keys(),...surfaces.keys()])if(el===event.target||el.contains(event.target))finish(el);
});
const showAll=()=>{if(stopped())[...states.keys(),...surfaces.keys()].forEach(finish);};
document.addEventListener('laundry-motion-change',showAll);reduced.addEventListener('change',showAll);
let resizeFrame=0;
let measuredWidth = document.documentElement.clientWidth;
function reflow() {
  const width = document.documentElement.clientWidth;
  if (width === measuredWidth) return;
  measuredWidth = width;
  cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>{
    states.forEach((state,el)=>{
      if(state.animations.length)finish(el);
      else if(!state.done)measureLines(el,state);
    });
  });
}
window.addEventListener('resize',reflow,{passive:true});
// Start on a visible paint; a slow cold-cache font download must not block entry.
function revealVisible() {
  if (!entrancesReady || document.hidden) return;
  for (const [el, state] of [...states, ...surfaces]) {
    if (state.done) continue;
    const bounds = el.getBoundingClientRect();
    const fullViewport = mobile.matches || el.closest('.footer, .duo-hero') || el.matches('.k148-action-label');
    const bottom = fullViewport ? innerHeight : innerHeight * 0.85;
    if (bounds.width > 0 && bounds.height > 0 && bounds.bottom > 0 && bounds.top < bottom) {
      reveal(el);
    }
  }
}

function scheduleStartup() {
  if (entrancesReady || startupScheduled || document.hidden) return;
  startupScheduled = true;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    startupScheduled = false;
    if (document.hidden) return;
    entrancesReady = true;
    prepare();
    document.documentElement.classList.remove('hero-waiting');
    revealVisible();
  }));
}

// Most visits use the loaded font; first visits can start with the fallback font.
Promise.race([
  document.fonts.ready,
  new Promise(resolve => setTimeout(resolve, 350))
]).then(scheduleStartup);

document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  scheduleStartup();
  requestAnimationFrame(revealVisible);
});

window.addEventListener('pageshow', event => {
  if (event.persisted && entrancesReady) {
    // A cached return reuses completed states, so re-arm the opening content.
    for (const [el] of [...states]) {
      if (!el.closest('.hero, .header')) continue;
      finish(el);
      states.delete(el);
      el.classList.remove('k117-text', 'k117-complete');
      text(el);
    }
    for (const [el, state] of [...surfaces]) {
      if (!el.closest('.hero, .header')) continue;
      finish(el);
      state.done = false;
      watch(el, state);
    }
  }
  scheduleStartup();
  requestAnimationFrame(revealVisible);
});
