const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Give every action the same centered icon cell, including dynamically built cards.
document.querySelectorAll('.btn > svg.icon, .extra-order > svg.icon').forEach(icon => {
 const cell = document.createElement('span');
 cell.className = 'cta-arrow';
 cell.setAttribute('aria-hidden', 'true');
 icon.before(cell);
 cell.append(icon);
});

// Keep the original six client marks accessible; the duplicate is visual only.
const logoGrid = document.querySelector('.partner-grid');
if (logoGrid) {
 const marquee = document.createElement('div');
 marquee.className = 'partner-marquee';
 marquee.setAttribute('role', 'region');
 marquee.setAttribute('aria-label', 'החברות שבחרו בתמנון הופ');
 const belt = document.createElement('div');
 belt.className = 'partner-belt';
 logoGrid.before(marquee);
 marquee.append(belt);
 belt.append(logoGrid);
 const duplicate = logoGrid.cloneNode(true);
 duplicate.setAttribute('aria-hidden', 'true');
 duplicate.querySelectorAll('img').forEach(image => { image.alt = ''; image.loading = 'eager'; });
 belt.append(duplicate);
 const sync = () => {
  const paused = reducedMotion.matches || document.body.classList.contains('motion-paused');
  marquee.classList.toggle('is-paused', paused);
 };
 document.addEventListener('laundry-motion-change', sync);
 reducedMotion.addEventListener('change', sync);
 document.addEventListener('visibilitychange', () => {
  belt.style.animationPlayState = document.hidden ? 'paused' : '';
 });
 new IntersectionObserver(entries => {
  belt.style.animationPlayState = entries[0].isIntersecting ? '' : 'paused';
 }).observe(marquee);
 sync();
}

// Reveal once, with a restrained stagger; all content stays visible without JS.
const targets = document.querySelectorAll('.reason, .company-film, .extra-product, .faq-item');
if (!reducedMotion.matches && !document.body.classList.contains('motion-paused')) {
 const reveal = new IntersectionObserver(entries => {
  entries.forEach(entry => {
   if (!entry.isIntersecting) return;
   entry.target.removeAttribute('data-pending');
   reveal.unobserve(entry.target);
  });
 }, {threshold:.08, rootMargin:'0px 0px 24px 0px'});
 targets.forEach((element, index) => {
  element.classList.add('boa-reveal');
  element.style.setProperty('--reveal-delay', `${index % 3 * 65}ms`);
  element.setAttribute('data-pending', '');
  reveal.observe(element);
 });
 const showEverything = () => {
  if (reducedMotion.matches || document.body.classList.contains('motion-paused')) {
   targets.forEach(element => element.removeAttribute('data-pending'));
   reveal.disconnect();
  }
 };
 document.addEventListener('laundry-motion-change', showEverything);
 reducedMotion.addEventListener('change', showEverything);
}
