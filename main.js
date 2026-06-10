/* ════════════════════════════════════════
   IRONFORGE GYM — MAIN JAVASCRIPT
   ════════════════════════════════════════ */

// ═══ SUPABASE CLIENT ═══
let supabaseClient = null;

async function initSupabase() {
  const url = window.SUPABASE_URL;
  const key = window.SUPABASE_KEY;

  if (!url || url === '') {
    console.warn('⚠️ Supabase not configured. Edit js/supabase-config.js to connect.');
    return null;
  }

  try {
    const { createClient } = await import(
      'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'
    );
    supabaseClient = createClient(url, key);
    console.log('✅ Supabase connected successfully.');
    return supabaseClient;
  } catch (err) {
    console.error('❌ Supabase init failed:', err);
    return null;
  }
}

// ═══ NAVBAR SCROLL EFFECT ═══
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// ═══ MOBILE NAV TOGGLE ═══
const navToggle = document.getElementById('navToggle');
const navLinks = document.querySelector('.nav-links');

navToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  navToggle.textContent = navLinks.classList.contains('open') ? '✕' : '☰';
});

// Close menu on link click
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.textContent = '☰';
  });
});

// ═══ JOIN NOW BUTTON → SMOOTH SCROLL TO CONTACT ═══
const joinBtn = document.getElementById('joinBtn');
joinBtn.addEventListener('click', (e) => {
  e.preventDefault();
  const target = document.getElementById('contact');
  if (target) {
    const offset = 80;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  }
});

// ═══ SCROLL REVEAL ANIMATION ═══
const revealElements = document.querySelectorAll(
  '.program-card, .pricing-card, .testimonial-card, .transform-card, .gallery-item, .about-feature'
);

const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px',
};

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      revealObserver.unobserve(entry.target);
    }
  });
}, observerOptions);

revealElements.forEach((el, i) => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(30px)';
  el.style.transition = `opacity 0.6s ease ${(i % 4) * 0.1}s, transform 0.6s ease ${(i % 4) * 0.1}s`;
  revealObserver.observe(el);
});

// ═══ ACTIVE NAV LINK ON SCROLL ═══
const sections = document.querySelectorAll('section[id]');
const navLinkItems = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach((section) => {
    const top = section.getBoundingClientRect().top;
    if (top <= 120) current = section.getAttribute('id');
  });
  navLinkItems.forEach((link) => {
    link.style.color = '';
    if (link.getAttribute('href') === `#${current}`) {
      link.style.color = 'var(--gold)';
    }
  });
});

// ═══ BOOK FORM SUBMISSION ═══
const bookForm = document.getElementById('bookForm');
const submitBtn = document.getElementById('submitBtn');
const btnText = document.getElementById('btnText');
const btnLoader = document.getElementById('btnLoader');
const formSuccess = document.getElementById('formSuccess');
const formError = document.getElementById('formError');

bookForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  // Get form data
  const formData = {
    first_name: document.getElementById('fname').value.trim(),
    last_name: document.getElementById('lname').value.trim(),
    email: document.getElementById('email').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    program: document.getElementById('program').value,
    preferred_date: document.getElementById('preferred_date').value || null,
    goal: document.getElementById('goal').value.trim(),
    created_at: new Date().toISOString(),
    status: 'pending',
  };

  // Basic validation
  if (!formData.first_name || !formData.email || !formData.phone) {
    showFormError('Please fill in all required fields.');
    return;
  }
  if (!isValidEmail(formData.email)) {
    showFormError('Please enter a valid email address.');
    return;
  }

  // Show loading state
  setLoading(true);
  formSuccess.style.display = 'none';
  formError.style.display = 'none';

  try {
    if (supabaseClient) {
      // ── INSERT INTO SUPABASE ──
      const { data, error } = await supabaseClient
        .from('bookings')
        .insert([formData]);
        console.log("DATA:", data);
        console.log("ERROR:", error);

      if (error) throw error;
      await sendAcknowledgementEmail(formData);

      showFormSuccess();
      bookForm.reset();
    } else {
      // ── DEMO MODE (no Supabase configured) ──
      await simulateDelay(1500);
      console.log('📋 Form data (demo mode — connect Supabase to save):', formData);
      showFormSuccess();
      bookForm.reset();
    }
  } catch (err) {
    console.error('Form submission error:', err);
    showFormError('Something went wrong. Please try again or call us directly.');
  } finally {
    setLoading(false);
  }
});

// Helper functions
function setLoading(loading) {
  submitBtn.disabled = loading;
  btnText.style.display = loading ? 'none' : 'inline';
  btnLoader.style.display = loading ? 'inline' : 'none';
}

function showFormSuccess() {
  formSuccess.style.display = 'block';
  formError.style.display = 'none';
  formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function showFormError(msg) {
  formError.textContent = msg || 'Something went wrong.';
  formError.style.display = 'block';
  formSuccess.style.display = 'none';
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function simulateDelay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ═══ GALLERY LIGHTBOX (simple) ═══
const galleryItems = document.querySelectorAll('.gallery-item');
galleryItems.forEach((item) => {
  item.addEventListener('click', () => {
    const img = item.querySelector('img');
    const label = item.querySelector('.gallery-hover span');
    openLightbox(img.src, label?.textContent || '');
  });
});

function openLightbox(src, caption) {
  const overlay = document.createElement('div');
  overlay.style.cssText = `
    position: fixed; inset: 0; z-index: 9999;
    background: rgba(0,0,0,0.95);
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    cursor: pointer; padding: 40px;
    animation: fadeIn 0.3s ease;
  `;
  overlay.innerHTML = `
    <img src="${src}" style="max-width: 90%; max-height: 80vh; object-fit: contain; border-radius: 4px;" />
    <p style="color: var(--gold); font-family: 'Barlow Condensed', sans-serif; letter-spacing: 3px; text-transform: uppercase; margin-top: 20px; font-size: 0.85rem;">${caption}</p>
    <p style="color: #555; font-size: 0.75rem; margin-top: 8px;">Click anywhere to close</p>
  `;
  overlay.addEventListener('click', () => overlay.remove());
  document.body.appendChild(overlay);
}

// ═══ COUNTER ANIMATION FOR STATS ═══
function animateCounter(el, target, duration = 2000) {
  let start = 0;
  const increment = target / (duration / 16);
  const timer = setInterval(() => {
    start += increment;
    if (start >= target) {
      clearInterval(timer);
      el.textContent = target + (el.dataset.suffix || '');
    } else {
      el.textContent = Math.floor(start) + (el.dataset.suffix || '');
    }
  }, 16);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const statNums = entry.target.querySelectorAll('.stat-num');
      statNums.forEach((num) => {
        const text = num.textContent;
        const match = text.match(/(\d+)/);
        if (match) {
          const target = parseInt(match[1]);
          const suffix = text.replace(/[\d]/g, '');
          num.dataset.suffix = suffix;
          animateCounter(num, target);
        }
      });
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) statsObserver.observe(heroStats);

// ═══ SET MIN DATE ON DATE PICKER ═══
const dateInput = document.getElementById('preferred_date');
if (dateInput) {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  dateInput.min = tomorrow.toISOString().split('T')[0];
}

// ═══ INITIALIZE ═══
document.addEventListener('DOMContentLoaded', async () => {
  await initSupabase();
  console.log('🔥 IronForge website loaded successfully!');
});
async function sendAcknowledgementEmail(formData) {
  console.log("FORM DATA =", formData);
  console.log("EMAIL =", formData.email);

  try {

    await emailjs.send(
      "gym_service",
      "template_9kqhtxk",
      {
        to_name: formData.first_name,
        to_email: formData.email,
        program: formData.program
      }
    );

    console.log("Email Sent");

  } catch (error) {

    console.log("Email Error", error);

  }

}