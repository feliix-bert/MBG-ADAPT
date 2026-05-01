// ============================
// INIT
// ============================
document.addEventListener('DOMContentLoaded', () => {
  renderBahanTable();
  initDashboardCharts();
  initIngredientChips();
  renderPriceInputs();
  bindMicroInteractions(document);

  // Staggered card entrance
  const cards = document.querySelectorAll('#page-dashboard .card, #page-dashboard .grid-4 > div');
  if(window.gsap) {
    gsap.fromTo(cards,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, stagger: 0.05, duration: 0.45, ease: 'power2.out', clearProps: 'transform' }
    );
    gsap.fromTo('#sidebar .nav-item',
      { x: -10, opacity: 0 },
      { x: 0, opacity: 1, stagger: 0.04, duration: 0.35, ease: 'power2.out' }
    );
  } else {
    cards.forEach((el, i) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(14px)';
      setTimeout(() => {
        el.style.transition = 'all 0.4s ease';
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      }, i * 55);
    });
  }

  // Progress bar entrance animation
  setTimeout(() => {
    document.querySelectorAll('.progress-bar-fill').forEach(bar => {
      const w = bar.style.width;
      bar.style.width = '0%';
      setTimeout(() => {
        bar.style.transition = 'width 0.8s ease';
        bar.style.width = w;
      }, 100);
    });
  }, 200);
});

window.addEventListener('resize', () => {
  resizeVisibleCharts();
  if (window.innerWidth > 768) {
    closeSidebar();
  }
});

window.addEventListener('orientationchange', () => {
  resizeVisibleCharts();
  if (window.innerWidth > 768) {
    closeSidebar();
  }
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeSidebar();
});
