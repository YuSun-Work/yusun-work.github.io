(() => {
  const mast = document.querySelector('.mast');
  const sections = Array.from(mast.querySelectorAll('nav a[href^="#"]'), link => ({
    link,
    section: document.getElementById(link.hash.slice(1))
  })).filter(item => item.section);

  let mastHeight = 0;
  let currentLink = null;
  let frame = 0;

  function updateCurrentLink() {
    frame = 0;
    const readingLine = mastHeight + 24;
    let nextLink = null;
    for (const { link, section } of sections) {
      if (section.getBoundingClientRect().top > readingLine) break;
      nextLink = link;
    }
    // The final section may be shorter than the viewport.
    if (sections.length && window.scrollY > 0 &&
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      nextLink = sections[sections.length - 1].link;
    }
    if (nextLink === currentLink) return;
    if (currentLink) currentLink.removeAttribute('aria-current');
    if (nextLink) nextLink.setAttribute('aria-current', 'location');
    currentLink = nextLink;
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(updateCurrentLink);
  }

  function measureMast() {
    mastHeight = mast.offsetHeight;
    document.documentElement.style.setProperty('--mast-height', mastHeight + 'px');
    scheduleUpdate();
  }

  measureMast();
  if ('ResizeObserver' in window) {
    new ResizeObserver(measureMast).observe(mast);
  } else {
    window.addEventListener('resize', measureMast);
  }
  if (sections.length) {
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('pageshow', scheduleUpdate);
  }
})();
