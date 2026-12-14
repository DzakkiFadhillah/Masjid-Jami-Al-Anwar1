document.querySelectorAll('[data-hero-banner]').forEach((banner) => {
  const slides = [...banner.querySelectorAll('[data-hero-slide]')];
  if (slides.length < 2) return;

  const dots = [...banner.querySelectorAll('[data-hero-dot]')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const previous = banner.querySelector('[data-hero-previous]');
  const next = banner.querySelector('[data-hero-next]');
  let activeIndex = slides.findIndex((slide) => slide.classList.contains('is-active'));
  let timer;
  let hovered = banner.matches(':hover');
  let touchStartX = null;

  const showSlide = (index) => {
    activeIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const active = slideIndex === activeIndex;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
    });
    dots.forEach((dot, dotIndex) => {
      const active = dotIndex === activeIndex;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-pressed', String(active));
    });
  };

  const stopAutoplay = () => {
    window.clearInterval(timer);
    timer = undefined;
  };

  const startAutoplay = () => {
    stopAutoplay();
    if (reducedMotion.matches || hovered || document.hidden) return;
    timer = window.setInterval(() => showSlide(activeIndex + 1), 6000);
  };

  previous?.addEventListener('click', () => {
    showSlide(activeIndex - 1);
    startAutoplay();
  });
  next?.addEventListener('click', () => {
    showSlide(activeIndex + 1);
    startAutoplay();
  });
  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      showSlide(Number(dot.dataset.heroDot));
      startAutoplay();
    });
  });

  banner.addEventListener('mouseenter', () => {
    hovered = true;
    stopAutoplay();
  });
  banner.addEventListener('mouseleave', () => {
    hovered = false;
    startAutoplay();
  });
  banner.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showSlide(activeIndex - 1);
      startAutoplay();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      showSlide(activeIndex + 1);
      startAutoplay();
    }
  });
  banner.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') touchStartX = event.clientX;
  });
  banner.addEventListener('pointerup', (event) => {
    if (touchStartX === null) return;
    const distance = event.clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(distance) < 48) return;
    showSlide(activeIndex + (distance < 0 ? 1 : -1));
    startAutoplay();
  });
  banner.addEventListener('pointercancel', () => {
    touchStartX = null;
  });
  document.addEventListener('visibilitychange', startAutoplay);
  reducedMotion.addEventListener('change', startAutoplay);

  showSlide(activeIndex);
  startAutoplay();
});
