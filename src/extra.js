/* ============ ghi chú & đánh giá, tủ lạnh sau khi nấu, chia sẻ thực đơn, PWA ============ */
/* ---------- ghi chú, đánh giá, lịch sử nấu ---------- */
const dmy = iso => iso.split('-').reverse().slice(0, 2).join('/');
function notesHTML(r) {
  const n = S.notes[r.id] || {}, log = S.log[r.id] || [];
  return `<div class="sect"><h3>📝 Ghi chú của bạn</h3>
  <div class="stars" role="group" aria-label="Đánh giá">${[1, 2, 3, 4, 5].map(i => `<button data-act="rate" data-id="${r.id}" data-v="${i}" aria-pressed="${(n.r || 0) >= i}" aria-label="${i} sao">★</button>`).join('')}<span class="note">${n.r ? ['', 'Không hợp', 'Tạm được', 'Ổn', 'Ngon', 'Rất ngon'][n.r] : 'Chưa đánh giá'}</span></div>
  <textarea class="notebox" data-note="${r.id}" rows="2" placeholder="Ví dụ: bớt 1 muỗng đường, cả nhà thích ăn kèm dưa leo…" aria-label="Ghi chú cho món này">${esc(n.t || '')}</textarea>
  <p class="note" style="margin:6px 0 0">${log.length ? `Đã nấu ${log.length} lần · gần đây: ${log.slice(-5).reverse().map(dmy).join(', ')}` : 'Chưa nấu món này lần nào (bấm “Nấu xong” ở chế độ nấu để ghi lại).'}</p></div>`;
}
document.addEventListener('input', e => {
  const id = e.target.dataset?.note; if (!id) return;
  const n = S.notes[id] = S.notes[id] || {}; n.t = e.target.value.slice(0, 500); if (!n.t && !n.r) delete S.notes[id]; save();
});

/* ---------- sau khi nấu: nguyên liệu nào đã hết? ---------- */
function askUsed(ids) {
  const set = new Set(); ids.forEach(id => BY[id].i.forEach(([i]) => { if (!isSeas(i) && S.fridge[i]) set.add(i); }));
  if (!set.size) return; M = { type: 'used', ids: [...set], out: {} }; showModal();
}
function usedModal() {
  return `<div class="ov" data-act="closeov"><div class="dlg" role="dialog" aria-modal="true"><header><h2>🧊 Nguyên liệu nào đã dùng hết?</h2><button class="iconbtn" data-act="close" aria-label="Đóng">✕</button></header>
  <div class="content"><p class="note">Chọn những thứ đã hết để bỏ khỏi Tủ lạnh. Thứ nào còn thì để nguyên.</p>
  <div class="chips">${M.ids.map(i => chip('usedt', `data-id="${i}"`, M.out[i], esc(ING[i].n), 'leaf')).join('')}</div></div>
  <footer><button class="btn" data-act="usedall">Hết tất cả</button><button class="btn primary" data-act="usedok">Xong</button></footer></div></div>`;
}

/* ---------- chia sẻ thực đơn tuần qua liên kết ---------- */
const b64e = u8 => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64d = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const pipe = async (u8, ts) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(ts)).arrayBuffer());
// dạng văn bản: "1|số người|kcal|ngày0|…|ngày6", mỗi ngày "sáng;trưa;tối;phụ", mỗi bữa "id,id~1.5"
const planPack = () => ['1', S.people, S.target, ...DAYS.map((_, d) => SLOTS_ALL.map(s => pget(d, s[0]).join(',')).join(';'))].join('|');
function planUnpack(txt) {
  const p = txt.split('|'); if (p[0] !== '1' || p.length !== 10) return null;
  const plan = {}; let n = 0;
  for (let d = 0; d < 7; d++) p[3 + d].split(';').slice(0, SLOTS_ALL.length).forEach((seg, si) => {
    const es = seg.split(',').filter(e => { const q = pe(e); return BY[q.id] && (!e.includes('~') || (q.x > 0 && q.x <= 5)); }).slice(0, 8);   // chỉ nhận món có trong dữ liệu
    if (es.length) { (plan[d] = plan[d] || {})[SLOTS_ALL[si][0]] = es; n += es.length; }
  });
  return n ? { plan, n, people: Math.min(12, Math.max(1, +p[1] | 0)) || null, target: clampT(+p[2] || 1800) } : null;
}
async function planLink() {
  const raw = new TextEncoder().encode(planPack());
  let code; try { code = 'z' + b64e(await pipe(raw, new CompressionStream('deflate-raw'))); } catch (e) { code = 'j' + b64e(raw); }
  return location.href.split('#')[0] + '#/td/' + code;
}
async function openShared() {
  const m = location.hash.match(/^#\/td\/([zj])([\w-]+)$/); if (!m) return;
  try {
    let u8 = b64d(m[2]); if (m[1] === 'z') u8 = await pipe(u8, new DecompressionStream('deflate-raw'));
    const sh = planUnpack(new TextDecoder().decode(u8)); if (!sh) throw 0;
    M = { type: 'shared', sh }; showModal();
  } catch (e) { toast('Liên kết thực đơn không hợp lệ'); history.replaceState(null, '', location.pathname + location.search); }
}
function sharedModal() {
  const { plan, n, target } = M.sh, has = Object.keys(S.plan).some(d => SLOTS_ALL.some(s => pget(d, s[0]).length));
  return `<div class="ov" data-act="closeov"><div class="dlg" role="dialog" aria-modal="true"><header><h2>🔗 Thực đơn được chia sẻ</h2><button class="iconbtn" data-act="close" aria-label="Đóng">✕</button></header>
  <div class="content"><p class="note">${n} lượt món cho ${Object.keys(plan).length} ngày · mục tiêu ${nfmt(target)} kcal/người/ngày.${has ? ' <b>Thực đơn tuần hiện tại của bạn sẽ bị thay thế.</b>' : ''}</p>
  ${DAYS.map((dn, d) => plan[d] ? `<div class="shday"><b>${dn}</b>${SLOTS_ALL.filter(s => plan[d][s[0]]).map(s => `<div><span class="note">${s[2]} ${s[1]}:</span> ${plan[d][s[0]].map(e => esc(BY[pe(e).id].n)).join(' · ')}</div>`).join('')}</div>` : '').join('')}</div>
  <footer><button class="btn" data-act="close">Bỏ qua</button><button class="btn primary" data-act="sharedok">Dùng thực đơn này</button></footer></div></div>`;
}

/* ---------- PWA: chạy không cần mạng, cài lên màn hình chính ---------- */
let INSTALL = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); INSTALL = e; });
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));

Object.assign(ACT, {
  rate: (d) => { const n = S.notes[d.id] = S.notes[d.id] || {}; n.r = n.r === +d.v ? 0 : +d.v; if (!n.t && !n.r) delete S.notes[d.id]; save(); showModal(); },
  usedt: (d) => { M.out[d.id] ? delete M.out[d.id] : M.out[d.id] = 1; showModal(); },
  usedall: () => { M.ids.forEach(i => M.out[i] = 1); showModal(); },
  usedok: () => { const k = Object.keys(M.out); k.forEach(i => delete S.fridge[i]); save(); closeModal(); if (k.length) toast(`Đã bỏ ${k.length} nguyên liệu khỏi Tủ lạnh`); },
  planshare: async () => { if (!DAYS.some((_, d) => SLOTS_ALL.some(s => pget(d, s[0]).length))) return toast('Thực đơn tuần đang trống'); copyText(await planLink(), 'Thực đơn tuần · Bếp Nhà'); },
  sharedok: () => { S.plan = M.sh.plan; S.target = M.sh.target; S.tab = 'tuan'; S.planView = 'tuan'; save(); closeModal(); toast('Đã nhận thực đơn tuần'); },
  cookslot: (d) => openCook((S.day?.slots[d.s] || []).map(it => it.id)),
  install: async () => { if (!INSTALL) return; INSTALL.prompt(); await INSTALL.userChoice.catch(() => { }); INSTALL = null; showModal(); }
});
