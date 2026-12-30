// Comportements du site : thème, menu mobile, panneaux latéraux, nuage de points, animations.

const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ——— Thème clair / sombre ———
const themeButtons = document.querySelectorAll<HTMLButtonElement>('.theme-button');
function applyTheme(theme: string) {
  root.dataset.theme = theme;
  themeButtons.forEach(b => b.setAttribute('aria-pressed', String(theme === 'dark')));
}
applyTheme(root.dataset.theme ?? 'light');
themeButtons.forEach(b => b.addEventListener('click', () => {
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(theme);
  try { localStorage.setItem('maeva-theme', theme); } catch {}
}));
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', event => {
  try { if (localStorage.getItem('maeva-theme')) return; } catch {}
  applyTheme(event.matches ? 'dark' : 'light');
});

// ——— Année du copyright, toujours à jour ———
const copyright = document.getElementById('copyright');
if (copyright?.dataset.template) copyright.textContent = copyright.dataset.template.replace('{year}', String(new Date().getFullYear()));

// ——— Menu mobile ———
const burger = document.querySelector<HTMLButtonElement>('.burger');
const mobileNav = document.getElementById('mobile-nav');
function closeMenu() {
  mobileNav?.classList.remove('open');
  burger?.setAttribute('aria-expanded', 'false');
}
burger?.addEventListener('click', () => {
  const open = mobileNav?.classList.toggle('open') ?? false;
  burger.setAttribute('aria-expanded', String(open));
});

// ——— Panneaux latéraux (profil, contact) : un seul ouvert à la fois ———
const scrim = document.querySelector<HTMLElement>('.scrim');
let openDrawer: HTMLElement | null = null;
let lastFocus: HTMLElement | null = null;
function setDrawer(id: string | null) {
  const next = id && openDrawer?.id !== id ? document.getElementById(id) : null;
  if (openDrawer) {
    openDrawer.classList.remove('open');
    openDrawer.setAttribute('aria-hidden', 'true');
    openDrawer.inert = true;
  }
  document.querySelectorAll<HTMLElement>('[data-drawer]').forEach(b =>
    b.setAttribute('aria-expanded', String(!!next && b.dataset.drawer === next.id)));
  if (next && scrim) {
    closeMenu();
    if (!openDrawer) lastFocus = document.activeElement as HTMLElement | null;
    next.inert = false;
    next.setAttribute('aria-hidden', 'false');
    scrim.hidden = false;
    requestAnimationFrame(() => { next.classList.add('open'); scrim.classList.add('on'); });
    root.classList.add('drawer-lock');
    setTimeout(() => next.querySelector<HTMLElement>('.drawer-close')?.focus({ preventScroll: true }), 50);
  } else if (scrim) {
    scrim.classList.remove('on');
    setTimeout(() => { if (!openDrawer) scrim.hidden = true; }, 400);
    root.classList.remove('drawer-lock');
    lastFocus?.focus?.({ preventScroll: true });
  }
  openDrawer = next;
}
document.querySelectorAll<HTMLElement>('[data-drawer]').forEach(b => b.addEventListener('click', () => setDrawer(b.dataset.drawer ?? null)));
document.querySelectorAll('.drawer-close').forEach(b => b.addEventListener('click', () => setDrawer(null)));
scrim?.addEventListener('click', () => setDrawer(null));
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (openDrawer) setDrawer(null); else closeMenu();
});

// ——— Titres : les lettres arrivent une à une (chaque mot reste insécable) ———
function splitLetters(heading: HTMLElement, step: number) {
  heading.setAttribute('aria-label', heading.textContent?.replace(/\s+/g, ' ').trim() ?? '');
  heading.style.setProperty('--step', `${step}ms`);
  let index = 0;
  const wrap = (node: Node) => {
    [...node.childNodes].forEach(child => {
      if (child.nodeType === Node.TEXT_NODE) {
        const fragment = document.createDocumentFragment();
        (child.textContent ?? '').split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { fragment.append(' '); return; }
          const word = document.createElement('span');
          word.className = 'word';
          word.setAttribute('aria-hidden', 'true');
          [...part].forEach(letter => {
            const span = document.createElement('span');
            span.className = 'ch';
            span.style.setProperty('--i', String(index++));
            span.textContent = letter;
            word.append(span);
          });
          fragment.append(word);
        });
        child.replaceWith(fragment);
      } else if (child.nodeType === Node.ELEMENT_NODE && (child as Element).tagName !== 'BR') wrap(child);
    });
  };
  wrap(heading);
}
document.querySelectorAll<HTMLElement>('.split').forEach(h => splitLetters(h, h.matches('h1') ? 26 : 14));

// ——— Libellés : effet « décodage » à l'apparition ———
const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
function decode(element: HTMLElement) {
  if (reduceMotion) return;
  const nodes: [Text, string][] = [];
  const walk = (n: Node) => n.childNodes.forEach(c => c.nodeType === Node.TEXT_NODE ? nodes.push([c as Text, c.textContent ?? '']) : walk(c));
  walk(element);
  let frame = 0;
  const total = 18;
  const tick = () => {
    frame++;
    nodes.forEach(([node, text]) => {
      const keep = Math.floor(text.length * frame / total);
      node.textContent = text.slice(0, keep) + text.slice(keep).replace(/[^\s·.’'&]/g, () => glyphs[Math.random() * glyphs.length | 0]);
    });
    if (frame < total) requestAnimationFrame(tick); else nodes.forEach(([node, text]) => { node.textContent = text; });
  };
  requestAnimationFrame(tick);
}

// ——— Chiffres clés : comptage jusqu'à la valeur (« 15 ans », « 80 000 € / mois ») ———
function countUp(element: HTMLElement) {
  if (reduceMotion) return;
  const node = [...element.childNodes].find(n => n.nodeType === Node.TEXT_NODE && /\d/.test(n.textContent ?? ''));
  if (!node) return;
  const text = node.textContent ?? '';
  const match = text.match(/^(\D*)(\d+)/);
  if (!match) return;
  const end = +match[2];
  const start = performance.now();
  const tick = (now: number) => {
    const p = Math.min(1, (now - start) / 1100);
    node.textContent = match[1] + Math.round(end * (1 - Math.pow(1 - p, 3))) + text.slice(match[0].length);
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// ——— Apparition au défilement, en cascade pour les éléments voisins ———
const observer = new IntersectionObserver(entries => {
  entries.filter(e => e.isIntersecting).forEach((entry, n) => {
    const el = entry.target as HTMLElement;
    if (el.classList.contains('reveal')) el.style.setProperty('--d', `${Math.min(n, 6) * 0.07}s`);
    el.classList.add('in');
    if (el.classList.contains('stats')) {
      el.querySelectorAll<HTMLElement>('dd').forEach(countUp);
      el.querySelectorAll<HTMLElement>('dt').forEach(decode);
    }
    if (el.matches('.kicker, .section-head .k:first-child')) decode(el);
    observer.unobserve(el);
  });
}, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
document.querySelectorAll('.reveal, .split, .kicker, .section-head .k:first-child').forEach(el => observer.observe(el));

// ——— Halo qui suit la souris sur les cartes ———
if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
  document.addEventListener('pointermove', event => {
    const cardElement = (event.target as Element).closest?.<HTMLElement>('.experience-card');
    if (!cardElement) return;
    const rect = cardElement.getBoundingClientRect();
    cardElement.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    cardElement.style.setProperty('--my', `${event.clientY - rect.top}px`);
  }, { passive: true });
}

// ——— Nuage de points : une forme par page (perle, bague, drapé), transformée d'une page à l'autre ———
const canvas = document.querySelector<HTMLCanvasElement>('canvas.cloud');
const slot = canvas?.parentElement;
const context = canvas?.getContext('2d');
if (canvas && slot && context) {
  type Point = [number, number, number];
  type Shape = 'pearl' | 'ring' | 'drape';
  const N = 1500;
  const golden = 2.39996;
  const builders: Record<Shape, (i: number) => Point> = {
    pearl: i => {
      const y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), t = i * golden;
      return [Math.cos(t) * r * 0.92, y * 0.92, Math.sin(t) * r * 0.92];
    },
    ring: i => {
      const u = (i / N) * Math.PI * 2, v = i * golden * 9, R = 0.66, r = 0.24;
      return [(R + r * Math.cos(v)) * Math.cos(u), r * Math.sin(v), (R + r * Math.cos(v)) * Math.sin(u)];
    },
    drape: i => {
      const side = Math.floor(Math.sqrt(N)), g = i % (side * side);
      const x = (g % side) / (side - 1) * 2 - 1, z = Math.floor(g / side) / (side - 1) * 2 - 1;
      return [x * 0.95, 0.16 * Math.sin(x * 5.5 + z * 0.8) * (0.65 + 0.35 * Math.cos(z * 2.2)), z * 0.95];
    },
  };
  const tilt: Record<Shape, number> = { pearl: 0.35, ring: 1.05, drape: 0.6 };
  const make = (s: Shape) => Array.from({ length: N }, (_, i) => builders[s](i));
  const shape = (slot.dataset.shape as Shape) || 'pearl';
  let previous: Shape | null = null;
  try { previous = sessionStorage.getItem('maeva-shape') as Shape | null; sessionStorage.setItem('maeva-shape', shape); } catch {}
  const target = make(shape);
  const startShape = previous && previous !== shape && builders[previous] && !reduceMotion ? previous : shape;
  const from = make(startShape);
  const current = from.map(p => p.slice() as Point);
  let tiltNow = tilt[startShape];
  const tiltFrom = tiltNow;
  let morphStart = startShape !== shape ? performance.now() + 150 : 0;
  let angle = 0.9, visible = true, color = '#a07a3c', ripple = startShape === 'drape' ? 1 : 0;
  const rippleFrom = ripple;
  const ease = (x: number) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const readColor = () => { color = getComputedStyle(root).getPropertyValue('--cloud').trim() || color; };

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const size = slot.getBoundingClientRect().width;
    canvas.width = Math.round(size * ratio);
    canvas.height = Math.round(size * ratio);
  };
  const draw = (time: number) => {
    const W = canvas.width, H = canvas.height, R = W * 0.42, dotScale = Math.max(W / 900, 0.55 * Math.min(window.devicePixelRatio || 1, 2));
    context.clearRect(0, 0, W, H);
    context.fillStyle = color;
    const ca = Math.cos(angle), sa = Math.sin(angle), ct = Math.cos(tiltNow), st = Math.sin(tiltNow);
    const wave = time / 900;
    for (const [x, y0, z] of current) {
      const y = y0 + ripple * 0.06 * Math.sin(wave + x * 3.2 + z * 1.4);
      const x1 = x * ca + z * sa, z1 = -x * sa + z * ca;
      const y2 = y * ct - z1 * st, z2 = y * st + z1 * ct;
      context.globalAlpha = 0.16 + 0.7 * (z2 + 1) / 2;
      context.beginPath();
      context.arc(W / 2 + x1 * R, H / 2 + y2 * R, (2 + (z2 + 1) * 1.1) * dotScale, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  };
  const step = (now: number) => {
    if (morphStart) {
      const p = Math.max(0, Math.min(1, (now - morphStart) / 1400)), e = ease(p);
      for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) current[i][k] = from[i][k] + (target[i][k] - from[i][k]) * e;
      tiltNow = tiltFrom + (tilt[shape] - tiltFrom) * e;
      ripple = rippleFrom + ((shape === 'drape' ? 1 : 0) - rippleFrom) * e;
      if (p >= 1) morphStart = 0;
    }
    if (!reduceMotion) angle += 0.0022;
    if (visible) draw(reduceMotion ? 0 : now);
    if (!reduceMotion || morphStart) requestAnimationFrame(step);
  };
  readColor();
  resize();
  draw(0);
  canvas.classList.add('ready');
  requestAnimationFrame(step);
  window.addEventListener('resize', () => { resize(); draw(performance.now()); });
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(canvas);
  new MutationObserver(() => { readColor(); draw(performance.now()); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
}
