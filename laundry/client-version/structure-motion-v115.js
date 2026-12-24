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

