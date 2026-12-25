// KAWAII DAYS 헤더 높이 동기화 + 생일 카드 새 탭 열기 v2
(() => {
  const syncHeaderHeight = () => {
    const header = document.querySelector('header.top');
    if (!header) return;
    let bottom = header.getBoundingClientRect().bottom;
    header.querySelectorAll('*').forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.height > 0 && rect.bottom > bottom) bottom = rect.bottom;
    });
    if (bottom > 0) {
      document.documentElement.style.setProperty('--header-h', Math.ceil(bottom) + 'px');
    }
  };

  syncHeaderHeight();
  window.addEventListener('resize', syncHeaderHeight);
  window.addEventListener('orientationchange', syncHeaderHeight);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncHeaderHeight);
  }
  setTimeout(syncHeaderHeight, 100);
  setTimeout(syncHeaderHeight, 500);
  const header = document.querySelector('header.top');
  if (header && 'ResizeObserver' in window) {
    new ResizeObserver(syncHeaderHeight).observe(header);
  }

  const markCards = () => {
    document.querySelectorAll('a.anniversary-card').forEach((card) => {
      card.target = '_blank';
      card.rel = 'noopener';
    });
  };
  markCards();
  const list = document.getElementById('anniversaries');
  if (list) {
    new MutationObserver(markCards).observe(list, { childList: true });
  }
})();
