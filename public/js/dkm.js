const profileRoot = document.querySelector('[data-dkm-profile]');
if (profileRoot) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const chairman = profileRoot.querySelector('[data-dkm-chairman]');
  const cards = [...profileRoot.querySelectorAll('[data-dkm-card]')];
  const connector = profileRoot.querySelector('[data-dkm-line]');
  const modal = profileRoot.querySelector('[data-dkm-modal]');
  const modalPanel = modal?.querySelector('.dkm-modal__panel');
  const closeButton = modal?.querySelector('[data-dkm-close]');
  let returnFocusTo = null;
  let parallaxFrame = false;

  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    profileRoot.classList.add('dkm-motion-ready');
    profileRoot.querySelectorAll('[data-dkm-chair-name], [data-dkm-chair-role]').forEach((textElement) => {
      const text = textElement.textContent.trim();
      textElement.setAttribute('aria-label', text);
      textElement.setAttribute('aria-hidden', 'true');
      textElement.replaceChildren(...text.split(/\s+/).flatMap((word, index) => {
        const span = document.createElement('span');
        span.className = 'dkm-word';
        span.textContent = word;
        return index ? [document.createTextNode(' '), span] : [span];
      }));
    });
    let order = 0;
    cards.filter((card) => card !== chairman).forEach((card) => {
      card.style.setProperty('--dkm-stagger', `${order * 120}ms`);
      order += 1;
    });

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const element = entry.target;
        element.classList.add('is-visible');
        element.addEventListener('transitionend', (event) => {
          if (event.propertyName === 'opacity') element.classList.add('is-settled');
        }, { once: true });
        if (element === chairman) {
          chairman.classList.add('is-sparkling');
          if (connector) {
            const length = connector.getTotalLength();
            connector.style.setProperty('--line-length', String(length));
            connector.classList.add('dkm-line-animated');
            requestAnimationFrame(() => connector.classList.add('is-drawn'));
          }
        }
        observer.unobserve(element);
      });
    }, { threshold: 0.18 });

    cards.forEach((card) => revealObserver.observe(card));
  } else {
    cards.forEach((card) => card.classList.add('is-visible', 'is-settled'));
    if (connector) connector.classList.add('is-drawn');
  }

  const tiltEnabled = matchMedia('(hover: hover) and (pointer: fine)').matches && !reducedMotion.matches;
  if (tiltEnabled) {
    cards.filter((card) => card !== chairman).forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        card.style.setProperty('--dkm-tilt-x', `${(0.5 - y) * 12}deg`);
        card.style.setProperty('--dkm-tilt-y', `${(x - 0.5) * 12}deg`);
        card.classList.add('is-tilting');
      });
      card.addEventListener('pointerleave', () => {
        card.classList.remove('is-tilting');
        card.style.removeProperty('--dkm-tilt-x');
        card.style.removeProperty('--dkm-tilt-y');
      });
    });
  }

  const updateChairmanParallax = () => {
    if (!chairman || reducedMotion.matches) return;
    const frame = chairman.querySelector('.dkm-chairman__frame');
    if (!frame) return;
    const rect = chairman.getBoundingClientRect();
    const offset = Math.max(-10, Math.min(10, (window.innerHeight / 2 - rect.top) * 0.025));
    const image = frame.querySelector('img, .dkm-avatar-fallback');
    if (image) image.style.setProperty('--dkm-parallax-offset', `${offset}px`);
    parallaxFrame = false;
  };
  window.addEventListener('scroll', () => {
    if (parallaxFrame || reducedMotion.matches) return;
    parallaxFrame = true;
    requestAnimationFrame(updateChairmanParallax);
  }, { passive: true });
  updateChairmanParallax();

  const setText = (selector, value) => {
    const element = modal.querySelector(selector);
    if (element) element.textContent = value;
  };
  const closeModal = () => {
    modal?.classList.remove('is-open');
    modal?.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('has-dkm-modal');
    if (modal) modal.style.removeProperty('--dkm-origin-x');
    if (modal) modal.style.removeProperty('--dkm-origin-y');
    returnFocusTo?.focus();
  };
  const openModal = (trigger) => {
    if (!modal || !modalPanel) return;
    returnFocusTo = trigger;
    setText('[data-dkm-modal-name]', trigger.dataset.memberName || '');
    setText('[data-dkm-modal-role]', trigger.dataset.memberRole || '');
    setText('[data-dkm-modal-term]', trigger.dataset.memberTerm || '');
    setText('[data-dkm-modal-task]', trigger.dataset.memberTask || '');

    const photoContainer = modal.querySelector('[data-dkm-modal-photo]');
    photoContainer.replaceChildren();
    if (trigger.dataset.memberPhoto) {
      const image = document.createElement('img');
      image.src = trigger.dataset.memberPhoto;
      image.alt = trigger.dataset.memberAlt || `Foto ${trigger.dataset.memberName || 'pengurus'}`;
      image.width = 600;
      image.height = 750;
      photoContainer.append(image);
    } else {
      const fallback = document.createElement('span');
      fallback.className = 'dkm-avatar-fallback';
      fallback.setAttribute('aria-hidden', 'true');
      const silhouette = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      silhouette.setAttribute('viewBox', '0 0 64 72');
      silhouette.innerHTML = '<circle cx="32" cy="22" r="13"/><path d="M8 68c1-18 10-28 24-28s23 10 24 28Z"/>';
      const initials = document.createElement('b');
      initials.textContent = (trigger.dataset.memberName || '')
        .split(/\s+/).slice(0, 3).map((part) => part[0]).join('').toUpperCase();
      fallback.append(silhouette, initials);
      photoContainer.append(fallback);
    }

    const whatsapp = modal.querySelector('[data-dkm-modal-whatsapp]');
    const card = trigger.closest('[data-dkm-card]');
    const link = card?.querySelector('.dkm-whatsapp');
    if (whatsapp && link) {
      whatsapp.href = link.href;
      whatsapp.hidden = false;
    } else if (whatsapp) {
      whatsapp.hidden = true;
      whatsapp.removeAttribute('href');
    }

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('has-dkm-modal');
    if (!reducedMotion.matches) {
      const origin = trigger.getBoundingClientRect();
      const panel = modalPanel.getBoundingClientRect();
      modal.style.setProperty('--dkm-origin-x', `${origin.left + origin.width / 2 - panel.left - panel.width / 2}px`);
      modal.style.setProperty('--dkm-origin-y', `${origin.top + origin.height / 2 - panel.top - panel.height / 2}px`);
    }
    closeButton.focus();
  };

  profileRoot.querySelectorAll('[data-dkm-open]').forEach((trigger) => {
    trigger.addEventListener('click', () => openModal(trigger));
  });
  closeButton?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });
  modal?.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeModal();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = [...modal.querySelectorAll('button:not([disabled]), a[href]:not([hidden])')];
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
  profileRoot.addEventListener('pointerdown', (event) => {
    const button = event.target.closest('.dkm-card__open, .dkm-chairman__open, .dkm-whatsapp, .dkm-more-link');
    if (!button || reducedMotion.matches || event.button !== 0) return;
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.8;
    const ripple = document.createElement('span');
    ripple.className = 'dkm-ripple';
    ripple.setAttribute('aria-hidden', 'true');
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
    if (getComputedStyle(button).position === 'static') button.style.position = 'relative';
    button.style.overflow = 'hidden';
    button.append(ripple);
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
  });

  reducedMotion.addEventListener('change', (event) => {
    if (!event.matches) return;
    profileRoot.classList.remove('dkm-motion-ready');
    cards.forEach((card) => {
      card.classList.add('is-visible', 'is-settled');
      card.classList.remove('is-tilting');
      card.style.removeProperty('--dkm-stagger');
      card.style.removeProperty('--dkm-tilt-x');
      card.style.removeProperty('--dkm-tilt-y');
    });
    if (connector) {
      connector.classList.remove('dkm-line-animated');
      connector.classList.add('is-drawn');
    }
    chairman?.querySelector('.dkm-chairman__frame img')?.style.removeProperty('--dkm-parallax-offset');
    closeModal();
  });
}
