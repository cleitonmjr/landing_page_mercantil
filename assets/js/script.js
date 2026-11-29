/* =========================================================
   CONFIGURAÇÃO — edite aqui os dados da loja
   ========================================================= */
const CONFIG = {
  whatsapp: '5588999375330',            // DDI + DDD + número, só dígitos
  phoneLabel: '(88) 99937-5330',
  whatsappMessage: 'Olá! Vim pelo site do Mercantil Cleilton Morais e gostaria de fazer um pedido.',
  instagram: 'cleitonmoraismercantil',
  address: 'Av. 25 de Setembro, 714 — Reriutaba, Ceará',
  mapsQuery: 'Av. 25 de Setembro, 714, Reriutaba, CE',
  // Horários por dia (0 = domingo ... 6 = sábado), um ou mais turnos. null = fechado.
  hours: {
    0: [['07:00', '11:00']],
    1: [['06:30', '12:00'], ['14:00', '19:30']],
    2: [['06:30', '12:00'], ['14:00', '19:30']],
    3: [['06:30', '12:00'], ['14:00', '19:30']],
    4: [['06:30', '12:00'], ['14:00', '19:30']],
    5: [['06:30', '12:00'], ['14:00', '19:30']],
    6: [['06:30', '12:00'], ['14:00', '19:30']],
  },
};

/* ========================================================= */

document.documentElement.classList.remove('no-js');

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const DAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

/* ---------- Dados dinâmicos ---------- */
function fillData() {
  const wa = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(CONFIG.whatsappMessage)}`;
  $$('[data-wa]').forEach(a => (a.href = wa));
  $$('[data-ig]').forEach(a => (a.href = `https://instagram.com/${CONFIG.instagram}`));
  $$('[data-maps]').forEach(a => (a.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(CONFIG.mapsQuery)}`));
  $$('[data-map]').forEach(f => (f.src = `https://www.google.com/maps?q=${encodeURIComponent(CONFIG.mapsQuery)}&z=16&output=embed`));
  $$('[data-field="address"]').forEach(el => (el.textContent = CONFIG.address));
  $$('[data-field="phone"]').forEach(el => (el.textContent = CONFIG.phoneLabel));
  $$('[data-field="instagram"]').forEach(el => (el.textContent = CONFIG.instagram));
  $$('[data-year]').forEach(el => (el.textContent = new Date().getFullYear()));

  const today = new Date().getDay();
  const nice = t => t.replace(':', 'h');
  const fmt = h => (h ? h.map(([a, b]) => `${nice(a)} – ${nice(b)}`).join('<br>') : 'Fechado');
  // Lista começando na segunda
  const order = [1, 2, 3, 4, 5, 6, 0];
  $$('[data-hours]').forEach(ul => {
    ul.innerHTML = order
      .map(d => `<li class="${d === today ? 'is-today' : ''}"><span>${DAYS[d]}</span><span>${fmt(CONFIG.hours[d])}</span></li>`)
      .join('');
  });

  // Versão resumida (agrupa dias com o mesmo horário)
  const groups = [];
  order.forEach(d => {
    const label = fmt(CONFIG.hours[d]);
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.days.push(d);
    else groups.push({ label, days: [d] });
  });
  const short = d => DAYS[d].slice(0, 3);
  $$('[data-hours-short]').forEach(ul => {
    ul.innerHTML = groups
      .map(g => `<li><span>${g.days.length > 1 ? `${short(g.days[0])}–${short(g.days.at(-1))}` : short(g.days[0])}</span><span>${g.label}</span></li>`)
      .join('');
  });
}

/* ---------- Aberto / fechado em tempo real ---------- */
function updateStatus() {
  const now = new Date();
  const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const minutes = now.getHours() * 60 + now.getMinutes();
  const h = CONFIG.hours[now.getDay()];
  const nice = t => t.replace(':', 'h');

  let open = false;
  let text;
  const current = h && h.find(([a, b]) => minutes >= toMin(a) && minutes < toMin(b));
  const next = h && h.find(([a]) => minutes < toMin(a));
  if (current) {
    open = true;
    const left = toMin(current[1]) - minutes;
    text = left <= 60 ? `Aberto · fecha em ${left} min` : `Aberto agora · até ${nice(current[1])}`;
  } else if (next) {
    text = `Fechado · abre hoje às ${nice(next[0])}`;
  } else {
    for (let i = 1; i <= 7; i++) {
      const d = (now.getDay() + i) % 7;
      if (CONFIG.hours[d]) {
        text = `Fechado · abre ${i === 1 ? 'amanhã' : DAYS[d].toLowerCase()} às ${nice(CONFIG.hours[d][0][0])}`;
        break;
      }
    }
  }

  $$('[data-status]').forEach(el => {
    el.classList.toggle('is-open', open);
    el.classList.toggle('is-closed', !open);
    $('b', el).textContent = el.classList.contains('status--inline') ? (open ? 'Aberto' : 'Fechado') : text;
  });
}

/* ---------- Header + progresso + FAB ---------- */
function initScrollUI() {
  const header = $('.header');
  const bar = $('.progress span');
  const fab = $('.fab');
  let lastY = scrollY;
  let ticking = false;
  // Medidas em cache: evita forçar layout a cada frame de scroll
  let heroH = 0, max = 0;
  const measure = () => {
    heroH = $('.hero').offsetHeight;
    max = document.documentElement.scrollHeight - innerHeight;
  };
  measure();
  addEventListener('resize', measure, { passive: true });
  addEventListener('load', measure);

  const onScroll = () => {
    const y = scrollY;
    const menuOpen = document.body.classList.contains('is-locked');
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    header.classList.toggle('is-scrolled', y > 30);
    header.classList.toggle('is-hidden', !menuOpen && y > lastY && y > 400);
    fab.classList.toggle('is-visible', y > heroH * 0.7);
    lastY = y;
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();
  // Mantém o header visível quando recebe foco pelo teclado
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));

  // Link ativo na navegação
  const links = $$('.nav a');
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) links.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === `#${e.target.id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => io.observe(s));
}

/* ---------- Menu mobile ---------- */
function initMenu() {
  const btn = $('.burger');
  const menu = $('#menu');
  // Conteúdo atrás do menu fica inerte enquanto ele está aberto
  const behind = [$('main'), $('.footer'), $('.fab')];
  const set = open => {
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', !open);
    behind.forEach(el => el && (el.inert = open));
    document.body.classList.toggle('is-locked', open);
    $('.header').classList.remove('is-hidden');
    if (open) $('a', menu).focus({ preventScroll: true });
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach(a => a.addEventListener('click', () => set(false)));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) { set(false); btn.focus(); }
  });
  matchMedia('(min-width: 1081px)').addEventListener('change', e => e.matches && set(false));
}

/* ---------- Reveal + contadores ---------- */
function initReveal() {
  const items = $$('.reveal, .title');
  if (reduceMotion) { items.forEach(el => el.classList.add('is-in')); }
  else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    items.forEach(el => io.observe(el));
  }

  const nf = new Intl.NumberFormat('pt-BR');
  const counters = $$('[data-count]');
  const run = el => {
    const target = +el.dataset.count;
    if (reduceMotion) { el.textContent = nf.format(target); return; }
    const dur = 1800;
    const t0 = performance.now();
    const step = t => {
      const p = Math.min((t - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = nf.format(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io2 = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { run(e.target); io2.unobserve(e.target); } });
  }, { threshold: 0.6 });
  counters.forEach(c => io2.observe(c));
}

/* ---------- Hero: tilt 3D com o mouse ---------- */
function initTilt() {
  const el = $('[data-tilt]');
  if (!el || !finePointer || reduceMotion) return;
  const hero = $('.hero');
  const tags = $$('[data-depth]', el);
  let raf, r;
  hero.addEventListener('pointerenter', () => (r = hero.getBoundingClientRect()));
  hero.addEventListener('pointermove', e => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      r ||= hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(1000px) rotateY(${x * 10}deg) rotateX(${-y * 8}deg)`;
      tags.forEach(t => {
        const d = +t.dataset.depth;
        t.style.translate = `${x * d}px ${y * d}px`;
      });
    });
  });
  hero.addEventListener('pointerleave', () => {
    el.style.transform = '';
    tags.forEach(t => (t.style.translate = ''));
  });
}

/* ---------- Parallax leve ---------- */
function initParallax() {
  const items = $$('[data-parallax]');
  if (!items.length || reduceMotion) return;
  let ticking = false;
  // Todos os itens compartilham o mesmo pai: mede uma vez e só enquanto visível
  const parent = items[0].parentElement;
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(parent);
  const update = () => {
    ticking = false;
    if (!visible) return;
    const r = parent.getBoundingClientRect();
    const c = r.top + r.height / 2 - innerHeight / 2;
    items.forEach(el => (el.style.translate = `0 ${(c * +el.dataset.parallax).toFixed(1)}px`));
  };
  addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
  update();
}

/* ---------- Botões magnéticos ---------- */
function initMagnetic() {
  if (!finePointer || reduceMotion) return;
  $$('.magnetic').forEach(btn => {
    let r, raf;
    btn.addEventListener('pointerenter', () => (r = btn.getBoundingClientRect()));
    btn.addEventListener('pointermove', e => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        r ||= btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.18}px, ${y * 0.3}px)`;
      });
    });
    btn.addEventListener('pointerleave', () => { cancelAnimationFrame(raf); r = null; btn.style.transform = ''; });
  });
}

/* ---------- Painéis de diferenciais ---------- */
function initPanels() {
  const panels = $$('.panel');
  const activate = p => panels.forEach(x => {
    const on = x === p;
    x.classList.toggle('is-active', on);
    $('.panel__toggle', x)?.setAttribute('aria-expanded', on);
  });
  const wide = matchMedia('(min-width: 901px)');
  panels.forEach(p => {
    p.addEventListener('click', () => activate(p));
    p.addEventListener('mouseenter', () => { if (finePointer && wide.matches) activate(p); });
  });
}

/* ---------- Slider de depoimentos ---------- */
function initSlider() {
  const root = $('[data-slider]');
  if (!root) return;
  const track = $('.slider__track', root);
  const bar = $('.slider__bar span', root);
  const prev = $('[data-prev]', root);
  const next = $('[data-next]', root);
  const step = () => ($('.review', track).offsetWidth + 20);

  // Largura da barra só muda no resize; no scroll, só transform
  let w = 1, max = 0, queued = false;
  const setW = () => {
    w = track.clientWidth / track.scrollWidth;
    max = track.scrollWidth - track.clientWidth;
    bar.style.width = `${w * 100}%`;
  };
  const update = () => {
    queued = false;
    const p = max > 0 ? track.scrollLeft / max : 0;
    bar.style.transform = `translateX(${(p * (1 - w) / w) * 100}%)`;
    prev.disabled = track.scrollLeft < 5;
    next.disabled = track.scrollLeft > max - 5;
  };
  track.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', () => { setW(); update(); }, { passive: true });
  prev.addEventListener('click', () => track.scrollBy({ left: -step() }));
  next.addEventListener('click', () => track.scrollBy({ left: step() }));
  track.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
  });

  // Arrastar com o mouse (touch já é nativo)
  let down = false, startX = 0, startLeft = 0, moved = false;
  track.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') return;
    down = true; moved = false; startX = e.clientX; startLeft = track.scrollLeft;
  });
  addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 4 && !moved) { moved = true; track.classList.add('is-dragging'); }
    if (moved) track.scrollLeft = startLeft - dx;
  });
  addEventListener('pointerup', () => {
    if (!down) return;
    down = false;
    if (moved) {
      track.classList.remove('is-dragging');
      // Encaixa no card mais próximo
      const s = step();
      track.scrollTo({ left: Math.round(track.scrollLeft / s) * s, behavior: 'smooth' });
    }
  });
  setW();
  update();
}

/* ---------- Init ---------- */
fillData();
updateStatus();
setInterval(updateStatus, 30_000);
initScrollUI();
initMenu();
initReveal();
initTilt();
initParallax();
initMagnetic();
initPanels();
initSlider();
