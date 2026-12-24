// A page opened with a section address (index.html#contact) must land on that section.
// ScrollTrigger's refresh on load can reset the position, so land again until the visitor scrolls.
const target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
const restored = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
if (target && target.id !== 'hero' && !restored) {
  let active = true;
  const stop = () => { active = false; };
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(type, stop, { passive: true, once: true });
  addEventListener('hashchange', stop, { once: true });
  const land = () => { if (active) target.scrollIntoView({ behavior: 'instant', block: 'start' }); };
  const start = () => { for (const delay of [0, 150, 500, 1000]) setTimeout(land, delay); };
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
}
