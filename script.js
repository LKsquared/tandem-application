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

const tandemTimelines = document.querySelector('.timelines');
const tandemPoints = document.querySelectorAll('.tandem-point');
const tandemConnector = document.querySelector('.cv-tandem-connector');
const tandemDesktop = window.matchMedia('(min-width: 1051px)');

const positionTandemConnector = () => {
  if (!tandemTimelines || !tandemConnector || tandemPoints.length !== 2) {
    tandemTimelines?.classList.remove('tandem-connected');
    return;
  }

  if (!tandemDesktop.matches) {
    tandemPoints.forEach((point) => point.style.removeProperty('margin-top'));
    tandemTimelines.classList.remove('tandem-connected');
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

  const naturalPointTops = Array.from(tandemPoints, (point) => {
    const previousBullet = point.previousElementSibling;
    const previousBox = layoutBox(previousBullet);
    const listGap = Number.parseFloat(getComputedStyle(point.parentElement).rowGap) || 0;
    return previousBox.top + previousBox.height + listGap;
  });
  const sharedPointTop = Math.max(...naturalPointTops);

  tandemPoints.forEach((point, index) => {
    const requiredMargin = Math.max(0, sharedPointTop - naturalPointTops[index]);
    const nextMargin = `${requiredMargin}px`;
    if (point.style.marginTop !== nextMargin) point.style.marginTop = nextMargin;
  });

  const leftText = tandemPoints[0].querySelector('span:last-child');
  const rightText = tandemPoints[1].querySelector('span:last-child');
  const timelinesRect = tandemTimelines.getBoundingClientRect();
  const leftBox = leftText.getBoundingClientRect();
  const rightBox = rightText.getBoundingClientRect();
  const leftPointBox = tandemPoints[0].getBoundingClientRect();
  const rightPointBox = tandemPoints[1].getBoundingClientRect();
  const leftLineHeight = Number.parseFloat(getComputedStyle(tandemPoints[0]).lineHeight);
  const rightLineHeight = Number.parseFloat(getComputedStyle(tandemPoints[1]).lineHeight);
  const left = leftBox.right - timelinesRect.left + 10;
  const right = rightBox.left - timelinesRect.left - 10;
  const leftLineCenter = leftPointBox.top - timelinesRect.top + leftLineHeight / 2;
  const rightLineCenter = rightPointBox.top - timelinesRect.top + rightLineHeight / 2;
  const top = (leftLineCenter + rightLineCenter) / 2;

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
document.fonts?.ready.then(positionTandemConnector);

document.querySelectorAll('.timeline[data-reveal]').forEach((timeline) => {
  timeline.addEventListener('transitionend', (event) => {
    if (event.target === timeline) positionTandemConnector();
  });
});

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
