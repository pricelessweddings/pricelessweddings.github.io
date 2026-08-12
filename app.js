/* =============================================
   PRICELESS WEDDINGS – App JavaScript
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {

  // ---- State ----
  const state = {
    currentMonth: new Date().getMonth(),
    currentYear: new Date().getFullYear(),
    selectedDate: null,
    bookedDates: loadBookedDates(),
  };

  // ---- DOM Refs ----
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const navbar = $('#navbar');
  const navToggle = $('#navToggle');
  const navLinks = $('#navLinks');
  const calendarDays = $('#calendarDays');
  const calendarMonth = $('#calendarMonth');
  const prevMonthBtn = $('#prevMonth');
  const nextMonthBtn = $('#nextMonth');
  const bookingForm = $('#bookingForm');
  const contactForm = $('#contactForm');
  const selectedDateDisplay = $('#selectedDateText');
  const lightbox = $('#lightbox');
  const lightboxImg = $('#lightboxImg');
  const lightboxClose = $('#lightboxClose');
  const toast = $('#toast');

  // =============================================
  // NAVIGATION
  // =============================================
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    if (scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    lastScroll = scrollY;
  });

  // Mobile toggle
  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navLinks.classList.toggle('active');
  });

  // Close mobile nav on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('active');
      navLinks.classList.remove('active');
    });
  });

  // =============================================
  // SCROLL REVEAL ANIMATIONS
  // =============================================
  const revealElements = $$('.reveal');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // =============================================
  // INTERACTIVE CALENDAR
  // =============================================
  const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  function loadBookedDates() {
    try {
      const stored = localStorage.getItem('pricelessweddings_booked');
      if (stored) return JSON.parse(stored);
    } catch (e) { /* ignore */ }
    // Seed some demo booked dates
    return generateDemoBookings();
  }

  function generateDemoBookings() {
    const booked = [];
    const now = new Date();
    // Seed 8-12 random booked dates in the next 3 months
    for (let m = 0; m < 3; m++) {
      const month = now.getMonth() + m;
      const year = now.getFullYear() + Math.floor((now.getMonth() + m) / 12);
      const actualMonth = month % 12;
      const daysInMonth = new Date(year, actualMonth + 1, 0).getDate();
      const count = 3 + Math.floor(Math.random() * 3);
      for (let i = 0; i < count; i++) {
        const day = 1 + Math.floor(Math.random() * daysInMonth);
        const dateStr = `${year}-${String(actualMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        if (!booked.includes(dateStr)) booked.push(dateStr);
      }
    }
    localStorage.setItem('pricelessweddings_booked', JSON.stringify(booked));
    return booked;
  }

  function saveBookedDates() {
    localStorage.setItem('pricelessweddings_booked', JSON.stringify(state.bookedDates));
  }

  function renderCalendar() {
    const { currentMonth, currentYear } = state;
    calendarMonth.textContent = `${MONTHS[currentMonth]} ${currentYear}`;

    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const today = new Date();

    calendarDays.innerHTML = '';

    // Empty cells before first day
    for (let i = 0; i < firstDay; i++) {
      const emptyDiv = document.createElement('div');
      emptyDiv.classList.add('calendar-day', 'empty');
      calendarDays.appendChild(emptyDiv);
    }

    // Day cells
    for (let day = 1; day <= daysInMonth; day++) {
      const dayDiv = document.createElement('div');
      dayDiv.classList.add('calendar-day');
      dayDiv.textContent = day;

      const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dateObj = new Date(currentYear, currentMonth, day);

      // Past dates
      const isPast = dateObj < new Date(today.getFullYear(), today.getMonth(), today.getDate());
      // Within 2-week lead time
      const twoWeeksOut = new Date();
      twoWeeksOut.setDate(twoWeeksOut.getDate() + 14);
      const isTooSoon = dateObj < twoWeeksOut;

      if (isPast || isTooSoon) {
        dayDiv.classList.add('disabled');
      } else if (state.bookedDates.includes(dateStr)) {
        dayDiv.classList.add('booked');
        dayDiv.title = 'This date is already booked';
      } else {
        // Available – clickable
        dayDiv.addEventListener('click', () => selectDate(dateStr, day));
      }

      // Today marker
      if (
        day === today.getDate() &&
        currentMonth === today.getMonth() &&
        currentYear === today.getFullYear()
      ) {
        dayDiv.classList.add('today');
      }

      // Selected marker
      if (state.selectedDate === dateStr) {
        dayDiv.classList.add('selected');
      }

      calendarDays.appendChild(dayDiv);
    }
  }

  function selectDate(dateStr, day) {
    state.selectedDate = dateStr;
    renderCalendar();

    // Update display
    const dateObj = new Date(state.currentYear, state.currentMonth, day);
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    selectedDateDisplay.textContent = dateObj.toLocaleDateString('en-US', options);
    selectedDateDisplay.classList.remove('empty');

    // Scroll to form on mobile
    if (window.innerWidth < 1024) {
      document.querySelector('.booking-form-container').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  prevMonthBtn.addEventListener('click', () => {
    state.currentMonth--;
    if (state.currentMonth < 0) {
      state.currentMonth = 11;
      state.currentYear--;
    }
    renderCalendar();
  });

  nextMonthBtn.addEventListener('click', () => {
    state.currentMonth++;
    if (state.currentMonth > 11) {
      state.currentMonth = 0;
      state.currentYear++;
    }
    renderCalendar();
  });

  renderCalendar();

  // =============================================
  // BOOKING FORM
  // =============================================
  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Reset errors
    bookingForm.querySelectorAll('.form-group').forEach(g => g.classList.remove('error'));

    let valid = true;

    // Validate required fields
    const firstName = $('#firstName');
    const lastName = $('#lastName');
    const email = $('#email');
    const phone = $('#phone');
    const packageSelect = $('#packageSelect');

    if (!firstName.value.trim()) {
      firstName.closest('.form-group').classList.add('error');
      valid = false;
    }
    if (!lastName.value.trim()) {
      lastName.closest('.form-group').classList.add('error');
      valid = false;
    }
    if (!email.value.trim() || !isValidEmail(email.value)) {
      email.closest('.form-group').classList.add('error');
      valid = false;
    }
    if (!phone.value.trim()) {
      phone.closest('.form-group').classList.add('error');
      valid = false;
    }
    if (!packageSelect.value) {
      packageSelect.closest('.form-group').classList.add('error');
      valid = false;
    }

    // Check date selected
    if (!state.selectedDate) {
      showToast('Please select a date from the calendar first', 'error');
      return;
    }

    if (!valid) {
      showToast('Please fill in all required fields', 'error');
      return;
    }

    // "Book" the date
    state.bookedDates.push(state.selectedDate);
    saveBookedDates();

    const selectedDateFormatted = selectedDateDisplay.textContent;

    showToast(
      `🎉 Reservation confirmed for ${selectedDateFormatted}! We'll be in touch soon.`,
      'success'
    );

    // Reset form
    bookingForm.reset();
    state.selectedDate = null;
    selectedDateDisplay.textContent = 'No date selected — choose from the calendar';
    selectedDateDisplay.classList.add('empty');
    renderCalendar();
  });

  // =============================================
  // CONTACT FORM
  // =============================================
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    contactForm.querySelectorAll('.form-group').forEach(g => g.classList.remove('error'));

    let valid = true;

    const contactName = $('#contactName');
    const contactEmail = $('#contactEmail');
    const contactMessage = $('#contactMessage');

    if (!contactName.value.trim()) {
      contactName.closest('.form-group').classList.add('error');
      valid = false;
    }
    if (!contactEmail.value.trim() || !isValidEmail(contactEmail.value)) {
      contactEmail.closest('.form-group').classList.add('error');
      valid = false;
    }
    if (!contactMessage.value.trim()) {
      contactMessage.closest('.form-group').classList.add('error');
      valid = false;
    }

    if (!valid) {
      showToast('Please fill in all required fields', 'error');
      return;
    }

    showToast('💌 Message sent! We\'ll get back to you within 24 hours.', 'success');
    contactForm.reset();
  });

  // =============================================
  // PACKAGE SELECTION LINKS
  // =============================================
  $$('.package-card .btn-primary, .package-card .btn-outline').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const card = btn.closest('.package-card');
      const packageName = card.querySelector('h3').textContent;

      // Set the select dropdown
      const packageSelect = $('#packageSelect');
      if (packageName.includes('Intimate')) {
        packageSelect.value = 'intimate';
      } else if (packageName.includes('Valley')) {
        packageSelect.value = 'valley';
      } else if (packageName.includes('Sunset')) {
        packageSelect.value = 'sunset';
      }

      // Scroll to booking
      document.querySelector('#booking').scrollIntoView({ behavior: 'smooth' });
    });
  });

  // =============================================
  // GALLERY LIGHTBOX
  // =============================================
  $$('.gallery-item').forEach(item => {
    item.addEventListener('click', () => {
      const imgSrc = item.querySelector('img').src;
      lightboxImg.src = imgSrc;
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('active')) {
      closeLightbox();
    }
  });

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  // =============================================
  // TOAST NOTIFICATION
  // =============================================
  let toastTimeout;

  function showToast(message, type = 'success') {
    clearTimeout(toastTimeout);
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 5000);
  }

  // =============================================
  // UTILITIES
  // =============================================
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  // =============================================
  // SMOOTH SCROLL for anchor links
  // =============================================
  $$('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const navHeight = navbar.offsetHeight;
        const targetPosition = target.getBoundingClientRect().top + window.scrollY - navHeight;
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // =============================================
  // PARALLAX on hero (subtle)
  // =============================================
  const heroImg = document.querySelector('.hero-bg img');
  if (heroImg) {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      if (scrollY < window.innerHeight) {
        heroImg.style.transform = `scale(1.1) translateY(${scrollY * 0.15}px)`;
      }
    });
  }

  // =============================================
  // PHONE NUMBER FORMATTING
  // =============================================
  const phoneInput = $('#phone');
  if (phoneInput) {
    phoneInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length > 10) value = value.slice(0, 10);
      if (value.length >= 7) {
        value = `(${value.slice(0, 3)}) ${value.slice(3, 6)}-${value.slice(6)}`;
      } else if (value.length >= 4) {
        value = `(${value.slice(0, 3)}) ${value.slice(3)}`;
      } else if (value.length >= 1) {
        value = `(${value}`;
      }
      e.target.value = value;
    });
  }

});
