const portfolio = document.querySelector('#portfolio');
const currentPage = document.querySelector('#currentPage');
const progressBar = document.querySelector('#progressBar');
const backToTop = document.querySelector('#backToTop');
const PDF_PAGES = 52;
const INSERT_AFTER = 14;
const VIDEO_AFTER = 48;
const PAGE_HEIGHTS = [
  1080, 1080, 1080, 1080, 1131, 1573, 1080, 633, 1080, 633, 1200, 1080,
  1259, 1929, 1419, 1160, 1160, 948, 1080, 1080, 671, 1080, 882, 888,
  1317, 1080, 777, 777, 898, 992, 898, 1821, 1080, 671, 1080, 921, 1080,
  2123, 1080, 1080, 720, 720, 1622, 1080, 692, 900, 890, 1270, 1080, 865,
  1080, 2035,
];

function pageImage(number) {
  const section = document.createElement('section');
  section.className = 'portfolio-page';
  section.id = `pdf-page-${number}`;
  section.dataset.viewerPage = number
    + (number > INSERT_AFTER ? 1 : 0)
    + (number > VIDEO_AFTER ? 1 : 0);
  section.dataset.pdfPage = number;

  const img = document.createElement('img');
  const padded = String(number).padStart(2, '0');
  img.src = `./pages/page-${padded}.jpg`;
  img.alt = `颜子奇 2026 作品集 - 第 ${number} 页`;
  img.width = 1920;
  img.height = PAGE_HEIGHTS[number - 1];
  img.decoding = 'async';
  img.loading = number <= 2 ? 'eager' : 'lazy';
  if (number === 1) img.fetchPriority = 'high';
  section.appendChild(img);
  return section;
}

function portfolioVideoPage() {
  const section = document.createElement('section');
  section.className = 'portfolio-video-page';
  section.id = 'portfolio-video-48-49';
  section.dataset.viewerPage = VIDEO_AFTER + 2;
  section.setAttribute('aria-label', '作品集演示视频');

  const video = document.createElement('video');
  video.src = './media/portfolio-video-48-49.mp4';
  video.width = 1920;
  video.height = 1080;
  video.autoplay = true;
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.setAttribute('aria-label', '作品集交互演示');
  section.appendChild(video);
  return section;
}

function interactivePage() {
  const section = document.createElement('section');
  section.className = 'interactive-page';
  section.id = 'interactive-diagnostics';
  section.dataset.viewerPage = INSERT_AFTER + 1;
  section.setAttribute('aria-label', '可交互的 Velotric 车辆诊断系统');
  section.innerHTML = `
    <div class="interactive-scale">
      <iframe src="./diagnostics/index.html" title="Velotric Discover 2 可交互诊断系统" loading="lazy"></iframe>
    </div>
    <button class="prototype-gate" type="button" aria-label="进入交互模式">
      <span><b>↗</b>点击进入交互模式</span>
    </button>
    <div class="prototype-controls">
      <button class="prototype-exit" type="button">退出交互 Esc</button>
      <a href="./diagnostics/index.html" target="_blank" rel="noopener">独立打开 ↗</a>
    </div>`;
  return section;
}

for (let page = 1; page <= PDF_PAGES; page += 1) {
  portfolio.appendChild(pageImage(page));
  if (page === INSERT_AFTER) portfolio.appendChild(interactivePage());
  if (page === VIDEO_AFTER) portfolio.appendChild(portfolioVideoPage());
}

const portfolioVideo = document.querySelector('.portfolio-video-page video');
const videoObserver = new IntersectionObserver(entries => {
  const entry = entries[0];
  if (entry.isIntersecting) {
    portfolioVideo.play().catch(() => {});
  } else {
    portfolioVideo.pause();
  }
}, { threshold: 0.15 });
videoObserver.observe(portfolioVideo);

const interactive = document.querySelector('.interactive-page');
const prototypeScale = interactive.querySelector('.interactive-scale');
const prototypeFrame = interactive.querySelector('iframe');
const gate = interactive.querySelector('.prototype-gate');
const exitButton = interactive.querySelector('.prototype-exit');
// The embedded diagnostic view keeps its 1920px design width while its
// content height remains natural. 1138px is the measured initial height;
// ResizeObserver updates it if the prototype grows later.
let prototypeHeight = 1138;

function updatePrototypeScale() {
  const bounds = interactive.getBoundingClientRect();
  const scale = bounds.width / 1920;

  prototypeScale.style.setProperty('--prototype-scale', scale);
  prototypeScale.style.setProperty('--prototype-height', `${prototypeHeight}px`);
  prototypeScale.style.setProperty('--prototype-left', '0px');
  prototypeScale.style.setProperty('--prototype-top', '0px');
  interactive.style.height = `${prototypeHeight * scale}px`;
}

function syncPrototypeHeight() {
  try {
    const frameDocument = prototypeFrame.contentDocument;
    if (!frameDocument) return;

    const measuredHeight = Math.max(
      frameDocument.documentElement?.scrollHeight || 0,
      frameDocument.body?.scrollHeight || 0,
      prototypeHeight,
    );

    if (Math.abs(measuredHeight - prototypeHeight) < 1) return;
    prototypeHeight = measuredHeight;
    updatePrototypeScale();
  } catch {
    // The bundled prototype is same-origin; keep the measured fallback if unavailable.
  }
}

function deactivatePrototype() {
  interactive.classList.remove('is-active');
  gate.focus({ preventScroll: true });
}

gate.addEventListener('click', () => interactive.classList.add('is-active'));
exitButton.addEventListener('click', deactivatePrototype);
window.addEventListener('keydown', event => {
  if (event.key === 'Escape' && interactive.classList.contains('is-active')) deactivatePrototype();
});
new ResizeObserver(updatePrototypeScale).observe(interactive);
prototypeFrame.addEventListener('load', () => {
  syncPrototypeHeight();
  try {
    const frameRoot = prototypeFrame.contentDocument?.documentElement;
    if (frameRoot) new ResizeObserver(syncPrototypeHeight).observe(frameRoot);
  } catch {
    // Keep the measured fallback height.
  }
});
updatePrototypeScale();
setTimeout(syncPrototypeHeight, 0);

const sections = [...document.querySelectorAll('[data-viewer-page]')];
const pageObserver = new IntersectionObserver(entries => {
  const visible = entries
    .filter(entry => entry.isIntersecting)
    .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  if (!visible) return;
  currentPage.textContent = String(visible.target.dataset.viewerPage).padStart(2, '0');
}, { threshold: [0.2, 0.45, 0.7] });
sections.forEach(section => pageObserver.observe(section));

function updateScrollUI() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const ratio = max > 0 ? scrollY / max : 0;
  progressBar.style.width = `${Math.min(100, ratio * 100)}%`;
  backToTop.classList.toggle('is-visible', scrollY > innerHeight * 1.5);
}

addEventListener('scroll', updateScrollUI, { passive: true });
backToTop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
updateScrollUI();

if (location.hash) {
  const target = document.querySelector(location.hash);
  if (target) setTimeout(() => target.scrollIntoView({ block: 'start' }), 250);
}
