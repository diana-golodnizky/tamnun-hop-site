const stage = document.querySelector('.hero-scroll-stage');
const scene = stage?.querySelector('.hero-scene');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
if (stage && scene) {
  let frame = 0;
  let stageTop = 0;
  let travel = 1;
  let stageEnd = 0;
  let width = innerWidth;
  const clamp = value => Math.max(0, Math.min(1, value));
  const draw = () => {
    frame = 0;
    const progress = reducedMotion.matches ? 0 : clamp((scrollY - stageTop) / travel);
    const distance = width * (width <= 700 ? .56 : .68) * progress;
    stage.style.setProperty('--hero-right', `${distance}px`);
    stage.style.setProperty('--hero-left', `${-distance}px`);
    stage.style.setProperty('--hero-context-right', `${distance * .55}px`);
    stage.style.setProperty('--hero-context-left', `${-distance * .55}px`);
    stage.style.setProperty('--hero-cue-opacity', String(1 - clamp(progress * 5)));
    const onStage = scrollY < stageEnd - 100;
    document.body.classList.toggle('hero-on-stage', onStage);
  };
  const requestDraw = () => { if (!frame) frame = requestAnimationFrame(draw); };
  const measure = () => {
    stageTop = stage.getBoundingClientRect().top + scrollY;
    width = innerWidth;
    travel = Math.max(1, stage.offsetHeight - scene.offsetHeight);
    stageEnd = stageTop + stage.offsetHeight;
    requestDraw();
  };
  addEventListener('scroll', requestDraw, { passive: true });
  addEventListener('resize', measure, { passive: true });
  addEventListener('pageshow', measure);
  reducedMotion.addEventListener('change', measure);
  document.fonts.ready.then(measure);
  document.querySelectorAll('a[href="#top"]:not(.back-top)').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    });
  });
  measure();
  startHeroFilm(scene, reducedMotion);
}

function startHeroFilm(scene, reducedMotion) {
  const video = scene.querySelector('#hero-video');
  const button = scene.querySelector('.hero-film-pause');
  if (!video || !button) return;
  // Phones get their own upright cut; preload is off, so the wide film is never fetched there.
  if (video.dataset.phoneSrc && matchMedia('(max-width: 700px)').matches) video.src = video.dataset.phoneSrc;
  let pausedByUser = Boolean(navigator.connection?.saveData) || reducedMotion.matches;
  let visible = !('IntersectionObserver' in window);
  const showState = () => {
    button.hidden = Boolean(video.error);
    button.classList.toggle('is-paused', video.paused);
    button.setAttribute('aria-label', video.paused ? 'הפעלת הסרטון' : 'השהיית הסרטון');
  };
  const sync = () => {
    if (video.error) return;
    if (!visible || document.hidden || pausedByUser || document.documentElement.classList.contains('intro-pending')) {
      video.pause();
    } else if (video.paused) {
      video.play().catch(error => {
        if (error.name === 'NotAllowedError') pausedByUser = true;
        showState();
      });
    }
    showState();
  };
  video.addEventListener('playing', () => video.classList.add('has-frame'));
  video.addEventListener('error', () => {
    video.classList.remove('has-frame');
    showState();
  });
  video.addEventListener('play', showState);
  video.addEventListener('pause', showState);
  button.addEventListener('click', () => {
    pausedByUser = !video.paused;
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('site:intro-complete', sync);
  addEventListener('pageshow', sync);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) pausedByUser = true;
    sync();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(scene);
  }
  sync();
}
