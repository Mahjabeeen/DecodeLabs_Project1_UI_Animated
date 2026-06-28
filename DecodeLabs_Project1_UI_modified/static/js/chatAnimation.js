// ═══════════════════════════════════════════════════════════════════
//  DecodeLabs | Project 1 — Chat Background Animation Engine
//  Floating code symbols + circuit nodes + glowing data streams
// ═══════════════════════════════════════════════════════════════════
(function () {
  const canvas = document.getElementById('chatCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // ── Colors ──────────────────────────────────────────────────────
  const CYAN    = 'rgba(0,229,255,';
  const GREEN   = 'rgba(0,255,136,';
  const ORANGE  = 'rgba(255,112,67,';
  const WHITE   = 'rgba(255,255,255,';

  // ── Code symbols that float around ──────────────────────────────
  const CODE_SYMBOLS = [
    '{ }', 'O(1)', 'dict', '.get()', 'if:', 'while', 'True',
    '==', '=>', '{}', '[ ]', 'AI', 'IPO', 'NLP',
    'def', 'return', 'break', '0x', '→', '⚙',
    'input()', '.strip()', '.lower()', 'hash', 'key',
    'value', 'LLM', 'NLP', '🤖', '⚡', '▶', '◀',
    '01', '10', '11', '00', 'ML', 'KB', 'bot'
  ];

  // ── Resize canvas to match parent ───────────────────────────────
  function resize() {
    const parent = canvas.parentElement;
    canvas.width  = parent.offsetWidth;
    canvas.height = parent.offsetHeight;
  }

  // ── Floating Code Symbol Particles ──────────────────────────────
  const SYMBOL_COUNT = 28;
  let symbols = [];

  function randRange(a, b) { return a + Math.random() * (b - a); }

  function mkSymbol() {
    const colorIdx = Math.random();
    const color = colorIdx < 0.5 ? CYAN : colorIdx < 0.8 ? GREEN : ORANGE;
    return {
      x      : randRange(0, canvas.width),
      y      : randRange(0, canvas.height),
      vx     : randRange(-0.15, 0.15),
      vy     : randRange(-0.3, -0.08),     // float upward gently
      text   : CODE_SYMBOLS[Math.floor(Math.random() * CODE_SYMBOLS.length)],
      size   : randRange(9, 15),
      color  : color,
      alpha  : randRange(0.06, 0.18),
      maxA   : randRange(0.10, 0.22),
      pulse  : randRange(0, Math.PI * 2),
      pulseSpd: randRange(0.008, 0.02),
      life   : 1,
      decay  : randRange(0.0005, 0.002),
    };
  }

  function initSymbols() {
    symbols = Array.from({ length: SYMBOL_COUNT }, mkSymbol);
  }

  // ── Circuit Nodes ────────────────────────────────────────────────
  const NODE_COUNT = 18;
  let nodes = [];

  function mkNode() {
    return {
      x    : randRange(0, canvas.width),
      y    : randRange(0, canvas.height),
      vx   : randRange(-0.12, 0.12),
      vy   : randRange(-0.12, 0.12),
      r    : randRange(1.5, 3),
      color: Math.random() > 0.5 ? CYAN : GREEN,
      pulse: randRange(0, Math.PI * 2),
    };
  }

  function initNodes() {
    nodes = Array.from({ length: NODE_COUNT }, mkNode);
  }

  // ── Horizontal Data-Stream Lines ─────────────────────────────────
  const STREAM_COUNT = 5;
  let streams = [];

  function mkStream() {
    return {
      y      : randRange(0, canvas.height),
      x      : -40,
      speed  : randRange(0.4, 1.1),
      width  : randRange(30, 80),
      color  : Math.random() > 0.5 ? CYAN : GREEN,
      alpha  : randRange(0.04, 0.12),
    };
  }

  function initStreams() {
    streams = Array.from({ length: STREAM_COUNT }, mkStream);
  }

  // ── Binary Rain (subtle columns) ─────────────────────────────────
  const RAIN_COLS = 10;
  let rain = [];

  function mkRain(xOverride) {
    return {
      x    : xOverride !== undefined ? xOverride : randRange(0, canvas.width),
      y    : randRange(-canvas.height, 0),
      speed: randRange(0.3, 0.7),
      chars: Array.from({ length: Math.floor(randRange(4, 10)) }, () =>
               Math.random() > 0.5 ? '1' : '0'),
      gap  : 14,
      alpha: randRange(0.04, 0.10),
      color: Math.random() > 0.7 ? GREEN : CYAN,
    };
  }

  function initRain() {
    rain = Array.from({ length: RAIN_COLS }, () => mkRain());
  }

  // ── Main Draw Loop ───────────────────────────────────────────────
  let animId;

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. Draw circuit node links
    const LINK_DIST = 100;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < LINK_DIST) {
          const op = (1 - dist / LINK_DIST) * 0.10;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = CYAN + op + ')';
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
    }

    // 2. Draw + update nodes
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      n.pulse += 0.025;
      if (n.x < 0) n.x = canvas.width;
      if (n.x > canvas.width) n.x = 0;
      if (n.y < 0) n.y = canvas.height;
      if (n.y > canvas.height) n.y = 0;

      const a = 0.15 + 0.1 * Math.sin(n.pulse);
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = n.color + a + ')';
      ctx.fill();

      // Outer glow ring
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r * 2.5, 0, Math.PI * 2);
      ctx.strokeStyle = n.color + (a * 0.3) + ')';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    // 3. Draw horizontal data streams
    for (const s of streams) {
      const grad = ctx.createLinearGradient(s.x, 0, s.x + s.width, 0);
      grad.addColorStop(0, s.color + '0)');
      grad.addColorStop(0.4, s.color + s.alpha + ')');
      grad.addColorStop(1, s.color + '0)');
      ctx.fillStyle = grad;
      ctx.fillRect(s.x, s.y - 1, s.width, 2);

      // Leading dot
      ctx.beginPath();
      ctx.arc(s.x + s.width * 0.85, s.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = s.color + (s.alpha * 4) + ')';
      ctx.fill();

      s.x += s.speed;
      if (s.x > canvas.width + 100) {
        s.x = -s.width - 20;
        s.y = randRange(0, canvas.height);
        s.alpha = randRange(0.04, 0.12);
        s.speed = randRange(0.4, 1.1);
      }
    }

    // 4. Binary rain columns
    ctx.font = '10px JetBrains Mono, monospace';
    for (const col of rain) {
      for (let i = 0; i < col.chars.length; i++) {
        const fadeA = col.alpha * (1 - i / col.chars.length);
        ctx.fillStyle = col.color + fadeA + ')';
        ctx.fillText(col.chars[i], col.x, col.y + i * col.gap);
      }
      col.y += col.speed;
      if (col.y - col.chars.length * col.gap > canvas.height) {
        col.y = randRange(-canvas.height * 0.5, 0);
        col.x = randRange(0, canvas.width);
        col.alpha = randRange(0.04, 0.10);
      }
    }

    // 5. Floating code symbols
    ctx.textAlign = 'left';
    for (let i = symbols.length - 1; i >= 0; i--) {
      const s = symbols[i];
      s.x  += s.vx;
      s.y  += s.vy;
      s.pulse += s.pulseSpd;
      s.life -= s.decay;

      const a = s.life * (s.maxA * (0.6 + 0.4 * Math.sin(s.pulse)));
      ctx.font      = `${s.size}px JetBrains Mono, monospace`;
      ctx.fillStyle = s.color + Math.max(0, a) + ')';
      ctx.fillText(s.text, s.x, s.y);

      // Respawn when faded or off-screen
      if (s.life <= 0 || s.y < -20 || s.x < -60 || s.x > canvas.width + 60) {
        symbols[i] = mkSymbol();
        symbols[i].y = canvas.height + 10; // start from bottom
      }
    }

    // 6. Occasional corner "scanning" arc flash
    const t = Date.now() / 1000;
    if (Math.sin(t * 0.4) > 0.92) {
      const cx = canvas.width - 20, cy = canvas.height - 20;
      const r  = 40 + 20 * Math.sin(t * 3);
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI, 1.5 * Math.PI);
      ctx.strokeStyle = CYAN + '0.07)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    animId = requestAnimationFrame(draw);
  }

  // ── Init & Start ─────────────────────────────────────────────────
  function init() {
    resize();
    initSymbols();
    initNodes();
    initStreams();
    initRain();
    cancelAnimationFrame(animId);
    draw();
  }

  // Wait for DOM to settle then start
  setTimeout(init, 200);

  // Re-init on resize
  window.addEventListener('resize', () => {
    cancelAnimationFrame(animId);
    init();
  });

  // Also re-init when boot overlay hides (app becomes visible)
  const observer = new MutationObserver(() => {
    cancelAnimationFrame(animId);
    setTimeout(init, 100);
  });
  const appEl = document.getElementById('app');
  if (appEl) observer.observe(appEl, { attributes: true, attributeFilter: ['class'] });

})();
