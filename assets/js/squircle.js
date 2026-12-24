/* Responsive Bezier squircles with a separate shadow wrapper. */
function getSquirclePath(width, height, radius, smoothing = 0.6) {
  const maxRadius = Math.min(width, height) / 2;
  const r = Math.min(radius, maxRadius);
  // A little deeper than the previous pass, while staying short of the first version.
  const p = Math.min(r * (1 + smoothing * 0.74), maxRadius);
  const c = p * 0.47;

  return `M ${p},0 L ${width - p},0 ` +
    `C ${width - p + c},0 ${width},${p - c} ${width},${p} ` +
    `L ${width},${height - p} ` +
    `C ${width},${height - p + c} ${width - p + c},${height} ${width - p},${height} ` +
    `L ${p},${height} ` +
    `C ${p - c},${height} 0,${height - p + c} 0,${height - p} ` +
    `L 0,${p} C 0,${p - c} ${p - c},0 ${p},0 Z`;
}

// Use the same simple 20px corner radius as the official YouTube thumbnail cards.
// Keep this observer inactive: native border-radius avoids clipping inner content.
const SELECTOR = '.kawaii-squircle-disabled';

const observed = new WeakSet();
const resizeObserver = new ResizeObserver(entries => {
  for (const entry of entries) {
    const el = entry.target;
    const rect = el.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    if (!width || !height) continue;

    const fallback = Math.min(28, Math.max(16, Math.min(width, height) * 0.09));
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

  // Keep the shadow outside the clipped shape so the silhouette stays soft.
  if (!el.parentElement?.classList.contains('apple-shadow-wrapper')) {
    const wrapper = document.createElement('div');
    wrapper.className = 'apple-shadow-wrapper';
    wrapper.style.cssText = 'display:block;width:100%;min-width:0;min-height:0;';
    el.parentNode.insertBefore(wrapper, el);
    wrapper.appendChild(el);
  }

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
