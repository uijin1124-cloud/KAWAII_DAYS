/* Custom Bezier squircle corners for spacious hero panels only. */
function getSquirclePath(width, height, radius, smoothing = 0.6) {
  const maxRadius = Math.min(width, height) / 2;
  const r = Math.min(radius, maxRadius);
  // Midpoint between the original deeper curve and the softened adjustment.
  const p = Math.min(r * (1 + smoothing * 0.675), maxRadius);
  const c = p * 0.44;

  return `M ${p},0 L ${width - p},0 ` +
    `C ${width - p + c},0 ${width},${p - c} ${width},${p} ` +
    `L ${width},${height - p} ` +
    `C ${width},${height - p + c} ${width - p + c},${height} ${width - p},${height} ` +
    `L ${p},${height} ` +
    `C ${p - c},${height} 0,${height - p + c} 0,${height - p} ` +
    `L 0,${p} C 0,${p - c} ${p - c},0 ${p},0 Z`;
}

const SELECTOR = [
  '.video-hero', '.daily-pick-section'
].join(',');

const observed = new WeakSet();
const resizeObserver = new ResizeObserver(entries => {
  for (const entry of entries) {
    const el = entry.target;
    const rect = el.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    if (!width || !height) continue;

    const fallback = Math.min(45, Math.max(12, Math.min(width, height) * 0.13));
    const radius = Number.parseFloat(el.dataset.radius) || fallback;
    const smoothing = Number.parseFloat(el.dataset.smoothing) || 0.6;
    const path = getSquirclePath(width, height, radius, smoothing);

    el.style.clipPath = `path('${path}')`;
    el.classList.add('squircle-card');
  }
});

function observe(el) {
  if (observed.has(el)) return;
  observed.add(el);
  if (!el.dataset.smoothing) el.dataset.smoothing = '0.6';
  resizeObserver.observe(el);
}

function scan(root = document) {
  if (root instanceof Element && root.matches(SELECTOR)) observe(root);
  root.querySelectorAll?.(SELECTOR).forEach(observe);
}

function initSquircles() {
  scan();
  const mutationObserver = new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node instanceof Element) scan(node);
      }
    }
  });
  mutationObserver.observe(document.documentElement, { childList: true, subtree: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSquircles, { once: true });
} else {
  initSquircles();
}
