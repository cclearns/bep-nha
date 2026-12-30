/* ============ Thực đơn: mục tiêu calo ±100, cả ngày, cả tuần ============ */
const TOL = 100;                                   // lệch tối đa so với mục tiêu vẫn tính là "đạt"
const PRESETS = [1400, 1600, 1800, 2000, 2200, 2500];
const SLOTS_ALL = [...SLOTS, ['phu', 'Phụ', '🍎']];
const SLOT_NAME = Object.fromEntries(SLOTS_ALL.map(s => [s[0], s]));
const BASIC = new Set(['toi', 'hanh_tim', 'hanh_la', 'gung', 'ot', 'sa', 'chanh', 'tac', 'rau_thom', 'rau_mui', 'mui_tay', 'hung_que', 'la_chanh',
  'ngo_om', 'rau_ram', 'me_rang', 'gao', 'com_chin']);   // gia vị thơm / thứ nào cũng có: không tính là "trùng nguyên liệu"

// nguyên liệu chính của từng món + lượng rau củ (g / phần)
REC.forEach(r => {
  r._core = new Set(r.i.map(([i]) => i).filter(i => !isSeas(i) && !BASIC.has(i)));
  r._veg = r.i.reduce((a, [i, q]) => a + (ING[i].t.includes('v') && !isSeas(i) ? q * ING[i].g : 0), 0) / r.sv;
});

/* ---------- mục nhập trong thực đơn: "id" hoặc "id~1.5" (1,5 phần) ---------- */
const pget = (d, s) => ((S.plan[d] || {})[s]) || [];
const pe = e => { const [id, x] = String(e).split('~'); return { id, x: x ? +x : 1 }; };
const pstr = (id, x) => (x && Math.abs(x - 1) > 1e-6) ? `${id}~${+(+x).toFixed(2)}` : id;
const activeSlots = () => (S.dayOpts.snack || DAYS.some((_, d) => pget(d, 'phu').length)) ? SLOTS_ALL : SLOTS;
function padd(d, s, e) { (S.plan[d] = S.plan[d] || {})[s] = [...pget(d, s), e]; save(); }
function prem(d, s, e) { const a = pget(d, s).slice(), i = a.indexOf(e); if (i >= 0) a.splice(i, 1); (S.plan[d] = S.plan[d] || {})[s] = a; save(); }

/* ---------- đánh giá "đạt" ---------- */
function stat(total, T) {
  const diff = Math.round(total - T), ok = Math.abs(diff) <= TOL;
  return { ok, diff, cls: ok ? 'ok' : diff < 0 ? 'low' : 'over',
    txt: ok ? `Đạt mục tiêu (${diff > 0 ? '+' : ''}${diff} kcal)` : diff < 0 ? `Thiếu ${nfmt(-diff)} kcal` : `Dư ${nfmt(diff)} kcal` };
}
function bandBar(total, T) {
  const mx = Math.max(total, T * 1.25), pc = v => Math.min(100, Math.max(0, v / mx * 100)), st = stat(total, T);
  return `<div class="kband" title="${nfmt(total)} / ${nfmt(T)} kcal (đạt khi trong ±${TOL})"><i class="${st.cls}" style="width:${pc(total)}%"></i><span class="kb-t" style="left:${pc(T - TOL)}%;width:${pc(T + TOL) - pc(T - TOL)}%"></span></div>`;
}
function kpickHTML() {
  return `<div class="kpick"><div class="kp-row"><button class="btn kp-b" data-act="kstep" data-d="-100" aria-label="Giảm 100 kcal">−100</button>
  <div class="kp-val"><input id="kt" type="number" inputmode="numeric" min="1000" max="4000" step="50" value="${S.target}" data-dk="target" aria-label="Mục tiêu calo mỗi ngày"><span>kcal / người / ngày</span></div>
  <button class="btn kp-b" data-act="kstep" data-d="100" aria-label="Tăng 100 kcal">+100</button></div>
  <div class="chips" style="justify-content:center;margin-top:8px">${PRESETS.map(p => chip('kset', `data-v="${p}"`, S.target === p, nfmt(p))).join('')}</div>
  <p class="note" style="text-align:center;margin:8px 0 0">Đạt khi tổng calo nằm trong ±${TOL} kcal: <b>${nfmt(S.target - TOL)} – ${nfmt(S.target + TOL)}</b>. Cần tính nhu cầu? <a href="#" data-act="settings">Mở cài đặt</a></p></div>`;
}
function optsHTML() {
  const o = S.dayOpts, ph = curPhase(), nf = Object.keys(S.fridge).filter(i => !TIPS_OK.has(i)).length;
  const modes = [['diverse', '🌈', 'Đa dạng', 'Không trùng nguyên liệu chính giữa các món trong ngày, đổi nhóm đạm và cách nấu'],
    ['reuse', '♻️', 'Tận dụng', 'Dùng chung nguyên liệu giữa các món và bữa: mua ít loại hơn, ít bị thừa, đỡ phí'],
    ['fridge', '🧊', 'Từ tủ lạnh', nf ? `Ưu tiên ${nf} nguyên liệu bạn đã chọn ở tab Tủ lạnh` : 'Chưa chọn gì ở tab Tủ lạnh, hãy chọn nguyên liệu trước']];
  return `<h4 class="oh">Cách chọn nguyên liệu</h4><div class="modes">${modes.map(m => `<button class="mode" data-act="dmode" data-v="${m[0]}" aria-pressed="${o.mode === m[0]}"><span class="me">${m[1]}</span><b>${m[2]}</b><small>${m[3]}</small></button>`).join('')}</div>
  <h4 class="oh">Tùy chọn</h4><div class="chips">${chip('dopt', 'data-k="snack"', o.snack, '🍎 Thêm bữa phụ')}${chip('dopt', 'data-k="bento"', o.bento, '🍱 Trưa mang đi (cơm nắm, sandwich…)')}${chip('dopt', 'data-k="batch"', o.batch, '🍲 Nấu 1 lần, ăn trưa và tối')}${chip('dopt', 'data-k="quick"', S.optQuick, '⚡ Món nhanh ≤ 30 phút')}${chip('dopt', 'data-k="cycle"', S.optCycle && !!(ph || S.moods.length), '🌸 Theo chu kỳ & tâm trạng')}</div>
  ${S.optCycle && !(ph || S.moods.length) ? '<p class="note" style="margin-top:6px">Chưa chọn giai đoạn chu kỳ hoặc tâm trạng ở tab Hôm nay nên tùy chọn này chưa có tác dụng.</p>' : ''}`;
}
const segHTML = () => `<div class="seg noprint" role="tablist" aria-label="Phạm vi thực đơn"><button data-act="pview" data-v="ngay" aria-pressed="${S.planView === 'ngay'}">📆 Cả ngày</button><button data-act="pview" data-v="tuan" aria-pressed="${S.planView === 'tuan'}">📅 Cả tuần</button></div>`;
function viewPlan() {
  return `<div class="h-sec"><h2>Thực đơn 📅</h2><p>Chọn lượng calo, app tính món và khẩu phần cho đạt mục tiêu</p></div>${segHTML()}${S.planView === 'tuan' ? viewWeek() : viewDay()}`;
}

/* ---------- bộ giải: sinh nhiều phương án, chỉnh khẩu phần cho đạt calo, chọn phương án tốt nhất ---------- */
const shareOf = snack => snack ? { sang: .24, trua: .34, toi: .32, phu: .10 } : { sang: .27, trua: .38, toi: .35 };
const fridgeSet = () => S.fridge || {};
const cover = (r, fr) => { const c = [...r._core]; return c.length ? c.filter(i => fr[i]).length / c.length : 0; };
function makePools() {
  const pool = REC.filter(dietOK), F_ = f => pool.filter(f);
  return { main: F_(r => r.r === 'man'), veg: F_(r => r.r === 'rau' || (r.r === 'kem' && r.g === 'rau')), soup: F_(r => r.r === 'canh'),
    bowl: F_(r => r.r === 'bat' && r.id !== RICE), bfast: F_(r => r.ml.includes('sang') && (r.r === 'bat' || r.g === 'trung') && r.id !== RICE && r.k <= 560 && !/^(Hamburger|Pizza|Mac and|Lẩu|Spaghetti|Penne|Paella|Risotto|Burrito|Cơm cà ri|Jollof|Arroz|Bibimbap|Bún (chả|bò|thang|măng|vịt|riêu|cá|thịt))/.test(r.n)),
    snack: F_(r => r.r === 'ngot' || (r.oc.includes('tl') && r.k <= 350) || (r.r === 'kem' && r.k <= 250)),
    bento: F_(r => r.oc.includes('tl') && (r.r === 'bat' || r.r === 'man') && r.k >= 220) };
}
const makeCtx = () => ({ ph: S.optCycle ? curPhase() : null, moods: S.optCycle ? S.moods : [], quick: S.optQuick });
const mkState = () => ({ ids: new Set(), core: new Set(), groups: new Set(), lunchMain: null });
function regItem(st, id) {
  if (id === RICE || !BY[id]) return; const r = BY[id]; st.ids.add(id); r._core.forEach(i => st.core.add(i)); if (r.r === 'man' || r.r === 'bat') st.groups.add(r.g);
}
function pickDish(list, st, o, extra) {
  const mode = o.opts.mode, fr = fridgeSet(), ex = o.exclude || new Set(), av = o.avoid || new Set();
  let L = list.filter(r => !st.ids.has(r.id) && !av.has(r.id) && !ex.has(r.id));
  if (!L.length) L = list.filter(r => !st.ids.has(r.id) && !ex.has(r.id));
  if (!L.length) return null;
  if (extra && extra.grp) { const L2 = L.filter(r => r.g === extra.grp); if (L2.length >= 3) L = L2; }
  if (mode === 'diverse') {
    const L1 = L.filter(r => ![...r._core].some(i => st.core.has(i))); if (L1.length >= 2) L = L1;
    if (extra && extra.mainish) { const L2 = L.filter(r => !st.groups.has(r.g)); if (L2.length >= 2) L = L2; }
  } else if (mode === 'reuse' && st.core.size) {
    const L1 = L.filter(r => [...r._core].some(i => st.core.has(i))); if (L1.length >= 2 && Math.random() < .85) L = L1;
  } else if (mode === 'fridge') {
    const L1 = L.filter(r => cover(r, fr) >= .6), L2 = L.filter(r => cover(r, fr) > 0); L = L1.length >= 2 ? L1 : (L2.length >= 2 ? L2 : L);
  }
  let best = null, bs = -1e9;
  for (const r of L) { const s = score(r, o.ctx) + Math.random() * 2; if (s > bs) { bs = s; best = r; } }
  return best;
}
const ROLE_POOL = { man: 'main', rau: 'veg', kem: 'veg', canh: 'soup', bat: 'bowl', ngot: 'snack' };
function buildSlot(s, st, o, kept) {
  const items = kept.map(it => ({ ...it })), P = o.P, opts = o.opts;
  const add = r => { if (!r) return null; items.push({ id: r.id, x: 1 }); regItem(st, r.id); return r; };
  const has = role => items.some(it => BY[it.id] && BY[it.id].r === role), fresh = items.length === 0;
  if (s === 'sang') { if (fresh) add(pickDish(P.bfast.length ? P.bfast : P.bowl, st, o)); }
  else if (s === 'phu') { if (fresh) add(pickDish(P.snack.length ? P.snack : P.veg, st, o)); }
  else if (s === 'trua' && opts.bento && P.bento.length) { if (fresh) add(pickDish(P.bento, st, o)); }
  else {
    let bowl = has('bat');
    if (!bowl && fresh && P.bowl.length) bowl = (Math.random() < .15 && !opts.batch) || !P.main.length;
    if (bowl) { if (!has('bat')) add(pickDish(P.bowl, st, o)); }
    else {
      if (!has('man')) {
        if (opts.batch && s === 'toi' && st.lunchMain) items.push({ id: st.lunchMain, x: 1 });
        else { const m = add(pickDish(P.main.length ? P.main : P.bowl, st, o, { grp: o.groupHint && o.groupHint[s], mainish: true })); if (s === 'trua' && m) st.lunchMain = m.id; }
      }
      if (fresh) {
        if ((s === 'trua' || Math.random() < .4) && P.veg.length) add(pickDish(P.veg, st, o));
        if ((s === 'toi' || Math.random() < .4) && P.soup.length) add(pickDish(P.soup, st, o));
      }
      if (!has('rau') && !has('canh') && !has('kem')) add(pickDish(s === 'trua' && P.veg.length ? P.veg : (P.soup.length ? P.soup : P.veg), st, o));
      if (!items.some(it => it.id === RICE)) items.push({ id: RICE, x: 1 });
    }
  }
  if (o.need && o.need.slot === s && !has(o.need.role)) { const pl = P[ROLE_POOL[o.need.role]]; if (pl && pl.length) add(pickDish(pl, st, o)); }
  return items;
}
function genCandidate(o) {
  const st = mkState(), day = {};
  for (const s of o.slots) for (const it of (o.keep[s] || [])) regItem(st, it.id);
  const lm = (o.keep.trua || []).find(it => BY[it.id] && BY[it.id].r === 'man'); if (lm) st.lunchMain = lm.id;
  for (const s of o.slots) day[s] = buildSlot(s, st, o, o.keep[s] || []);
  return day;
}
/* chỉnh khẩu phần (cơm 0,5 bát/lần, món mặn 0,25 phần/lần…) để tổng calo sát mục tiêu và các bữa cân đối */
function fitDay(day, T, sh) {
  const slots = Object.keys(day), adj = [];
  for (const s of slots) for (const it of day[s]) {
    if (it.l || it.pf || !BY[it.id]) continue;
    const r = BY[it.id]; let step = .25, lo = .75, hi = 1.5;
    if (it.id === RICE) { step = .5; lo = .5; hi = 2; } else if (s === 'phu') { step = .5; lo = .5; hi = 2; }
    else if (r.r === 'canh' || r.r === 'rau' || r.r === 'kem') { lo = .75; hi = 1.25; }
    adj.push({ it, step, lo, hi });
  }
  const cost = () => {
    let tot = 0, c = 0; const sk = {};
    for (const s of slots) { let k = 0; for (const it of day[s]) if (BY[it.id]) k += BY[it.id].k * it.x; sk[s] = k; tot += k; }
    c = Math.abs(tot - T); for (const s of slots) if (sh[s]) c += .12 * Math.abs(sk[s] - sh[s] * T);
    for (const a of adj) c += 6 * Math.abs(a.it.x - 1);
    return c;
  };
  let c = cost();
  for (let iter = 0; iter < 40; iter++) {
    let bc = c, ba = null, bx = 0;
    for (const a of adj) for (const dx of [-a.step, a.step]) {
      const nx = +(a.it.x + dx).toFixed(2); if (nx < a.lo - 1e-9 || nx > a.hi + 1e-9) continue;
      const old = a.it.x; a.it.x = nx; const nc = cost(); a.it.x = old; if (nc < bc - .5) { bc = nc; ba = a; bx = nx; }
    }
    if (!ba) break; ba.it.x = bx; c = bc;
  }
}
function dayMetrics(day) {
  const m = { k: 0, p: 0, f: 0, c: 0, fb: 0, veg: 0, time: 0, core: {}, fried: 0, salty: 0, mains: [], ids: new Set() };
  for (const s in day) for (const it of day[s]) {
    const r = BY[it.id]; if (!r) continue;
    m.k += r.k * it.x; m.p += r.p * it.x; m.f += r.f * it.x; m.c += r.c * it.x; m.fb += r.fb * it.x; m.veg += r._veg * it.x;
    if (it.id !== RICE && !m.ids.has(it.id)) {
      m.ids.add(it.id); m.time += r.t; r._core.forEach(i => { m.core[i] = (m.core[i] || 0) + 1; });
      if (r.feat.fried) m.fried++; if (r.feat.salty) m.salty++; if (r.r === 'man' || r.r === 'bat') m.mains.push(r);
    }
  }
  m.k = Math.round(m.k); m.p = Math.round(m.p); m.f = Math.round(m.f); m.c = Math.round(m.c); m.fb = Math.round(m.fb); m.veg = Math.round(m.veg);
  return m;
}
function evalDay(day, o) {
  fitDay(day, o.T, o.sh);
  const m = dayMetrics(day), err = Math.abs(m.k - o.T), opts = o.opts; let s = 0;
  s -= err > TOL ? 300 + err : err * .25;
  const pNeed = o.T * .15 / 4; if (m.p < pNeed) s -= (pNeed - m.p) * 1.2;                 // đạm ≥ 15% năng lượng
  if (m.veg < 300) s -= (300 - m.veg) * .08;                                             // rau củ ≥ 300 g
  s -= Math.max(0, m.fried - 1) * 12 + Math.max(0, m.salty - 2) * 8;                     // ít chiên, ít mặn
  s -= Math.max(0, m.time - (S.optQuick ? 90 : 150)) * .1;
  const ids = Object.keys(m.core), shared = ids.filter(i => m.core[i] > 1).length, uniq = ids.length;
  if (opts.mode === 'diverse') {
    s -= shared * 40; const g = {}, me = {}; let dg = 0, dm = 0;
    for (const r of m.mains) { if (g[r.g]) dg++; g[r.g] = 1; if (me[r.m]) dm++; me[r.m] = 1; }
    s -= dg * 25 + dm * 6;
  } else if (opts.mode === 'reuse') s += shared * 8 - uniq * 5;
  else { const fr = fridgeSet(), have = ids.filter(i => fr[i]).length; s += have * 6 - (uniq - have) * 3; }
  for (const id of m.ids) {
    const r = BY[id]; if (o.ctx.ph && r.ph[o.ctx.ph]) s += 3; for (const mo of o.ctx.moods) if (r.mo.includes(mo)) s += 2;
    if (S.fav[id]) s += 1; const h = S.hist[id]; if (h && daysAgo(h) < 4) s -= 3;
  }
  return s;
}
function solveDay(o) {
  o.P = o.P || makePools(); o.ctx = o.ctx || makeCtx(); o.keep = o.keep || {}; o.sh = o.sh || shareOf(o.slots.includes('phu'));
  let best = null, bs = -1e9;
  for (let i = 0; i < (o.tries || 100); i++) { const day = genCandidate(o), s = evalDay(day, o); if (s > bs) { bs = s; best = day; } }
  return { day: best, score: bs, ok: Math.abs(dayMetrics(best).k - o.T) <= TOL };
}
const daySlotKeys = () => ['sang', 'trua', 'toi'].concat(S.dayOpts.snack ? ['phu'] : []);

/* ---------- Cả ngày ---------- */
function ditem(s, i, it) {
  const r = BY[it.id]; if (!r) return '';
  const rice = it.id === RICE, step = (rice || s === 'phu') ? .5 : .25;
  return `<div class="drow ${it.l ? 'locked' : ''}"><div class="dr-main"><span class="nm" data-act="open" data-id="${r.id}">${GM[r.g].e} ${esc(r.n)}</span><span class="k">${nfmt(r.k * it.x)} kcal</span></div>
  <div class="dr-ctl"><div class="stepper sm"><button data-act="dx" data-s="${s}" data-i="${i}" data-d="${-step}" aria-label="Giảm khẩu phần">−</button><span>${xfmt(it.x)}</span><button data-act="dx" data-s="${s}" data-i="${i}" data-d="${step}" aria-label="Tăng khẩu phần">+</button></div>
  <span class="note">${rice ? '' : r.t + '′'}</span><span class="grow"></span>
  <button class="xbtn" data-act="dlock" data-s="${s}" data-i="${i}" aria-pressed="${!!it.l}" title="${it.l ? 'Bỏ khóa' : 'Khóa món này khi tính lại'}">${it.l ? '🔒' : '🔓'}</button>
  ${rice ? '' : `<button class="xbtn" data-act="dswap" data-s="${s}" data-i="${i}" title="Đổi sang món khác" aria-label="Đổi món">🔄</button>`}
  <button class="xbtn" data-act="ddel" data-s="${s}" data-i="${i}" aria-label="Bỏ món">✕</button></div></div>`;
}
function dayShop(day) {
  const ent = []; for (const s in day) for (const it of day[s]) ent.push({ id: it.id, n: S.people * it.x });
  const m = aggregate(ent), fr = fridgeSet(), ids = Object.keys(m).filter(i => !ING[i].pan);
  const have = ids.filter(i => fr[i]), buy = ids.filter(i => !fr[i]);
  return { ids, have, buy };
}
function insights(day, m) {
  const out = [], T = S.target, st = stat(m.k, T);
  out.push([st.ok, st.ok ? `Tổng ${nfmt(m.k)} kcal, nằm trong ±${TOL} kcal quanh mục tiêu ${nfmt(T)}.` : `Tổng ${nfmt(m.k)} kcal, ${st.txt.toLowerCase()} so với ${nfmt(T)}. Bấm “Cân chỉnh khẩu phần” hoặc thêm bữa phụ.`]);
  const pNeed = Math.round(T * .15 / 4), pp = Math.round(m.p * 4 / Math.max(1, m.k) * 100);
  out.push([m.p >= pNeed, m.p >= pNeed ? `Đạm ${m.p} g (${pp}% năng lượng), đủ.` : `Đạm ${m.p} g (${pp}% năng lượng), hơi thấp, nên thêm trứng, đậu phụ, cá hoặc thịt nạc.`]);
  out.push([m.veg >= 300, m.veg >= 300 ? `Rau củ khoảng ${m.veg} g, đạt mức tối thiểu 300 g.` : `Rau củ chỉ khoảng ${m.veg} g, nên thêm một món rau hoặc canh rau.`]);
  const fp = Math.round(m.f * 9 / Math.max(1, m.k) * 100);
  out.push([fp >= 20 && fp <= 35, fp > 35 ? `Chất béo chiếm ${fp}% năng lượng, cao hơn khoảng khuyến nghị 20–35%.` : fp < 20 ? `Chất béo chỉ chiếm ${fp}% năng lượng, thấp hơn khoảng khuyến nghị 20–35%.` : `Chất béo chiếm ${fp}% năng lượng, trong khoảng khuyến nghị 20–35%.`]);
  out.push([m.fb >= 25, m.fb >= 25 ? `Chất xơ khoảng ${m.fb} g, đạt mức khuyến nghị 25 g/ngày.` : `Chất xơ khoảng ${m.fb} g, dưới mức khuyến nghị 25 g/ngày; thêm rau, đậu hoặc ngũ cốc nguyên hạt.`]);
  if (m.fried > 1) out.push([false, `Có ${m.fried} món chiên rán trong ngày, nên đổi bớt sang hấp, luộc hoặc nướng.`]);
  if (m.salty > 2) out.push([false, `Có ${m.salty} món mặn đậm (nước mắm, đồ muối…), nên giảm bớt muối.`]);
  const ids = Object.keys(m.core), sharedN = ids.filter(i => m.core[i] > 1).map(i => ING[i].n.replace(/\s*\(.*\)/, '').toLowerCase());
  if (S.dayOpts.mode === 'diverse') out.push([!sharedN.length, sharedN.length ? `Còn dùng trùng: ${sharedN.slice(0, 4).join(', ')}.` : 'Không món nào dùng trùng nguyên liệu chính.']);
  else if (S.dayOpts.mode === 'reuse') out.push([sharedN.length > 0, sharedN.length ? `Dùng chung ${sharedN.length} nguyên liệu giữa các món: ${sharedN.slice(0, 5).join(', ')}.` : 'Chưa tìm được nguyên liệu dùng chung, thử bấm Tính lại.']);
  return out;
}
function dayResult() {
  const day = S.day.slots, m = dayMetrics(day), T = S.target, st = stat(m.k, T), sh = shareOf('phu' in day), sp = dayShop(day);
  const keys = ['sang', 'trua', 'toi', 'phu'].filter(k => k in day);
  const buyNames = sp.buy.map(i => ING[i].n.replace(/\s*\(.*\)/, ''));
  return `<div class="panel dres"><div class="row" style="justify-content:space-between;align-items:flex-end"><div><div class="rl">Tổng cả ngày</div><div class="big-k"><b>${nfmt(m.k)}</b> / ${nfmt(T)} kcal</div></div>
  <span class="tag ${st.ok ? 'leaf' : st.cls === 'low' ? 'honey' : 'chili'} bigtag">${st.ok ? '✅' : st.cls === 'low' ? '⬇' : '⬆'} ${st.txt}</span></div>${bandBar(m.k, T)}
  <div class="stats"><div class="stat"><b>${m.p} g</b><small>đạm (${Math.round(m.p * 4 / Math.max(1, m.k) * 100)}%)</small></div><div class="stat"><b>${m.f} g</b><small>béo (${Math.round(m.f * 9 / Math.max(1, m.k) * 100)}%)</small></div><div class="stat"><b>${m.c} g</b><small>bột đường (${Math.round(m.c * 4 / Math.max(1, m.k) * 100)}%)</small></div><div class="stat"><b>${m.fb} g</b><small>chất xơ</small></div><div class="stat"><b>${m.veg} g</b><small>rau củ</small></div>
  <div class="stat"><b>${m.time}′</b><small>nấu</small></div><div class="stat"><b>${sp.ids.length}</b><small>nguyên liệu</small></div></div>
  <div class="row noprint">${st.ok ? '' : '<button class="btn sm leaf" data-act="dfit">⚖️ Cân chỉnh khẩu phần cho đạt</button>'}<button class="btn sm" data-act="dgen">🔀 Tính lại</button><button class="btn sm" data-act="dto">📅 Đưa vào thực đơn tuần</button><button class="btn sm" data-act="dbasket">🛒 Đi chợ</button><button class="btn sm" data-act="dcopy">📋 Sao chép</button></div></div>
  ${keys.map(k => { const sk = (day[k] || []).reduce((a, it) => a + (BY[it.id] ? BY[it.id].k * it.x : 0), 0), sn = SLOT_NAME[k];
    return `<div class="panel dslot"><div class="sh"><span>${sn[2]} ${sn[1]} <button class="btn sm noprint" data-act="cookslot" data-s="${k}">▶ Nấu bữa này</button></span><span>${nfmt(sk)} kcal <small class="note">(bữa này nên ≈ ${nfmt(sh[k] * T)})</small></span></div>${(day[k] || []).map((it, i) => ditem(k, i, it)).join('')}<button class="addbtn" data-act="dpickopen" data-s="${k}">＋ Thêm món</button></div>`; }).join('')}
  <div class="panel"><h3>🛍 Nguyên liệu cần mua cho ${S.people} người</h3><p class="note" style="margin-top:-4px">${sp.buy.length} loại cần mua${sp.have.length ? `, ${sp.have.length} loại đã có trong tủ lạnh` : ''}. Gia vị cơ bản (dầu, đường, muối…) không tính.</p>
  <div class="chips">${buyNames.slice(0, 24).map(n => `<span class="tag">${esc(n)}</span>`).join('')}${buyNames.length > 24 ? `<span class="tag">+${buyNames.length - 24}</span>` : ''}${sp.have.map(i => `<span class="tag leaf">🧊 ${esc(ING[i].n.replace(/\s*\(.*\)/, ''))}</span>`).join('')}</div></div>
  <div class="panel"><h3>💡 Nhận xét</h3><ul class="ins">${insights(day, m).map(([ok, t]) => `<li class="${ok ? 'ok' : 'warn'}">${ok ? '✓' : '!'} ${esc(t)}</li>`).join('')}</ul></div>`;
}
function viewDay() {
  return `<div class="two w"><div><div class="panel"><h3>🔥 Lượng calo mục tiêu</h3>${kpickHTML()}</div><div class="panel noprint">${optsHTML()}
  <button class="btn primary" style="width:100%;margin-top:14px;min-height:48px;font-size:16px" data-act="dgen">✨ ${S.day ? 'Tính lại thực đơn cả ngày' : 'Tính thực đơn cả ngày'}</button>
  ${S.day ? '<p class="note" style="margin-top:8px">Món đã khóa 🔒 được giữ nguyên khi tính lại.</p>' : ''}</div></div>
  <div id="dayres">${S.day ? dayResult() : `<div class="empty"><div class="big">📆</div><p>Chọn lượng calo, cách chọn nguyên liệu rồi bấm <b>Tính thực đơn cả ngày</b>.<br>App sẽ chọn món cho các bữa và chỉnh khẩu phần để tổng calo sát mục tiêu (±${TOL} kcal).</p><button class="btn primary" data-act="dgen">✨ Tính thực đơn cả ngày</button></div>`}</div></div>
  <p class="disc">Calo tính cho 1 người, ước tính từ nguyên liệu sống (sai số khoảng ±15%). Chỉ mang tính tham khảo, không thay thế tư vấn dinh dưỡng.</p>`;
}
function runDay(keep, extra) {
  const slots = daySlotKeys(), res = solveDay({ T: S.target, slots, opts: S.dayOpts, keep, ...extra });
  if (!res.day) { toast('Chế độ ăn hiện tại loại hết món, hãy nới bộ lọc'); return false; }
  S.day = { slots: res.day }; save(); return res;
}
function dayText() {
  const day = S.day.slots, m = dayMetrics(day), out = [`🍽 THỰC ĐƠN CẢ NGÀY, mục tiêu ${nfmt(S.target)} kcal (${nfmt(m.k)} kcal, ${stat(m.k, S.target).ok ? 'đạt' : stat(m.k, S.target).txt.toLowerCase()})`, ''];
  for (const k of ['sang', 'trua', 'toi', 'phu']) if (day[k]) out.push(`${SLOT_NAME[k][2]} ${SLOT_NAME[k][1]}: ` + day[k].map(it => BY[it.id].n + (it.x !== 1 ? ` (${xfmt(it.x)})` : '')).join(' · '));
  out.push('', `Đạm ${m.p} g · rau củ ~${m.veg} g · nấu ~${m.time} phút`); return out.join('\n');
}
function dayToModal() {
  return `<div class="ov" data-act="closeov"><div class="dlg" role="dialog" aria-modal="true"><header><h2>📅 Đưa thực đơn ngày vào…</h2><button class="iconbtn" data-act="close">✕</button></header>
  <div class="content"><p class="note">Chọn ngày trong tuần. Các bữa của ngày đó sẽ được thay bằng thực đơn vừa tính, kèm khẩu phần.</p>
  <div class="chips">${DAYS.map((dn, d) => { const has = SLOTS_ALL.some(s => pget(d, s[0]).length); return `<button class="btn" data-act="dto2" data-d="${d}">${dn}${has ? ' (có món)' : ''}</button>`; }).join('')}</div></div>
  <footer><button class="btn" data-act="close">Hủy</button></footer></div></div>`;
}

/* ---------- Thêm vào thực đơn / chọn món ---------- */
function planModal() {
  const r = BY[M.id], AS = activeSlots();
  return `<div class="ov" data-act="closeov"><div class="dlg" role="dialog" aria-modal="true"><header><h2>📅 Thêm “${esc(r.n)}” vào…</h2><button class="iconbtn" data-act="close">✕</button></header>
  <div class="content"><p class="note">Bấm vào ô để thêm. Bấm lại để thêm lần nữa, ví dụ nấu 2 bữa.</p>
  <div style="display:grid;grid-template-columns:auto repeat(${AS.length},1fr);gap:6px;align-items:center">
  <span></span>${AS.map(s => `<b style="text-align:center;font-size:13px">${s[2]} ${s[1]}</b>`).join('')}
  ${DAYS.map((dn, d) => `<b style="font-size:13px">${dn}</b>${AS.map(s => { const c = pget(d, s[0]).filter(x => pe(x).id === r.id).length; return `<button class="btn sm ${c ? 'leaf' : ''}" data-act="padd" data-d="${d}" data-s="${s[0]}" data-id="${r.id}">${c ? '✓ ' + (c > 1 ? '×' + c : '') : '+'}</button>`; }).join('')}`).join('')}</div></div>
  <footer><button class="btn primary" data-act="close">Xong</button></footer></div></div>`;
}
function pickModal() {
  const { d, s, q, g } = M, ctx = { ph: curPhase(), moods: [] };
  let L = REC.filter(r => dietOK(r) && (!g || r.g === g) && (!q || q.split(/\s+/).every(t => r._s.includes(norm(t)))));
  L = L.map(r => [score(r, ctx) + (r.ml.includes(s) ? 2 : -1), r]).sort((a, b) => b[0] - a[0]).slice(0, 40).map(x => x[1]);
  return `<div class="ov" data-act="closeov"><div class="dlg" role="dialog" aria-modal="true"><header><h2>${SLOT_NAME[s][2]} ${d === 'D' ? 'Thực đơn cả ngày' : DAYS[d]} · ${SLOT_NAME[s][1]}</h2><button class="iconbtn" data-act="close">✕</button></header>
  <div class="content"><div class="search" style="margin-bottom:10px"><input id="pq" type="search" placeholder="Tìm món…" value="${esc(q)}"></div>
  <div class="chips" style="margin-bottom:10px">${chip('pg', 'data-v=""', !g, 'Tất cả')}${GROUPS.map(x => chip('pg', `data-v="${x[0]}"`, g === x[0], x[1] + ' ' + x[2])).join('')}</div>
  <div id="plist">${pickList(L, d, s)}</div></div><footer><button class="btn primary" data-act="close">Xong</button></footer></div></div>`;
}
const pickList = (L, d, s) => { const act = d === 'D' ? 'dpick' : 'padd'; return `<div class="dish-row"><span class="nm">🍚 ${esc(BY[RICE].n)} · ${BY[RICE].k} kcal</span><button class="btn sm" data-act="${act}" data-d="${d}" data-s="${s}" data-id="${RICE}" data-keep="1">+ Thêm</button></div>` +
  L.map(r => `<div class="dish-row"><span class="nm" data-act="open" data-id="${r.id}">${GM[r.g].e} ${esc(r.n)}<br><span class="note">${r.t}' · ${r.k} kcal · ${MM[r.m]}</span></span><button class="btn sm" data-act="${act}" data-d="${d}" data-s="${s}" data-id="${r.id}" data-keep="1">+ Thêm</button></div>`).join(''); };

/* ---------- Cả tuần ---------- */
function dayTotals(d) {
  let k = 0, p = 0, fb = 0; for (const s of SLOTS_ALL) for (const e of pget(d, s[0])) { const q = pe(e), r = BY[q.id]; if (r) { k += r.k * q.x; p += r.p * q.x; fb += r.fb * q.x; } }
  return { k: Math.round(k), p: Math.round(p), fb: Math.round(fb) };
}
function slotHTML(d, s) {
  const es = pget(d, s[0]), cnt = {}; es.forEach(e => cnt[e] = (cnt[e] || 0) + 1);
  const kk = es.reduce((a, e) => { const q = pe(e); return a + (BY[q.id] ? BY[q.id].k * q.x : 0); }, 0);
  return `<div class="slot"><div class="sh"><span>${s[2]} ${s[1]}</span><span>${nfmt(kk)} kcal</span></div>
  ${Object.entries(cnt).map(([e, c]) => { const q = pe(e), r = BY[q.id]; if (!r) return ''; return `<div class="pitem"><span class="nm" data-act="open" data-id="${q.id}">${GM[r.g].e} ${esc(r.n)}${q.x !== 1 ? ` <b>${xfmt(q.x)}</b>` : ''}${c > 1 ? ` <b>×${c}</b>` : ''}</span><span class="k">${Math.round(r.k * q.x * c)}</span><button class="xbtn" data-act="prem" data-d="${d}" data-s="${s[0]}" data-e="${e}" aria-label="Bỏ món">✕</button></div>`; }).join('')}
  <button class="addbtn" data-act="pick" data-d="${d}" data-s="${s[0]}">＋ Thêm món</button></div>`;
}
function viewWeek() {
  const todayIdx = (new Date().getDay() + 6) % 7, AS = activeSlots(), T = S.target;
  const tot = DAYS.map((_, d) => dayTotals(d)), filled = tot.filter(t => t.k > 0), avg = filled.length ? filled.reduce((a, t) => a + t.k, 0) / filled.length : 0;
  const okDays = filled.filter(t => Math.abs(t.k - T) <= TOL).length, gcount = {};
  for (let d = 0; d < 7; d++) for (const s of SLOTS_ALL) for (const e of pget(d, s[0])) { const r = BY[pe(e).id]; if (r && (r.r === 'man' || r.r === 'bat')) gcount[r.g] = (gcount[r.g] || 0) + 1; }
  return `<div class="two w"><div><div class="panel"><h3>🔥 Lượng calo mục tiêu mỗi ngày</h3>${kpickHTML()}</div><div class="panel noprint">${optsHTML()}</div></div>
  <div><div class="panel noprint" style="margin-bottom:14px"><div class="row"><button class="btn primary" data-act="auto">✨ Gợi ý cả tuần</button><button class="btn" data-act="autokeep">Chỉ điền ô trống</button>
  <button class="btn" data-act="plan2shop">🛒 Lập danh sách đi chợ</button><button class="btn" data-act="plancopy">📋 Sao chép</button><button class="btn" data-act="planshare">🔗 Chia sẻ liên kết</button><button class="btn" data-act="print">🖨 In</button><button class="btn danger" data-act="plannew">Xóa tuần</button></div>
  ${filled.length ? `<div class="sum" style="margin-top:12px"><span><b>${nfmt(avg)}</b> kcal/ngày TB</span><span><b>${okDays}</b>/${filled.length} ngày đạt ±${TOL} kcal</span>${Object.entries(gcount).sort((a, b) => b[1] - a[1]).map(([g, c]) => `<span class="tag">${GM[g].e} ${GM[g].n} ×${c}</span>`).join('')}</div>` : ''}</div>
  <div class="pgrid">${DAYS.map((dn, d) => { const t = tot[d], st = stat(t.k, T); return `<div class="day ${d === todayIdx ? 'today' : ''}"><h3>${dn}${d === todayIdx ? ' · hôm nay' : ''}<small>${nfmt(t.k)} kcal · ${t.p} g đạm · ${t.fb} g xơ</small></h3>
  ${bandBar(t.k, T)}${t.k ? `<div class="note" style="margin:-2px 0 4px;font-weight:600;color:var(--${st.ok ? 'leaf' : st.cls === 'low' ? 'honey' : 'chili'})">${st.ok ? '✅' : st.cls === 'low' ? '⬇' : '⬆'} ${st.txt}</div>` : ''}${AS.map(s => slotHTML(d, s)).join('')}</div>`; }).join('')}</div></div></div>
  <p class="disc">Calo tính cho 1 người, theo phần ăn trong công thức. Chỉ mang tính tham khảo, không thay thế tư vấn dinh dưỡng.</p>`;
}
function autoPlan(keepFilled) {
  const T = S.target, o = S.dayOpts, slots = daySlotKeys(), base = ['ca', 'heo', 'ga', 'bo', 'trung', 'dauhu', 'haisan', 'ca', 'heo', 'ga', 'vit', 'dauhu', 'bo', 'ca'];
  let pat; for (let t = 0; t < 40; t++) { pat = shuffle(base); if (pat.every((x, i) => !i || x !== pat[i - 1])) break; }
  const avoid = new Set(), P = makePools(), ctx = makeCtx(); let idx = 0, good = 0;
  if (!P.main.length && !P.bowl.length) { toast('Chế độ ăn hiện tại loại hết món, hãy nới bộ lọc'); return; }
  for (let d = 0; d < 7; d++) {
    const keep = {}; if (keepFilled) for (const s of slots) { const es = pget(d, s); if (es.length) keep[s] = es.map(e => { const q = pe(e); return { id: q.id, x: q.x, l: true }; }); }
    const res = solveDay({ T, slots, opts: o, keep, avoid, P, ctx, tries: 70, groupHint: o.mode === 'diverse' ? { trua: pat[idx++], toi: pat[idx++] } : null });
    if (res.ok) good++;
    for (const s of slots) { if (keepFilled && pget(d, s).length) continue; (S.plan[d] = S.plan[d] || {})[s] = (res.day[s] || []).map(it => pstr(it.id, it.x)); }
    for (const s of slots) for (const it of res.day[s] || []) if (it.id !== RICE) avoid.add(it.id);
  }
  save(); render(); toast(`Đã gợi ý thực đơn cả tuần: ${good}/7 ngày đạt mục tiêu ±${TOL} kcal`);
}
function planText() {
  const out = ['📅 THỰC ĐƠN TUẦN', ''];
  DAYS.forEach((dn, d) => {
    const t = dayTotals(d); out.push(`${dn} (${nfmt(t.k)} kcal)`);
    SLOTS_ALL.forEach(s => { const es = pget(d, s[0]); if (es.length) { const c = {}; es.forEach(e => c[e] = (c[e] || 0) + 1); out.push(`  ${s[2]} ${s[1]}: ` + Object.entries(c).map(([e, n]) => { const q = pe(e); return BY[q.id].n + (q.x !== 1 ? ` (${xfmt(q.x)})` : '') + (n > 1 ? ' ×' + n : ''); }).join(' · ')); } });
    out.push('');
  });
  return out.join('\n');
}

/* ---------- thao tác ---------- */
const keepOf = day => { const k = {}; for (const s in day) k[s] = day[s].map(it => ({ ...it })); return k; };
const clampT = v => Math.min(4000, Math.max(1000, Math.round(v / 50) * 50));
Object.assign(ACT, {
  pview: d => { S.planView = d.v; save(); render(); },
  kstep: d => { S.target = clampT(S.target + +d.d); save(); render(); },
  kset: d => { S.target = +d.v; save(); render(); },
  dmode: d => { S.dayOpts.mode = d.v; save(); render(); },
  dopt: d => {
    const o = S.dayOpts;
    if (d.k === 'quick') S.optQuick = !S.optQuick; else if (d.k === 'cycle') S.optCycle = !S.optCycle;
    else { o[d.k] = !o[d.k]; if (o[d.k] && d.k === 'bento') o.batch = false; if (o[d.k] && d.k === 'batch') o.bento = false; }
    save(); render();
  },
  dgen: () => {
    const keep = {}; if (S.day) for (const s in S.day.slots) { const l = S.day.slots[s].filter(it => it.l); if (l.length) keep[s] = l.map(it => ({ ...it })); }
    const r = runDay(keep); if (!r) return; render(); if (innerWidth < 900) setTimeout(() => { const el = document.getElementById('dayres'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
    toast(r.ok ? `✅ Đạt mục tiêu ±${TOL} kcal` : 'Chưa đạt mục tiêu, thử thêm bữa phụ hoặc đổi mục tiêu');
  },
  dfit: () => { const day = S.day.slots; fitDay(day, S.target, shareOf('phu' in day)); save(); render(); const st = stat(dayMetrics(day).k, S.target); toast(st.ok ? '✅ Đã cân chỉnh cho đạt' : 'Không chỉnh khẩu phần đủ, hãy thêm hoặc bớt món'); },
  dx: d => { const it = S.day.slots[d.s][+d.i]; it.x = Math.min(4, Math.max(.25, +(it.x + +d.d).toFixed(2))); it.pf = true; save(); render(); },
  dlock: d => { const it = S.day.slots[d.s][+d.i]; it.l = !it.l; save(); render(); },
  ddel: d => { S.day.slots[d.s].splice(+d.i, 1); save(); render(); },
  dswap: d => {
    const day = S.day.slots, keep = keepOf(day), removed = keep[d.s].splice(+d.i, 1)[0], role = BY[removed.id].r;
    const r = runDay(keep, { slots: Object.keys(day), exclude: new Set([removed.id]), need: { slot: d.s, role }, tries: 60 }); if (r) render();
  },
  dpickopen: d => { M = { type: 'pick', d: 'D', s: d.s, q: '', g: '' }; showModal(); },
  dpick: d => { const day = S.day.slots; (day[d.s] = day[d.s] || []).push({ id: d.id, x: 1 }); save(); toast('Đã thêm món, bấm “Cân chỉnh” nếu cần'); },
  dto: () => { M = { type: 'dayto' }; showModal(); },
  dto2: d => {
    const day = S.day.slots, dd = +d.d;
    for (const s of SLOTS_ALL) { if (s[0] in day) (S.plan[dd] = S.plan[dd] || {})[s[0]] = day[s[0]].map(it => pstr(it.id, it.x)); else if (S.plan[dd]) S.plan[dd][s[0]] = []; }
    save(); S.planView = 'tuan'; M = null; showModal(); render(); toast(`Đã đưa vào ${DAYS[dd]}`);
  },
  dbasket: () => { const day = S.day.slots; for (const s in day) for (const it of day[s]) S.basket[it.id] = Math.round(((S.basket[it.id] || 0) + S.people * it.x) * 2) / 2; save(); renderTabs(); toast('Đã thêm các món vào giỏ đi chợ 🛒'); },
  dcopy: () => copyText(dayText(), 'Thực đơn cả ngày'),
  auto: () => { if (Object.keys(S.plan).length && !confirm('Thay thế toàn bộ thực đơn hiện tại bằng gợi ý mới?')) return; S.plan = {}; autoPlan(false); },
  autokeep: () => autoPlan(true)
});
document.addEventListener('change', e => {
  const el = e.target; if (el.dataset.dk !== 'target') return;
  S.target = clampT(+el.value || 1800); save(); render();
});
