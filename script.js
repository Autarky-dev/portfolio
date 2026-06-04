/* ============================================================
   PORTFOLIO — RAKSHIT THAKUR
   script.js — Animations, Interactions, Effects
   ============================================================ */

/* ============================================================
   1. PARTICLE CANVAS — Neural-Net Background
   ============================================================ */
const canvas = document.getElementById('particle-canvas');
const ctx    = canvas.getContext('2d');

let particles  = [];
let mouse      = { x: null, y: null };
let animFrame;

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', () => { resizeCanvas(); buildParticles(); });

window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
window.addEventListener('mouseleave', () => { mouse.x = null; mouse.y = null; });

class Particle {
  constructor() { this.init(); }
  init() {
    this.x  = Math.random() * canvas.width;
    this.y  = Math.random() * canvas.height;
    this.vx = (Math.random() - .5) * .45;
    this.vy = (Math.random() - .5) * .45;
    this.r  = Math.random() * 1.5 + .8;
    this.a  = Math.random() * .45 + .15;
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    // Mouse repulsion
    if (mouse.x !== null) {
      const dx = this.x - mouse.x;
      const dy = this.y - mouse.y;
      const d  = Math.sqrt(dx * dx + dy * dy);
      if (d < 90) {
        const f = (90 - d) / 90;
        this.x += (dx / d) * f * 1.8;
        this.y += (dy / d) * f * 1.8;
      }
    }
    if (this.x < 0 || this.x > canvas.width)  this.vx *= -1;
    if (this.y < 0 || this.y > canvas.height)  this.vy *= -1;
    this.x = Math.max(0, Math.min(canvas.width,  this.x));
    this.y = Math.max(0, Math.min(canvas.height, this.y));
  }
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(0,212,255,${this.a})`;
    ctx.fill();
  }
}

function buildParticles() {
  const n = Math.min(85, Math.floor((canvas.width * canvas.height) / 11000));
  particles = Array.from({ length: n }, () => new Particle());
}

function drawLines() {
  const MAX = 145;
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const d  = Math.sqrt(dx * dx + dy * dy);
      if (d < MAX) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(0,212,255,${(1 - d / MAX) * .28})`;
        ctx.lineWidth   = .5;
        ctx.stroke();
      }
    }
  }
}

function loopParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => { p.update(); p.draw(); });
  drawLines();
  animFrame = requestAnimationFrame(loopParticles);
}

buildParticles();
loopParticles();

// Pause when tab is hidden (perf)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) cancelAnimationFrame(animFrame);
  else loopParticles();
});

/* ============================================================
   2. TYPEWRITER
   ============================================================ */
const PHRASES = [
  'AI Automation Tools',
  'Backend Systems',
  'Intelligent APIs',
  'Python Solutions',
  'Smart Applications',
  'Scalable Services',
];

let pIdx     = 0;
let cIdx     = 0;
let deleting = false;
const tw     = document.getElementById('typewriter');

function typeLoop() {
  const current = PHRASES[pIdx];
  if (deleting) {
    tw.textContent = current.slice(0, cIdx - 1);
    cIdx--;
  } else {
    tw.textContent = current.slice(0, cIdx + 1);
    cIdx++;
  }
  let delay = deleting ? 55 : 95;
  if (!deleting && cIdx === current.length) {
    delay     = 2200;
    deleting  = true;
  } else if (deleting && cIdx === 0) {
    deleting  = false;
    pIdx      = (pIdx + 1) % PHRASES.length;
    delay     = 350;
  }
  setTimeout(typeLoop, delay);
}
setTimeout(typeLoop, 1100);

/* ============================================================
   3. NAVBAR — scroll style + active link + hamburger
   ============================================================ */
const navbar    = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('nav-links');
const allLinks  = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
  highlightNav();
});

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
  document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
});

allLinks.forEach(l => {
  l.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
    document.body.style.overflow = '';
  });
});

document.addEventListener('click', e => {
  if (!navbar.contains(e.target)) {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
    document.body.style.overflow = '';
  }
});

function highlightNav() {
  const sections = document.querySelectorAll('section[id]');
  const offset   = 120;
  sections.forEach(sec => {
    const top  = sec.offsetTop - offset;
    const bot  = top + sec.offsetHeight;
    const link = document.querySelector(`.nav-link[href="#${sec.id}"]`);
    if (link) link.classList.toggle('active', window.scrollY >= top && window.scrollY < bot);
  });
}

/* ============================================================
   4. SMOOTH SCROLL
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const id     = link.getAttribute('href');
    if (id === '#') return;
    const target = document.querySelector(id);
    if (target) {
      e.preventDefault();
      window.scrollTo({ top: target.offsetTop - 74, behavior: 'smooth' });
    }
  });
});

/* ============================================================
   5. SCROLL REVEAL — generic sections
   ============================================================ */
const revealTargets = document.querySelectorAll(
  '.skill-cat, .tl-item, .proj-card, .clink, .about-grid > *, .acard'
);

const revObs = new IntersectionObserver(entries => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 80);
      revObs.unobserve(entry.target);
    }
  });
}, { threshold: .1 });

revealTargets.forEach(el => {
  el.classList.add('reveal');
  revObs.observe(el);
});

/* ============================================================
   6. SKILL BAR ANIMATION
   ============================================================ */
const skillFills = document.querySelectorAll('.skill-fill');

const barObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const fill = entry.target;
      const w    = fill.getAttribute('data-w');
      setTimeout(() => { fill.style.width = w + '%'; }, 200);
      barObs.unobserve(fill);
    }
  });
}, { threshold: .3 });

skillFills.forEach(f => barObs.observe(f));

/* ============================================================
   7. HERO STAT COUNTER
   ============================================================ */
function countUp(el, target, dur = 1400) {
  const start = Date.now();
  function step() {
    const p = Math.min((Date.now() - start) / dur, 1);
    // ease-out quad
    const val = Math.floor(p * (2 - p) * target);
    el.textContent = val;
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = target;
  }
  requestAnimationFrame(step);
}

window.addEventListener('load', () => {
  document.querySelectorAll('.hstat-num[data-target]').forEach(el => {
    const t = parseInt(el.getAttribute('data-target'));
    setTimeout(() => countUp(el, t), 900);
  });
});

/* ============================================================
   8. 3D CARD TILT — project & skill cards
   ============================================================ */
document.querySelectorAll('.proj-card, .skill-cat').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r  = card.getBoundingClientRect();
    const x  = ((e.clientX - r.left) / r.width  - .5) * 7;
    const y  = ((e.clientY - r.top)  / r.height - .5) * 7;
    card.style.transform = `perspective(900px) rotateX(${-y}deg) rotateY(${x}deg) translateY(-7px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.transition = 'transform .5s cubic-bezier(.4,0,.2,1), border-color .3s, box-shadow .3s';
  });
  card.addEventListener('mouseenter', () => {
    card.style.transition = 'transform .1s linear, border-color .3s, box-shadow .3s';
  });
});

/* ============================================================
   9. CURSOR TRAIL (desktop only)
   ============================================================ */
if (window.innerWidth > 768 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const TRAIL_N = 7;
  const dots    = [];
  for (let i = 0; i < TRAIL_N; i++) {
    const d = document.createElement('div');
    const s = Math.max(2, 6 - i);
    d.style.cssText = `
      position:fixed; width:${s}px; height:${s}px;
      border-radius:50%;
      background:rgba(0,212,255,${.7 - i * .09});
      pointer-events:none; z-index:9998;
      will-change:transform; transition:none;
    `;
    document.body.appendChild(d);
    dots.push({ el: d, x: -30, y: -30 });
  }

  let mx = -30, my = -30;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

  (function trailLoop() {
    let px = mx, py = my;
    dots.forEach(dot => {
      dot.x += (px - dot.x) * .28;
      dot.y += (py - dot.y) * .28;
      dot.el.style.left = `${dot.x - dot.el.offsetWidth  / 2}px`;
      dot.el.style.top  = `${dot.y - dot.el.offsetHeight / 2}px`;
      px = dot.x; py = dot.y;
    });
    requestAnimationFrame(trailLoop);
  })();
}

/* ============================================================
   10. SECTION ENTRANCE — stagger children
   ============================================================ */
const sectionObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.skill-row').forEach((row, i) => {
        row.style.opacity    = '0';
        row.style.transform  = 'translateX(-12px)';
        setTimeout(() => {
          row.style.transition = `opacity .45s ease ${i * 70}ms, transform .45s ease ${i * 70}ms`;
          row.style.opacity    = '1';
          row.style.transform  = 'translateX(0)';
        }, 100);
      });
      sectionObs.unobserve(entry.target);
    }
  });
}, { threshold: .15 });

document.querySelectorAll('.skill-cat').forEach(cat => sectionObs.observe(cat));
