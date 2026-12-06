// =====================================================================
//  STIMULI – stage 1 "Dobble" cards and stage 2 bouncing-squares display.
//  Everything is drawn procedurally on <canvas>, so no image files are needed.
// =====================================================================
(function () {
  const rnd = Math.random;
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- icon shapes (unit coordinates, roughly within [-1,1]) ----------
  // Circles and triangles are deliberately NOT used: they are the unexpected shapes in stage 2.
  const poly = (pts) => (ctx) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };
  const star = (n, r1, r2) => { const p = []; for (let i = 0; i < 2 * n; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n, r = i % 2 ? r2 : r1; p.push([r * Math.cos(a), r * Math.sin(a)]); } return p; };
  const reg = (n, r = 1, rot = -Math.PI / 2) => Array.from({ length: n }, (_, i) => [r * Math.cos(rot + (2 * Math.PI * i) / n), r * Math.sin(rot + (2 * Math.PI * i) / n)]);
  const SHAPES = {
    star: poly(star(5, 1, 0.42)),
    diamond: poly([[0, -1], [0.65, 0], [0, 1], [-0.65, 0]]),
    plus: poly([[-0.33, -1], [0.33, -1], [0.33, -0.33], [1, -0.33], [1, 0.33], [0.33, 0.33], [0.33, 1], [-0.33, 1], [-0.33, 0.33], [-1, 0.33], [-1, -0.33], [-0.33, -0.33]]),
    hexagon: poly(reg(6, 0.95, 0)),
    pentagon: poly(reg(5, 1)),
    arrow: poly([[-1, -0.3], [0.2, -0.3], [0.2, -0.8], [1, 0], [0.2, 0.8], [0.2, 0.3], [-1, 0.3]]),
    bolt: poly([[0.2, -1], [-0.6, 0.15], [-0.05, 0.15], [-0.3, 1], [0.6, -0.2], [0.05, -0.2], [0.35, -1]]),
    // (no 'x' shape: a rotated plus looks identical to it)
    house: poly([[0, -1], [1, -0.1], [0.7, -0.1], [0.7, 1], [-0.7, 1], [-0.7, -0.1], [-1, -0.1]]),
    hourglass: poly([[-0.8, -1], [0.8, -1], [0.12, 0], [0.8, 1], [-0.8, 1], [-0.12, 0]]),
    chevron: poly([[-1, -0.6], [0, 0.2], [1, -0.6], [1, 0.1], [0, 0.9], [-1, 0.1]]),
    drop: (ctx) => { ctx.beginPath(); ctx.moveTo(0, -1); ctx.bezierCurveTo(0.35, -0.45, 0.75, 0, 0.75, 0.3); ctx.arc(0, 0.3, 0.75, 0, Math.PI, false); ctx.bezierCurveTo(-0.75, 0, -0.35, -0.45, 0, -1); ctx.closePath(); },   // replaces 'ell' (looked like the chevron)
    tee: poly([[-1, -1], [1, -1], [1, -0.45], [0.3, -0.45], [0.3, 1], [-0.3, 1], [-0.3, -0.45], [-1, -0.45]]),
    trapezoid: poly([[-0.5, -0.75], [0.5, -0.75], [1, 0.75], [-1, 0.75]]),
    heart: (ctx) => { ctx.beginPath(); ctx.moveTo(0, 1); ctx.bezierCurveTo(-1.3, 0.1, -0.9, -1.1, 0, -0.45); ctx.bezierCurveTo(0.9, -1.1, 1.3, 0.1, 0, 1); ctx.closePath(); },
    crescent: (ctx) => { ctx.beginPath(); ctx.arc(0, 0, 1, Math.PI * 0.25, Math.PI * 1.75, false); ctx.arc(0.45, 0, 0.75, Math.PI * 1.6, Math.PI * 0.4, true); ctx.closePath(); },
  };
  const SHAPE_NAMES = Object.keys(SHAPES);

  function drawIcon(ctx, ic) {
    ctx.save(); ctx.translate(ic.x, ic.y); ctx.rotate(ic.rot); ctx.scale(ic.size, ic.size);
    SHAPES[ic.shape](ctx); ctx.fillStyle = ic.hex; ctx.fill();
    ctx.lineWidth = 1.5 / ic.size; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
    ctx.restore();
  }

  // ---------- Dobble trial generator ----------
  // opts: { targetColour: colour name of the shared symbol, n: icons per card, colours: {name: hex} }
  // Distractor colours are drawn uniformly from all colours, identically in both groups.
  function makeDobbleTrial(opts) {
    const { targetColour, n, colours } = opts;
    const names = Object.keys(colours);
    const shapes = shuffle(SHAPE_NAMES);
    const target = shapes[0], aShapes = shapes.slice(1, n), bShapes = shapes.slice(n, 2 * n - 1);
    const card = (cx, cy, R, shapeList) => {
      const slots = [[0, 0]].concat(Array.from({ length: n - 1 }, (_, i) => { const a = (2 * Math.PI * i) / (n - 1) + rnd() * 0.3; return [0.62 * Math.cos(a), 0.62 * Math.sin(a)]; }));
      return shuffle(slots).map(([sx, sy], i) => ({
        shape: shapeList[i], x: cx + sx * R + (rnd() - 0.5) * 12, y: cy + sy * R + (rnd() - 0.5) * 12,
        size: R * ((n <= 6 ? 0.19 : 0.15) + rnd() * 0.06), rot: rnd() * Math.PI * 2,
      }));
    };
    const W = 900, H = 460, R = 205;
    const A = card(W * 0.25, H / 2, R, [target].concat(aShapes));
    const B = card(W * 0.75, H / 2, R, [target].concat(bShapes));
    [...A, ...B].forEach((ic) => {
      ic.colour = ic.shape === target ? targetColour : pick(names);
      ic.hex = colours[ic.colour];
    });
    const countColour = (c) => [...A, ...B].filter((ic) => ic.colour === c).length;
    return { W, H, R, A, B, target, targetColour, countColour };
  }

  // ---------- Dots task: two intermixed colours, non-overlapping ----------
  // counts: {colourName: n}; returns list of dots {x, y, r, colour}
  function makeDots(P, counts) {
    const dots = [], margin = 14;
    const all = shuffle(Object.entries(counts).flatMap(([c, k]) => Array(k).fill(c)));
    for (const c of all) {
      for (let k = 0; k < 2000; k++) {
        const r = P.R_MIN + rnd() * (P.R_MAX - P.R_MIN);
        const x = margin + r + rnd() * (P.W - 2 * margin - 2 * r), y = margin + r + rnd() * (P.H - 2 * margin - 2 * r);
        if (dots.every((d) => Math.hypot(d.x - x, d.y - y) > d.r + r + P.MIN_GAP)) { dots.push({ x, y, r, colour: c }); break; }
      }
    }
    return dots;
  }
  function drawDots(canvas, P, dots, colours) {
    const g = canvas.getContext('2d');
    g.fillStyle = P.BG; g.fillRect(0, 0, P.W, P.H);
    dots.forEach((d) => { g.fillStyle = colours[d.colour]; g.beginPath(); g.arc(d.x, d.y, d.r, 0, 2 * Math.PI); g.fill(); });
  }
  // mask: many dark/light grey dots of the same size, erases the afterimage
  function drawMask(canvas, P) {
    const g = canvas.getContext('2d');
    g.fillStyle = P.BG; g.fillRect(0, 0, P.W, P.H);
    for (let i = 0; i < 260; i++) { const v = 60 + Math.floor(rnd() * 140); g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.arc(rnd() * P.W, rnd() * P.H, P.R_MIN + rnd() * (P.R_MAX - P.R_MIN), 0, 2 * Math.PI); g.fill(); }
  }
  function clearCanvas(canvas, P, fix) {
    const g = canvas.getContext('2d'); g.fillStyle = P.BG; g.fillRect(0, 0, P.W, P.H);
    if (fix) { g.fillStyle = '#000'; g.fillRect(P.W / 2 - 4, P.H / 2 - 4, 8, 8); }
  }

  function drawDobble(canvas, tr, highlight) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, tr.W, tr.H);
    [[tr.W * 0.25, tr.A], [tr.W * 0.75, tr.B]].forEach(([cx, icons]) => {
      ctx.beginPath(); ctx.arc(cx, tr.H / 2, tr.R, 0, 2 * Math.PI);
      ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#cfcfcf'; ctx.stroke();
      icons.forEach((ic) => drawIcon(ctx, ic));
    });
    if (highlight) { ctx.lineWidth = 4; ctx.strokeStyle = highlight.ok ? '#18a558' : '#d0021b'; ctx.beginPath(); ctx.arc(highlight.x, highlight.y, highlight.r, 0, 2 * Math.PI); ctx.stroke(); }
  }

  function hitIcon(tr, x, y) {
    let best = null, bd = Infinity;
    [...tr.A, ...tr.B].forEach((ic) => { const d = Math.hypot(ic.x - x, ic.y - y); if (d < ic.size * 1.25 && d < bd) { bd = d; best = ic; } });
    return best;
  }

  // ---------- Stage 2: sustained inattentional blindness display ----------
  // ib: null (absent) or {colourHex, shape:'circle'|'triangle', side:'left'|'right', dir:'up'|'down'}
  function runBounceTrial(canvas, P, ib) {
    return new Promise((resolve) => {
      const ctx = canvas.getContext('2d');
      const W = P.WIDTH, H = P.HEIGHT, S = P.SQUARE;
      const squares = [];
      const place = () => { for (let k = 0; k < 200; k++) { const x = S + rnd() * (W - 3 * S), y = S + rnd() * (H - 3 * S); if (Math.hypot(x - W / 2, y - H / 2) > 60 && squares.every((q) => Math.hypot(q.x - x, q.y - y) > 2 * S)) return [x, y]; } return [rnd() * (W - S), rnd() * (H - S)]; };
      ['white', 'black'].forEach((c) => { for (let i = 0; i < P.N_PER_COLOUR; i++) { const [x, y] = place(); const a = rnd() * 2 * Math.PI; const ang = Math.abs(Math.cos(a)) < 0.25 || Math.abs(Math.sin(a)) < 0.25 ? a + 0.6 : a; squares.push({ c, x, y, vx: P.SPEED * Math.cos(ang), vy: P.SPEED * Math.sin(ang) }); } });
      const bounces = { white: 0, black: 0 };
      let t0 = null, last = null, frames = 0, longFrames = 0, ibShownMs = 0;
      const ibX = ib ? (ib.side === 'left' ? P.IB_X[0] : P.IB_X[1]) * W : 0;

      const frame = (now) => {
        if (t0 === null) { t0 = now; last = now; }
        const t = now - t0, dt = Math.min(50, now - last) / 1000;
        if (now - last > 50) longFrames++;
        last = now; frames++;
        squares.forEach((q) => {
          q.x += q.vx * dt; q.y += q.vy * dt;
          if (q.x < 0) { q.x = -q.x; q.vx *= -1; bounces[q.c]++; } else if (q.x > W - S) { q.x = 2 * (W - S) - q.x; q.vx *= -1; bounces[q.c]++; }
          if (q.y < 0) { q.y = -q.y; q.vy *= -1; bounces[q.c]++; } else if (q.y > H - S) { q.y = 2 * (H - S) - q.y; q.vy *= -1; bounces[q.c]++; }
        });
        ctx.fillStyle = P.BG; ctx.fillRect(0, 0, W, H);
        // unexpected object (drawn under the squares, like any other object in the display)
        if (ib && t >= P.IB_ONSET_MS && t <= P.IB_ONSET_MS + P.IB_DURATION_MS) {
          const p = (t - P.IB_ONSET_MS) / P.IB_DURATION_MS, r = P.IB_SIZE / 2;
          const y = ib.dir === 'down' ? -r + p * (H + 2 * r) : H + r - p * (H + 2 * r);
          ctx.fillStyle = ib.colourHex; ctx.beginPath();
          if (ib.shape === 'circle') ctx.arc(ibX, y, r, 0, 2 * Math.PI);
          else { ctx.moveTo(ibX, y - r); ctx.lineTo(ibX + r, y + r * 0.85); ctx.lineTo(ibX - r, y + r * 0.85); ctx.closePath(); }
          ctx.fill(); ibShownMs = t - P.IB_ONSET_MS;
        }
        squares.forEach((q) => { ctx.fillStyle = q.c === 'white' ? '#ffffff' : '#000000'; ctx.fillRect(q.x, q.y, S, S); });
        ctx.fillStyle = P.FIX_COLOUR; ctx.fillRect(W / 2 - P.FIX_SIZE / 2, H / 2 - P.FIX_SIZE / 2, P.FIX_SIZE, P.FIX_SIZE);
        if (t < P.TRIAL_MS) requestAnimationFrame(frame);
        else { ctx.fillStyle = P.BG; ctx.fillRect(0, 0, W, H); resolve({ bounces, frames, longFrames, meanFrameMs: t / frames, ibShownMs }); }
      };
      requestAnimationFrame(frame);
    });
  }

  window.STIM = { makeDobbleTrial, drawDobble, hitIcon, runBounceTrial, makeDots, drawDots, drawMask, clearCanvas, SHAPE_NAMES };
})();
