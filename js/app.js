(() => {
  'use strict';

  const form = document.getElementById('registration-form');
  const fields = {
    name: document.getElementById('name'),
    email: document.getElementById('email'),
    jersey: document.getElementById('jersey'),
    payment: document.getElementById('payment'),
    terms: document.getElementById('terms')
  };
  const errorEls = {
    name: document.getElementById('name-error'),
    email: document.getElementById('email-error'),
    jersey: document.getElementById('jersey-error'),
    payment: document.getElementById('payment-error'),
    terms: document.getElementById('terms-error')
  };
  const loadingState = document.getElementById('loading-state');
  const submitError = document.getElementById('submit-error');
  const submitButton = document.getElementById('submit-button');
  const ticketResult = document.getElementById('ticket-result');
  const storageKey = 'zeroHour2027Registration';
  let pendingRegistration = null;

  function updateClock() {
    const now = new Date();
    const cirebonHour = Number(new Intl.DateTimeFormat('en-US', {
      hour: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Jakarta'
    }).format(now));
    document.getElementById('greeting').textContent = getGreeting(cirebonHour);
    document.getElementById('current-date').textContent = new Intl.DateTimeFormat('id-ID', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta'
    }).format(now);
    document.getElementById('current-time').textContent = new Intl.DateTimeFormat('id-ID', {
      hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'Asia/Jakarta'
    }).format(now);
  }

  function getGreeting(hour) {
    if (hour >= 4 && hour < 11) return 'Selamat pagi, pelari!';
    if (hour >= 11 && hour < 15) return 'Selamat siang, pelari!';
    if (hour >= 15 && hour < 18) return 'Selamat sore, pelari!';
    return 'Selamat malam, pelari!';
  }

  function validateForm() {
    let firstInvalid = null;
    const messages = {
      name: fields.name.value.trim() ? '' : 'Nama lengkap wajib diisi.',
      email: !fields.email.value.trim()
        ? 'Alamat email wajib diisi. Contoh: nama@email.com.'
        : (!fields.email.validity.valid ? 'Invalid email format; example: name@email.com.' : ''),
      jersey: fields.jersey.value ? '' : 'Pilih ukuran jersey terlebih dahulu.',
      payment: fields.payment.value ? '' : 'Pilih metode pembayaran terlebih dahulu.',
      terms: fields.terms.checked ? '' : 'Kamu perlu menyetujui syarat & ketentuan.'
    };

    Object.keys(messages).forEach((key) => {
      errorEls[key].textContent = messages[key];
      const field = fields[key];
      if (messages[key] && key !== 'terms') field.classList.add('invalid-field');
      else if (key !== 'terms') field.classList.remove('invalid-field');
      if (messages[key] && !firstInvalid) firstInvalid = field;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }
    return true;
  }

  function makeTicketNumber() {
    const datePart = new Date().toISOString().slice(2, 10).replaceAll('-', '');
    const randomPart = window.crypto?.getRandomValues
      ? Array.from(window.crypto.getRandomValues(new Uint8Array(3)), (byte) => byte.toString(16).padStart(2, '0')).join('').toUpperCase()
      : Math.random().toString(16).slice(2, 8).toUpperCase();
    return `ZH-${datePart}-${randomPart}`;
  }

  function showLoading(isLoading) {
    loadingState.hidden = !isLoading;
    submitButton.disabled = isLoading;
    submitButton.setAttribute('aria-busy', String(isLoading));
  }

  function showSubmitError() {
    showLoading(false);
    submitError.hidden = false;
  }

  function saveRegistration(registration) {
    if (!navigator.onLine) {
      showSubmitError();
      return;
    }

    showLoading(true);
    submitError.hidden = true;

    window.setTimeout(() => {
      try {
        const existing = JSON.parse(localStorage.getItem(storageKey) || '[]');
        const registrations = Array.isArray(existing) ? existing : [];
        registrations.push(registration);
        localStorage.setItem(storageKey, JSON.stringify(registrations));
        showLoading(false);
        displayTicket(registration);
      } catch (error) {
        showSubmitError();
      }
    }, 550);
  }

  function displayTicket(registration) {
    document.getElementById('ticket-name').textContent = registration.name;
    document.getElementById('ticket-number').textContent = registration.ticketNumber;
    document.getElementById('ticket-jersey').textContent = registration.jersey;
    document.getElementById('ticket-payment').textContent = registration.payment;
    ticketResult.hidden = false;
    ticketResult.scrollIntoView({ behavior: 'smooth', block: 'center' });
    form.reset();
    Object.values(errorEls).forEach((element) => { element.textContent = ''; });
    Object.values(fields).forEach((field) => field.classList?.remove('invalid-field'));
    pendingRegistration = null;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submitError.hidden = true;
    if (!validateForm()) return;

    pendingRegistration = {
      name: fields.name.value.trim(),
      email: fields.email.value.trim(),
      jersey: fields.jersey.value,
      payment: fields.payment.value,
      registeredAt: new Date().toISOString(),
      ticketNumber: makeTicketNumber()
    };
    saveRegistration(pendingRegistration);
  });

  document.getElementById('retry-button').addEventListener('click', () => {
    if (pendingRegistration) saveRegistration(pendingRegistration);
  });

  document.getElementById('print-ticket').addEventListener('click', () => window.print());

  Object.entries(fields).forEach(([key, field]) => {
    if (key === 'terms') {
      field.addEventListener('change', () => {
        if (field.checked) errorEls.terms.textContent = '';
      });
      return;
    }
    field.addEventListener('input', () => {
      if (field.classList.contains('invalid-field')) {
        errorEls[key].textContent = '';
        field.classList.remove('invalid-field');
      }
    });
    field.addEventListener('change', () => {
      if (field.value) {
        errorEls[key].textContent = '';
        field.classList.remove('invalid-field');
      }
    });
  });

  const backToTop = document.getElementById('back-to-top');
  const floatingRegister = document.querySelector('.floating-register');
  function updateScrollButtons() {
    const pastHero = window.scrollY > 420;
    backToTop.classList.toggle('is-visible', pastHero);
    floatingRegister.style.display = pastHero ? 'none' : '';
  }
  window.addEventListener('scroll', updateScrollButtons, { passive: true });
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  updateClock();
  window.setInterval(updateClock, 1000);
  updateScrollButtons();
})();
