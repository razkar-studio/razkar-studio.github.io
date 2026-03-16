/* ============================================================
 * RAZKAR STUDIO — Portfolio v2 Script
 * Features:
 * - Topographic terrain particle canvas
 * - Dark / Light theme toggle (persisted)
 * - Scroll-triggered reveal animations
 * - Mobile navigation
 * - Nav scroll state
 * - Footer year + email assembly
 * ============================================================ */

// ---- 1. THEME TOGGLE ----
; (function initTheme() {
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');

  const stored = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initial = stored || (prefersDark ? 'dark' : 'dark');
  root.setAttribute('data-theme', initial);

  if (toggle) {
    toggle.addEventListener('click', () => {
      const current = root.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
    });
  }
})();

// ---- 2. FOOTER YEAR & EMAIL ----
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

const emailLink = document.getElementById('email-link');
if (emailLink) {
  const addr = 'razkar.studio' + '@' + 'proton.me';
  emailLink.href = 'mailto:' + addr;
}

// ---- 3. TOPOGRAPHIC TERRAIN CANVAS ----
; (function initTerrain() {
  const canvas = document.getElementById('terrain-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height;
  let time = 0;

  // --- Adjusted Terrain Parameters ---
  const COLS = 100;
  const ROWS = 55;
  const SPEED = 0.003;
  const AMPLITUDE = 65;   // Lowered intensity from previous version
  const WAVE_DETAIL = 4;  // Reduced octaves for smoother detail

  function noise(x, z) {
    // 1. SLOW BASE LAYER: Broad rolling hills for the "bottom" structure
    let val = Math.sin(x * 0.005 + z * 0.005) * 1.2;

    let amp = 0.7;
    let freq = 0.018;

    // 2. LAYERED DETAIL: Controlled variation
    for (let i = 0; i < WAVE_DETAIL; i++) {
      let layer = Math.sin(x * freq + z * freq * 0.7) * Math.cos(z * freq * 1.3 - x * freq * 0.4);

      // Softer ridged noise: (1 - abs) mixed for definition without jaggedness
      val += (1 - Math.abs(layer)) * amp;

      amp *= 0.45;
      freq *= 2.1;
    }

    // 3. GENTLE POWER SCALE: Lowered exponent for smoother peaks
    return Math.pow(Math.max(0, val), 1.7);
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function getThemeColors() {
    const theme = document.documentElement.getAttribute('data-theme');
    if (theme === 'light') {
      return {
        dot: (alpha) => `rgba(60, 50, 80, ${alpha})`,
        line: (alpha) => `rgba(100, 80, 140, ${alpha})`,
      };
    }
    return {
      dot: (alpha) => `rgba(180, 170, 220, ${alpha})`,
      line: (alpha) => `rgba(140, 120, 200, ${alpha})`,
    };
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    const colors = getThemeColors();
    const vanishX = width * 0.5;
    const horizonY = height * 0.42;

    time += SPEED;

    for (let row = ROWS; row >= 0; row--) {
      const depthT = row / ROWS;
      const depth = Math.pow(depthT, 2.2);
      const baseY = horizonY + (height - horizonY) * depth;
      const rowWidth = width * (0.01 + depth * 2.8);
      const startX = vanishX - rowWidth / 2;
      const scale = 0.05 + depth * 0.95;
      const rowAlpha = 0.04 + depth * 0.52;
      const dotR = 0.3 + depth * 1.7;

      const z = row * 3.5 + time * 180;

      ctx.strokeStyle = colors.line(rowAlpha * 0.22);
      ctx.lineWidth = 0.2 + depth * 0.6;
      ctx.fillStyle = colors.dot(rowAlpha);

      ctx.beginPath();
      const points = [];

      for (let col = 0; col <= COLS; col++) {
        const colT = col / COLS;
        const x = startX + colT * rowWidth;
        const terrainX = col * 4 + vanishX * 0.01;

        const n = noise(terrainX, z);
        const heightOffset = n * AMPLITUDE * scale;
        const y = baseY - heightOffset;

        points.push({ x, y });

        if (col === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }

      if (depth > 0.04) {
        ctx.stroke();
      }

      const r2 = dotR * 2;
      for (let i = 0; i < points.length; i++) {
        ctx.fillRect(points[i].x - dotR, points[i].y - dotR, r2, r2);
      }
    }

    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  resize();
  draw();
})();

// ---- 4. SCROLL REVEAL ANIMATION ----
; (function initReveals() {
  const revealEls = document.querySelectorAll('.reveal');

  document.querySelectorAll('.project-card').forEach((el, i) => {
    el.style.transitionDelay = `${i * 60}ms`;
  });

  document.querySelectorAll('.skill-chip').forEach((el, i) => {
    el.style.transitionDelay = `${i * 40}ms`;
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      rootMargin: '0px',
      threshold: 0.05,
    });

    revealEls.forEach((el) => observer.observe(el));

    setTimeout(() => {
      revealEls.forEach((el) => el.classList.add('visible'));
    }, 800);
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }
})();

// ---- 5. MOBILE NAV ----
; (function initMobileNav() {
  const burger = document.getElementById('nav-burger');
  const drawer = document.getElementById('mobile-drawer');

  if (!burger || !drawer) return;

  burger.addEventListener('click', () => {
    const isOpen = burger.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(isOpen));
    drawer.classList.toggle('open', isOpen);
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
      drawer.classList.remove('open');
    });
  });

  document.addEventListener('click', (e) => {
    if (!burger.contains(e.target) && !drawer.contains(e.target)) {
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
      drawer.classList.remove('open');
    }
  });
})();

// ---- 6. NAV SCROLL STATE ----
; (function initNavScroll() {
  const nav = document.getElementById('nav');
  if (!nav) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        nav.classList.toggle('scrolled', window.scrollY > 30);
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();

// ---- 7. SMOOTH SCROLL for NAV LINKS ----
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      const navHeight = document.getElementById('nav')?.offsetHeight || 64;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});