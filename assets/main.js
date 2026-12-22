/* Hukm Qalbi — Shared interactions & Monochrome Snow-Capped Winter Theme */
(function(){
  'use strict';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Deterministic pseudo-random helper for consistent snow sculpting
  const mulberry32 = (seed) => {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  // Year
  document.querySelectorAll('[data-year]').forEach(el => {
    el.textContent = new Date().getFullYear();
  });

  // Ready class
  requestAnimationFrame(() => document.body.classList.add('ready'));

  // Reveal on intersect
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal, .mask').forEach(el => io.observe(el));
  } else {
    document.querySelectorAll('.reveal, .mask').forEach(el => el.classList.add('in'));
  }

  // Adaptive nav theme
  const nav = document.getElementById('nav');
  if (nav) {
    const themed = document.querySelectorAll('[data-theme]');
    const updateNavTheme = () => {
      const r = nav.getBoundingClientRect();
      const y = r.top + r.height / 2;
      let theme = 'light';
      for (const s of themed) {
        const sr = s.getBoundingClientRect();
        if (sr.top <= y && sr.bottom > y) { theme = s.dataset.theme; break; }
      }
      if (nav.dataset.theme !== theme) nav.dataset.theme = theme;
    };
    updateNavTheme();
    window.addEventListener('scroll', updateNavTheme, { passive: true });
    window.addEventListener('resize', updateNavTheme);
  }

  /* ============================================================
     SNOW-CAPPED FROSTED NAVBAR (procedural ice texture + 3D drift)
     ============================================================ */
  const buildFrostedIceTexture = () => {
    try {
      const c = document.createElement('canvas');
      c.width = 260;
      c.height = 140;
      const ctx = c.getContext('2d');
      if (!ctx) return;

      const rng = mulberry32(4217);
      // Base cloudy frosted haze patches
      for (let i = 0; i < 160; i++) {
        const x = rng() * c.width;
        const y = rng() * c.height;
        const r = 12 + rng() * 34;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        const bright = rng() > 0.45;
        g.addColorStop(0, bright ? 'rgba(255,255,255,0.28)' : 'rgba(155,168,182,0.16)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Fine crystalline frost grain
      for (let i = 0; i < 950; i++) {
        const x = rng() * c.width;
        const y = rng() * c.height;
        const s = 0.6 + rng() * 1.6;
        ctx.fillStyle = rng() > 0.35
          ? `rgba(255,255,255,${(0.18 + rng() * 0.35).toFixed(2)})`
          : `rgba(130,145,160,${(0.08 + rng() * 0.14).toFixed(2)})`;
        ctx.fillRect(x, y, s, s);
      }
      const url = c.toDataURL('image/png');
      document.documentElement.style.setProperty('--nav-frost-tex', `url("${url}")`);
    } catch {}
  };

  const navInner = nav ? nav.querySelector('.nav-inner') : null;
  if (navInner) {
    buildFrostedIceTexture();

    const cap = document.createElement('canvas');
    cap.className = 'nav-snow-cap';
    cap.setAttribute('aria-hidden', 'true');
    navInner.appendChild(cap);

    const drawSnowCap = () => {
      const rect = navInner.getBoundingClientRect();
      const w = Math.max(240, Math.round(rect.width + 4));
      const h = window.innerWidth <= 767 ? 36 : 42;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      cap.width = Math.round(w * dpr);
      cap.height = Math.round(h * dpr);
      cap.style.height = h + 'px';

      const ctx = cap.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const rng = mulberry32(90210 + Math.round(w * 0.1));
      const shoulder = Math.min(44, w * 0.08);
      const startX = 12;
      const endX = w - 12;
      const span = endX - startX;
      const baseLine = h * 0.54;

      // Build smooth organic top & bottom profiles of the snowbank
      const steps = Math.max(120, Math.round(w / 2.2));
      const topPts = [];
      const botPts = [];

      // Layered harmonic frequencies for fluffy natural mounds
      const ph1 = 0.7, ph2 = 2.1, ph3 = 4.4, ph4 = 1.3;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = startX + u * span;

        // Taper smoothly down over rounded pill shoulders at both ends
        const leftDist = x - startX;
        const rightDist = endX - x;
        const edge = Math.min(leftDist, rightDist);
        const taper = edge >= shoulder ? 1 : Math.pow(edge / shoulder, 0.62);

        const mound =
          Math.sin(u * Math.PI * 5.2 + ph1) * 3.2 +
          Math.sin(u * Math.PI * 11.4 + ph2) * 1.9 +
          Math.sin(u * Math.PI * 23.0 + ph3) * 0.95 +
          Math.sin(u * Math.PI * 48.0 + ph4) * 0.45;

        const driftThick = (h * 0.34 + mound) * taper;
        const shoulderDrop = (1 - taper) * (h * 0.36);

        const topY = Math.max(2, baseLine - driftThick + shoulderDrop + (rng() - 0.5) * 1.15);

        // Ragged overhanging snow lip along the bottom edge
        const drip =
          Math.sin(u * Math.PI * 9.0 + 1.2) * 2.1 +
          Math.sin(u * Math.PI * 21.0 + 0.4) * 1.5 +
          Math.sin(u * Math.PI * 44.0 + 3.1) * 1.15 +
          (rng() - 0.4) * 2.2;
        const overhang = (Math.max(-2.5, drip) + 4.5) * taper;
        const botY = Math.min(h - 2, baseLine + overhang + shoulderDrop);

        topPts.push([x, topY]);
        botPts.push([x, botY]);
      }

      // Soft cast shadow just underneath the snow overhang on the frosted pill
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(botPts[0][0], botPts[0][1] + 2);
      for (let i = 1; i < botPts.length; i++) ctx.lineTo(botPts[i][0], botPts[i][1] + 2.5);
      for (let i = botPts.length - 1; i >= 0; i--) ctx.lineTo(botPts[i][0], botPts[i][1] - 4);
      ctx.closePath();
      const shadowGrad = ctx.createLinearGradient(0, baseLine - 4, 0, h);
      shadowGrad.addColorStop(0, 'rgba(90,104,118,0.34)');
      shadowGrad.addColorStop(1, 'rgba(90,104,118,0)');
      ctx.fillStyle = shadowGrad;
      ctx.fill();
      ctx.restore();

      // Create snowbank clipping shape
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(topPts[0][0], topPts[0][1]);
      for (let i = 1; i < topPts.length; i++) ctx.lineTo(topPts[i][0], topPts[i][1]);
      for (let i = botPts.length - 1; i >= 0; i--) ctx.lineTo(botPts[i][0], botPts[i][1]);
      ctx.closePath();
      ctx.clip();

      // Base 3D lighting gradient: pure sunlit snow crest -> cool frosty shadow lip
      const bodyGrad = ctx.createLinearGradient(0, 2, 0, h - 2);
      bodyGrad.addColorStop(0, '#ffffff');
      bodyGrad.addColorStop(0.42, '#f7f9fb');
      bodyGrad.addColorStop(0.7, '#d8e0e8');
      bodyGrad.addColorStop(1, '#bcc7d2');
      ctx.fillStyle = bodyGrad;
      ctx.fillRect(0, 0, w, h);

      // Granular crystalline snow texture inside the drift
      const grainCount = Math.round(w * 2.8);
      for (let i = 0; i < grainCount; i++) {
        const idx = Math.floor(rng() * topPts.length);
        const gx = topPts[idx][0] + (rng() - 0.5) * 3;
        const ty = topPts[idx][1];
        const by = botPts[idx][1];
        const gy = ty + rng() * Math.max(1, by - ty);
        const v = (gy - ty) / Math.max(1, by - ty);
        const gr = 0.65 + rng() * 1.65;

        if (rng() > 0.36 + v * 0.32) {
          ctx.fillStyle = `rgba(255,255,255,${(0.65 + rng() * 0.35).toFixed(2)})`;
        } else {
          ctx.fillStyle = `rgba(128,142,158,${(0.14 + v * 0.24 + rng() * 0.14).toFixed(2)})`;
        }
        ctx.beginPath();
        ctx.arc(gx, gy, gr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bright sparkling sunlit top crest highlight
      ctx.strokeStyle = 'rgba(255,255,255,0.96)';
      ctx.lineWidth = 2.2;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(topPts[0][0], topPts[0][1] + 1);
      for (let i = 1; i < topPts.length; i++) ctx.lineTo(topPts[i][0], topPts[i][1] + 1);
      ctx.stroke();

      // Tiny fluffy white tufts sitting slightly above crest for crisp texture
      for (let i = 2; i < topPts.length - 2; i += 2) {
        if (rng() > 0.45) {
          ctx.fillStyle = `rgba(255,255,255,${(0.75 + rng() * 0.25).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(topPts[i][0], topPts[i][1] + 0.5, 0.9 + rng() * 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();

      // Subtle delicate icy overhang tufts below bottom edge
      for (let i = 4; i < botPts.length - 4; i += 3) {
        if (rng() > 0.52) {
          const [bx, by] = botPts[i];
          const tr = 0.8 + rng() * 1.4;
          ctx.fillStyle = rng() > 0.4
            ? `rgba(232,238,244,${(0.7 + rng() * 0.25).toFixed(2)})`
            : `rgba(176,188,200,${(0.45 + rng() * 0.25).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(bx, by, tr, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    drawSnowCap();
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(drawSnowCap, 80);
    }, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(drawSnowCap).catch(() => {});
    }
  }

  // Mobile menu
  const menuBtn = document.getElementById('menuBtn');
  const menuPanel = document.getElementById('menuPanel');
  if (menuBtn && menuPanel) {
    const openMenu = () => {
      menuPanel.classList.add('open');
      document.body.classList.add('locked', 'menu-open');
      menuBtn.setAttribute('aria-expanded', 'true');
      menuBtn.setAttribute('aria-label', 'Close menu');
    };
    const closeMenu = () => {
      menuPanel.classList.remove('open');
      document.body.classList.remove('locked', 'menu-open');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.setAttribute('aria-label', 'Open menu');
    };
    menuBtn.addEventListener('click', () => {
      menuPanel.classList.contains('open') ? closeMenu() : openMenu();
    });
    menuPanel.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menuPanel.classList.contains('open')) closeMenu();
    });
  }

  // Waveform decoration
  const wv = document.getElementById('waveform');
  if (wv) {
    for (let i = 0; i < 32; i++) {
      const bar = document.createElement('i');
      bar.style.height = (20 + Math.random() * 80) + '%';
      bar.style.animationDelay = (Math.random() * 1.6).toFixed(2) + 's';
      bar.style.animationDuration = (1.2 + Math.random() * 1.2).toFixed(2) + 's';
      wv.appendChild(bar);
    }
  }

  // File field label
  const fi = document.getElementById('f-file');
  const ff = document.getElementById('fileField');
  const ft = document.getElementById('fileTitle');
  const fh = document.getElementById('fileHelp');
  if (fi && ff) {
    fi.addEventListener('change', () => {
      if (fi.files && fi.files.length) {
        const f = fi.files[0];
        ft.textContent = f.name;
        fh.textContent = (f.size / (1024 * 1024)).toFixed(2) + ' MB — click to change';
        ff.classList.add('has-file');
      } else {
        ft.textContent = 'Drop a brief, deck, or reference';
        fh.textContent = 'PDF, PNG, JPG, or DOCX — up to 20MB';
        ff.classList.remove('has-file');
      }
    });
  }

  // Form
  const form = document.getElementById('inquiryForm');
  const msgEl = document.getElementById('formMessage');
  const okEl = document.getElementById('formSuccess');
  const submitBtn = document.getElementById('submitBtn');

  const showMessage = (text, kind) => {
    if (!msgEl) return;
    msgEl.className = 'form-message show form-message--' + kind;
    msgEl.innerHTML = text;
  };
  const hideMessage = () => {
    if (!msgEl) return;
    msgEl.className = 'form-message';
    msgEl.innerHTML = '';
  };

  const validate = () => {
    let ok = true;
    [
      ['f-name', v => v.trim().length > 0],
      ['f-email', v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())],
      ['f-details', v => v.trim().length >= 10]
    ].forEach(([id, test]) => {
      const input = document.getElementById(id);
      if (!input) return;
      const field = input.closest('.field');
      const pass = test(input.value);
      if (field) field.classList.toggle('error', !pass);
      if (!pass) ok = false;
    });
    return ok;
  };

  if (form) {
    form.querySelectorAll('input, textarea, select').forEach(input => {
      input.addEventListener('input', () => {
        const f = input.closest('.field');
        if (f) f.classList.remove('error');
      });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      hideMessage();
      if (!validate()) {
        showMessage('Please correct the highlighted fields and try again.', 'error');
        return;
      }
      const endpoint = (form.dataset.endpoint || '').trim();
      if (!endpoint) {
        showMessage(
          'The contact form is not connected on this deployment. ' +
          'Reach us directly via <a href="https://instagram.com/hukmqalbi" target="_blank" rel="noopener">Instagram</a> ' +
          'or <a href="https://x.com/hukmqalbi" target="_blank" rel="noopener">X</a>.',
          'info'
        );
        return;
      }
      const original = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) { submitBtn.disabled = true; submitBtn.innerHTML = 'Sending…'; }
      try {
        const res = await fetch(endpoint, {
          method: 'POST', body: new FormData(form),
          headers: { Accept: 'application/json' }
        });
        if (!res.ok) throw new Error('Submission failed');
        form.style.display = 'none';
        if (okEl) okEl.classList.add('show');
      } catch {
        showMessage(
          'Something went wrong. Please try again, or contact us via ' +
          '<a href="https://instagram.com/hukmqalbi" target="_blank" rel="noopener">Instagram</a>.',
          'error'
        );
      } finally {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = original; }
      }
    });
  }

  // Smooth anchor scroll
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    const href = link.getAttribute('href');
    if (href === '#' || href.length < 2) return;
    link.addEventListener('click', (e) => {
      const t = document.querySelector(href);
      if (!t) return;
      e.preventDefault();
      t.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    });
  });

  /* ============================================================
     MONOCHROME WINTER: Subtle Starlight & Layered Falling Snow
     ============================================================ */
  if (!prefersReducedMotion) {
    document.querySelectorAll('.hero:not(.hero--page--light) .hero-ambient').forEach(ambient => {
      if (ambient.querySelector('.winter-lights')) return;
      const layer = document.createElement('div');
      layer.className = 'winter-lights';
      layer.setAttribute('aria-hidden', 'true');
      const lightCount = 16;
      for (let i = 0; i < lightCount; i++) {
        const dot = document.createElement('span');
        dot.className = 'winter-light';
        const size = (2.5 + Math.random() * 4).toFixed(1);
        dot.style.width = size + 'px';
        dot.style.height = size + 'px';
        dot.style.left = (4 + Math.random() * 92).toFixed(2) + '%';
        dot.style.top = (6 + Math.random() * 82).toFixed(2) + '%';
        dot.style.setProperty('--tw', (3.4 + Math.random() * 4.5).toFixed(2) + 's');
        dot.style.setProperty('--td', (-Math.random() * 5).toFixed(2) + 's');
        layer.appendChild(dot);
      }
      ambient.appendChild(layer);
    });

    const STORAGE_KEY = 'hq_snow_paused';
    let isPaused = false;
    try { isPaused = localStorage.getItem(STORAGE_KEY) === '1'; } catch {}

    const canvas = document.createElement('canvas');
    canvas.id = 'snowCanvas';
    canvas.className = 'snow-canvas' + (isPaused ? ' paused' : '');
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'snow-toggle';
    toggle.setAttribute('aria-label', isPaused ? 'Resume falling snow' : 'Pause falling snow');
    toggle.setAttribute('aria-pressed', String(!isPaused));
    toggle.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/>' +
      '<path d="M10 4l2 2 2-2M10 20l2-2 2 2M4 10l2 2-2 2M20 10l-2 2 2 2"/>' +
      '</svg>' +
      '<span class="snow-toggle-label">' + (isPaused ? 'Snow Off' : 'Snow On') + '</span>';
    document.body.appendChild(toggle);

    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let dpr = 1;
    let flakes = [];
    let rafId = null;
    let lastTime = 0;
    let windTarget = 0;
    let windCurrent = 0;
    let bandCache = [];

    const updateBandCache = () => {
      bandCache = Array.from(document.querySelectorAll('section, footer, .error-page')).map(el => {
        const rect = el.getBoundingClientRect();
        const isDark =
          el.dataset.theme === 'dark' ||
          el.classList.contains('section--dark') ||
          el.classList.contains('hero--home') ||
          (el.classList.contains('hero--page') && !el.classList.contains('hero--page--light')) ||
          el.classList.contains('cta-band') ||
          el.classList.contains('footer') ||
          el.classList.contains('error-page');
        return { top: rect.top, bottom: rect.bottom, isDark };
      });
    };

    const isDarkAtY = (y) => {
      for (let i = 0; i < bandCache.length; i++) {
        const b = bandCache[i];
        if (y >= b.top && y <= b.bottom) return b.isDark;
      }
      return true;
    };

    const createFlake = (randomY) => {
      const layer = Math.random();
      const depth = layer < 0.55 ? 0 : layer < 0.88 ? 1 : 2;
      const radius = depth === 0
        ? 1.0 + Math.random() * 1.1
        : depth === 1
          ? 1.8 + Math.random() * 1.8
          : 3.0 + Math.random() * 2.2;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -12 - Math.random() * 24,
        r: radius,
        depth,
        speedY: depth === 0
          ? 18 + Math.random() * 18
          : depth === 1
            ? 32 + Math.random() * 28
            : 52 + Math.random() * 34,
        swayAmp: 8 + Math.random() * 18 * (depth + 0.5),
        swayFreq: 0.4 + Math.random() * 0.75,
        phase: Math.random() * Math.PI * 2,
        alpha: depth === 0
          ? 0.35 + Math.random() * 0.25
          : depth === 1
            ? 0.58 + Math.random() * 0.3
            : 0.75 + Math.random() * 0.22,
        crystal: depth === 2 && Math.random() < 0.5,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.6,
      };
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.max(45, Math.min(120, Math.round((width * height) / 14000)));
      if (flakes.length < targetCount) {
        while (flakes.length < targetCount) flakes.push(createFlake(true));
      } else if (flakes.length > targetCount) {
        flakes.length = targetCount;
      }
      updateBandCache();
    };

    const drawCrystal = (x, y, r, rot, strokeColor) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = Math.max(0.8, r * 0.18);
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r);
        ctx.moveTo(0, -r * 0.58);
        ctx.lineTo(-r * 0.26, -r * 0.78);
        ctx.moveTo(0, -r * 0.58);
        ctx.lineTo(r * 0.26, -r * 0.78);
        ctx.stroke();
        ctx.rotate(Math.PI / 3);
      }
      ctx.restore();
    };

    const tick = (now) => {
      if (isPaused || document.hidden) {
        rafId = null;
        return;
      }
      if (!lastTime) lastTime = now;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now * 0.001;

      windCurrent += (windTarget - windCurrent) * Math.min(1, dt * 2.5);
      updateBandCache();
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY * dt;
        const drift = Math.sin(t * f.swayFreq + f.phase) * f.swayAmp;
        f.x += (windCurrent * (0.4 + f.depth * 0.55) + drift * 0.35) * dt;
        f.rot += f.rotSpeed * dt;

        if (f.y > height + 16) {
          flakes[i] = createFlake(false);
          continue;
        }
        if (f.x > width + 18) f.x = -14;
        else if (f.x < -18) f.x = width + 14;

        const darkBg = isDarkAtY(f.y);
        if (f.crystal) {
          const color = darkBg
            ? `rgba(255,255,255,${f.alpha.toFixed(2)})`
            : `rgba(80,86,94,${(f.alpha * 0.45).toFixed(2)})`;
          drawCrystal(f.x, f.y, f.r * 1.45, f.rot, color);
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          if (darkBg) {
            ctx.fillStyle = `rgba(255,255,255,${f.alpha.toFixed(2)})`;
            ctx.fill();
          } else {
            ctx.fillStyle = `rgba(255,255,255,${Math.min(0.95, f.alpha + 0.15).toFixed(2)})`;
            ctx.fill();
            ctx.strokeStyle = `rgba(90,96,104,${(f.alpha * 0.34).toFixed(2)})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId && !isPaused && !document.hidden) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', (e) => {
      const rel = (e.clientX / (width || 1)) * 2 - 1;
      windTarget = rel * 28;
    }, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else {
        startLoop();
      }
    });

    toggle.addEventListener('click', () => {
      isPaused = !isPaused;
      try { localStorage.setItem(STORAGE_KEY, isPaused ? '1' : '0'); } catch {}
      canvas.classList.toggle('paused', isPaused);
      toggle.setAttribute('aria-pressed', String(!isPaused));
      toggle.setAttribute('aria-label', isPaused ? 'Resume falling snow' : 'Pause falling snow');
      const lbl = toggle.querySelector('.snow-toggle-label');
      if (lbl) lbl.textContent = isPaused ? 'Snow Off' : 'Snow On';
      if (isPaused && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
        ctx.clearRect(0, 0, width, height);
      } else {
        startLoop();
      }
    });

    resize();
    startLoop();
  }
})();
