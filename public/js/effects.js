const root = document.documentElement;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const themeToggle = document.querySelector('[data-theme-toggle]');
const themeIcon = document.querySelector('[data-theme-icon]');
const themeLabel = document.querySelector('[data-theme-label]');
const savedTheme = (() => {
  try {
    return localStorage.getItem('masjid-theme');
  } catch (error) {
    console.warn('Preferensi tema tidak dapat dibaca.', error);
    return null;
  }
})();
root.dataset.theme = savedTheme === 'dark' ? 'dark' : 'light';
const updateThemeToggle = () => {
  const isDark = root.dataset.theme === 'dark';
  if (themeToggle) {
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label', isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap');
  }
  if (themeIcon) themeIcon.textContent = isDark ? '☀' : '☾';
  if (themeLabel) themeLabel.textContent = isDark ? 'Mode terang' : 'Mode gelap';
};
updateThemeToggle();
themeToggle?.addEventListener('click', (event) => {
  const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  if (!reducedMotion.matches) {
    const rect = themeToggle.getBoundingClientRect();
    const wipe = document.createElement('span');
    wipe.className = 'theme-wipe';
    wipe.setAttribute('aria-hidden', 'true');
    wipe.style.left = `${rect.left + rect.width / 2}px`;
    wipe.style.top = `${rect.top + rect.height / 2}px`;
    wipe.style.background = nextTheme === 'dark' ? '#101a15' : '#fffefa';
    document.body.append(wipe);
    wipe.addEventListener('animationend', () => wipe.remove(), { once: true });
  }
  root.dataset.theme = nextTheme;
  updateThemeToggle();
  try {
    localStorage.setItem('masjid-theme', nextTheme);
  } catch (error) {
    console.warn('Preferensi tema tidak dapat disimpan.', error);
  }
});

const splash = document.querySelector('[data-splash]');
if (splash) {
  let wasShown = false;
  try {
    wasShown = sessionStorage.getItem('masjid-intro-seen') === 'true';
    if (!wasShown) sessionStorage.setItem('masjid-intro-seen', 'true');
  } catch (error) {
    console.warn('Status intro tidak dapat disimpan.', error);
  }
  if (!wasShown && !reducedMotion.matches) {
    const skip = splash.querySelector('[data-splash-skip]');
    const closeSplash = () => {
      splash.classList.remove('is-visible');
      splash.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('has-splash');
    };
    document.body.classList.add('has-splash');
    splash.setAttribute('aria-hidden', 'false');
    splash.classList.add('is-visible');
    const timer = window.setTimeout(closeSplash, 900);
    skip?.addEventListener('click', () => {
      window.clearTimeout(timer);
      closeSplash();
    }, { once: true });
  }
}

const revealElements = [...document.querySelectorAll(
  'main > section, main .section-heading, .feature-card, .news-card, .info-card, .prayer-card, .prayer-summary, .gallery-item, .article-image',
)];
if (reducedMotion.matches || !('IntersectionObserver' in window)) {
  revealElements.forEach((element) => element.classList.add('is-visible'));
} else if (revealElements.length) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.01, rootMargin: '0px 0px -28px 0px' });
  const revealGroups = new Map();
  revealElements.forEach((element) => {
    const parent = element.parentElement;
    const index = revealGroups.get(parent) || 0;
    revealGroups.set(parent, index + 1);
    element.classList.add('scroll-reveal');
    element.style.setProperty('--reveal-delay', `${Math.min(index, 4) * 85}ms`);
    revealObserver.observe(element);
  });
}

if (!reducedMotion.matches) {
  const ornaments = [...document.querySelectorAll('.hero-banner__ambient-ornament, .footer-ornament')];
  let parallaxFrame = false;
  const updateParallax = () => {
    ornaments.forEach((ornament) => {
      const rect = ornament.getBoundingClientRect();
      const offset = Math.max(-18, Math.min(18, (window.innerHeight / 2 - rect.top) * 0.025));
      ornament.style.setProperty('--parallax-offset', `${offset}px`);
    });
    parallaxFrame = false;
  };
  window.addEventListener('scroll', () => {
    if (parallaxFrame) return;
    parallaxFrame = true;
    requestAnimationFrame(updateParallax);
  }, { passive: true });
  updateParallax();
}

const countUp = (element) => {
  const target = Number(element.dataset.countUp);
  if (!Number.isFinite(target)) return;
  const prefix = element.dataset.countPrefix || '';
  const suffix = element.dataset.countSuffix || '';
  const format = (value) => `${prefix}${new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: Number(element.dataset.countDecimals || 0),
  }).format(value)}${suffix}`;
  if (reducedMotion.matches) {
    element.textContent = format(target);
    return;
  }
  const duration = 1100;
  const start = performance.now();
  const frame = (now) => {
    if (reducedMotion.matches) {
      element.textContent = format(target);
      return;
    }
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - ((1 - progress) ** 3);
    element.textContent = format(target * eased);
    if (progress < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
};

const countElements = [...document.querySelectorAll('[data-count-up]')];
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const countObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      countUp(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.5 });
  countElements.forEach((element) => countObserver.observe(element));
} else {
  countElements.forEach(countUp);
}

document.querySelectorAll('.button, .hero-banner__button, .floating-quick-action, button[type="submit"]').forEach((button) => {
  button.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || reducedMotion.matches) return;
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2;
    const ripple = document.createElement('span');
    ripple.className = 'fx-ripple';
    ripple.setAttribute('aria-hidden', 'true');
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
    button.append(ripple);
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
  });
});

document.querySelectorAll('form[method="post"]').forEach((form) => {
  form.addEventListener('submit', () => {
    const submit = form.querySelector('button[type="submit"]');
    if (!submit || submit.disabled) return;
    submit.disabled = true;
    submit.setAttribute('aria-busy', 'true');
    const spinner = document.createElement('span');
    spinner.className = 'fx-spinner';
    spinner.setAttribute('aria-hidden', 'true');
    submit.append(spinner);
  });
});

const progress = document.querySelector('[data-scroll-progress]');
const backToTop = document.querySelector('[data-back-to-top]');
const header = document.querySelector('.site-header');
let previousScrollY = window.scrollY;
let scrollTicking = false;

const updateScrollState = () => {
  const scrollY = window.scrollY;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const amount = scrollable > 0 ? Math.min(1, Math.max(0, scrollY / scrollable)) : 0;
  if (progress) {
    progress.style.setProperty('--scroll-progress', amount);
    progress.setAttribute('aria-valuenow', String(Math.round(amount * 100)));
  }
  backToTop?.classList.toggle('is-visible', scrollY > 400);
  if (backToTop) backToTop.tabIndex = scrollY > 400 ? 0 : -1;
  if (header) {
    header.classList.toggle('is-condensed', scrollY > 40);
    const menuOpen = document.querySelector('[data-nav-toggle]')?.getAttribute('aria-expanded') === 'true';
    const movingDown = scrollY > previousScrollY + 6;
    const movingUp = scrollY < previousScrollY - 6;
    if (scrollY < 120 || movingUp || menuOpen) header.classList.remove('is-scroll-hidden');
    else if (movingDown && scrollY > 140) header.classList.add('is-scroll-hidden');
  }
  previousScrollY = scrollY;
  scrollTicking = false;
};

window.addEventListener('scroll', () => {
  if (scrollTicking) return;
  scrollTicking = true;
  requestAnimationFrame(updateScrollState);
}, { passive: true });
updateScrollState();

backToTop?.addEventListener('click', () => window.scrollTo({
  top: 0,
  behavior: reducedMotion.matches ? 'auto' : 'smooth',
}));

if (!document.startViewTransition && !reducedMotion.matches) {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0
      || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
      || link.target || link.hasAttribute('download')) return;
    const destination = new URL(link.href, location.href);
    if (destination.origin !== location.origin
      || (destination.pathname === location.pathname && destination.search === location.search)
      || destination.hash) return;
    event.preventDefault();
    document.body.classList.add('is-leaving');
    window.setTimeout(() => location.assign(destination.href), 160);
  });
}

if (!reducedMotion.matches) {
  const heroElements = [
    ...document.querySelectorAll('.hero-banner__content [data-hero-copy], .hero-banner__intro, .hero-banner__actions, .hero-banner__controls'),
  ];
  heroElements.forEach((element, index) => {
    element.style.setProperty('--hero-enter-delay', `${index * 140}ms`);
    element.classList.add('hero-entering');
    element.addEventListener('animationend', () => {
      element.classList.remove('hero-entering');
      element.style.removeProperty('--hero-enter-delay');
    }, { once: true });
  });
}

document.querySelectorAll('[data-card-carousel]').forEach((carousel) => {
  const track = carousel.querySelector('[data-carousel-track]');
  const items = [...(track?.querySelectorAll('[data-carousel-item]') || [])];
  if (!track || items.length < 2) return;

  carousel.classList.add('is-enhanced');
  track.setAttribute('role', 'group');
  items.forEach((item, index) => {
    item.setAttribute('role', 'group');
    item.setAttribute('aria-label', `${index + 1} dari ${items.length}`);
  });

  const controls = document.createElement('div');
  controls.className = 'card-carousel__controls';
  const previous = document.createElement('button');
  previous.type = 'button';
  previous.className = 'card-carousel__arrow';
  previous.setAttribute('aria-label', 'Kegiatan sebelumnya');
  previous.textContent = '‹';
  const dots = document.createElement('div');
  dots.className = 'card-carousel__dots';
  dots.setAttribute('role', 'group');
  dots.setAttribute('aria-label', 'Pilih kegiatan');
  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'card-carousel__arrow';
  next.setAttribute('aria-label', 'Kegiatan berikutnya');
  next.textContent = '›';
  const indicators = items.map((item, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'card-carousel__dot';
    dot.setAttribute('aria-label', `Tampilkan kegiatan ${index + 1} dari ${items.length}`);
    dot.setAttribute('aria-pressed', String(index === 0));
    dot.addEventListener('click', () => scrollToItem(index));
    dots.append(dot);
    return dot;
  });
  controls.append(previous, dots, next);
  carousel.append(controls);

  let activeIndex = 0;
  let dragStart = null;
  let dragged = false;
  const scrollToItem = (index) => {
    const item = items[index];
    if (!item) return;
    const left = item.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
    track.scrollTo({ left, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  };
  const updateActiveItem = () => {
    const trackRect = track.getBoundingClientRect();
    const center = trackRect.left + trackRect.width / 2;
    activeIndex = items.reduce((bestIndex, item, index) => {
      const rect = item.getBoundingClientRect();
      const distance = Math.abs(rect.left + rect.width / 2 - center);
      const bestRect = items[bestIndex].getBoundingClientRect();
      return distance < Math.abs(bestRect.left + bestRect.width / 2 - center) ? index : bestIndex;
    }, 0);
    indicators.forEach((dot, index) => dot.setAttribute('aria-pressed', String(index === activeIndex)));
  };
  const moveBy = (amount) => scrollToItem((activeIndex + amount + items.length) % items.length);

  previous.addEventListener('click', () => moveBy(-1));
  next.addEventListener('click', () => moveBy(1));
  track.addEventListener('scroll', updateActiveItem, { passive: true });
  track.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    moveBy(event.key === 'ArrowRight' ? 1 : -1);
  });
  track.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    dragStart = { x: event.clientX, scrollLeft: track.scrollLeft };
    dragged = false;
    track.setPointerCapture(event.pointerId);
  });
  track.addEventListener('pointermove', (event) => {
    if (!dragStart) return;
    const delta = event.clientX - dragStart.x;
    if (Math.abs(delta) > 4) dragged = true;
    if (dragged) track.scrollLeft = dragStart.scrollLeft - delta;
  });
  const finishDrag = () => {
    dragStart = null;
    track.classList.remove('is-dragging');
    if (dragged) {
      track.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
      }, { capture: true, once: true });
      window.setTimeout(() => { dragged = false; }, 0);
    }
  };
  track.addEventListener('pointerdown', () => track.classList.add('is-dragging'));
  track.addEventListener('pointerup', finishDrag);
  track.addEventListener('pointercancel', finishDrag);
});

const tiltAvailable = matchMedia('(hover: hover) and (pointer: fine)').matches && !reducedMotion.matches;
if (tiltAvailable) {
  document.querySelectorAll('[data-tilt], .feature-card, .news-card').forEach((card) => {
    card.classList.add('is-tilt-enabled');
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      card.style.setProperty('--tilt-x', `${(0.5 - y) * 12}deg`);
      card.style.setProperty('--tilt-y', `${(x - 0.5) * 12}deg`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    });
  });
}
reducedMotion.addEventListener('change', (event) => {
  if (!event.matches) return;
  document.querySelectorAll('.is-tilt-enabled').forEach((card) => {
    card.classList.remove('is-tilt-enabled');
    card.style.removeProperty('--tilt-x');
    card.style.removeProperty('--tilt-y');
  });
  document.querySelectorAll('.hero-banner__ambient-ornament, .footer-ornament').forEach((ornament) => {
    ornament.style.removeProperty('--parallax-offset');
  });
});

document.querySelectorAll('[data-accordion-trigger]').forEach((trigger) => {
  const panel = document.getElementById(trigger.getAttribute('aria-controls'));
  if (!panel) return;
  const initiallyOpen = trigger.getAttribute('aria-expanded') === 'true';
  trigger.setAttribute('aria-expanded', String(initiallyOpen));
  panel.hidden = !initiallyOpen;
  panel.classList.toggle('is-open', initiallyOpen);
  const setOpen = (open) => {
    trigger.setAttribute('aria-expanded', String(open));
    if (open) {
      panel.hidden = false;
      requestAnimationFrame(() => panel.classList.add('is-open'));
    } else {
      panel.classList.remove('is-open');
      panel.addEventListener('transitionend', (event) => {
        if (event.propertyName === 'opacity' && trigger.getAttribute('aria-expanded') === 'false') panel.hidden = true;
      }, { once: true });
    }
  };
  trigger.addEventListener('click', () => setOpen(trigger.getAttribute('aria-expanded') !== 'true'));
});

document.querySelectorAll('[data-tabs]').forEach((tabSet) => {
  const tabs = [...tabSet.querySelectorAll('[role="tab"]')];
  const tabList = tabSet.querySelector('[role="tablist"]');
  tabList?.classList.add('has-tab-marker');
  let initialized = false;
  const activate = (tab) => {
    tabs.forEach((item) => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      if (selected && tabList) {
        const tabRect = item.getBoundingClientRect();
        const listRect = tabList.getBoundingClientRect();
        tabList.style.setProperty('--tab-marker-left', `${tabRect.left - listRect.left}px`);
        tabList.style.setProperty('--tab-marker-width', `${tabRect.width}px`);
      }
      const panel = document.getElementById(item.getAttribute('aria-controls'));
      if (panel) {
        panel.setAttribute('aria-hidden', String(!selected));
        if (selected) {
          panel.hidden = false;
          panel.inert = false;
          requestAnimationFrame(() => panel.classList.add('is-active'));
        } else {
          panel.inert = true;
          panel.classList.remove('is-active');
          if (!initialized) {
            panel.hidden = true;
          } else if (!panel.hidden) {
            panel.addEventListener('transitionend', (event) => {
              if (event.propertyName === 'opacity' && panel.getAttribute('aria-hidden') === 'true') panel.hidden = true;
            }, { once: true });
          }
        }
      }
    });
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(tab));
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const nextIndex = event.key === 'Home' ? 0
        : event.key === 'End' ? tabs.length - 1
          : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      tabs[nextIndex].focus();
      activate(tabs[nextIndex]);
    });
  });
  const selectedTab = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true') || tabs[0];
  if (selectedTab) activate(selectedTab);
  initialized = true;
});

document.querySelectorAll('[data-goal-progress]').forEach((progressBar) => {
  const current = Number(progressBar.dataset.current);
  const goal = Number(progressBar.dataset.goal);
  if (!Number.isFinite(current) || !Number.isFinite(goal) || goal <= 0) return;
  const percentage = Math.min(100, Math.max(0, (current / goal) * 100));
  progressBar.setAttribute('role', 'progressbar');
  progressBar.setAttribute('aria-valuemin', '0');
  progressBar.setAttribute('aria-valuemax', '100');
  progressBar.setAttribute('aria-valuenow', String(Math.round(percentage)));
  if (!progressBar.hasAttribute('aria-label')) progressBar.setAttribute('aria-label', 'Progress target donasi');
  if (!progressBar.querySelector(':scope > span')) progressBar.append(document.createElement('span'));
  const fill = progressBar.querySelector(':scope > span');
  const revealProgress = () => progressBar.style.setProperty('--goal-progress', String(percentage / 100));
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver((entries, instance) => {
      if (!entries[0].isIntersecting) return;
      revealProgress();
      instance.disconnect();
    });
    observer.observe(progressBar);
  } else {
    revealProgress();
  }
  if (fill) fill.setAttribute('aria-hidden', 'true');
});

let toastRegion;
window.showToast = (message, type = 'success') => {
  if (!toastRegion) {
    toastRegion = document.createElement('div');
    toastRegion.className = 'toast-region';
    toastRegion.setAttribute('role', 'status');
    toastRegion.setAttribute('aria-live', 'polite');
    toastRegion.setAttribute('aria-relevant', 'additions');
    document.body.append(toastRegion);
  }
  const toast = document.createElement('div');
  toast.className = 'toast-message';
  toast.dataset.type = type === 'error' ? 'error' : 'success';
  toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
  toast.textContent = String(message);
  toastRegion.append(toast);
  window.setTimeout(() => {
    toast.classList.add('is-dismissed');
    toast.addEventListener('transitionend', () => toast.remove(), { once: true });
  }, 4000);
};
document.addEventListener('masjid:toast', (event) => {
  const detail = event.detail || {};
  if (detail.message) window.showToast(detail.message, detail.type);
});
document.querySelectorAll('.alert-success, .alert-error').forEach((alert) => {
  const isError = alert.classList.contains('alert-error');
  window.showToast(alert.innerText.trim(), isError ? 'error' : 'success');
});

const modalOpeners = [...document.querySelectorAll('[data-modal-open]')];
modalOpeners.forEach((opener) => {
  const modal = document.querySelector(opener.dataset.modalOpen);
  if (!modal) return;
  let returnFocusTo = null;
  const closeModal = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('has-modal');
    returnFocusTo?.focus();
  };
  opener.addEventListener('click', (event) => {
    event.preventDefault();
    returnFocusTo = opener;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    document.body.classList.add('has-modal');
    modal.querySelector('[data-modal-close]')?.focus();
  });
  modal.querySelectorAll('[data-modal-close]').forEach((button) => button.addEventListener('click', closeModal));
  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });
  modal.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeModal();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = [...modal.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) {
      event.preventDefault();
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
});

window.setListLoading = (target, isLoading) => {
  const lists = typeof target === 'string' ? document.querySelectorAll(target) : [target];
  lists.forEach((list) => {
    if (!(list instanceof HTMLElement)) return;
    list.classList.toggle('is-loading', Boolean(isLoading));
    list.setAttribute('aria-busy', String(Boolean(isLoading)));
  });
};
document.addEventListener('masjid:list-loading', (event) => {
  const detail = event.detail || {};
  if (detail.target) window.setListLoading(detail.target, detail.loading);
});
