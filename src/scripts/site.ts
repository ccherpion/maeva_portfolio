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
document.querySelectorAll<HTMLElement>('.split').forEach(h => splitLetters(h, h.matches('h1') ? 16 : 9));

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
    if (el.classList.contains('reveal')) el.style.setProperty('--d', `${Math.min(n, 6) * 0.04}s`);
    el.classList.add('in');
    if (el.classList.contains('stats')) {
      el.querySelectorAll<HTMLElement>('dd').forEach(countUp);
      el.querySelectorAll<HTMLElement>('dt').forEach(decode);
    }
    if (el.matches('.kicker, .section-head .k:first-child')) decode(el);
    observer.unobserve(el);
  });
}, { threshold: 0.05, rootMargin: '0px 0px 40px 0px' });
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

// ——— Fil doré : une forme par page (pelote, bobine, tissage), qui se défait et se réenroule d'une page à l'autre ———
const canvas = document.querySelector<HTMLCanvasElement>('canvas.cloud');
const slot = canvas?.parentElement;
const context = canvas?.getContext('2d');
if (canvas && slot && context) {
  type Point = [number, number, number];
  type Shape = 'pearl' | 'ring' | 'drape';
  // Chaque forme = S brins de L points : même nombre de points partout, pour passer de l'une à l'autre
  const S = 14, L = 110;
  const golden = 2.39996;
  const builders: Record<Shape, (s: number, i: number) => Point> = {
    // Pelote : des cercles de fil enroulés dans toutes les directions
    pearl: (s, i) => {
      const y = 1 - 2 * (s + 0.5) / S, r = Math.sqrt(1 - y * y), a = s * golden;
      const n: Point = [Math.cos(a) * r, y, Math.sin(a) * r];
      const ref: Point = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      const u: Point = [n[1] * ref[2] - n[2] * ref[1], n[2] * ref[0] - n[0] * ref[2], n[0] * ref[1] - n[1] * ref[0]];
      const lu = Math.hypot(...u); u[0] /= lu; u[1] /= lu; u[2] /= lu;
      const v: Point = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
      const t = (i / (L - 1)) * Math.PI * 2, R = 0.86 + 0.04 * Math.sin(s * 1.7);
      return [0, 1, 2].map(k => R * (Math.cos(t) * u[k] + Math.sin(t) * v[k])) as Point;
    },
    // Bobine : un seul fil enroulé en spirale autour d'un cylindre
    ring: (s, i) => {
      const p = (s * L + i) / (S * L - 1), turns = 16, a = p * turns * Math.PI * 2;
      const r = 0.5 + 0.06 * Math.sin(p * Math.PI);
      return [Math.cos(a) * r, -0.78 + 1.56 * p, Math.sin(a) * r];
    },
    // Tissage : fils de chaîne et de trame qui passent dessus-dessous, dans un tissu qui ondule
    drape: (s, i) => {
      const half = S / 2, warp = s < half, k = warp ? s : s - half;
      const pos = (k + 0.5) / half * 2 - 1, run = i / (L - 1) * 2 - 1;
      const x = warp ? pos : run, z = warp ? run : pos;
      const weave = 0.035 * Math.sin((run + 1) * half * Math.PI / 2 + (k % 2) * Math.PI) * (warp ? 1 : -1);
      return [x * 0.9, 0.15 * Math.sin(x * 3.2 + z * 0.9) + weave, z * 0.9];
    },
  };
  const tilt: Record<Shape, number> = { pearl: 0.3, ring: 0.42, drape: 0.62 };
  const make = (shape: Shape) => Array.from({ length: S * L }, (_, g) => builders[shape](Math.floor(g / L), g % L));
  const shape = (slot.dataset.shape as Shape) || 'pearl';
  let previous: Shape | null = null;
  try { previous = sessionStorage.getItem('maeva-shape') as Shape | null; sessionStorage.setItem('maeva-shape', shape); } catch {}
  const target = make(shape);
  const startShape = previous && previous !== shape && builders[previous] && !reduceMotion ? previous : shape;
  const from = make(startShape);
  const current = from.map(p => p.slice() as Point);
  let tiltNow = tilt[startShape];
  const tiltFrom = tiltNow;
  let morphStart = startShape !== shape ? performance.now() + 120 : 0;
  let angle = 0.9, visible = true, color = '#a07a3c', ripple = startShape === 'drape' ? 1 : 0;
  const rippleFrom = ripple;
  // Au premier affichage, le fil se déroule progressivement
  let drawn = reduceMotion || startShape !== shape ? 1 : 0;
  const ease = (x: number) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const readColor = () => { color = getComputedStyle(root).getPropertyValue('--cloud').trim() || color; };

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const size = slot.getBoundingClientRect().width;
    canvas.width = Math.round(size * ratio);
    canvas.height = Math.round(size * ratio);
  };
  const projected = new Float32Array(S * L * 3);
  const draw = (time: number) => {
    const W = canvas.width, H = canvas.height, R = W * 0.42;
    const lineScale = Math.max(W / 700, 0.7 * Math.min(window.devicePixelRatio || 1, 2));
    context.clearRect(0, 0, W, H);
    context.strokeStyle = color;
    context.lineCap = 'butt';
    context.lineJoin = 'round';
    const ca = Math.cos(angle), sa = Math.sin(angle), ct = Math.cos(tiltNow), st = Math.sin(tiltNow);
    const wave = time / 900;
    current.forEach(([x, y0, z], g) => {
      const y = y0 + ripple * 0.05 * Math.sin(wave + x * 3.2 + z * 1.4);
      const x1 = x * ca + z * sa, z1 = -x * sa + z * ca;
      projected[g * 3] = W / 2 + x1 * R;
      projected[g * 3 + 1] = H / 2 + (y * ct - z1 * st) * R;
      projected[g * 3 + 2] = y * st + z1 * ct;
    });
    // La bobine est un seul fil continu : ses brins sont reliés bout à bout. Les autres formes ont S brins séparés.
    const joined = shape === 'ring' && !morphStart;
    const runs = joined ? [[0, S * L]] : Array.from({ length: S }, (_, k) => [k * L, L]);
    // Chaque brin est tracé d'un seul trait, découpé seulement quand la profondeur change de palier :
    // pas de raccords segment par segment, donc ni trous ni pointillés le long du fil.
    const LEVELS = 10;
    for (const [start, length] of runs) {
      const count = Math.max(1, Math.floor((length - 1) * drawn));
      let level = -1;
      for (let i = 0; i < count; i++) {
        const a = (start + i) * 3, b = a + 3;
        const depth = (projected[a + 2] + projected[b + 2]) / 2;
        const next = Math.max(0, Math.min(LEVELS - 1, Math.floor((depth + 1) / 2 * LEVELS)));
        if (next !== level) {
          if (level >= 0) context.stroke();
          level = next;
          const d = (level + 0.5) / LEVELS * 2 - 1;
          context.globalAlpha = 0.14 + 0.72 * (d + 1) / 2;
          context.lineWidth = (0.9 + (d + 1) * 0.55) * lineScale;
          context.beginPath();
          context.moveTo(projected[a], projected[a + 1]);
        }
        context.lineTo(projected[b], projected[b + 1]);
      }
      context.stroke();
    }
    context.globalAlpha = 1;
  };
  const step = (now: number) => {
    if (morphStart) {
      const p = Math.max(0, Math.min(1, (now - morphStart) / 1500)), e = ease(p);
      for (let i = 0; i < current.length; i++) for (let k = 0; k < 3; k++) current[i][k] = from[i][k] + (target[i][k] - from[i][k]) * e;
      tiltNow = tiltFrom + (tilt[shape] - tiltFrom) * e;
      ripple = rippleFrom + ((shape === 'drape' ? 1 : 0) - rippleFrom) * e;
      if (p >= 1) morphStart = 0;
    }
    if (drawn < 1) drawn = Math.min(1, drawn + 0.012);
    if (!reduceMotion) angle += 0.0025;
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

// ——— Carte OpenStreetMap : chargée à la demande, teintée selon le thème, repère sur La Teste-de-Buch ———
const maps = document.querySelectorAll<HTMLElement>('.map');
if (maps.length) {
  const HOME: [number, number] = [44.6306, -1.1449];
  const made: { invalidateSize: () => void }[] = [];
  const init = async (element: HTMLElement) => {
    // Feuille de style de Leaflet, servie depuis public/vendor (chargée une seule fois, à la première carte)
    const css = new Promise<void>(resolve => {
      if (document.querySelector('link[data-leaflet]')) return resolve();
      const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: '/vendor/leaflet.css' });
      link.dataset.leaflet = '1';
      link.onload = link.onerror = () => resolve();
      document.head.append(link);
    });
    const [{ default: L }] = await Promise.all([import('leaflet'), css]);
    const fly = !!element.dataset.fly && !reduceMotion, zoom = +(element.dataset.zoom ?? 11);
    const map = L.map(element, { zoomControl: true, scrollWheelZoom: false, dragging: !L.Browser.mobile, attributionControl: true })
      .setView(fly ? [46.6, 2.4] : HOME, fly ? 5 : zoom);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
    }).addTo(map);
    L.marker(HOME, { icon: L.divIcon({ className: '', html: '<div class="pin"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }), keyboard: false, interactive: false }).addTo(map);
    map.attributionControl.setPrefix(false);
    made.push(map);
    setTimeout(() => { map.invalidateSize(); if (fly) map.flyTo(HOME, zoom, { duration: 2.6 }); }, 350);
  };
  const mapObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    const element = entry.target as HTMLElement;
    if (!entry.isIntersecting || element.dataset.ready) return;
    element.dataset.ready = '1';
    mapObserver.unobserve(element);
    init(element);
  }), { threshold: 0.3 });
  maps.forEach(m => mapObserver.observe(m));
  // Le panneau contact s'ouvre en glissant : on recalcule la taille de sa carte à l'arrivée
  document.querySelectorAll('[data-drawer="drawer-contact"]').forEach(b => b.addEventListener('click', () =>
    setTimeout(() => made.forEach(map => map.invalidateSize()), 600)));
}
