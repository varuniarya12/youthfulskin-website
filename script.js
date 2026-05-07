/**
 * YOUTHFUL SKIN — script.js
 * Handles: particles, scroll reveal, navbar, testimonial slider,
 *          cart counter, mobile menu, contact form, floating animations
 */

/* ================================================================
   1. PARTICLE CANVAS
================================================================ */
(function initParticles() {
  const canvas = document.getElementById('particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  const COLORS = ['#c9b8f5', '#ffd6e8', '#d4e8ff', '#f0d9a8', '#ede8ff'];

  function resize() {
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  class Particle {
    constructor() { this.reset(true) }
    reset(init = false) {
      this.x    = Math.random() * canvas.width;
      this.y    = init ? Math.random() * canvas.height : canvas.height + 10;
      this.r    = Math.random() * 3 + 1;
      this.vy   = -(Math.random() * 0.5 + 0.2);
      this.vx   = (Math.random() - 0.5) * 0.3;
      this.alpha = 0;
      this.maxA = Math.random() * 0.5 + 0.2;
      this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
      this.life  = 0;
      this.maxLife = Math.random() * 300 + 200;
    }
    update() {
      this.life++;
      this.x += this.vx;
      this.y += this.vy;
      const p = this.life / this.maxLife;
      this.alpha = p < 0.1 ? (p / 0.1) * this.maxA
                 : p > 0.85 ? ((1 - p) / 0.15) * this.maxA
                 : this.maxA;
      if (this.life >= this.maxLife) this.reset();
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle   = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  for (let i = 0; i < 80; i++) particles.push(new Particle());

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(loop);
  }
  loop();
})();

/* ================================================================
   2. NAVBAR — scroll effect + mobile hamburger
================================================================ */
const navbar    = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

if (hamburger) {
  hamburger.addEventListener('click', () => {
    const open = hamburger.classList.toggle('open');
    navLinks.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  // Close menu on link click
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

/* ================================================================
   3. SCROLL REVEAL (IntersectionObserver)
================================================================ */
const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');

const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((entry, idx) => {
    if (entry.isIntersecting) {
      // Stagger product cards by data-i attribute
      const delay = entry.target.dataset.i ? parseInt(entry.target.dataset.i) * 100 : 0;
      setTimeout(() => entry.target.classList.add('active'), delay);
      revealObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

revealEls.forEach(el => revealObs.observe(el));

/* ================================================================
   4. CART — counter + toast notification
================================================================ */
const cartCountEl = document.getElementById('cartCount');
const toastEl     = document.getElementById('toast');
let   cartCount   = 0;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('show');
  // Force reflow to restart animation
  void toastEl.offsetWidth;
  toastEl.classList.add('show');
  setTimeout(() => toastEl.classList.remove('show'), 3100);
}

document.querySelectorAll('.btn-cart').forEach(btn => {
  btn.addEventListener('click', () => {
    cartCount++;
    cartCountEl.textContent = cartCount;
    // Animate cart bubble
    cartCountEl.style.transform = 'scale(1.5)';
    setTimeout(() => (cartCountEl.style.transform = ''), 300);
    showToast(`✦ "${btn.dataset.name}" added to cart!`);
  });
});

document.getElementById('cartBtn').addEventListener('click', () => {
  if (cartCount === 0) {
    showToast('Your cart is empty. Start shopping!');
  } else {
    showToast(`You have ${cartCount} item${cartCount > 1 ? 's' : ''} in your cart.`);
  }
});

/* ================================================================
   5. TESTIMONIAL SLIDER
================================================================ */
(function initSlider() {
  const track   = document.getElementById('sliderTrack');
  const dotsWrap = document.getElementById('sliderDots');
  const prevBtn = document.getElementById('slPrev');
  const nextBtn = document.getElementById('slNext');
  if (!track) return;

  const cards      = track.querySelectorAll('.tcard');
  const total      = cards.length;
  let   current    = 0;
  let   autoTimer;
  const VISIBLE    = window.innerWidth < 768 ? 1 : 2;

  // Build dots
  const dots = [];
  for (let i = 0; i < total; i++) {
    const d = document.createElement('button');
    d.className   = 'dot';
    d.setAttribute('aria-label', `Testimonial ${i + 1}`);
    d.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(d);
    dots.push(d);
  }

  function goTo(idx) {
    current = (idx + total) % total;
    const cardW  = cards[0].offsetWidth + 24; // gap 24px
    track.style.transform = `translateX(-${current * cardW}px)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  goTo(0);

  prevBtn.addEventListener('click', () => { goTo(current - 1); resetAuto(); });
  nextBtn.addEventListener('click', () => { goTo(current + 1); resetAuto(); });

  // Swipe support
  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend',   e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) { dx < 0 ? goTo(current + 1) : goTo(current - 1); resetAuto(); }
  });

  function startAuto() { autoTimer = setInterval(() => goTo(current + 1), 5000); }
  function resetAuto() { clearInterval(autoTimer); startAuto(); }
  startAuto();

  window.addEventListener('resize', () => goTo(current));
})();

/* ================================================================
   6. CONTACT FORM
================================================================ */
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    const name  = document.getElementById('fname').value.trim();
    const email = document.getElementById('femail').value.trim();
    const msg   = document.getElementById('fmsg').value.trim();
    const ok    = document.getElementById('formOk');

    if (!name || !email || !msg) {
      showToast('Please fill in all fields.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('Please enter a valid email address.');
      return;
    }

    // Simulate send
    const btn = contactForm.querySelector('button[type="submit"]');
    btn.textContent = 'Sending…';
    btn.disabled = true;
    setTimeout(() => {
      ok.style.display = 'block';
      contactForm.reset();
      btn.innerHTML = 'Send Message <i class="fa-solid fa-paper-plane"></i>';
      btn.disabled = false;
      showToast('Message sent! We\'ll be in touch soon ✦');
    }, 1500);
  });
}

/* ================================================================
   7. SMOOTH SCROLL for anchor links
================================================================ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = navbar ? navbar.offsetHeight + 12 : 80;
      window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
    }
  });
});
