(() => {
  'use strict';

  const WHATSAPP_NUMBER = '393453345999';
  const header = document.getElementById('siteHeader');
  const menuToggle = document.querySelector('.mobile-menu-toggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const bookingDialog = document.getElementById('bookingDialog');
  const lightbox = document.getElementById('lightbox');
  const toast = document.getElementById('toast');

  const galleryImages = [
    { src: 'assets/gallery-1.webp', alt: 'Interno di Josef Barber Biumo', caption: 'Il salone' },
    { src: 'assets/gallery-2.webp', alt: 'Zona lavaggio e postazioni del barber shop', caption: 'Atmosfera e cura dei dettagli' },
    { src: 'assets/gallery-3.webp', alt: 'Interno con insegne neon e moto', caption: 'Stile unico' },
    { src: 'assets/hero.webp', alt: 'Panoramica del barber shop Josef Biumo', caption: 'Josef Barber Biumo Varese' },
    { src: 'assets/team.webp', alt: 'Il team di Josef Barber Biumo', caption: 'Il nostro team' },
    { src: 'assets/founder.webp', alt: 'Aziz, fondatore del barber shop', caption: 'Aziz — Founder' }
  ];
  let galleryIndex = 0;

  function setBodyLock(locked) {
    document.body.classList.toggle('dialog-open', locked);
  }

  function showToast(message) {
    toast.querySelector('span').textContent = message;
    toast.classList.add('show');
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 3500);
  }

  function closeMobileMenu() {
    mobileMenu.classList.remove('open');
    header.classList.remove('menu-active');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
  }

  menuToggle.addEventListener('click', () => {
    const open = !mobileMenu.classList.contains('open');
    mobileMenu.classList.toggle('open', open);
    header.classList.toggle('menu-active', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
  });
  mobileMenu.querySelectorAll('a, button').forEach(control => control.addEventListener('click', closeMobileMenu));

  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 30);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const navLinks = [...document.querySelectorAll('.desktop-nav a')];
  const sections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${entry.target.id}`));
      }
    });
  }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
  sections.forEach(section => navObserver.observe(section));

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -50px' });
  document.querySelectorAll('.reveal:not(.visible)').forEach(el => revealObserver.observe(el));

  function todayISO() {
    const now = new Date();
    const offset = now.getTimezoneOffset();
    return new Date(now.getTime() - offset * 60000).toISOString().slice(0, 10);
  }

  document.querySelectorAll('input[type="date"]').forEach(input => input.min = todayISO());

  function setOpenStatus() {
    const status = document.getElementById('openStatus');
    if (!status) return;
    try {
      const parts = new Intl.DateTimeFormat('it-IT', {
        timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit', hour12: false
      }).formatToParts(new Date());
      const hour = Number(parts.find(p => p.type === 'hour').value);
      const minute = Number(parts.find(p => p.type === 'minute').value);
      const minutes = hour * 60 + minute;
      const isOpen = minutes >= 540 && minutes < 1200;
      status.textContent = isOpen ? 'Aperto · 09:00–20:00' : 'Chiuso · apre alle 09:00';
      status.classList.toggle('open', isOpen);
      status.classList.toggle('closed', !isOpen);
    } catch (_) {
      status.textContent = '09:00–20:00';
    }
  }
  setOpenStatus();
  window.setInterval(setOpenStatus, 60000);

  function openBooking(service = '') {
    const select = bookingDialog.querySelector('select[name="service"]');
    if (service) {
      const option = [...select.options].find(o => o.textContent.toLowerCase().startsWith(service.toLowerCase()));
      if (option) select.value = option.value;
    }
    bookingDialog.showModal();
    setBodyLock(true);
    window.setTimeout(() => bookingDialog.querySelector('input[name="name"]').focus(), 50);
  }

  document.querySelectorAll('[data-open-booking]').forEach(button => button.addEventListener('click', () => openBooking(button.dataset.service || '')));
  document.querySelectorAll('[data-service]').forEach(button => button.addEventListener('click', () => openBooking(button.dataset.service)));
  document.querySelector('[data-close-booking]').addEventListener('click', () => bookingDialog.close());
  bookingDialog.addEventListener('click', event => {
    if (event.target === bookingDialog) bookingDialog.close();
  });
  bookingDialog.addEventListener('close', () => setBodyLock(false));

  function validateForm(form) {
    let valid = true;
    form.querySelectorAll('.field-error').forEach(el => el.textContent = '');
    form.querySelectorAll('input, select, textarea').forEach(field => field.classList.remove('invalid'));

    const setError = (field, message) => {
      valid = false;
      field.classList.add('invalid');
      const label = field.closest('label');
      const error = label?.querySelector('.field-error');
      if (error) error.textContent = message;
    };

    const name = form.elements.name;
    if (!name.value.trim() || name.value.trim().length < 2) setError(name, 'Inserisci almeno 2 caratteri.');

    const phone = form.elements.phone;
    const digits = phone.value.replace(/\D/g, '');
    if (digits.length < 8 || digits.length > 15) setError(phone, 'Inserisci un numero valido.');

    const service = form.elements.service;
    if (!service.value) setError(service, 'Seleziona un servizio.');

    const date = form.elements.date;
    if (!date.value) setError(date, 'Scegli una data.');
    else if (date.value < todayISO()) setError(date, 'La data non può essere nel passato.');

    const time = form.elements.time;
    if (!time.value) setError(time, 'Scegli un orario.');
    else if (time.value < '09:00' || time.value > '20:00') setError(time, 'Scegli un orario tra 09:00 e 20:00.');

    const privacy = form.elements.privacy;
    if (!privacy.checked) {
      valid = false;
      const message = form.querySelector('.form-message');
      message.textContent = 'Accetta il consenso per continuare.';
    }

    if (!valid) {
      const firstInvalid = form.querySelector('.invalid') || privacy;
      firstInvalid.focus?.();
    }
    return valid;
  }

  function submitBooking(form) {
    const messageEl = form.querySelector('.form-message');
    messageEl.textContent = '';
    messageEl.classList.remove('success');
    if (!validateForm(form)) return;

    const data = new FormData(form);
    const message = [
      'Ciao Josef Barber Biumo, vorrei prenotare un appuntamento.',
      '',
      `Nome: ${data.get('name').trim()}`,
      `Telefono: ${data.get('phone').trim()}`,
      `Servizio: ${data.get('service')}`,
      `Data: ${data.get('date')}`,
      `Ora: ${data.get('time')}`,
      data.get('notes')?.trim() ? `Note: ${data.get('notes').trim()}` : ''
    ].filter(Boolean).join('\n');

    messageEl.textContent = 'Richiesta pronta: si apre WhatsApp.';
    messageEl.classList.add('success');
    showToast('Prenotazione pronta per WhatsApp');
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener');
  }

  [document.getElementById('modalBookingForm'), document.getElementById('contactBookingForm')].forEach(form => {
    form.addEventListener('submit', event => {
      event.preventDefault();
      submitBooking(form);
    });
    form.addEventListener('input', event => {
      event.target.classList.remove('invalid');
      const error = event.target.closest('label')?.querySelector('.field-error');
      if (error) error.textContent = '';
      form.querySelector('.form-message').textContent = '';
    });
  });

  function renderLightbox() {
    const item = galleryImages[galleryIndex];
    const img = lightbox.querySelector('img');
    img.src = item.src;
    img.alt = item.alt;
    lightbox.querySelector('figcaption').textContent = item.caption;
  }

  function openLightbox(index) {
    galleryIndex = Number(index) || 0;
    renderLightbox();
    lightbox.showModal();
    setBodyLock(true);
  }

  function moveLightbox(direction) {
    galleryIndex = (galleryIndex + direction + galleryImages.length) % galleryImages.length;
    renderLightbox();
  }

  document.querySelectorAll('[data-gallery-index]').forEach(button => button.addEventListener('click', () => openLightbox(button.dataset.galleryIndex)));
  document.querySelector('[data-close-lightbox]').addEventListener('click', () => lightbox.close());
  document.querySelector('.lightbox-prev').addEventListener('click', () => moveLightbox(-1));
  document.querySelector('.lightbox-next').addEventListener('click', () => moveLightbox(1));
  lightbox.addEventListener('click', event => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener('close', () => setBodyLock(false));

  document.addEventListener('keydown', event => {
    if (lightbox.open) {
      if (event.key === 'ArrowLeft') moveLightbox(-1);
      if (event.key === 'ArrowRight') moveLightbox(1);
    }
  });

  const reviews = [...document.querySelectorAll('.review-card')];
  const dots = document.getElementById('reviewDots');
  let reviewIndex = 0;
  let reviewTimer;

  function showReview(index) {
    reviewIndex = (index + reviews.length) % reviews.length;
    reviews.forEach((card, i) => card.classList.toggle('active', i === reviewIndex));
    [...dots.children].forEach((dot, i) => dot.classList.toggle('active', i === reviewIndex));
  }
  reviews.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Mostra recensione ${i + 1}`);
    dot.addEventListener('click', () => { showReview(i); restartReviewTimer(); });
    dots.appendChild(dot);
  });
  document.querySelector('.slider-arrow.prev').addEventListener('click', () => { showReview(reviewIndex - 1); restartReviewTimer(); });
  document.querySelector('.slider-arrow.next').addEventListener('click', () => { showReview(reviewIndex + 1); restartReviewTimer(); });

  function restartReviewTimer() {
    window.clearInterval(reviewTimer);
    reviewTimer = window.setInterval(() => {
      if (window.matchMedia('(max-width: 920px)').matches && !document.hidden) showReview(reviewIndex + 1);
    }, 5500);
  }
  showReview(0);
  restartReviewTimer();

  document.getElementById('year').textContent = new Date().getFullYear();
})();
