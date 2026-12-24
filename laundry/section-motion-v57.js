import './boa-motion.js?v=57';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const headings = [...document.querySelectorAll('main h1,main h2,#order-form-title')];
const stopped = () => reduced.matches || document.body.classList.contains('motion-paused');

// Wrap text nodes only: keep the original heading semantics, words, spans and brs.
headings.forEach(heading => {
  const walker = document.createTreeWalker(heading,NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  let wordIndex = 0;
  nodes.forEach(node => {
    const fragment = document.createDocumentFragment();
    node.textContent.split(/(\s+)/).forEach(token => {
      if (!token) return;
      if (/^\s+$/.test(token)) { fragment.append(document.createTextNode(token)); return; }
      const word = document.createElement('span');
      word.className = 'signal-word';
      word.textContent = token;
      word.style.setProperty('--signal-delay',`${wordIndex++ * 75}ms`);
      fragment.append(word);
    });
    node.replaceWith(fragment);
  });
});

if (!stopped() && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('signal-visible');
      observer.unobserve(entry.target);
    });
  },{threshold:.25,rootMargin:'0px 0px -24px 0px'});
  headings.forEach(heading => { heading.classList.add('signal-ready'); observer.observe(heading); });
  const showAll = () => {
    if (!stopped()) return;
    headings.forEach(heading => heading.classList.add('signal-visible'));
    observer.disconnect();
  };
  document.addEventListener('laundry-motion-change',showAll);
  reduced.addEventListener('change',showAll);
}
