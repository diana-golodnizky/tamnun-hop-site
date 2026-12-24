// Acsono-style count-up: start on viewport entry and settle gently at the real value.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const counters = [];
let observer;

function finish(counter) {
  cancelAnimationFrame(counter.frame);
  counter.visual.textContent = counter.label;
  counter.term.dataset.countState = 'complete';
  observer?.unobserve(counter.card);
}

function play(counter) {
  if (counter.started) return;
  counter.started = true;
  observer.unobserve(counter.card);
  if (reduced.matches) { finish(counter); return; }
  counter.term.dataset.countState = 'counting';
  counter.visual.textContent = '0'.padStart(counter.digits, '0');
  let start;
  const tick = now => {
    start ??= now;
    const progress = Math.min(1, (now - start) / 2000);
    const eased = 1 - (1 - progress) ** 2;
    const value = Math.round(counter.target * eased);
    counter.visual.textContent = String(value).padStart(counter.digits, '0');
    if (progress < 1) counter.frame = requestAnimationFrame(tick);
    else finish(counter);
  };
  counter.frame = requestAnimationFrame(tick);
}

if ('IntersectionObserver' in window) {
  document.querySelectorAll('#company .company-facts dt').forEach(term => {
    const label = term.textContent.trim();
    if (!/^\d+$/.test(label)) return;
    const visual = document.createElement('span');
    visual.className = 'company-fact-count';
    visual.setAttribute('aria-hidden', 'true');
    visual.textContent = label;
    // Screen readers keep the final, meaningful value throughout the animation.
    const accessible = document.createElement('span');
    accessible.className = 'sr-only';
    accessible.textContent = label;
    term.replaceChildren(visual, accessible);
    term.dataset.countState = reduced.matches ? 'complete' : 'ready';
    counters.push({term, visual, label, target: Number(label), digits: label.startsWith('0') ? label.length : 1, card: term.parentElement, started: false, frame: 0});
  });
  observer = new IntersectionObserver(changes => {
    changes.forEach(change => {
      if (!change.isIntersecting) return;
      const counter = counters.find(counter => counter.card === change.target);
      if (counter) play(counter);
    });
  }, {threshold: .3, rootMargin: '0px 0px -40px 0px'});
  counters.forEach(counter => {
    if (reduced.matches) { counter.started = true; finish(counter); }
    else observer.observe(counter.card);
  });
  reduced.addEventListener('change', () => {
    if (!reduced.matches) return;
    counters.forEach(counter => { counter.started = true; finish(counter); });
  });
  addEventListener('pagehide', () => counters.forEach(counter => {
    if (counter.started) finish(counter);
  }));
}
