const productCards = [...document.querySelectorAll('#mega-products .restored-product-card')];
const hoverPointer = matchMedia('(min-width: 1101px) and (hover: hover) and (pointer: fine)');
const closeCards = [];

productCards.forEach((card, index) => {
  const image = card.querySelector(':scope > img');
  const defaultImage = image?.getAttribute('src');
  const defaultPosition = image ? getComputedStyle(image).objectPosition : '50% 50%';
  let requestedImage = defaultImage;
  let requestedPosition = defaultPosition;
  const decodedImages = new Map();
  const showImage = (src, position = defaultPosition) => {
    requestedPosition = position;
    if (image && image.getAttribute('src') === src) image.style.objectPosition = position;
    if (!image || !src || requestedImage === src) return;
    requestedImage = src;
    if (!decodedImages.has(src)) {
      const preload = new Image();
      preload.src = src;
      decodedImages.set(src, preload.decode());
    }
    decodedImages.get(src).then(() => {
      if (requestedImage === src) {
        image.src = src;
        image.style.objectPosition = requestedPosition;
      }
    }).catch(() => { decodedImages.delete(src); });
  };
  card.querySelectorAll('[data-menu-image]').forEach(link => {
    link.addEventListener('pointerenter', () => showImage(link.dataset.menuImage, link.dataset.menuPosition || defaultPosition));
    link.addEventListener('focus', () => showImage(link.dataset.menuImage, link.dataset.menuPosition || defaultPosition));
  });
  card.addEventListener('pointerleave', () => {
    if (!card.contains(document.activeElement)) showImage(defaultImage);
  });
  card.addEventListener('focusout', event => {
    if (!card.contains(event.relatedTarget)) showImage(defaultImage);
  });
  const copy = card.querySelector('.restored-product-copy');
  const list = copy?.querySelector(':scope > ul');
  const title = copy?.querySelector('.official-group-title');
  if (!list || !title) return;
  list.id = `product-submenu-${index}`;
  list.hidden = true;
  const heading = document.createElement('div');
  heading.className = 'product-category-heading';
  title.before(heading);
  heading.append(title);
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'product-submenu-toggle';
  toggle.setAttribute('aria-label', `דגמים ופתרונות בקטגוריית ${title.textContent.trim()}`);
  toggle.setAttribute('aria-controls', list.id);
  toggle.setAttribute('aria-expanded', 'false');
  toggle.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m6 8 4 4 4-4"/></svg>';
  heading.append(toggle);
  const setOpen = open => {
    // Lists expand inside their category; the menu panel owns scrolling.
    list.hidden = !open;
    card.classList.toggle('is-submenu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  closeCards.push(() => setOpen(false));
  card.addEventListener('pointerenter', event => {
    // Directly entering the toggle leaves opening to its click; otherwise hover
    // would open it just before that first click immediately closed it again.
    if (hoverPointer.matches && event.pointerType !== 'touch' && !toggle.contains(document.elementFromPoint(event.clientX,event.clientY))) setOpen(true);
  });
  card.addEventListener('pointerleave', event => {
    if (hoverPointer.matches && event.pointerType !== 'touch' && !card.querySelector(':focus-visible')) setOpen(false);
  });
  card.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible')) setOpen(true);
  });
  card.addEventListener('focusout', event => {
    if (!card.contains(event.relatedTarget)) setOpen(false);
  });
  toggle.addEventListener('click', () => setOpen(list.hidden));
  card.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || list.hidden) return;
    event.preventDefault();
    event.stopPropagation();
    toggle.focus();
    setOpen(false);
  });
});

const productsPanel = document.querySelector('#mega-products');
if (productsPanel) new MutationObserver(() => {
  if (productsPanel.hidden) closeCards.forEach(close => close());
}).observe(productsPanel, { attributes: true, attributeFilter: ['hidden'] });
