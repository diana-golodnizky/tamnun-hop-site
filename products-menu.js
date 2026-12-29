// The header menus: products, projects, more information. Opening and closing them stays in app.js.
document.querySelectorAll('.mega-panel.pm').forEach(panel => {
  const wide = matchMedia('(min-width: 1101px)');
  const stage = panel.querySelector('.pm-stage');
  const all = panel.querySelector('.pm-all');
  const items = [...panel.querySelectorAll('.pm-item')];
  let shown = '', timer = 0;

  // Each photo fades in over the last one, inside one fixed frame.
  const photo = (src, position) => {
    if (!wide.matches || !src || src === shown) return;
    const first = !shown;
    shown = src;
    const image = new Image();
    image.alt = '';
    image.src = src;
    if (position) image.style.objectPosition = position;
    image.decode().catch(() => {}).then(() => {
      if (shown !== src) return;
      const old = [...stage.children];
      stage.append(image);
      if (first) image.style.transition = 'none';
      image.getBoundingClientRect();
      old.forEach(photo => { photo.className = 'was'; });
      image.className = 'on';
      setTimeout(() => { old.forEach(photo => photo.remove()); image.style.transition = ''; }, first ? 0 : 1000);
    });
  };

  items.forEach((item, i) => item.style.setProperty('--n', i));
  const clearModel = () => panel.querySelectorAll('.pm-sub a.on').forEach(link => link.classList.remove('on'));
  const pick = item => {
    items.forEach(other => {
      other.classList.toggle('on', other === item);
      other.querySelector('.pm-toggle')?.setAttribute('aria-expanded', String(other === item));
    });
    clearModel();
    if (!item) return;
    panel.style.setProperty('--at', items.indexOf(item));
    const cat = item.querySelector('.pm-cat');
    if (all) {
      if (cat.hasAttribute('href')) all.href = cat.getAttribute('href'); else all.removeAttribute('href');
      all.firstElementChild.textContent = item.dataset.all;
    }
    photo(item.dataset.photo, item.dataset.position);
  };

  items.forEach(item => {
    const row = item.querySelector('.pm-row');
    const choose = () => { if (!item.classList.contains('on')) pick(item); };
    // A short pause lets the pointer cross other names on its way to the models.
    row.addEventListener('pointerenter', event => {
      if (!wide.matches || event.pointerType === 'touch') return;
      clearTimeout(timer);
      timer = setTimeout(choose, 90);
    });
    row.addEventListener('pointerleave', () => clearTimeout(timer));
    item.addEventListener('focusin', event => {
      if (wide.matches && event.target.matches(':focus-visible')) choose();
    });
    // By touch, the first tap shows the models; the category page has its own link.
    let touch = false;
    row.addEventListener('pointerdown', event => { touch = event.pointerType === 'touch'; });
    row.addEventListener('click', event => {
      if (!item.querySelector('.pm-toggle')) return;
      const open = item.classList.contains('on');
      if (wide.matches && (!touch || open)) return;
      event.preventDefault();
      event.stopPropagation();
      pick(!wide.matches && open ? null : item);
    });
    item.querySelectorAll('[data-photo]').forEach(link => ['pointerenter', 'focus'].forEach(type => link.addEventListener(type, () => {
      if (!wide.matches) return;
      clearModel();
      link.classList.add('on');
      photo(link.dataset.photo);
    })));
  });

  new MutationObserver(() => {
    if (!panel.hidden) pick(wide.matches ? items.find(item => item.dataset.first) || items[0] : null);
  }).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
});

// On phones the lists open in the frame of the main menu, so they take its height.
const mainMenu = document.querySelector('#navigation');
if (mainMenu) new ResizeObserver(() => {
  if (mainMenu.offsetHeight) document.querySelector('#top').style.setProperty('--frame', mainMenu.getBoundingClientRect().height + 'px');
}).observe(mainMenu);
