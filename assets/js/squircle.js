/* Figma-style continuous corners powered by figma-squircle. */
import { getSvgPath } from 'https://esm.sh/figma-squircle@1.1.0';

const SELECTOR = [
  '.calendar-wrap', '.details', '.anniversary-section', '.notes-panel',
  '.video-hero', '.daily-pick-section', '.video-tools',
  '.recommend-section', '.channel-section', '.daily-pick-feature',
  '.official-video-card', '.recommend-card', '.channel-card'
].join(',');

const observed = new WeakSet();
const resizeObserver = new ResizeObserver(entries => {
  for (const entry of entries) applySquircle(entry.target, entry.contentRect);
});

function applySquircle(element, rect) {
  const width = Math.round(rect.width);
  const height = Math.round(rect.height);
  if (!width || !height) return;

  // Larger surfaces receive a deeper radius; compact cards scale proportionally.
  const cornerRadius = Math.max(12, Math.min(56, Math.round(Math.min(width, height) * 0.16)));
  try {
    const path = getSvgPath({
      width,
      height,
      cornerRadius,
      cornerSmoothing: 0.6,
      preserveSmoothing: true
    });
    element.style.clipPath = `path("${path}")`;
    element.classList.add('figma-squircle');
    element.dataset.squircleRadius = String(cornerRadius);
  } catch (error) {
    // Keep the CSS border-radius fallback if a shape cannot be generated.
    element.style.clipPath = '';
    element.classList.remove('figma-squircle');
    console.warn('KAWAII DAYS: squircle path generation failed.', error);
  }
}

function observeElement(element) {
  if (observed.has(element)) return;
  observed.add(element);
  resizeObserver.observe(element);
}

function scan(root = document) {
  if (root instanceof Element && root.matches(SELECTOR)) observeElement(root);
  root.querySelectorAll?.(SELECTOR).forEach(observeElement);
}

scan();
const mutationObserver = new MutationObserver(records => {
  for (const record of records) {
    for (const node of record.addedNodes) {
      if (node instanceof Element) scan(node);
    }
  }
});
mutationObserver.observe(document.documentElement, { childList: true, subtree: true });
window.addEventListener('resize', () => scan(), { passive: true });
