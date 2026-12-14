const navToggle = document.querySelector('[data-nav-toggle]');
const navigation = document.querySelector('[data-nav]');

document.querySelectorAll('[data-password-toggle]').forEach((toggle) => {
  const password = document.getElementById(toggle.getAttribute('aria-controls'));
  if (!password) return;
  toggle.addEventListener('click', () => {
    const reveal = password.type === 'password';
    password.type = reveal ? 'text' : 'password';
    toggle.textContent = reveal ? 'Sembunyikan' : 'Tampilkan';
    toggle.setAttribute('aria-label', reveal ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
    toggle.setAttribute('aria-pressed', String(reveal));
  });
});

if (navToggle && navigation) {
  const setNavigationOpen = (open) => {
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Tutup navigasi' : 'Buka navigasi');
    navigation.classList.toggle('is-open', open);
  };

  navToggle.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    setNavigationOpen(!expanded);
  });

  navigation.addEventListener('click', (event) => {
    if (event.target.closest('a')) setNavigationOpen(false);
  });

  document.addEventListener('click', (event) => {
    if (navToggle.getAttribute('aria-expanded') !== 'true'
      || navigation.contains(event.target)
      || navToggle.contains(event.target)) return;
    setNavigationOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || navToggle.getAttribute('aria-expanded') !== 'true') return;
    setNavigationOpen(false);
    navToggle.focus();
  });

  const desktopNavigation = window.matchMedia('(min-width: 1020px)');
  desktopNavigation.addEventListener('change', (event) => {
    if (event.matches) setNavigationOpen(false);
  });
}

document.querySelectorAll('[data-countdown]').forEach((clock) => {
  const target = new Date(clock.dataset.nextAt).getTime();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const update = () => {
    const remaining = Math.max(0, target - Date.now());
    const hours = String(Math.floor(remaining / 3600000)).padStart(2, '0');
    const minutes = String(Math.floor((remaining % 3600000) / 60000)).padStart(2, '0');
    const seconds = String(Math.floor((remaining % 60000) / 1000)).padStart(2, '0');
    const nextText = remaining ? `${hours}:${minutes}:${seconds}` : 'Waktu sholat telah tiba';
    if (clock.textContent === nextText) return;
    clock.textContent = nextText;
    if (!reducedMotion.matches && typeof clock.animate === 'function') {
      clock.animate([
        { opacity: 0.55, transform: 'scale(0.98)' },
        { opacity: 1, transform: 'scale(1)' },
      ], { duration: 180, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
  };
  update();
  window.setInterval(update, 1000);
});

const prayerRows = [...document.querySelectorAll('[data-prayer-row]')];
if (prayerRows.length) {
  const updateCurrentPrayer = () => {
    const now = Date.now();
    const eligible = prayerRows.filter((row) => row.dataset.prayerName !== 'Terbit'
      && new Date(row.dataset.prayerAt).getTime() <= now);
    const activeRow = eligible[eligible.length - 1]
      || prayerRows.filter((row) => row.dataset.prayerName !== 'Terbit').at(-1);
    prayerRows.forEach((row) => {
      const active = row === activeRow;
      row.classList.toggle('is-current', active);
      if (active) row.setAttribute('aria-current', 'true');
      else row.removeAttribute('aria-current');
    });
  };
  updateCurrentPrayer();
  window.setInterval(updateCurrentPrayer, 60000);
}

const lightbox = document.querySelector('[data-lightbox-modal]');
const lightboxImage = document.querySelector('[data-lightbox-image]');
if (lightbox && lightboxImage) {
  const closeButton = lightbox.querySelector('[data-lightbox-close]');
  const previousButton = lightbox.querySelector('[data-lightbox-previous]');
  const nextButton = lightbox.querySelector('[data-lightbox-next]');
  const galleryItems = [...document.querySelectorAll('[data-lightbox]')];
  let activeImageIndex = -1;
  let returnFocusTo = null;
  let swipeStartX = null;

  const showImage = (index, animateFromThumbnail = false) => {
    activeImageIndex = (index + galleryItems.length) % galleryItems.length;
    const button = galleryItems[activeImageIndex];
    const sourceImage = button.querySelector('img');
    lightboxImage.alt = button.dataset.lightboxAlt || '';
    lightboxImage.src = button.dataset.lightbox;
    if (!animateFromThumbnail || !sourceImage) return;

    const animate = () => {
      const sourceRect = sourceImage.getBoundingClientRect();
      const targetRect = lightboxImage.getBoundingClientRect();
      if (!sourceRect.width || !sourceRect.height || !targetRect.width || !targetRect.height) return;
      const offsetX = sourceRect.left + sourceRect.width / 2 - targetRect.left - targetRect.width / 2;
      const offsetY = sourceRect.top + sourceRect.height / 2 - targetRect.top - targetRect.height / 2;
      lightboxImage.style.transition = 'none';
      lightboxImage.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${sourceRect.width / targetRect.width}, ${sourceRect.height / targetRect.height})`;
      lightboxImage.style.opacity = '.65';
      requestAnimationFrame(() => {
        lightboxImage.style.transition = '';
        lightboxImage.style.transform = '';
        lightboxImage.style.opacity = '';
      });
    };

    if (lightboxImage.complete && lightboxImage.naturalWidth) animate();
    else lightboxImage.addEventListener('load', animate, { once: true });
  };

  const close = () => {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('has-lightbox');
    lightboxImage.removeAttribute('src');
    lightboxImage.style.removeProperty('transform');
    lightboxImage.style.removeProperty('opacity');
    lightboxImage.style.removeProperty('transition');
    returnFocusTo?.focus();
  };
  const open = (button) => {
    activeImageIndex = galleryItems.indexOf(button);
    returnFocusTo = button;
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('has-lightbox');
    showImage(activeImageIndex, true);
    closeButton.focus();
  };

  galleryItems.forEach((button) => {
    button.addEventListener('click', () => {
      open(button);
    });
  });
  closeButton.addEventListener('click', close);
  previousButton?.addEventListener('click', () => showImage(activeImageIndex - 1));
  nextButton?.addEventListener('click', () => showImage(activeImageIndex + 1));
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) close();
  });
  lightboxImage.addEventListener('pointerdown', (event) => {
    swipeStartX = event.clientX;
  });
  lightboxImage.addEventListener('pointerup', (event) => {
    if (swipeStartX === null) return;
    const distance = event.clientX - swipeStartX;
    swipeStartX = null;
    if (Math.abs(distance) < 48) return;
    showImage(activeImageIndex + (distance < 0 ? 1 : -1));
  });
  document.addEventListener('keydown', (event) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (event.key === 'Escape') {
      close();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showImage(activeImageIndex - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      showImage(activeImageIndex + 1);
    } else if (event.key === 'Tab') {
      const controls = [closeButton, previousButton, nextButton].filter(Boolean);
      const first = controls[0];
      const last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}
