/* =========================================================
   TURBOS PORRAS — script.js
   Motor de scroll único, cargador, brasas, cotizador y WhatsApp.
   Todo el contenido es visible por defecto: las animaciones solo lo mejoran.
   ========================================================= */
(function () {
  'use strict';

  /* Número de WhatsApp del cliente (formato wa.me, con 52). Vacío = se ocultan los envíos por WhatsApp. */
  const WHATSAPP_NUMBER = "526564933523";

  const root = document.documentElement;
  root.classList.add('js');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (reduce) root.classList.add('rm');
  const safe = (fn) => { try { fn(); } catch (e) { if (window.console) console.warn(e); } };
  let vh = innerHeight, vw = innerWidth;
  let hrail = false;

  /* ---------------- WhatsApp ---------------- */
  const waUrl = (t) => 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(t);
  function initWA() {
    if (!WHATSAPP_NUMBER) {
      root.classList.add('nowa');
      $$('[data-wa]').forEach((a) => { a.href = 'tel:+526564933523'; a.removeAttribute('data-wa'); });
      return;
    }
    $$('[data-wa]').forEach((a) => {
      a.href = waUrl(a.dataset.wa);
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    });
    const lbl = $('#waLbl');
    if (lbl) {
      setTimeout(() => lbl.classList.add('show'), 6000);
      setTimeout(() => lbl.classList.remove('show'), 13000);
    }
  }

  /* ---------------- Cargador ---------------- */
  function initLoader() {
    const L = $('#loader');
    if (!L) { root.classList.add('ready'); return; }
    const ring = $('.ld-ring'), pct = $('#ldPct');
    root.classList.add('lock');
    const t0 = performance.now(), DUR = 1600;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      L.classList.add('out');
      root.classList.remove('lock');
      root.classList.add('ready');
      setTimeout(() => L.classList.add('done'), 780);
    };
    const tick = (now) => {
      if (done) return;
      const p = clamp((now - t0) / DUR);
      if (ring) ring.style.strokeDashoffset = String(1735 * (1 - p));
      if (pct) pct.textContent = Math.round(p * 100) + '%';
      if (p < 1) requestAnimationFrame(tick); else finish();
    };
    requestAnimationFrame(tick);
    setTimeout(finish, 2200);   // máximo absoluto
  }

  /* ---------------- Revelado con respaldo por geometría ---------------- */
  let revealEls = [];
  const showEl = (el) => el.classList.add('in');
  function initReveal() {
    revealEls = $$('.rv, .mk:not(.hw)');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => {
        es.forEach((e) => { if (e.isIntersecting) { showEl(e.target); io.unobserve(e.target); } });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      revealEls.forEach((e) => io.observe(e));
    } else revealEls.forEach(showEl);
  }
  function revealGeo() {
    const h = innerHeight;
    revealEls.forEach((el) => {
      if (el.classList.contains('in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < h * 0.96 && r.bottom > 0) showEl(el);
    });
  }

  /* ---------------- Carril horizontal ---------------- */
  function setupRail() {
    const rail = $('#catRail'), track = $('#catTrack');
    if (!rail || !track) return;
    const want = innerWidth >= 1024 && !reduce;
    if (want) {
      root.classList.add('hrail');
      const tw = track.scrollWidth;
      rail.style.height = (tw - innerWidth + innerHeight) + 'px';
    } else {
      root.classList.remove('hrail');
      rail.style.height = '';
      track.style.transform = '';
    }
    hrail = want;
  }

  /* ---------------- Motor de scroll ---------------- */
  const H = {};
  let secs = [];
  const words = $$('.w');
  const declCta = $('.decl-cta');
  let lastWords = -1;

  H.decl = (p) => {
    const n = words.length;
    const count = reduce ? n : Math.round(clamp(p / 0.78) * n);
    if (count !== lastWords) {
      words.forEach((w, i) => w.classList.toggle('lit', i < count));
      lastWords = count;
    }
    if (declCta) declCta.classList.toggle('show', reduce || p > 0.85);
  };

  const catTrack = $('#catTrack'), catBar = $('#catBar'), catCount = $('#catCount');
  const panels = $$('.panel');
  H.rail = (p) => {
    if (!hrail || !catTrack) return;
    const tw = catTrack.scrollWidth;
    catTrack.style.transform = 'translate3d(' + (-p * Math.max(0, tw - vw)).toFixed(1) + 'px,0,0)';
    if (catBar) catBar.style.width = (p * 100).toFixed(1) + '%';
    const idx = clamp(Math.round(p * (panels.length - 1)), 0, panels.length - 1);
    if (catCount) catCount.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(panels.length).padStart(2, '0') + ' · ' + (panels[idx].dataset.name || '');
  };
  function updatePanels() {
    const stack = !hrail && vw < 1024;
    panels.forEach((pn, i) => {
      const r = pn.getBoundingClientRect();
      if (!pn.classList.contains('on')) {
        let on;
        if (reduce) on = true;
        else if (hrail) { const cx = r.left + r.width / 2; on = cx > vw * 0.12 && cx < vw * 0.88; }
        else on = r.top < vh * 0.72 && r.bottom > vh * 0.25;
        if (on) pn.classList.add('on');
      }
      if (stack && !reduce) {
        const nx = panels[i + 1];
        let t = 0;
        if (nx) {
          const nr = nx.getBoundingClientRect();
          t = clamp(1 - (nr.top - r.top - 14) / Math.max(1, r.height));
        }
        pn.style.transform = t > 0.001 ? 'scale(' + (1 - 0.04 * t).toFixed(4) + ')' : '';
        pn.style.filter = t > 0.001 ? 'brightness(' + (1 - 0.35 * t).toFixed(3) + ')' : '';
      } else if (pn.style.transform) { pn.style.transform = ''; pn.style.filter = ''; }
    });
  }

  const engStage = $('#engStage');
  const wheels = $$('.wheel');
  const ecards = $$('#ecards li');
  let lastDur = 0, lastAct = -2;
  H.eng = (p) => {
    if (!engStage) return;
    const e = reduce ? 1 : clamp((p - 0.15) / 0.7);
    engStage.style.setProperty('--e', e.toFixed(3));
    const dur = +(6 - 4.8 * e).toFixed(2);
    if (Math.abs(dur - lastDur) > 0.08) {
      lastDur = dur;
      wheels.forEach((w) => { w.style.animationDuration = dur + 's'; });
    }
    const act = e < 0.05 ? -1 : Math.min(3, Math.floor(e * 4));
    if (act !== lastAct) { lastAct = act; ecards.forEach((c, i) => c.classList.toggle('act', i === act)); }
  };

  /* Proceso: tráiler sobre la carretera */
  const road = $('#road'), roadH = $('#roadH'), roadV = $('#roadV'), pathH = $('#pathH'), pathV = $('#pathV');
  const truck = $('#truck'), procBody = $('#procBody'), stations = $$('#stations li');
  H.proc = () => {
    if (!road || !truck || !procBody || !roadH) return;
    const horiz = getComputedStyle(roadH).display !== 'none';
    const svg = horiz ? roadH : roadV, path = horiz ? pathH : pathV;
    const vbw = horiz ? 1200 : 80, vbh = horiz ? 360 : 1000;
    const br = procBody.getBoundingClientRect();
    const p = clamp((vh * 0.75 - br.top) / (br.height * 0.9));
    const len = path.getTotalLength();
    const pt = path.getPointAtLength(p * len);
    const pt2 = path.getPointAtLength(Math.min(len, p * len + 2));
    const sr = svg.getBoundingClientRect(), rr = road.getBoundingClientRect();
    let sx, sy, ox = 0, oy = 0;
    if (horiz) { sx = sy = Math.min(sr.width / vbw, sr.height / vbh); ox = (sr.width - vbw * sx) / 2; oy = (sr.height - vbh * sy) / 2; }
    else { sx = sr.width / vbw; sy = sr.height / vbh; }
    const X = (sr.left - rr.left) + ox + pt.x * sx;
    const Y = (sr.top - rr.top) + oy + pt.y * sy;
    const ang = Math.atan2((pt2.y - pt.y) * sy, (pt2.x - pt.x) * sx);
    truck.style.transform = 'translate(' + X.toFixed(1) + 'px,' + Y.toFixed(1) + 'px) rotate(' + ang.toFixed(3) + 'rad)';
    stations.forEach((s, i) => s.classList.toggle('on', p >= i * 0.26 + 0.03));
  };

  function engine() {
    vh = innerHeight; vw = innerWidth;
    secs.forEach((s) => {
      const r = s.el.getBoundingClientRect();
      let p;
      if (s.pin) p = clamp(-r.top / Math.max(1, r.height - vh));
      else p = clamp((vh - r.top) / (vh + r.height));
      s.el.style.setProperty('--p', p.toFixed(4));
      const h = H[s.id];
      if (h) safe(() => h(p, r, s.el));
    });
  }

  /* ---------------- Cabecera, boost, cursor ---------------- */
  const hdr = $('#hdr'), boostFill = $('#boostFill'), boostPct = $('#boostPct');
  let lastY = 0;
  function headerBoost() {
    const y = window.scrollY || window.pageYOffset;
    if (hdr) {
      hdr.classList.toggle('solid', y > 40);
      const menuOpen = $('#menu') && $('#menu').classList.contains('open');
      if (!menuOpen) hdr.classList.toggle('hide', y > 160 && y > lastY + 4 ? true : (y < lastY - 4 || y <= 160 ? false : hdr.classList.contains('hide')));
    }
    lastY = y;
    if (boostFill) {
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const pc = clamp(y / max);
      boostFill.style.height = (pc * 100).toFixed(1) + '%';
      if (boostPct) boostPct.textContent = Math.round(pc * 100) + '%';
    }
  }

  function initMenu() {
    const b = $('#burger'), m = $('#menu');
    if (!b || !m) return;
    const set = (open) => {
      m.classList.toggle('open', open);
      b.setAttribute('aria-expanded', String(open));
      m.setAttribute('aria-hidden', String(!open));
      b.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      root.classList.toggle('lock', open);
      if (open && hdr) hdr.classList.remove('hide');
    };
    b.addEventListener('click', () => set(!m.classList.contains('open')));
    $$('a', m).forEach((a) => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && m.classList.contains('open')) { set(false); b.focus(); } });
  }

  function initPointer() {
    const cur = $('#cursor');
    if (fine && !reduce && cur) {
      root.classList.add('cur-on');
      let tx = -100, ty = -100, x = -100, y = -100;
      addEventListener('pointermove', (e) => {
        tx = e.clientX; ty = e.clientY; cur.classList.add('vis');
        cur.classList.toggle('big', !!(e.target.closest && e.target.closest('a,button,label,summary,input,textarea')));
      }, { passive: true });
      document.addEventListener('pointerleave', () => cur.classList.remove('vis'));
      (function loop() {
        x += (tx - x) * 0.18; y += (ty - y) * 0.18;
        cur.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
        requestAnimationFrame(loop);
      })();

      /* botones magnéticos */
      const mags = $$('.mag');
      addEventListener('pointermove', (e) => {
        mags.forEach((m) => {
          const r = m.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
          const d = Math.hypot(dx, dy);
          if (d < 120) m.style.transform = 'translate(' + clamp(dx * 0.15, -8, 8).toFixed(1) + 'px,' + clamp(dy * 0.2, -8, 8).toFixed(1) + 'px)';
          else if (m.style.transform) m.style.transform = '';
        });
      }, { passive: true });
    }

    if (!reduce) {
      /* inclinación 3D de la foto del hero según el puntero */
      const ht = $('#heroTilt'), hero = $('#inicio');
      if (ht && hero && fine) {
        hero.addEventListener('pointermove', (e) => {
          const r = hero.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
          ht.style.setProperty('--ry', (nx * 14).toFixed(2) + 'deg');
          ht.style.setProperty('--rx', (-ny * 12).toFixed(2) + 'deg');
        }, { passive: true });
        hero.addEventListener('pointerleave', () => { ht.style.setProperty('--ry', '0deg'); ht.style.setProperty('--rx', '0deg'); });
      }
      const bt = $('#brandTilt');
      if (bt && fine) {
        bt.addEventListener('pointermove', (e) => {
          const r = bt.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
          bt.style.setProperty('--ry', (nx * 16).toFixed(2) + 'deg');
          bt.style.setProperty('--rx', (-ny * 14).toFixed(2) + 'deg');
        }, { passive: true });
        bt.addEventListener('pointerleave', () => { bt.style.setProperty('--ry', '0deg'); bt.style.setProperty('--rx', '0deg'); });
      }
      /* focos del bento */
      $$('.bn').forEach((b) => b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        b.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }, { passive: true }));
    }
  }

  /* ---------------- Estado abierto / cerrado ---------------- */
  function juarezNow() {
    const mk = (tz) => new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    let parts;
    try { parts = mk('America/Ciudad_Juarez'); } catch (e) { parts = mk('America/Denver'); }
    const g = (t) => (parts.find((p) => p.type === t) || {}).value;
    const map = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };
    return { day: map[g('weekday')], h: parseInt(g('hour'), 10) % 24, m: parseInt(g('minute'), 10) };
  }
  function initOpen() {
    const update = () => {
      let n;
      try { n = juarezNow(); } catch (e) { return; }
      const open = n.h >= 8 && n.h < 19;
      $$('[data-open]').forEach((c) => {
        c.classList.toggle('closed', !open);
        const t = $('[data-open-t]', c);
        if (t) t.textContent = open ? 'Abierto ahora · cerramos a las 19:00' : 'Cerrado · abrimos a las 8:00';
      });
      $$('#days li').forEach((li) => li.classList.toggle('today', +li.dataset.d === n.day));
    };
    update();
    setInterval(update, 60000);
  }

  /* ---------------- FAQ con altura animada ---------------- */
  function initFaq() {
    $$('.faq details').forEach((d) => {
      const s = $('summary', d);
      s.addEventListener('click', (e) => {
        e.preventDefault();
        if (!d.open) {
          d.open = true;
          requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('opn')));
        } else {
          d.classList.remove('opn');
          setTimeout(() => { d.open = false; }, reduce ? 0 : 450);
        }
      });
    });
  }

  /* ---------------- Cotizador ---------------- */
  function initQuote() {
    const f = $('#quoForm');
    if (!f) return;
    const q = (id) => $(id);
    const piezas = () => $$('input[name="pieza"]:checked', f).map((i) => i.value);
    const val = (n) => ((f.elements[n] && f.elements[n].value) || '').trim();
    const zona = () => { const z = $('input[name="zona"]:checked', f); return z ? z.value : 'Cd. Juárez'; };
    const fecha = new Date().toLocaleDateString('es-MX', { day: '2-digit', month: 'long', year: 'numeric' });
    const upd = () => {
      q('#tPiezas').textContent = piezas().join(', ') || '—';
      q('#tMotor').textContent = val('motor') || '—';
      q('#tDetalle').textContent = val('detalle') || '—';
      q('#tNombre').textContent = val('nombre') || '—';
      q('#tZona').textContent = zona();
      q('#tFecha').textContent = fecha;
    };
    f.addEventListener('input', upd);
    f.addEventListener('change', upd);
    upd();
    const err = q('#qErr');
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const nombre = val('nombre');
      const ps = piezas(), det = val('detalle');
      let msg = '';
      if (!nombre) msg = 'Dinos tu nombre para poder atenderte.';
      else if (!ps.length && !det) msg = 'Elige al menos una pieza o cuéntanos qué necesita tu motor.';
      if (msg) { err.textContent = msg; err.hidden = false; (nombre ? $('#detalle') : $('#nombre')).focus(); return; }
      err.hidden = true;
      if (!WHATSAPP_NUMBER) return;
      const texto = 'Hola, soy ' + nombre + '. Quiero cotizar: ' + (ps.join(', ') || 'una refacción') + '. Motor: ' + (val('motor') || 'por definir') + '. Detalle: ' + (det || 'sin detalle') + '. Zona: ' + zona() + '. Lo vi en la página de Turbos Porras.';
      const st = q('#stamp');
      if (st) { st.classList.remove('go'); void st.offsetWidth; st.classList.add('go'); }
      window.open(waUrl(texto), '_blank', 'noopener');
    });
  }

  /* ---------------- Brasas (canvas) ---------------- */
  function Brasas(cv, o) {
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    let w = 0, h = 0, dpr = 1, parts = [], streaks = [], running = false, vis = true;
    const mouse = { x: -999, y: -999 };
    const small = () => innerWidth < 768;
    function origin() { const m = innerWidth < 1024; return { x: w * (m ? o.oxm : o.oxd), y: h * (m ? o.oym : o.oyd) }; }
    function spawn(p, init) {
      const og = origin(), a = Math.random() * 6.283, r = Math.random() * 70;
      p.x = og.x + Math.cos(a) * r; p.y = og.y + Math.sin(a) * r;
      p.vx = 0.6 + Math.random() * 1.6; p.vy = -(0.1 + Math.random() * 0.9);
      p.r = 0.8 + Math.random() * 2.2; p.life = 0; p.max = 140 + Math.random() * 180;
      p.ph = Math.random() * 6.283; p.amp = 0.2 + Math.random() * 0.6;
      if (init) { p.life = Math.random() * p.max; p.x += p.vx * p.life * 0.6; p.y += p.vy * p.life * 0.6; }
    }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = Math.max(1, w * dpr); cv.height = Math.max(1, h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = small() ? o.nm : o.nd;
      parts = []; for (let i = 0; i < n; i++) { const p = {}; spawn(p, true); parts.push(p); }
      streaks = []; for (let i = 0; i < (o.streaks || 0); i++) streaks.push({ x: Math.random() * w, y: Math.random() * h, l: 60 + Math.random() * 100, v: 3 + Math.random() * 5 });
    }
    function frame() {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,.2)';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (const s of streaks) {
        s.x += s.v; if (s.x - s.l > w) { s.x = -s.l; s.y = Math.random() * h; }
        const g = ctx.createLinearGradient(s.x - s.l, 0, s.x, 0);
        g.addColorStop(0, 'rgba(244,238,230,0)'); g.addColorStop(1, 'rgba(244,238,230,.16)');
        ctx.strokeStyle = g; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(s.x - s.l, s.y); ctx.lineTo(s.x, s.y); ctx.stroke();
      }
      for (const p of parts) {
        p.life++;
        const t = p.life / p.max;
        p.x += p.vx; p.y += p.vy + Math.sin(p.life * 0.05 + p.ph) * p.amp;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 110 && d > 0.1) { p.vx += dx / d * 0.35; p.vy += dy / d * 0.35; p.vx = clamp(p.vx, -1, 4); p.vy = clamp(p.vy, -2.5, 1.5); }
        if (t >= 1 || p.x > w + 20 || p.y < -20) { spawn(p, false); continue; }
        const c = t < 0.33 ? '245,166,35' : t < 0.66 ? '232,83,31' : '190,45,40';
        const a = (1 - t) * 0.9;
        ctx.fillStyle = 'rgba(' + c + ',' + (a * 0.18).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.2, 0, 6.283); ctx.fill();
        ctx.fillStyle = 'rgba(' + c + ',' + a.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
    }
    function loop() { if (!running) return; frame(); requestAnimationFrame(loop); }
    function setRun() {
      const want = vis && !document.hidden && !reduce;
      if (want && !running) { running = true; requestAnimationFrame(loop); }
      else if (!want) running = false;
    }
    resize();
    if (reduce) { for (let i = 0; i < 90; i++) frame(); return; }
    addEventListener('resize', resize);
    addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; }, { passive: true });
    document.addEventListener('visibilitychange', setRun);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => { vis = es[0].isIntersecting; setRun(); }).observe(cv);
    }
    setRun();
  }

  /* ---------------- Orquestación ---------------- */
  let ticking = false;
  function frameAll() {
    safe(engine); safe(revealGeo); safe(headerBoost); safe(updatePanels);
  }
  function req() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; frameAll(); });
  }

  safe(initLoader);
  safe(initWA);
  safe(initReveal);
  safe(initMenu);
  safe(initPointer);
  safe(initOpen);
  safe(initFaq);
  safe(initQuote);
  safe(() => Brasas($('#brasas'), { nd: 90, nm: 40, oxd: 0.72, oyd: 0.5, oxm: 0.55, oym: 0.74, streaks: 14 }));
  safe(() => Brasas($('#brasas2'), { nd: 40, nm: 20, oxd: 0.8, oyd: 0.5, oxm: 0.6, oym: 0.5, streaks: 0 }));
  secs = $$('[data-sec]').map((el) => ({ el, id: el.dataset.sec, pin: el.hasAttribute('data-pin') }));
  safe(setupRail);
  if (reduce) panels.forEach((p) => p.classList.add('on'));
  root.classList.add('ok');
  frameAll();

  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', () => { safe(setupRail); req(); });
  addEventListener('load', () => { safe(setupRail); frameAll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { safe(setupRail); frameAll(); });
  setTimeout(() => { safe(setupRail); frameAll(); }, 2000);
  setTimeout(frameAll, 3500);
})();
