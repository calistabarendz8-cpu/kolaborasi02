/* ═══════════════════════════════════════════════════
   PORTFOLIO – CALIST BARENDZ  |  script.js
   ═══════════════════════════════════════════════════ */

/* ── 1. Navbar: scroll effect + active link ──────── */
const navbar   = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('section[id]');

function onScroll() {
  // scrolled state
  navbar.classList.toggle('scrolled', window.scrollY > 60);

  // back-to-top visibility
  document.getElementById('backTop').classList.toggle('visible', window.scrollY > 400);

  // active nav link
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
  });
  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
  });
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ── 2. Mobile hamburger ─────────────────────────── */
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  mobileNav.classList.toggle('open');
});
// close on link click
mobileNav.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileNav.classList.remove('open');
  });
});

/* ── 3. Typed-text effect ────────────────────────── */
const phrases = [
  'Full Stack Developer',
  'UI/UX Designer',
  'DevOps Engineer',
  'Data Scientist',
];
let phraseIdx = 0, charIdx = 0, deleting = false;
const typedEl = document.getElementById('typedText');

function typeLoop() {
  const phrase = phrases[phraseIdx];

  if (!deleting) {
    typedEl.textContent = phrase.slice(0, ++charIdx);
    if (charIdx === phrase.length) {
      setTimeout(() => { deleting = true; typeLoop(); }, 1800);
      return;
    }
  } else {
    typedEl.textContent = phrase.slice(0, --charIdx);
    if (charIdx === 0) {
      deleting = false;
      phraseIdx = (phraseIdx + 1) % phrases.length;
    }
  }
  setTimeout(typeLoop, deleting ? 50 : 85);
}
typeLoop();

/* ── 4. Skill bars – animate on scroll ──────────── */
function animateSkills(entries, observer) {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;

    const skillItems = entry.target.querySelectorAll('.skill-item');
    skillItems.forEach((item, i) => {
      const fill       = item.querySelector('.skill-bar-fill');
      const percentEl  = item.querySelector('.skill-percent');
      const target     = parseInt(fill.dataset.width, 10);

      setTimeout(() => {
        // Animate width
        fill.style.width = target + '%';

        // Animate counter
        let start    = 0;
        const step   = Math.ceil(target / 60);
        const ticker = setInterval(() => {
          start = Math.min(start + step, target);
          percentEl.textContent = start + '%';
          if (start >= target) clearInterval(ticker);
        }, 20);

      }, i * 180);   // stagger each bar
    });

    observer.unobserve(entry.target);  // animate once
  });
}

const skillSection = document.querySelector('.skills');
if (skillSection) {
  const skillObs = new IntersectionObserver(animateSkills, { threshold: 0.25 });
  skillObs.observe(skillSection);
}

/* ── 5. General fade-in on scroll ────────────────── */
const fadeEls = document.querySelectorAll(
  '.about-card, .skill-group, .exp-card, .proj-card, .contact-info, .contact-form'
);
const fadeObs = new IntersectionObserver((entries) => {
  entries.forEach(el => {
    if (el.isIntersecting) {
      el.target.style.opacity    = '1';
      el.target.style.transform  = 'translateY(0)';
      fadeObs.unobserve(el.target);
    }
  });
}, { threshold: 0.15 });

fadeEls.forEach(el => {
  el.style.opacity    = '0';
  el.style.transform  = 'translateY(30px)';
  el.style.transition = 'opacity .6s ease, transform .6s ease';
  fadeObs.observe(el);
});

/* ── 6. Slider factory ───────────────────────────── */
function makeSlider({ trackId, prevId, nextId, dotsId, visible }) {
  const track   = document.getElementById(trackId);
  const prev    = document.getElementById(prevId);
  const next    = document.getElementById(nextId);
  const dotsEl  = document.getElementById(dotsId);
  const cards   = Array.from(track.children);
  const total   = cards.length;
  let idx       = 0;

  function getVisible() {
    if (window.innerWidth <= 580) return 1;
    if (window.innerWidth <= 900) return 2;
    return visible;
  }

  // build dots
  const dotCount = total - getVisible() + 1;
  for (let d = 0; d < dotCount; d++) {
    const dot = document.createElement('div');
    dot.className = 'dot' + (d === 0 ? ' active' : '');
    dot.addEventListener('click', () => go(d));
    dotsEl.appendChild(dot);
  }

  function updateDots() {
    dotsEl.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === idx));
  }

  function go(n) {
    const v   = getVisible();
    const max = Math.max(0, total - v);
    idx = Math.max(0, Math.min(n, max));

    const cardWidth = cards[0].getBoundingClientRect().width;
    const gap       = parseFloat(getComputedStyle(track).gap) || 22;
    track.style.transform = `translateX(-${idx * (cardWidth + gap)}px)`;
    track.style.transition = 'transform .5s cubic-bezier(0.4, 0, 0.2, 1)';
    updateDots();
  }

  prev.addEventListener('click', () => go(idx - 1));
  next.addEventListener('click', () => go(idx + 1));
  window.addEventListener('resize', () => go(idx));

  // auto-slide every 4s
  setInterval(() => {
    const v   = getVisible();
    const max = Math.max(0, total - v);
    go(idx < max ? idx + 1 : 0);
  }, 4000);
}

makeSlider({ trackId:'expTrack',  prevId:'expPrev',  nextId:'expNext',  dotsId:'expDots',  visible:3 });
makeSlider({ trackId:'projTrack', prevId:'projPrev', nextId:'projNext', dotsId:'projDots', visible:3 });

/* ── 7. Contact form ─────────────────────────────── */
function handleFormSubmit(e) {
  e.preventDefault();
  const btn      = e.target.querySelector('button[type="submit"]');
  const success  = document.getElementById('formSuccess');

  btn.textContent = 'Sending…';
  btn.disabled    = true;

  setTimeout(() => {
    btn.innerHTML  = '<span>Send Message</span> <i class="fas fa-paper-plane"></i>';
    btn.disabled   = false;
    success.classList.add('visible');
    e.target.reset();
    setTimeout(() => success.classList.remove('visible'), 4000);
  }, 1200);
}

/* ── 8. Back to top ──────────────────────────────── */
document.getElementById('backTop').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});