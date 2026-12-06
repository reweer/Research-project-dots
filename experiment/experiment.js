// =====================================================================
//  EXPERIMENT FLOW (version 2)
//    1. consent → 2. DOTS (pre) → 3. DOBBLE with points → 4. DOTS (post)
//    → 5. bouncing squares (IB, exploratory) → 6. questions → 7. debrief & save
//
//  URL options (for testing / piloting):
//    ?debug=1        short version (few trials, short animations)
//    ?auto=1         the experiment answers itself (testing only!)
//    ?show=1         full version + yellow badge with the condition and a summary at the end
//    ?pilot=1        skip Dobble (dots + squares only): checks that red and blue are judged equally
//    ?group=reward|control  ?value=red|blue  ?ib=value|other|absent  ?lang=pl|en   force conditions
//    ?PROLIFIC_PID=..&STUDY_ID=..&SESSION_ID=..   (added automatically by Prolific)
// =====================================================================
(async function () {
  const C = window.CONFIG, Q = new URLSearchParams(location.search);
  const DEBUG = Q.get('debug') === '1', AUTO = Q.get('auto') === '1', PILOT = Q.get('pilot') === '1';
  const T = window.TEXTS[Q.get('lang') || C.LANG];
  const app = document.getElementById('app');
  const rnd = Math.random, pick = (a) => a[Math.floor(rnd() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const weighted = (probs) => { let u = rnd(), acc = 0; for (const [k, p] of Object.entries(probs)) { acc += p; if (u < acc) return k; } return Object.keys(probs).pop(); };
  const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r(performance.now())));

  if (DEBUG) {
    Object.assign(C.STAGE1, { N_PRACTICE: 2, N_TRIALS: 12, BREAK_AFTER: 6 });
    Object.assign(C.STAGE2, { TRIAL_MS: 3500, IB_ONSET_MS: 800, IB_DURATION_MS: 2000 });
    Object.assign(C.DOTS, { REPS: 1, N_PRACTICE: 1 });
  }

  // ---------------- participant & condition ----------------
  const pid = Q.get('PROLIFIC_PID') || 'p' + Date.now().toString(36) + Math.floor(rnd() * 1e6).toString(36);
  const value = Q.get('value') || pick(['red', 'blue']);
  const other = value === 'red' ? 'blue' : 'red';
  const cond = {
    group: PILOT ? 'none' : (Q.get('group') || weighted(C.GROUP_PROBS)),
    value_colour: value, other_colour: other,
    question_order: shuffle(C.DOTS.QUESTIONS).join('-'),
    red_side: Q.get('redside') || pick(['left', 'right']),    // dots task: fixed colour-to-key mapping (if SIDE_MODE = 'fixed')      // same block order before and after Dobble
    ib_condition: C.RUN_IB ? (Q.get('ib') || weighted(C.IB_PROBS)) : 'none',
    ib_shape: pick(['circle', 'triangle']), ib_side: pick(['left', 'right']), ib_dir: pick(['up', 'down']),
  };
  cond.ib_colour = cond.ib_condition === 'value' ? value : cond.ib_condition === 'other' ? other : '';
  const COLOURS = Object.assign({}, C.SET_COLOURS, C.OTHER_COLOURS);
  const meta = {
    participant_id: pid, study_id: Q.get('STUDY_ID') || '', session_id: Q.get('SESSION_ID') || '',
    version: 2, pilot: PILOT ? 1 : 0, debug: DEBUG ? 1 : 0, auto: AUTO ? 1 : 0, ...cond,
    user_agent: navigator.userAgent, screen_w: screen.width, screen_h: screen.height, start_time: new Date().toISOString(),
  };

  // ---------------- test mode: show the condition (never shown to real participants) ----------------
  const SHOW = DEBUG || Q.get('show') === '1';
  const condText = (pts) => `<div class="condbox"><b>TEST MODE – your condition</b><br>group: <b>${cond.group}</b> · value colour: <b>${value}</b> · dots blocks: <b>${cond.question_order}</b><br>
    unexpected object: <b>${cond.ib_condition === 'absent' || !cond.ib_colour ? 'none' : cond.ib_colour + ' ' + cond.ib_shape + ', ' + cond.ib_side + ' side'}</b> (${cond.ib_condition})${pts !== undefined ? '<br>points in Dobble: <b>' + pts + '</b>' : ''}<br>participant id: ${pid}</div>`;
  if (SHOW) { const b = document.createElement('div'); b.className = 'badge'; b.textContent = `TEST: ${cond.group} · value=${value} · IB=${cond.ib_condition}`; document.body.appendChild(b); }

  // ---------------- data ----------------
  const rows = [];
  const tStart = performance.now();
  const log = (phase, d) => rows.push({ ...meta, phase, t_ms: Math.round(performance.now() - tStart), ...d });
  let blurCount = 0, fsExits = 0;
  document.addEventListener('visibilitychange', () => { if (document.hidden) { blurCount++; log('event', { event: 'tab_hidden' }); } });
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) { fsExits++; log('event', { event: 'fullscreen_exit' }); } });

  // ---------------- UI helpers ----------------
  const screenHTML = (html) => { app.innerHTML = `<div class="panel">${html}</div>`; return app.firstChild; };
  const button = (label, id = 'go') => `<button id="${id}" class="btn">${label}</button>`;
  const waitClick = (el) => new Promise((r) => { el.addEventListener('click', r, { once: true }); if (AUTO) setTimeout(() => el.click(), 30); });
  async function page(html, label = T.next) { const p = screenHTML(html + `<div class="row">${button(label)}</div>`); await waitClick(p.querySelector('#go')); }
  const radio = (name, opts, labels) => `<div class="opts">${opts.map((o, i) => `<label><input type="radio" name="${name}" value="${o}"> ${labels ? labels[i] : o}</label>`).join('')}</div>`;
  const colourWord = (c) => `<span style="color:${COLOURS[c]};font-weight:700">${T.opt_colour[c]}</span>`;

  // form: items = [{name, html, type:'radio'|'text'|'number'|'textarea', required}]
  async function form(header, items) {
    const p = screenHTML(header + items.map((it) => `<div class="q">${it.html}</div>`).join('') + `<p class="err" id="err"></p><div class="row">${button(T.submit)}</div>`);
    const go = p.querySelector('#go');
    while (true) {
      if (AUTO) items.forEach((it) => {
        if (it.type === 'radio') { const r = p.querySelectorAll(`input[name="${it.name}"]`); r[Math.floor(rnd() * r.length)].checked = true; }
        else { const e = p.querySelector(`[name="${it.name}"]`); e.value = it.type === 'number' ? (it.autoValue ? it.autoValue() : 25) : 'auto'; }
      });
      await waitClick(go);
      const out = {}; let ok = true;
      items.forEach((it) => {
        if (it.type === 'radio') { const r = p.querySelector(`input[name="${it.name}"]:checked`); out[it.name] = r ? r.value : ''; }
        else out[it.name] = (p.querySelector(`[name="${it.name}"]`).value || '').trim();
        if (it.required !== false && out[it.name] === '') ok = false;
      });
      if (ok) return out;
      p.querySelector('#err').textContent = T.required;
    }
  }

  // ================= 1. consent & device =================
  {
    const p = screenHTML(`<h1>${T.consent_title}</h1>${T.consent}<label class="check"><input type="checkbox" id="ok"> ${T.consent_check}</label><div class="row">${button(T.start)}</div>`);
    const go = p.querySelector('#go'), ok = p.querySelector('#ok');
    go.disabled = true; ok.addEventListener('change', () => (go.disabled = !ok.checked));
    if (AUTO) { ok.checked = true; go.disabled = false; }
    await waitClick(go);
    log('consent', { consent: 1 });
  }
  const mobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
  if (!AUTO && (mobile || innerWidth < C.MIN_WINDOW.w || innerHeight < C.MIN_WINDOW.h)) {
    log('device', { device_ok: 0, win_w: innerWidth, win_h: innerHeight });
    screenHTML(`<p>${T.device_bad}</p>`); await save(); return;
  }
  log('device', { device_ok: 1, win_w: innerWidth, win_h: innerHeight });
  await page(T.fullscreen);
  try { if (!AUTO) await document.documentElement.requestFullscreen(); } catch (e) { log('event', { event: 'fullscreen_denied' }); }

  // ================= DOTS TASK =================
  const D = C.DOTS;
  const qText = (q) => (q === 'more' ? T.d_q_more : T.d_q_fewer);

  async function dotsTrial(phase, idx, n, q, nValue, nOther, practice) {
    const fixedValueSide = value === 'red' ? cond.red_side : (cond.red_side === 'left' ? 'right' : 'left');
    const valueSide = D.SIDE_MODE === 'random' ? pick(['left', 'right']) : fixedValueSide;
    const leftC = valueSide === 'left' ? value : other, rightC = valueSide === 'left' ? other : value;
    app.innerHTML = `<div class="stage"><div class="prog"><span>${practice ? T.practice : `${idx} / ${n}`}</span><div class="bar"><div style="width:${practice ? 0 : Math.round((100 * (idx - 1)) / n)}%"></div></div></div>
      <p class="dq">${qText(q)}</p><canvas id="cv" width="${D.W}" height="${D.H}" class="ib"></canvas>
      <div class="resp" id="resp" style="visibility:hidden">
        <button class="cbtn" id="bl"><span class="key">←</span><span class="sw" style="background:${COLOURS[leftC]}"></span></button>
        <button class="cbtn" id="br"><span class="sw" style="background:${COLOURS[rightC]}"></span><span class="key">→</span></button>
      </div><p class="hint" id="hint">&nbsp;</p></div>`;
    const cv = document.getElementById('cv'), resp = document.getElementById('resp');
    const dots = STIM.makeDots(D, { [value]: nValue, [other]: nOther });
    STIM.clearCanvas(cv, D, true);
    await sleep(AUTO ? 5 : D.ITI_MS);
    // stimulus, timed in frames
    STIM.drawDots(cv, D, dots, COLOURS);
    const tOn = await nextFrame();
    let tNow = tOn;
    while (tNow - tOn < D.DISPLAY_MS - 8 && !AUTO) tNow = await nextFrame();
    if (D.MASK_MS > 0) STIM.drawMask(cv, D); else STIM.clearCanvas(cv, D, false);
    const tOff = await nextFrame();
    if (D.MASK_MS > 0) { await sleep(AUTO ? 0 : D.MASK_MS); STIM.clearCanvas(cv, D, false); }
    resp.style.visibility = 'visible';
    const t0 = performance.now();
    const slowTimer = setTimeout(() => { const h = document.getElementById('hint'); if (h) h.textContent = T.d_faster; }, D.TIMEOUT_MS);
    const side = await new Promise((resolve) => {
      const done = (s) => { document.removeEventListener('keydown', kh); clearTimeout(slowTimer); resolve(s); };
      const kh = (e) => { if (e.key === 'ArrowLeft') { e.preventDefault(); done('left'); } else if (e.key === 'ArrowRight') { e.preventDefault(); done('right'); } };
      document.addEventListener('keydown', kh);
      document.getElementById('bl').addEventListener('click', () => done('left'));
      document.getElementById('br').addEventListener('click', () => done('right'));
      if (AUTO) setTimeout(() => {
        // simulated observer (only for testing): noisy comparison
        const ev = (nValue - nOther) + (rnd() - 0.5) * 8; const valueMore = ev === 0 ? rnd() < 0.5 : ev > 0;
        const chooseValue = q === 'more' ? valueMore : !valueMore;
        done(chooseValue ? valueSide : (valueSide === 'left' ? 'right' : 'left'));
      }, 10);
    });
    const rt = performance.now() - t0;
    const chosen = side === 'left' ? leftC : rightC;
    const chooseValue = chosen === value ? 1 : 0;
    const judgedValueMore = q === 'more' ? chooseValue : 1 - chooseValue;
    const diff = nValue - nOther;
    log(practice ? 'dots_practice' : 'dots_trial', {
      dots_phase: phase, trial: idx, question: q, n_total: nValue + nOther, n_value: nValue, n_other: nOther, diff,
      n_drawn: dots.length, value_side: valueSide, chosen_colour: chosen, choose_value: chooseValue, judged_value_more: judgedValueMore,
      correct: diff === 0 ? '' : (judgedValueMore === (diff > 0 ? 1 : 0) ? 1 : 0),
      rt_ms: Math.round(rt), slow: rt > D.TIMEOUT_MS ? 1 : 0, display_ms: Math.round(tOff - tOn),
    });
  }

  async function dotsPhase(phase) {
    await page(phase === 'pre' ? `<h1>${T.d_title}</h1>${T.d_instr}` : `<h1>${T.d_title_post}</h1>${T.d_instr_post}`);
    const order = cond.question_order.split('-');
    for (let b = 0; b < order.length; b++) {
      const q = order[b];
      await page(`<h2>${T.d_block.replace('{b}', b + 1).replace('{B}', order.length)}</h2><p class="dq big">${qText(q)}</p>${T.d_block_instr}`);
      if (phase === 'pre') for (let i = 0; i < D.N_PRACTICE; i++) {
        const total = pick(D.TOTALS), d = pick([-1, 1]) * D.PRACTICE_DIFF;
        await dotsTrial(phase, i + 1, D.N_PRACTICE, q, (total + d) / 2, (total - d) / 2, true);
      }
      if (phase === 'pre') await page(T.d_practice_end);
      let list = shuffle(D.DIFFS.flatMap((d) => Array.from({ length: D.REPS }, () => ({ d, total: pick(D.TOTALS) }))));
      if (D.TRIALS_PER_PHASE) {   // short demo version: split the trials over the blocks (e.g. 5 → 3 + 2)
        const nB = Math.floor(D.TRIALS_PER_PHASE / order.length) + (b < D.TRIALS_PER_PHASE % order.length ? 1 : 0);
        list = list.slice(0, nB);
      }
      for (let i = 0; i < list.length; i++) {
        const { d, total } = list[i];
        await dotsTrial(phase, i + 1, list.length, q, (total + d) / 2, (total - d) / 2, false);
      }
    }
  }

  await dotsPhase('pre');

  // ================= DOBBLE WITH POINTS =================
  let totalPoints = 0;
  if (!PILOT) {
    const S1 = C.STAGE1;
    await page(`<h1>${T.s1_title}</h1>${T.s1_instr}`);
    const fillers = Object.keys(C.OTHER_COLOURS);

    // exact schedule: same colour proportions in both groups
    const N = S1.N_TRIALS, P = S1.TARGET_COLOUR_PROBS;
    const nVal = Math.round(N * P.value), nOth = Math.round(N * P.other), nFil = N - nVal - nOth;
    const colourKinds = shuffle([...Array(nVal).fill('value'), ...Array(nOth).fill('other'), ...Array(nFil).fill('filler')]);
    // control group: the same number of high-point trials, but placed at random (independent of colour)
    const controlHigh = shuffle([...Array(nVal).fill(true), ...Array(N - nVal).fill(false)]);

    async function dobbleTrial(idx, practice, kind, highCtrl) {
      const targetColour = kind === 'value' ? value : kind === 'other' ? other : pick(fillers);
      const tr = STIM.makeDobbleTrial({ targetColour, n: S1.ICONS_PER_CARD, colours: COLOURS });
      const high = cond.group === 'reward' ? kind === 'value' : highCtrl;
      const base = high ? S1.BASE_HIGH : S1.BASE_LOW;
      const prog = practice ? T.practice : `${T.round} ${idx} / ${N}`;
      const pct = practice ? 0 : Math.round((100 * (idx - 1)) / N);
      app.innerHTML = `<div class="stage"><div class="prog"><span>${prog}</span><div class="bar"><div style="width:${pct}%"></div></div><span class="total">${practice ? '' : T.points_total + ': <b id="tot">' + totalPoints + '</b>'}</span></div>
        <div class="score" id="fb">&nbsp;</div><canvas id="cv" width="${tr.W}" height="${tr.H}"></canvas></div>`;
      const cv = document.getElementById('cv'), fb = document.getElementById('fb');
      STIM.drawDobble(cv, tr);
      const t0 = performance.now();
      const res = await new Promise((resolve) => {
        const timer = setTimeout(() => resolve({ ic: null, rt: null }), S1.TIMEOUT_MS);
        cv.addEventListener('click', (e) => {
          const b = cv.getBoundingClientRect(), x = ((e.clientX - b.left) * tr.W) / b.width, y = ((e.clientY - b.top) * tr.H) / b.height;
          const ic = STIM.hitIcon(tr, x, y); if (!ic) return;
          clearTimeout(timer); resolve({ ic, rt: performance.now() - t0 });
        });
        if (AUTO) setTimeout(() => { const ok = rnd() < 0.92; const ic = ok ? tr.A.find((i) => i.shape === tr.target) : tr.A.find((i) => i.shape !== tr.target); clearTimeout(timer); resolve({ ic, rt: 1500 + rnd() * 1500 }); }, DEBUG ? 20 : 30);
      });
      const correct = res.ic ? res.ic.shape === tr.target : false;
      const mult = res.rt ? Math.min(S1.MULT_MAX, Math.max(S1.MULT_MIN, S1.SPEED_REF_MS / res.rt)) : 0;
      const points = correct ? Math.max(1, Math.round(base * mult)) : 0;
      if (!practice) totalPoints += points;
      if (practice) { fb.textContent = res.ic ? (correct ? T.correct : T.wrong) : T.too_slow; fb.className = 'score ' + (correct ? 'ok' : 'bad'); }
      else {
        fb.innerHTML = correct ? `+${points} ${T.pts}` : (res.ic ? T.wrong : T.too_slow) + ` · 0 ${T.pts}`;
        fb.className = 'score big ' + (correct ? 'ok' : 'bad');
        const tot = document.getElementById('tot'); if (tot) tot.textContent = totalPoints;
      }
      if (res.ic) STIM.drawDobble(cv, tr, { x: res.ic.x, y: res.ic.y, r: res.ic.size * 1.3, ok: correct });
      log(practice ? 's1_practice' : 's1_trial', {
        trial: idx, target_kind: kind, target_shape: tr.target, target_colour: tr.targetColour,
        high_reward: high ? 1 : 0, base_points: base, speed_mult: mult ? mult.toFixed(2) : '', points: practice ? '' : points, total_points: practice ? '' : totalPoints,
        n_value_icons: tr.countColour(value), n_other_icons: tr.countColour(other),
        clicked_shape: res.ic ? res.ic.shape : '', clicked_colour: res.ic ? res.ic.colour : '', correct: correct ? 1 : 0, rt_ms: res.rt === null ? '' : Math.round(res.rt),
      });
      await sleep(AUTO ? 5 : S1.FEEDBACK_MS);
    }

    for (let i = 0; i < S1.N_PRACTICE; i++) await dobbleTrial(i + 1, true, pick(['value', 'other', 'filler']), false);
    await page(T.s1_main);
    for (let i = 0; i < N; i++) {
      if (i === S1.BREAK_AFTER) await page(T.s1_break.replace('{pts}', totalPoints));
      await dobbleTrial(i + 1, false, colourKinds[i], controlHigh[i]);
    }
    await page(T.s1_end.replace('{pts}', totalPoints));
  }

  // ================= DOTS AGAIN =================
  await dotsPhase('post');

  // ================= BOUNCING SQUARES (IB, exploratory) =================
  let critical = null, notice = {}, features = {};
  if (C.RUN_IB) {
    const S2 = C.STAGE2;
    await page(`<h1>${T.s2_title}</h1>${T.s2_instr}`);
    for (let n = 1; n <= S2.N_TRIALS; n++) {
      const isCrit = n === S2.N_TRIALS;
      const ib = isCrit && cond.ib_colour ? { colourHex: C.SET_COLOURS[cond.ib_colour], shape: cond.ib_shape, side: cond.ib_side, dir: cond.ib_dir } : null;
      app.innerHTML = `<div class="stage"><p class="hint" id="hint">${T.s2_ready.replace('{n}', n).replace('{N}', S2.N_TRIALS)}</p><canvas id="cv" width="${S2.WIDTH}" height="${S2.HEIGHT}" class="ib"></canvas></div>`;
      const cv = document.getElementById('cv');
      const g = cv.getContext('2d'); g.fillStyle = S2.BG; g.fillRect(0, 0, S2.WIDTH, S2.HEIGHT); g.fillStyle = S2.FIX_COLOUR; g.fillRect(S2.WIDTH / 2 - S2.FIX_SIZE / 2, S2.HEIGHT / 2 - S2.FIX_SIZE / 2, S2.FIX_SIZE, S2.FIX_SIZE);
      await new Promise((r) => { const h = (e) => { if (e.code === 'Space') { e.preventDefault(); document.removeEventListener('keydown', h); r(); } }; document.addEventListener('keydown', h); if (AUTO) setTimeout(r, 20); });
      document.getElementById('hint').innerHTML = '&nbsp;';
      const blur0 = blurCount, fs0 = fsExits;
      const res = await STIM.runBounceTrial(cv, S2, ib);
      const f = await form('', [{ name: 'count', type: 'number', html: `<p>${T.s2_count}</p><input type="number" name="count" min="0" max="200">`, autoValue: () => Math.max(0, res.bounces.white + Math.round((rnd() - 0.5) * 8)) }]);
      const rec = {
        s2_trial: n, critical: isCrit ? 1 : 0, reported_bounces: f.count, true_bounces_white: res.bounces.white, true_bounces_black: res.bounces.black,
        bounce_error: res.bounces.white ? Math.abs(+f.count - res.bounces.white) / res.bounces.white : '',
        frames: res.frames, long_frames: res.longFrames, mean_frame_ms: res.meanFrameMs.toFixed(2), ib_shown_ms: Math.round(res.ibShownMs),
        tab_hidden_during: blurCount - blur0, fs_exit_during: fsExits - fs0,
      };
      log('s2_trial', rec);
      if (isCrit) critical = rec;
    }
    notice = await form('', [
      { name: 'noticed', type: 'radio', html: `<p><b>${T.q_notice}</b></p>${radio('noticed', ['yes', 'no'], [T.yes, T.no])}` },
      { name: 'notice_conf', type: 'radio', html: `<p>${T.q_conf}</p>${radio('notice_conf', ['0', '1', '2', '3'], T.conf_labels)}` },
    ]);
    log('ib_notice', notice);
    const featureQs = shuffle([
      { name: 'resp_colour', key: 'q_colour', opts: shuffle(['red', 'blue']), lab: T.opt_colour },
      { name: 'resp_shape', key: 'q_shape', opts: shuffle(['circle', 'triangle']), lab: T.opt_shape },
      { name: 'resp_side', key: 'q_side', opts: ['left', 'right'], lab: T.opt_side },
    ]);
    let order = 0;
    for (const fq of featureQs) {
      order++;
      const labels = fq.opts.map((o) => (fq.name === 'resp_colour' ? colourWord(o) : fq.lab[o]));
      const r = await form(T.q_intro, [{ name: fq.name, type: 'radio', html: `<p><b>${T[fq.key]}</b></p>${radio(fq.name, fq.opts, labels)}` }]);
      features[fq.name] = r[fq.name]; features[fq.name + '_order'] = order;
    }
  }
  const corr = (k, v) => (!cond.ib_colour ? '' : features[k] === v ? 1 : 0);
  const ibScores = { colour_correct: corr('resp_colour', cond.ib_colour), shape_correct: corr('resp_shape', cond.ib_shape), side_correct: corr('resp_side', cond.ib_side) };
  if (C.RUN_IB) log('ib_features', { ...features, ...ibScores });

  // ================= Post-questionnaire =================
  const cc = shuffle(['blue', 'red', 'green']);
  const post = await form(`<h1>${T.post_title}</h1>`, [
    { name: 'purpose', type: 'textarea', html: `<p>${T.p_purpose}</p><textarea name="purpose" rows="3"></textarea>` },
    ...(PILOT ? [] : [
      { name: 'points_rule', type: 'textarea', html: `<p>${T.p_points_rule}</p><textarea name="points_rule" rows="2"></textarea>` },
      { name: 'points_colour', type: 'radio', html: `<p>${T.p_points_colour}</p>${((o) => radio('points_colour', o, o.map((c) => T.p_colour_names[c])))(shuffle(['red', 'blue', 'green', 'yellow', 'purple']).concat(['none', 'dontknow']))}` },
    ]),
    { name: 'dots_strategy', type: 'textarea', required: false, html: `<p>${T.p_dots_strategy}</p><textarea name="dots_strategy" rows="2"></textarea>` },
    { name: 'prior_studies', type: 'radio', html: `<p>${T.p_prior}</p>${radio('prior_studies', ['0', '1-2', '3+'], T.p_prior_opts)}` },
    { name: 'heard_gorilla', type: 'radio', html: `<p>${T.p_gorilla}</p>${radio('heard_gorilla', ['yes', 'no'], [T.yes, T.no])}` },
    { name: 'cvd', type: 'radio', html: `<p>${T.p_cvd}</p>${radio('cvd', ['no', 'yes', 'unsure'], T.p_cvd_opts)}` },
    { name: 'colour_check', type: 'radio', html: `<p>${T.p_colourcheck}</p><div class="opts">${cc.map((c) => `<label><input type="radio" name="colour_check" value="${c}"> <span class="swatch" style="background:${COLOURS[c]}"></span></label>`).join('')}</div>` },
    { name: 'tech_problems', type: 'radio', html: `<p>${T.p_tech}</p>${radio('tech_problems', ['yes', 'no'], [T.yes, T.no])}` },
    { name: 'tech_text', type: 'textarea', required: false, html: `<p>${T.p_tech_text}</p><textarea name="tech_text" rows="2"></textarea>` },
    { name: 'age', type: 'number', html: `<p>${T.p_age}</p><input type="number" name="age" min="18" max="99">` },
    { name: 'gender', type: 'radio', required: false, html: `<p>${T.p_gender}</p>${radio('gender', ['f', 'm', 'other', 'na'], T.p_gender_opts)}` },
    { name: 'device', type: 'radio', html: `<p>${T.p_device}</p>${radio('device', ['laptop', 'desktop', 'other'], T.p_device_opts)}` },
  ]);
  log('post', { ...post, colour_check_ok: post.colour_check === 'blue' ? 1 : 0, tab_hidden_total: blurCount, fs_exit_total: fsExits });

  // ================= summary row (one line per participant) =================
  log('summary', {
    total_points: PILOT ? '' : totalPoints,
    noticed: notice.noticed || '', notice_conf: notice.notice_conf || '', ...features, ...ibScores,
    crit_bounce_error: critical ? critical.bounce_error : '', crit_tab_hidden: critical ? critical.tab_hidden_during : '', crit_long_frames: critical ? critical.long_frames : '',
    points_colour: post.points_colour || '', aware_value: post.points_colour ? (post.points_colour === value ? 1 : 0) : '',
    prior_studies: post.prior_studies, heard_gorilla: post.heard_gorilla, cvd: post.cvd,
    colour_check_ok: post.colour_check === 'blue' ? 1 : 0, tech_problems: post.tech_problems, age: post.age, device: post.device,
    tab_hidden_total: blurCount, duration_s: Math.round((performance.now() - tStart) / 1000),
  });

  // ================= debrief & save =================
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  screenHTML(`${SHOW ? condText(totalPoints) : ''}${T.debrief}<p id="status">${T.saving}</p>`);
  await save();

  // ---------------- saving ----------------
  function toCSV(rs) {
    const cols = []; rs.forEach((r) => Object.keys(r).forEach((k) => { if (!cols.includes(k)) cols.push(k); }));
    const esc = (v) => { v = v === undefined || v === null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    return [cols.join(',')].concat(rs.map((r) => cols.map((c) => esc(r[c])).join(','))).join('\n');
  }
  async function save() {
    const csv = toCSV(rows), filename = `${pid}_${Date.now()}.csv`;
    window.__DATA__ = { rows, csv };                    // used by automated tests
    const st = document.getElementById('status');
    let ok = false;
    if (C.DATAPIPE_ID && !AUTO) {
      try {
        const r = await fetch('https://pipe.jspsych.org/api/data/', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: '*/*' }, body: JSON.stringify({ experimentID: C.DATAPIPE_ID, filename, data: csv }) });
        ok = r.ok;
      } catch (e) { ok = false; }
    }
    if (ok) {
      if (st) st.textContent = T.saved;
      if (C.COMPLETION_URL) setTimeout(() => (location.href = C.COMPLETION_URL), 3000);
    } else {
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
      if (st) st.innerHTML = `${C.DATAPIPE_ID ? T.save_failed : ''}<br><a class="btn" id="dl" href="${url}" download="${filename}">${T.download}</a>`;
    }
    window.__DONE__ = true;
  }
})();
