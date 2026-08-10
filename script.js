document.documentElement.classList.add('js-ready');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealItems = document.querySelectorAll('[data-reveal]');

if (reduceMotion || !('IntersectionObserver' in window)) {
  revealItems.forEach((item) => item.classList.add('is-visible'));
} else {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  revealItems.forEach((item) => observer.observe(item));
}

document.querySelectorAll('[data-image-placeholder] img').forEach((image) => {
  image.addEventListener('error', () => {
    const wrapper = image.closest('[data-image-placeholder]');
    if (!wrapper) return;
    image.remove();
    wrapper.classList.add('image-missing');
    wrapper.textContent = wrapper.dataset.imagePlaceholder;
  });
});

// The CV lanes intentionally use the opposite portrait pairing from the hero.
const cvPortraits = document.querySelectorAll('.timeline-avatar');
if (cvPortraits.length >= 2) {
  const firstImage = cvPortraits[0].querySelector('img');
  const secondImage = cvPortraits[1].querySelector('img');
  const firstSrc = firstImage.getAttribute('src');
  const firstAlt = firstImage.getAttribute('alt');
  const firstName = cvPortraits[0].dataset.imagePlaceholder;
  firstImage.setAttribute('src', secondImage.getAttribute('src'));
  firstImage.setAttribute('alt', secondImage.getAttribute('alt'));
  cvPortraits[0].dataset.imagePlaceholder = cvPortraits[1].dataset.imagePlaceholder;
  secondImage.setAttribute('src', firstSrc);
  secondImage.setAttribute('alt', firstAlt);
  cvPortraits[1].dataset.imagePlaceholder = firstName;
}

const tandemTimelines = document.querySelector('.timelines');
const tandemPoints = document.querySelectorAll('.tandem-point');
const tandemConnector = document.querySelector('.cv-tandem-connector');
const tandemDesktop = window.matchMedia('(min-width: 1051px)');

const positionTandemConnector = () => {
  if (!tandemTimelines || !tandemConnector || tandemPoints.length !== 2 || !tandemDesktop.matches) {
    tandemTimelines?.classList.remove('tandem-connected');
    return;
  }

  const layoutBox = (element) => {
    let left = 0;
    let top = 0;
    let node = element;

    while (node && node !== tandemTimelines) {
      left += node.offsetLeft;
      top += node.offsetTop;
      node = node.offsetParent;
    }

    return { left, top, width: element.offsetWidth, height: element.offsetHeight };
  };

  const leftText = tandemPoints[0].querySelector('span:last-child');
  const rightText = tandemPoints[1].querySelector('span:last-child');
  const leftBox = layoutBox(leftText);
  const rightBox = layoutBox(rightText);
  const left = leftBox.left + leftBox.width + 10;
  const right = rightBox.left - 10;
  const top = ((leftBox.top + leftBox.height / 2) + (rightBox.top + rightBox.height / 2)) / 2;

  if (right <= left) {
    tandemTimelines.classList.remove('tandem-connected');
    return;
  }

  tandemTimelines.style.setProperty('--tandem-left', `${left}px`);
  tandemTimelines.style.setProperty('--tandem-top', `${top}px`);
  tandemTimelines.style.setProperty('--tandem-width', `${right - left}px`);
  tandemTimelines.classList.add('tandem-connected');
};

requestAnimationFrame(positionTandemConnector);
window.addEventListener('load', positionTandemConnector);
window.addEventListener('resize', positionTandemConnector, { passive: true });
tandemDesktop.addEventListener('change', positionTandemConnector);

if ('ResizeObserver' in window && tandemTimelines) {
  const tandemResizeObserver = new ResizeObserver(positionTandemConnector);
  tandemResizeObserver.observe(tandemTimelines);
  tandemPoints.forEach((point) => tandemResizeObserver.observe(point));
}

const progress = document.querySelector('.scroll-progress');
const updateProgress = () => {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${scrollable > 0 ? window.scrollY / scrollable : 0})`;
};
updateProgress();
window.addEventListener('scroll', updateProgress, { passive: true });

const toggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.site-nav');
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!open));
  nav.classList.toggle('is-open', !open);
});
nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  toggle.setAttribute('aria-expanded', 'false');
  nav.classList.remove('is-open');
}));
