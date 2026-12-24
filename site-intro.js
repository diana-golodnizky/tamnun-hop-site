const root = document.documentElement;
const intro = document.querySelector('.site-intro');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const animations = [];
const madeInert = [];
const introWords = [];
const introSplits = [];
let finished = false;
let released = false;
let safetyTimer;
let introTitle;
let titleFrame = 0;
function syncIntroTitle() {
  if (!introTitle) return;
  const box = document.querySelector('.hero-scene')?.getBoundingClientRect();
  const visible = box && box.bottom > 0 && box.top < innerHeight;
  introTitle.hidden = !visible;
  if (!visible) return;
  // The fixed splash headline stays clipped to the real hero, even when the
  // browser restores a scroll position after this animation has started.
  introTitle.style.clipPath = `inset(${Math.max(0, box.top)}px 0 ${Math.max(0, innerHeight - box.bottom)}px 0)`;
  for (const {source, copy} of introWords) {
    const word = source.getBoundingClientRect();
    Object.assign(copy.style, {left: `${word.left}px`, top: `${word.top}px`, width: `${word.width}px`, height: `${word.height}px`});
  }
}
function trackIntroTitle() {
  titleFrame = 0;
  if (finished || released) return;
  syncIntroTitle();
  titleFrame = requestAnimationFrame(trackIntroTitle);
}
function sizeIntro() {
  // Preserve the page's normal width while its scrollbar is temporarily locked.
  if (root.classList.contains('intro-pending')) {
    root.classList.remove('intro-pending');
    root.style.setProperty('--intro-page-width', `${document.documentElement.clientWidth}px`);
    root.classList.add('intro-pending');
  }
  if (intro) intro.style.width = `${innerWidth}px`;
  for (const {source, copy} of introWords) {
    const box = source.getBoundingClientRect();
    const style = getComputedStyle(source);
    for (const property of ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing', 'wordSpacing', 'textShadow', 'direction', 'textAlign']) copy.style[property] = style[property];
    Object.assign(copy.style, {left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px`});
  }
  syncIntroTitle();
}

function releasePage() {
  if (released) return;
  released = true;
  cancelAnimationFrame(titleFrame);
  root.classList.remove('intro-pending');
  root.style.removeProperty('--intro-page-width');
  if (intro) intro.hidden = true;
  madeInert.forEach(element => { element.inert = false; });
  document.dispatchEvent(new Event('site:intro-complete'));
}

function finish() {
  if (finished) return;
  finished = true;
  clearTimeout(safetyTimer);
  clearTimeout(window.siteIntroFallback);
  removeEventListener('resize', sizeIntro);
  animations.forEach(animation => animation.cancel());
  introSplits.forEach(split => split.revert());
  introTitle?.remove();
  releasePage();
  const hero = document.querySelector('.hero-architectural');
  if (hero) hero.dataset.introText = 'complete';
}

function animate(element, keyframes, options) {
  if (!element) return;
  const animation = element.animate(keyframes, { fill: 'both', ...options });
  animations.push(animation);
  return animation;
}

async function playIntro() {
  if (document.readyState !== 'complete' && (!window.gsap || !window.SplitText || !window.CustomEase)) await new Promise(resolve => {
    document.addEventListener('DOMContentLoaded', resolve, {once: true});addEventListener('load', resolve, {once: true});
  });
  if (!intro || !root.classList.contains('intro-pending') || reduced.matches || !Element.prototype.animate) {
    finish();
    return;
  }
  sizeIntro();
  addEventListener('resize', sizeIntro);
  for (const element of document.body.children) {
    if (element === intro || element.matches('script,svg') || element.inert) continue;
    element.inert = true;
    madeInert.push(element);
  }
  intro.querySelector('.site-intro-skip').addEventListener('click', finish);
  reduced.addEventListener('change', event => { if (event.matches) finish(); });
  addEventListener('pageshow', event => { if (event.persisted) finish(); });
  // A blocked asset or browser animation must never leave the page covered.
  safetyTimer = setTimeout(finish, 12000);
  const heroPhoto = document.querySelector('img.hero-architecture');
  await Promise.race([
    Promise.allSettled([document.fonts.ready, heroPhoto?.decode()]),
    new Promise(resolve => setTimeout(resolve, 1000))
  ]);
  if (finished) return;

  // Sample the same GSAP easing into WAAPI's linear() curve so the retained
  // logo-to-headline sequence and the scroll entrances share RIO's timing.
  const cssEase = (name, fallback) => {
    if (!window.gsap || !CSS.supports('animation-timing-function', 'linear(0,1)')) return fallback;
    const ease = window.gsap.parseEase(name);
    return `linear(${Array.from({length: 121}, (_, index) => ease(index / 120).toFixed(6)).join(',')})`;
  };
  const out = cssEase('expo.out', 'cubic-bezier(.16,1,.3,1)');
  const inOut = cssEase('expo.inOut', 'cubic-bezier(.87,0,.13,1)');
  const inEase = cssEase('expo.in', 'cubic-bezier(.7,0,.84,0)');
  if (window.CustomEase && window.gsap) {
    window.gsap.registerPlugin(window.CustomEase);
    window.CustomEase.create('tamnun-loader', 'M0,0 C0,0 0.049,0.023 0.063,0.036 0.078,0.05 0.105,0.04 0.12,0.055 0.133,0.068 0.213,0.07 0.227,0.083 0.242,0.097 0.3,0.133 0.315,0.147 0.328,0.16 0.342,0.198 0.357,0.213 0.371,0.226 0.361,0.299 0.376,0.314 0.389,0.327 0.369,0.346 0.383,0.359 0.398,0.373 0.533,0.375 0.558,0.376 0.673,0.38 0.759,0.506 0.846,0.507 1.007,0.507 1,1 1,1');
  }
  const loadingEase = cssEase(window.CustomEase ? 'tamnun-loader' : 'power1.inOut', 'ease-in-out');
  const brand = intro.querySelector('.site-intro-brand');
  const track = intro.querySelector('.site-intro-loading-track');
  const fill = intro.querySelector('.site-intro-loading-fill');
  intro.dataset.stage = 'brand';
  // Start the logo and line together, without a standalone logo hold.
  animate(brand, [{opacity:'0'},{opacity:'1'}], {delay:0,duration:650,easing:out});
  // RIO's scale settling, centred on the mark without its horizontal travel.
  animate(brand, [{scale:'var(--intro-logo-scale)'},{scale:'1'}], {delay:0,duration:1300,easing:out});
  animate(track, [{scale:'0 1'},{scale:'1 1'}], {delay:0,duration:350,easing:out});
  const lineFill = animate(fill, [{scale:'0 1'},{scale:'1 1'}], {delay:100,duration:1300,easing:loadingEase});
  lineFill.finished.then(() => {if(!finished)intro.dataset.stage='loaded';}).catch(() => {});
  // Keep both centres fixed while the logo fades and the line collapses.
  animate(brand, [{opacity:'1'},{opacity:'0'}], {delay:1500,duration:400,easing:inEase,fill:'forwards'});
  animate(track, [{scale:'1 1'},{scale:'0 1'}], {delay:1550,duration:500,easing:inEase,fill:'forwards'});
  const curtain = animate(intro.querySelector('.site-intro-curtain'), [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 100% 0 0)' }], { delay: 2375, duration: 1750, easing: inOut });
  const hero = document.querySelector('.hero-architectural');
  hero.dataset.introText = 'waiting';
  curtain.finished.then(() => {
    if (finished) return;
    hero.dataset.introText = 'revealed';
    releasePage();
  }).catch(() => {});

  const title = document.querySelector('#hero-title');
  title.setAttribute('aria-label', title.textContent.replace(/\s+/g, ' ').trim());
  // A visual copy sits above the blue curtain at the exact hero coordinates.
  // Matching animations on the real title keep the reveal continuous.
  introTitle = document.createElement('div');
  introTitle.className = 'site-intro-hero-title';
  introTitle.hidden = true;
  introTitle.setAttribute('aria-hidden', 'true');
  intro.append(introTitle);
  // Hide both complete headings before the first letter starts, including the
  // asset wait. Per-letter visibility also prevents delayed glyph edge slivers.
  for (const heading of [title, introTitle]) animate(heading, [{visibility:'hidden'},{visibility:'visible'}], {delay:1950,duration:1,easing:'steps(1, start)'});
  const letterOptions = (wordIndex, index) => ({delay: 1950 + wordIndex * 100 + index * 125, duration: 1500, easing: out});
  const letterFrames = [{transform: 'translateX(125%)', visibility:'hidden'}, {transform: 'translateX(0)', visibility:'visible'}];
  title.querySelectorAll('.hero-word').forEach((word, wordIndex) => {
    const text = word.textContent;
    word.textContent = '';
    for (const [index, character] of Array.from(text).entries()) {
      const mask = document.createElement('span');
      mask.className = 'hero-intro-char-mask';
      mask.setAttribute('aria-hidden', 'true');
      const glyph = document.createElement('span');
      glyph.className = 'hero-intro-glyph';
      glyph.textContent = character === ' ' ? '\u00a0' : character;
      mask.append(glyph);
      word.append(mask);
      const letter = animate(glyph, letterFrames, letterOptions(wordIndex, index));
      if (wordIndex === 0 && index === 0) letter.finished.then(() => {
        if (!finished) {
          hero.dataset.introText = 'settling';
          intro.dataset.stage = 'text-on-blue';
        }
      }).catch(() => {});
    }
    const copy = document.createElement('div');
    copy.className = 'site-intro-hero-word';
    copy.innerHTML = word.innerHTML;
    introTitle.append(copy);
    introWords.push({source: word, copy});
    copy.querySelectorAll('.hero-intro-glyph').forEach((glyph, index) => animate(glyph, letterFrames, letterOptions(wordIndex, index)));
  });
  sizeIntro();
  trackIntroTitle();
  animate(document.querySelector('#top .header-inner'), [{ transform: 'translateY(-100%)' }, { transform: 'translateY(0)' }], { delay: 1950, duration: 1500, easing: out });
  // Split each text style separately so the link's bottom margin isn't repeated on every line.
  function contextLines(element) {
    const split = window.SplitText?.create(element, {type: 'lines', mask: 'lines', linesClass: 'hero-context-line', aria: 'none'});
    if (split) introSplits.push(split);
    return split?.lines || [element];
  }
  document.querySelectorAll('.hero-context li,.hero-context .hero-statement').forEach(element => {
    const lines = element.matches('.hero-statement') ? [...element.children].flatMap(contextLines) : contextLines(element);
    lines.forEach((line, index) => animate(line, [{translate: '100% 0', scale: '.5'}, {translate: '0 0', scale: '1'}], {delay: 3125 + index * 125, duration: 1750, easing: out}));
  });
  animate(document.querySelector('.hero-architecture-picture'), [{ scale: '1.25' }, { scale: '1' }], { delay: 2375, duration: 3000, easing: cssEase('power3.out', 'cubic-bezier(.215,.61,.355,1)') });
  animate(document.querySelector('.hero-scroll'), [{ opacity: 0 }, { opacity: 1 }], { delay: 4125, duration: 1660 });
  await Promise.allSettled(animations.map(animation => animation.finished));
  finish();
}

void playIntro().catch(finish);
