(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // 1. Scroll-driven reveal fallback for browsers without native view() / entry support
  if (
    !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
    !prefersReducedMotion.matches
  ) {
    const revealEls = document.querySelectorAll('.scroll-reveal');
    for (const el of revealEls) {
      el.style.opacity = '0';
      el.style.transform = 'translate3d(0, 20px, 0)';
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            entry.target.style.opacity = '';
            entry.target.style.transform = '';
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.14 }
    );
    revealEls.forEach((el) => observer.observe(el));
  }

  // 2. Accessible Feature Tabs (keyboard nav, aria-selected, initial HTML hidden sync)
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

  function selectTab(targetTab) {
    for (const tab of tabs) {
      const isSelected = tab === targetTab;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
    }
    for (const panel of panels) {
      const matches = panel.getAttribute('aria-labelledby') === targetTab.id;
      panel.hidden = !matches;
      if (matches) {
        panel.tabIndex = 0;
      } else {
        panel.removeAttribute('tabindex');
      }
    }
    targetTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  for (const tab of tabs) {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (event) => {
      const idx = tabs.indexOf(tab);
      let nextIdx = -1;
      if (event.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') nextIdx = 0;
      else if (event.key === 'End') nextIdx = tabs.length - 1;
      if (nextIdx >= 0) {
        event.preventDefault();
        tabs[nextIdx].focus();
        selectTab(tabs[nextIdx]);
      }
    });
  }

  // 3. Interactive Hero Ink, Active Recall Study Tape, & 3D Ruler Canvas Playground
  const canvas = document.getElementById('atelier-ink-canvas');
  const canvasContainer = document.getElementById('ink-demo-container');
  const toggleDemoBtn = document.getElementById('toggle-demo-btn');
  const clearInkBtn = document.getElementById('clear-ink-btn');
  const toggleRulerBtn = document.getElementById('toggle-ruler-btn');
  const peelAllBtn = document.getElementById('peel-all-btn');
  const toolButtons = Array.from(document.querySelectorAll('[data-tool]'));

  if (canvas && canvasContainer) {
    const ctx = canvas.getContext('2d');
    let activeTool = 'pen';
    let showRuler = false;
    let demoPaused = prefersReducedMotion.matches;
    let isCanvasSkipped = false;
    let rafId = null;
    let animProgress = prefersReducedMotion.matches ? 1 : 0;

    if (demoPaused && toggleDemoBtn) {
      toggleDemoBtn.textContent = 'Play Demo';
    }

    const tapeStrips = [
      { id: 't1', x1: 112, y1: 274, x2: 535, y2: 274, peeled: false, answer: 'x = (-b ± sqrt(b² - 4ac)) / 2a' },
      { id: 't2', x1: 112, y1: 382, x2: 390, y2: 382, peeled: false, answer: 'd/dx [e^x] = e^x' }
    ];

    const userStrokes = [];
    let currentUserStroke = null;

    // Pre-computed calligraphy wave path for live demo stroke
    const sampleSignaturePoints = [];
    for (let i = 0; i <= 90; i++) {
      const t = i / 90;
      const px = 112 + t * 560;
      const py = 166 + Math.sin(t * Math.PI * 3.4) * 26 * (1 - t * 0.25);
      const w = 3.2 + Math.abs(Math.cos(t * Math.PI * 2.5)) * 4.2;
      sampleSignaturePoints.push({ x: px, y: py, w });
    }

    function drawPaperGrid() {
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = '#faf7f0';
      ctx.fillRect(0, 0, w, h);

      // Subtle ruled study lines
      ctx.strokeStyle = 'rgba(37, 99, 235, 0.11)';
      ctx.lineWidth = 1;
      for (let y = 78; y < h; y += 36) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Red archival margin line
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.24)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(86, 0);
      ctx.lineTo(86, h);
      ctx.stroke();

      // Header note ink
      ctx.fillStyle = '#1e293b';
      ctx.font = '600 18px "JetBrains Mono", monospace';
      ctx.fillText('Lecture 04 • Quadratic Roots & Exponential Ink', 112, 62);

      // Hidden revision formulas underneath Study Tape
      ctx.font = '600 21px "JetBrains Mono", monospace';
      ctx.fillStyle = '#1d4ed8';
      ctx.fillText(tapeStrips[0].answer, 122, 281);
      ctx.fillText(tapeStrips[1].answer, 122, 389);
    }

    function drawAnimatedCalligraphy(progress) {
      const clampedProgress = Math.min(1, Math.max(0, progress));
      const count = Math.min(
        sampleSignaturePoints.length,
        Math.max(2, Math.floor(sampleSignaturePoints.length * clampedProgress))
      );
      // Wet meniscus halo
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 1; i < count; i++) {
        const a = sampleSignaturePoints[i - 1];
        const b = sampleSignaturePoints[i];
        ctx.strokeStyle = 'rgba(37, 99, 235, 0.16)';
        ctx.lineWidth = b.w + 3.4;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        ctx.strokeStyle = '#1d4ed8';
        ctx.lineWidth = b.w;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    function drawTapeStrips() {
      for (const strip of tapeStrips) {
        ctx.save();
        if (strip.peeled) {
          ctx.fillStyle = 'rgba(244, 63, 94, 0.12)';
          ctx.fillRect(strip.x1, strip.y1 - 18, strip.x2 - strip.x1, 36);
          ctx.strokeStyle = 'rgba(244, 63, 94, 0.58)';
          ctx.lineWidth = 2;
          ctx.strokeRect(strip.x1, strip.y1 - 18, strip.x2 - strip.x1, 36);
        } else {
          ctx.fillStyle = '#f43f5e';
          ctx.fillRect(strip.x1, strip.y1 - 18, strip.x2 - strip.x1, 36);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
          ctx.fillRect(strip.x1, strip.y1 - 5, strip.x2 - strip.x1, 10);
        }
        ctx.restore();
      }
    }

    function drawUserStrokes() {
      const drawSingle = (st) => {
        if (st.points.length < 2) return;
        ctx.save();
        ctx.lineCap = st.tool === 'tape' ? 'butt' : 'round';
        ctx.lineJoin = 'round';
        if (st.tool === 'highlighter') {
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.42)';
          ctx.lineWidth = 24;
        } else if (st.tool === 'tape') {
          ctx.strokeStyle = 'rgba(244, 63, 94, 0.94)';
          ctx.lineWidth = 30;
        } else {
          ctx.strokeStyle = '#1e293b';
          ctx.lineWidth = 4.2;
        }
        ctx.beginPath();
        ctx.moveTo(st.points[0].x, st.points[0].y);
        for (let i = 1; i < st.points.length; i++) {
          ctx.lineTo(st.points[i].x, st.points[i].y);
        }
        ctx.stroke();

        if (st.tool === 'tape') {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
          ctx.lineWidth = 8;
          ctx.stroke();
        }
        ctx.restore();
      };
      for (const s of userStrokes) drawSingle(s);
      if (currentUserStroke) drawSingle(currentUserStroke);
    }

    function drawRulerOverlay() {
      if (!showRuler) return;
      ctx.save();
      ctx.translate(480, 468);
      ctx.rotate(-0.07);
      const rw = 520;
      const rh = 58;
      const grad = ctx.createLinearGradient(-rw / 2, -rh / 2, -rw / 2, rh / 2);
      grad.addColorStop(0, 'rgba(30, 41, 59, 0.88)');
      grad.addColorStop(0.5, 'rgba(51, 65, 85, 0.92)');
      grad.addColorStop(1, 'rgba(15, 23, 42, 0.92)');
      ctx.fillStyle = grad;
      ctx.strokeStyle = 'rgba(229, 194, 143, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-rw / 2, -rh / 2, rw, rh, 10);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 1;
      for (let x = -rw / 2 + 16; x <= rw / 2 - 16; x += 14) {
        const tall = ((x + rw / 2) % 28 === 0) ? 14 : 8;
        ctx.beginPath();
        ctx.moveTo(x, -rh / 2);
        ctx.lineTo(x, -rh / 2 + tall);
        ctx.stroke();
      }
      ctx.fillStyle = '#e5c28f';
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('4° MAGNETIC RULER', 0, 6);
      ctx.restore();
    }

    function renderFrame() {
      drawPaperGrid();
      drawAnimatedCalligraphy(animProgress);
      drawUserStrokes();
      drawTapeStrips();
      drawRulerOverlay();
    }

    function tick() {
      if (demoPaused || isCanvasSkipped) {
        rafId = null;
        return;
      }
      animProgress += 0.008;
      if (animProgress > 1.25) animProgress = 0;
      renderFrame();
      rafId = window.requestAnimationFrame(tick);
    }

    function startOrStopLoop() {
      if (!demoPaused && !isCanvasSkipped && rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      } else if ((demoPaused || isCanvasSkipped) && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      renderFrame();
    }

    // Pause heavy off-screen canvas processing cleanly
    if ('contentVisibility' in document.documentElement.style) {
      canvasContainer.addEventListener('contentvisibilityautostatechange', (event) => {
        isCanvasSkipped = event.skipped;
        startOrStopLoop();
      });
    } else {
      const visObserver = new IntersectionObserver(
        (entries) => {
          isCanvasSkipped = !entries[0].isIntersecting;
          startOrStopLoop();
        },
        { rootMargin: '180px' }
      );
      visObserver.observe(canvasContainer);
    }

    // Pointer interaction on tablet paper (tap tape to peel, drag to ink!)
    function getCanvasCoords(ev) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((ev.clientX - rect.left) / rect.width) * canvas.width,
        y: ((ev.clientY - rect.top) / rect.height) * canvas.height
      };
    }

    let pointerStart = null;
    canvas.addEventListener('pointerdown', (ev) => {
      canvas.setPointerCapture(ev.pointerId);
      const pt = getCanvasCoords(ev);
      pointerStart = { x: pt.x, y: pt.y, time: performance.now() };
      currentUserStroke = { tool: activeTool, points: [pt] };
      renderFrame();
    });

    canvas.addEventListener('pointermove', (ev) => {
      if (!currentUserStroke) return;
      const pt = getCanvasCoords(ev);
      currentUserStroke.points.push(pt);
      renderFrame();
    });

    canvas.addEventListener('pointerup', (ev) => {
      if (!currentUserStroke) return;
      const pt = getCanvasCoords(ev);
      const dist = pointerStart ? Math.hypot(pt.x - pointerStart.x, pt.y - pointerStart.y) : 99;
      if (dist < 10) {
        const hitStrip = tapeStrips.find(
          (s) => pt.x >= s.x1 && pt.x <= s.x2 && Math.abs(pt.y - s.y1) <= 22
        );
        if (hitStrip) {
          hitStrip.peeled = !hitStrip.peeled;
          currentUserStroke = null;
          pointerStart = null;
          renderFrame();
          return;
        }
      }
      if (currentUserStroke.points.length >= 2) {
        userStrokes.push(currentUserStroke);
      }
      currentUserStroke = null;
      pointerStart = null;
      renderFrame();
    });

    for (const btn of toolButtons) {
      btn.addEventListener('click', () => {
        activeTool = btn.dataset.tool || 'pen';
        for (const b of toolButtons) b.classList.toggle('is-selected', b === btn);
      });
    }

    toggleRulerBtn?.addEventListener('click', () => {
      showRuler = !showRuler;
      toggleRulerBtn.classList.toggle('is-active-ruler', showRuler);
      renderFrame();
    });

    peelAllBtn?.addEventListener('click', () => {
      const anyUnpeeled = tapeStrips.some((s) => !s.peeled);
      for (const s of tapeStrips) s.peeled = anyUnpeeled;
      peelAllBtn.textContent = anyUnpeeled ? 'Cover Answers' : 'Peek Answers';
      renderFrame();
    });

    clearInkBtn?.addEventListener('click', () => {
      userStrokes.length = 0;
      for (const s of tapeStrips) s.peeled = false;
      if (peelAllBtn) peelAllBtn.textContent = 'Peek Answers';
      renderFrame();
    });

    toggleDemoBtn?.addEventListener('click', () => {
      demoPaused = !demoPaused;
      toggleDemoBtn.textContent = demoPaused ? 'Play Demo' : 'Pause Demo';
      startOrStopLoop();
    });

    startOrStopLoop();
  }

  // 4. Live Math Solver Mini-Demo (matching OpenNotes MathExpressionEvaluator behavior)
  const mathInput = document.getElementById('math-expr-input');
  const mathOutput = document.getElementById('math-output');
  const solveMathBtn = document.getElementById('solve-math-btn');
  const mathPresetBtns = Array.from(document.querySelectorAll('.preset-pill'));

  function formatCleanNumber(val) {
    if (!Number.isFinite(val)) return 'Undefined';
    if (Math.abs(val - Math.round(val)) < 1e-6) return String(Math.round(val));
    return val.toFixed(4).replace(/\.?0+$/, '');
  }

  function safeEvalArithmetic(expr, xVal) {
    let normalized = expr
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-')
      .replace(/√\s*\(/g, 'Math.sqrt(')
      .replace(/sqrt\s*\(/gi, 'Math.sqrt(')
      .replace(/√(\d+(\.\d+)?)/g, 'Math.sqrt($1)')
      .replace(/\^/g, '**')
      .replace(/(\d)(x)/gi, '$1*$2');
    if (xVal !== null) {
      normalized = normalized.replace(/(?<![a-zA-Z])[xX](?![a-zA-Z])/g, `(${xVal})`);
    }
    if (!/^[0-9+\-*/().%\s*Mathsqrt]+$/.test(normalized)) {
      throw new Error('Invalid tokens');
    }
    const fn = new Function(`"use strict"; return (${normalized});`);
    const out = fn();
    if (typeof out !== 'number' || !Number.isFinite(out)) throw new Error('Undefined result');
    return out;
  }

  function evaluateOfflineMath(raw) {
    const cleaned = raw.trim().replace(/\s*=\s*\??\s*$/, '');
    if (!cleaned) return 'Enter an expression or equation.';
    try {
      if (cleaned.includes('=')) {
        const parts = cleaned.split('=');
        if (parts.length !== 2) return 'Provide a single "=" equation.';
        const [lhs, rhs] = parts;
        const f = (x) => safeEvalArithmetic(lhs, x) - safeEvalArithmetic(rhs, x);
        const f0 = f(0), f1 = f(1), fm1 = f(-1), f2 = f(2);
        const d2 = (f1 + fm1 - 2 * f0) / 2;
        const a = Math.abs(d2) > 1e-7 ? d2 : 0;
        if (a !== 0) {
          const b = (f1 - fm1) / 2;
          const c = f0;
          const disc = b * b - 4 * a * c;
          if (disc < -1e-7) return 'No real roots.';
          if (Math.abs(disc) <= 1e-7) return `x = ${formatCleanNumber(-b / (2 * a))}`;
          const r1 = (-b + Math.sqrt(disc)) / (2 * a);
          const r2 = (-b - Math.sqrt(disc)) / (2 * a);
          return `x = ${formatCleanNumber(r1)}, ${formatCleanNumber(r2)}`;
        }
        const slope = f1 - f0;
        if (Math.abs(slope) < 1e-7) return Math.abs(f0) < 1e-7 ? 'Infinite solutions' : 'No solution';
        return `x = ${formatCleanNumber(-f0 / slope)}`;
      }
      return formatCleanNumber(safeEvalArithmetic(cleaned, null));
    } catch {
      return 'Could not parse expression.';
    }
  }

  function runMathSolve() {
    if (!mathInput || !mathOutput) return;
    const ans = evaluateOfflineMath(mathInput.value);
    mathOutput.innerHTML = '';
    mathOutput.append('Result: ');
    const strong = document.createElement('strong');
    strong.textContent = ans;
    mathOutput.appendChild(strong);
  }

  solveMathBtn?.addEventListener('click', runMathSolve);
  mathInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') runMathSolve();
  });
  for (const pill of mathPresetBtns) {
    pill.addEventListener('click', () => {
      if (mathInput) {
        mathInput.value = pill.dataset.expr || '';
        runMathSolve();
      }
    });
  }

  // 5. Native Top-Layer Lightbox Dialog with Discrete Exit Fallback
  const lightbox = document.getElementById('lightbox-dialog');
  const lightboxImg = document.getElementById('lightbox-image');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCloseBtn = document.getElementById('lightbox-close-btn');
  let supportsDisplayTransition;

  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
      return false;
    }
    const probe = document.createElement('div');
    probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = 'none';
    supportsDisplayTransition = getComputedStyle(probe).display === 'block';
    probe.remove();
    return supportsDisplayTransition;
  }

  function supportsTopLayerExit() {
    return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
  }

  async function closeLightbox() {
    if (!lightbox || !lightbox.open) return;
    if (!supportsTopLayerExit()) {
      lightbox.setAttribute('data-closing', '');
      const animations = lightbox.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 400))
        ]);
      }
      if (!lightbox.hasAttribute('data-closing')) return;
      lightbox.removeAttribute('data-closing');
    }
    lightbox.close();
  }

  if (lightbox && lightboxImg && lightboxCaption) {
    for (const card of document.querySelectorAll('.gallery-card')) {
      card.addEventListener('click', () => {
        lightbox.removeAttribute('data-closing');
        lightboxImg.src = card.dataset.img || '';
        lightboxImg.alt = card.dataset.caption || 'OpenNotes screenshot';
        lightboxCaption.textContent = card.dataset.caption || '';
        lightbox.showModal();
      });
    }

    lightboxCloseBtn?.addEventListener('click', closeLightbox);
    lightbox.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeLightbox();
    });
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });
  }
})();
