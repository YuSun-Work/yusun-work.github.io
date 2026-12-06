(() => {
  const root = document.documentElement;
  const mast = document.querySelector('.mast');
  const nav = mast.querySelector('nav');
  const sections = Array.from(nav.querySelectorAll('a[href^="#"]'), link => ({
    link,
    section: document.getElementById(link.hash.slice(1))
  })).filter(item => item.section);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionOption = document.querySelector('.motion-option');
  const motionInput = motionOption.querySelector('input');
  const motionKey = 'profile-animate-navigation';

  let mastHeight = 0;
  let currentLink = nav.querySelector('[aria-current="page"]');
  let spyFrame = 0;
  let travelFrame = 0;

  function placeMarker() {
    if (!currentLink) {
      nav.style.removeProperty('--marker-width');
      return;
    }
    nav.style.setProperty('--marker-width', currentLink.offsetWidth + 'px');
    nav.style.setProperty('--marker-x', currentLink.offsetLeft + 'px');
    nav.style.setProperty('--marker-y', (currentLink.offsetTop + currentLink.offsetHeight + 3) + 'px');
  }

  function selectLink(link) {
    if (link === currentLink) return;
    if (currentLink) currentLink.removeAttribute('aria-current');
    if (link) link.setAttribute('aria-current', 'location');
    currentLink = link;
    placeMarker();
  }

  function readSection() {
    spyFrame = 0;
    if (!sections.length || travelFrame) return;
    const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= root.scrollHeight - 2;
    let link = null;
    for (const item of sections) {
      if (!atEnd && item.section.getBoundingClientRect().top > mastHeight + 24) break;
      link = item.link;
    }
    selectLink(link);
  }

  function scheduleRead() {
    if (!spyFrame && !travelFrame) spyFrame = requestAnimationFrame(readSection);
  }

  function measure() {
    mastHeight = mast.offsetHeight;
    root.style.setProperty('--mast-height', mastHeight + 'px');
    placeMarker();
    scheduleRead();
  }

  function cancelTravel() {
    if (!travelFrame) return;
    cancelAnimationFrame(travelFrame);
    travelFrame = 0;
    root.classList.remove('scrolling-to-section');
    scheduleRead();
  }

  function destination(target) {
    const top = window.scrollY + target.getBoundingClientRect().top - mastHeight - 8;
    return Math.max(0, Math.min(top, root.scrollHeight - root.clientHeight));
  }

  function land(target) {
    window.scrollTo(0, destination(target));
    const heading = target.querySelector('h1, h2, h3') || target;
    if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
    heading.focus({preventScroll: true});
    root.classList.remove('scrolling-to-section');
    travelFrame = 0;
    scheduleRead();
  }

  function followAnchor(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link || link.target || link.hasAttribute('download') || link.classList.contains('skip-link')) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;

    event.preventDefault();
    cancelTravel();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    if (nav.contains(link)) selectLink(link);
    else if (target.id === 'top' || target.id === 'about-me') selectLink(null);
    root.classList.add('scrolling-to-section');

    const from = window.scrollY;
    const distance = Math.abs(destination(target) - from);
    if (distance < 2 || (reducedMotion.matches && !motionInput.checked)) {
      land(target);
      return;
    }

    const duration = Math.min(1050, 480 + distance * 0.20);
    const start = performance.now();
    function step(now) {
      const progress = Math.min(1, (now - start) / duration);
      if (progress === 1) {
        land(target);
        return;
      }
      const eased = (1 - Math.cos(Math.PI * progress)) / 2;
      window.scrollTo(0, from + (destination(target) - from) * eased);
      travelFrame = requestAnimationFrame(step);
    }
    travelFrame = requestAnimationFrame(step);
  }

  function syncMotionOption() {
    motionOption.hidden = !reducedMotion.matches;
    cancelTravel();
  }

  try {
    motionInput.checked = localStorage.getItem(motionKey) === 'true';
  } catch { /* Storage can be unavailable in private browsing. */ }
  motionInput.addEventListener('change', () => {
    try { localStorage.setItem(motionKey, String(motionInput.checked)); } catch { /* Session only. */ }
  });
  syncMotionOption();
  if (reducedMotion.addEventListener) {
    reducedMotion.addEventListener('change', syncMotionOption);
  } else {
    reducedMotion.addListener(syncMotionOption);
  }

  document.addEventListener('click', followAnchor);
  window.addEventListener('wheel', cancelTravel, {passive: true});
  window.addEventListener('touchstart', cancelTravel, {passive: true});
  window.addEventListener('pointerdown', cancelTravel, {passive: true});
  window.addEventListener('keydown', cancelTravel);
  window.addEventListener('popstate', cancelTravel);
  window.addEventListener('pagehide', cancelTravel);
  window.addEventListener('pageshow', measure);
  if (sections.length) window.addEventListener('scroll', scheduleRead, {passive: true});
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure);
    observer.observe(mast);
    observer.observe(nav);
  } else {
    window.addEventListener('resize', measure);
  }
  measure();
})();
