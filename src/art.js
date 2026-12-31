/* ============ minh họa món ăn: SVG sinh từ dữ liệu công thức ============
   Mỗi món được vẽ "nhìn từ trên xuống": đồ đựng theo cách nấu (tô canh, nồi đất, đĩa),
   nền (nước dùng, sợi mì, cơm) và các miếng nguyên liệu chính theo định lượng.
   Hình cố định theo id món (bộ sinh số ngẫu nhiên có hạt giống), không cần tải ảnh. */
const INK = '#2b2118';
// [mẫu id, hình, màu]; khớp theo thứ tự, mẫu đầu tiên trúng thì dùng
const GLYPH = [
  [/^(tom|tom_dong|cua_dong)$/, 'shrimp', '#f08a5d'], [/^tom_kho$/, 'dots', '#e8703f'], [/^muc$/, 'ring', '#f7ecdf'],
  [/^(ngao|hau|so|so_diep|chem_chep|sua)$/, 'shell', '#e3d2b0'],
  [/^(ca_hoi|ca_sashimi)$/, 'fillet', '#f58f6c'], [/^(ca_ngu_hop|katsuobushi)$/, 'crumb', '#d8a98a'], [/^luon_nuong$/, 'fillet', '#8a5a3c'],
  [/^(xuc_xich)$/, 'stick', '#c9503c'], [/^(bacon|ham|heo_lat)$/, 'strip', '#dd8472'], [/^bo_lat$/, 'strip', '#9a5540'],
  [/^(thit_bam|bo_bam)$/, 'crumb', '#b37a5c'], [/^(bo_|trau|cuu_)/, 'chunk', '#8f4a35'],
  [/^(ga_|vit|ngan|ech|nhong_tam)/, 'chunk', '#e2b477'], [/^xuong_heo$/, null],
  [/^trung_cut$/, 'egg', '#fff', .6], [/^trung_/, 'egg', '#fff'], [/^(dau_phu|dau_hu_non)$/, 'cube', '#f6edd0'],
  [/^pho_mai|^feta$/, 'cube', '#f6cf5a', .7], [/^(bo_sua|sua_tuoi|kem_tuoi|sua_chua)$/, null],
  [/^(bap_cai|cai_thao|xa_lach|rau_song|bap_chuoi)$/, 'leaf', '#cfe3a0'], [/^(gia|nam_kim_cham)$/, 'sticks', '#f4efe0'], [/^ngo_sen$/, 'slice', '#efe6d2'],
  [/^bong_cai$/, 'floret', '#5fa04a'], [/^(mang_tay|dau_bap|dau_co_ve|dau_que|can_tay|can_nuoc|hoa_thien_ly|toi_tay)$/, 'stick', '#6fae4f'],
  [/^(hanh_la|he)$/, 'garnish', '#5fa04a'], [/^(rau_ram|rau_thom|thi_la|hung_que|la_chanh|ngo_om|rau_mui|mui_tay|la_lot|la_mo|ngai_cuu)$/, 'herb', '#4c8c3f'],
  [/^(wakame|rong_bien)$/, 'leaf', '#2f5d43'], [/^(kim_chi|dua_chua|dua_cai_bap)$/, 'leaf', '#e2a04a'],
  [/^(ca_chua|dau_tay)$/, 'wedge', '#e2513a'], [/^ot_chuong$/, 'strip', '#e2513a'], [/^ca_rot$/, 'slice', '#f08c2e'], [/^(khoai_tay|mang_tuoi|mit_non)$/, 'chunk', '#f0d58a'],
  [/^(khoai_lang|bi_do)$/, 'chunk', '#f2a33a'], [/^(khoai_so|khoai_mo)$/, 'chunk', '#cdb5d6'], [/^(bi_xanh|bi_dao|bau|muop|su_su|dua_leo|bi_ngoi|su_hao|du_du_xanh)$/, 'slice', '#d6e8a8', 1, '#7fae52'],
  [/^muop_dang$/, 'ring', '#8fbf5a'], [/^ca_tim$/, 'slice', '#efe3c8', 1, '#7d5a9c'], [/^(ngo_ngot|ngo_bao_tu)$/, 'dots', '#f6d44a'], [/^hanh_tay$/, 'ring', '#f3e6ef'],
  [/^(khom|xoai_xanh|khe|chuoi)$/, 'wedge', '#f7d560'], [/^(cu_cai|cu_nang|gobo|sung)$/, 'slice', '#f3f0e4'], [/^cu_den$/, 'slice', '#a8324e'], [/^bo_trai$/, 'wedge', '#b9cf6a'],
  [/^(dau_phong|dau_ga|dau_trang_hop)$/, 'dots', '#d9b06a'], [/^(dau_lang|dau_do_hop)$/, 'dots', '#a8503a'], [/^dau_den_hop$/, 'dots', '#3a2c28'], [/^dau_xanh$/, 'dots', '#b9c96a'],
  [/^olive$/, 'ring', '#4a5a34'], [/^socola$/, 'cube', '#6b4226', .7], [/^umeboshi$/, 'dots', '#c9404e'],
  [/^moc_nhi$/, 'leaf', '#4a3a34'], [/^nam_/, 'cap', '#cfa77e'],
  [/^(tteok|nui)$/, 'stick', '#f6edd6'], [/^(vo_gyoza)$/, 'wedge', '#f1dfb4'], [/^(banh_mi|banh_sandwich)$/, 'bread', '#e3b36a'], [/^(tortilla|banh_trang|bot_xeo)$/, null],
  [/^(me_rang)$/, 'seeds', '#fbf3dc'], [/^(ot)$/, 'chili', '#d9382b']
];
const NOODLE = { bun_tuoi: '#fbf7ea', pho_tuoi: '#fbf7ea', hu_tieu: '#fbf7ea', mien: '#e9e2cf', mi_udon: '#fbf3df', mi_trung: '#f6d77a', mi_an_lien: '#f6d77a', mi_y: '#f3d98a', mi_yakisoba: '#e0b25c', mi_can: '#e6c79a' };
const RICE_ID = new Set(['gao', 'com_chin', 'gao_nep']);
const BROTH = [[/^(gochujang|gochugaru|kim_chi|tom_yum_paste|sa_te|gia_vi_lau_thai|tobanjan)$/, '#e0603f'], [/^(bot_ca_ri|curry_roux|bot_nghe|nghe|garam_masala)$/, '#e9b23c'], [/^curry_green$/, '#b9cc72'],
  [/^(ca_chua|ca_chua_hop|tuong_ca)$/, '#f0935e'], [/^(nuoc_cot_dua|sua_tuoi|kem_tuoi)$/, '#f8eeda'], [/^miso$/, '#e0bf85'], [/^(ruou_vang_do|nuoc_mau|tuong_den)$/, '#9a5a34'], [/^(me_chua|sau|khe|khom)$/, '#f3cf7a']];
const artCache = {};
function rng(str) { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; }; }
function mix(a, b, t) { const p = h => [1, 3, 5].map(i => parseInt(h.length === 4 ? h[(i + 1) / 2] + h[(i + 1) / 2] : h.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
function glyphOf(id) {
  for (const g of GLYPH) if (g[0].test(id)) return g[1] ? { s: g[1], c: g[2], k: g[3] || 1, e: g[4] } : null;
  const a = ING[id].a;
  if (a === 'thit') return { s: 'chunk', c: '#cf9a7a', k: 1 };
  if (a === 'ca') return { s: 'fillet', c: '#efe0c6', k: 1 };
  if (a === 'rau') return { s: 'leaf', c: ['#5fa04a', '#7bb661', '#4c8c3f'][id.length % 3], k: 1 };
  return null;
}
const SHAPES = {
  chunk: (c, k, r) => `<rect x="${-8 * k}" y="${-6 * k}" width="${16 * k}" height="${12 * k}" rx="${4 * k}" fill="${c}"/><path d="M${-4 * k} ${-2 * k}q${4 * k} ${-3 * k} ${8 * k} 0" fill="none" stroke-opacity=".35"/>`,
  strip: (c, k) => `<path d="M-10 -3q5 -5 10 0t10 0v6q-5 5 -10 0t-10 0z" fill="${c}"/>`,
  crumb: (c, k, r) => [[-5, -3, 4.5], [4, -4, 4], [0, 4, 5], [7, 3, 3.5]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="${c}"/>`).join(''),
  fillet: (c) => `<path d="M-13 0q6 -9 16 -6q8 2 10 6q-2 4 -10 6q-10 3 -16 -6z" fill="${c}"/><path d="M-5 -4l2 8M1 -5l2 9M7 -4l1 7" fill="none" stroke-opacity=".3"/>`,
  shrimp: (c) => `<path d="M7 -7a9 9 0 1 0 2 11" fill="none" stroke="${INK}" stroke-width="8.5" stroke-linecap="round"/><path d="M7 -7a9 9 0 1 0 2 11" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/><path d="M-6 -5l3 3M-8 1h4M-5 7l3 -3" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.2"/>`,
  shell: (c) => `<path d="M-9 4a9 10 0 0 1 18 0q-9 5 -18 0z" fill="${c}"/><path d="M0 -5v9M-5 -3l2 7M5 -3l-2 7" fill="none" stroke-opacity=".35"/>`,
  ring: (c) => `<circle r="7.5" fill="${c}"/><circle r="3.2" fill="#000" fill-opacity=".18"/>`,
  egg: (c, k) => `<path d="M-11 1q-1 -10 8 -10q6 -2 11 4q5 7 -2 12q-6 5 -12 2q-5 -2 -5 -8z" fill="#fffdf6" transform="scale(${k})"/><circle r="${4.6 * k}" cx="${k}" cy="${k}" fill="#f6b93b"/>`,
  cube: (c, k) => `<rect x="${-7 * k}" y="${-7 * k}" width="${14 * k}" height="${14 * k}" rx="${2.5 * k}" fill="${c}"/>`,
  leaf: (c) => `<path d="M-12 2q4 -12 14 -10q9 2 10 6q-6 9 -16 8q-6 -1 -8 -4z" fill="${c}"/><path d="M-9 2q9 -4 18 -3" fill="none" stroke-opacity=".3"/>`,
  herb: (c) => `<path d="M0 6q-8 -3 -5 -10q5 1 5 10zm0 0q8 -3 5 -10q-5 1 -5 10z" fill="${c}" stroke-width="1"/>`,
  floret: (c) => `<rect x="-2.5" y="2" width="5" height="8" rx="2" fill="#a9cf7a"/><circle cx="-5" cy="0" r="5" fill="${c}"/><circle cx="5" cy="0" r="5" fill="${c}"/><circle cy="-5" r="5.5" fill="${c}"/>`,
  stick: (c) => `<rect x="-12" y="-3" width="24" height="6" rx="3" fill="${c}"/>`,
  sticks: (c) => `<path d="M-11 -4q10 4 22 -1M-10 2q9 -5 20 2M-8 6q8 -3 16 -8" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="M-11 -4q10 4 22 -1M-10 2q9 -5 20 2M-8 6q8 -3 16 -8" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`,
  slice: (c, k, r, e) => `<circle r="8" fill="${e || c}"/><circle r="5.6" fill="${e ? c : '#fff'}" fill-opacity="${e ? 1 : .28}" stroke="none"/>`,
  wedge: (c) => `<path d="M-9 3a9 9 0 0 1 18 0z" fill="${c}"/><path d="M-5 1.5a5 5 0 0 1 10 0" fill="none" stroke="#fff" stroke-opacity=".5"/>`,
  cap: (c) => `<rect x="-3" y="0" width="6" height="9" rx="2.5" fill="#f3e6cf"/><path d="M-10 2a10 9 0 0 1 20 0q-10 3 -20 0z" fill="${c}"/>`,
  dots: (c) => [[-6, -4], [3, -6], [7, 2], [-2, 4], [-8, 5], [1, -1]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.8" fill="${c}" stroke-width="1"/>`).join(''),
  bread: (c) => `<rect x="-15" y="-9" width="30" height="18" rx="8" fill="${c}"/><path d="M-7 -5l-3 6M0 -5l-3 6M7 -5l-3 6" fill="none" stroke-opacity=".35"/>`
};
function noodles(c, R, rnd) {
  let d = '';
  for (let i = 0; i < 7; i++) { const r = R * (.25 + i * .1), a = rnd() * 6.28, sw = 3.6 + rnd() * 1.6, x1 = Math.cos(a) * r, y1 = Math.sin(a) * r, x2 = Math.cos(a + sw) * r, y2 = Math.sin(a + sw) * r; d += `M${x1.toFixed(1)} ${y1.toFixed(1)}A${r.toFixed(1)} ${(r * (.8 + rnd() * .3)).toFixed(1)} ${(rnd() * 90) | 0} ${sw > 3.14 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`; }
  return `<g transform="translate(50 50)" fill="none" stroke-linecap="round"><path d="${d}" stroke="${INK}" stroke-width="4.6" stroke-opacity=".75"/><path d="${d}" stroke="${c}" stroke-width="3"/></g>`;
}
function riceBed(R, rnd, c) {
  let g = ''; for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * R * .82; g += `<rect x="-1.8" y="-.8" width="3.6" height="1.6" rx=".8" transform="translate(${(50 + Math.cos(a) * r).toFixed(1)} ${(50 + Math.sin(a) * r).toFixed(1)}) rotate(${(rnd() * 180) | 0})"/>`; }
  return `<circle cx="50" cy="50" r="${R}" fill="${c}" stroke="${INK}" stroke-width="1.4"/><g fill="${INK}" fill-opacity=".16">${g}</g>`;
}
function artSVG(r) {
  if (artCache[r.id]) return artCache[r.id];
  const rnd = rng(r.id), ids = r.i.map(x => x[0]), has = re => ids.some(i => re.test(i));
  const per = r.i.map(([i, q]) => [i, q * ING[i].g / r.sv]).sort((a, b) => b[1] - a[1]);
  const soupy = r.m === 'canh' || r.m === 'nuoc' || r.m === 'ham', pot = r.m === 'kho';
  const noodle = per.find(([i, g]) => NOODLE[i] && g >= 30), rice = !noodle && per.find(([i, g]) => RICE_ID.has(i) && g >= 40);
  // đồ đựng
  let out = '', R;
  if (pot) { R = 31; out += `<rect x="1" y="41" width="98" height="18" rx="8" fill="#7a4a30" stroke="${INK}" stroke-width="2"/><circle cx="50" cy="50" r="42" fill="#a0663f" stroke="${INK}" stroke-width="2"/><circle cx="50" cy="50" r="34" fill="${has(/^(tieu|nuoc_mau|tuong_ban)$/) ? '#6f3d1f' : '#8a4f26'}" stroke="${INK}" stroke-width="1.6"/>`; }
  else if (soupy) {
    R = 32; let b = r.m === 'ham' ? '#dba869' : per.filter(([i]) => ING[i].a === 'rau').length >= 1 && r.m === 'canh' ? '#e9ecb6' : '#f3e3ac';
    for (const [re, c] of BROTH) if (has(re)) { b = c; break; }
    out += `<circle cx="50" cy="50" r="46" fill="${GM[r.g].c}" stroke="${INK}" stroke-width="2"/><circle cx="50" cy="50" r="41" fill="#fffaf0" stroke="${INK}" stroke-width="1.2"/><circle cx="50" cy="50" r="36" fill="${b}" stroke="${INK}" stroke-width="1.6"/><path d="M26 44q5 -14 20 -17" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"/>`;
  } else {
    R = 30; out += `<circle cx="50" cy="50" r="46" fill="#fffaf0" stroke="${INK}" stroke-width="2"/><circle cx="50" cy="50" r="36" fill="none" stroke="${GM[r.g].c}" stroke-width="2.4" stroke-dasharray="${r.cu === 'vn' ? 'none' : '5 4'}"/>`;
    if (has(/^(tortilla|banh_trang|bot_xeo)$/)) out += `<circle cx="50" cy="50" r="33" fill="#f0d9a0" stroke="${INK}" stroke-width="1.4"/>`;
    else if (r.m === 'xao' || r.m === 'nuong') out += `<ellipse cx="50" cy="52" rx="27" ry="24" fill="${has(/^(tuong_ca|ca_chua|ca_chua_hop|gochujang|sa_te)$/) ? '#e9805a' : '#c98a4a'}" fill-opacity=".28"/>`;
  }
  if (noodle) out += noodles(mix(NOODLE[noodle[0]], r.m === 'xao' ? '#c98a3a' : '#fff', r.m === 'xao' ? .3 : 0), R, rnd);
  if (rice) out += riceBed(soupy ? R * .7 : R, rnd, has(/^(nuoc_tuong|tuong_den|kim_chi|gochujang|tuong_ca|bot_ca_ri|bot_nghe)$/) && r.m !== 'com' ? '#f0d9a6' : '#fffdf7');
  // nguyên liệu chính → miếng vẽ
  const seenG = new Set(), tops = [], small = [];
  for (const [i, g] of per) {
    if (NOODLE[i] || RICE_ID.has(i)) continue; const gl = glyphOf(i); if (!gl) continue;
    if (['garnish', 'herb', 'seeds', 'chili'].includes(gl.s)) { small.push(gl); continue; }
    if (isSeas(i) && gl.s !== 'dots') continue;
    const key = gl.s + gl.c; if (seenG.has(key)) continue; seenG.add(key); tops.push({ ...gl, id: i }); if (tops.length === 4) break;
  }
  const tint = gl => { let c = gl.c; if (['chunk', 'fillet', 'cube', 'strip', 'crumb', 'shrimp'].includes(gl.s)) { if (r.m === 'chien') c = mix(c, '#d9952f', .55); else if (pot) c = mix(c, '#7a3f1c', .45); else if (r.m === 'nuong') c = mix(c, '#8a4a1f', .35); else if (r.m === 'xao' && gl.s !== 'cube') c = mix(c, '#a8602a', .18); } return c; };
  const pts = [], place = () => { let best, bd = -1; for (let k = 0; k < 10; k++) { const a = rnd() * 6.28, rr = Math.sqrt(rnd()) * (R - 7), p = [50 + Math.cos(a) * rr, 50 + Math.sin(a) * rr]; let d = 1e9; for (const q of pts) d = Math.min(d, Math.hypot(p[0] - q[0], p[1] - q[1])); if (d > bd) { bd = d; best = p; } } pts.push(best); return best; };
  const counts = tops.length === 1 ? [6] : tops.length === 2 ? [5, 4] : tops.length === 3 ? [4, 3, 3] : [3, 3, 2, 2];
  const items = []; tops.forEach((gl, n) => { for (let j = 0; j < counts[n]; j++) items.push(gl); });
  const sc = soupy ? .92 : 1;
  let layer = '';
  for (const gl of items) { const [x, y] = place(), c = tint(gl); layer += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(rnd() * 360) | 0}) scale(${sc})">${SHAPES[gl.s](c, gl.k, rnd, gl.e)}${r.m === 'nuong' && ['chunk', 'fillet', 'strip'].includes(gl.s) ? '<path d="M-6 -4l5 8M0 -5l5 8" fill="none" stroke-width="1.6" stroke-opacity=".7"/>' : ''}</g>`; }
  out += `<g stroke="${INK}" stroke-width="1.4" stroke-linejoin="round">${layer}</g>`;
  // rắc: hành lá, rau thơm, mè, ớt
  let gar = ''; const sp = () => { const a = rnd() * 6.28, rr = Math.sqrt(rnd()) * (R - 3); return `${(50 + Math.cos(a) * rr).toFixed(1)} ${(50 + Math.sin(a) * rr).toFixed(1)}`; };
  for (const gl of small.slice(0, 3)) {
    if (gl.s === 'garnish') for (let j = 0; j < 7; j++) gar += `<circle r="2.1" fill="none" stroke="${gl.c}" stroke-width="1.5" transform="translate(${sp()})"/>`;
    else if (gl.s === 'seeds') for (let j = 0; j < 12; j++) gar += `<ellipse rx="1.3" ry=".8" fill="${gl.c}" stroke="${INK}" stroke-width=".4" transform="translate(${sp()}) rotate(${(rnd() * 180) | 0})"/>`;
    else if (gl.s === 'chili') for (let j = 0; j < 4; j++) gar += `<circle r="2.2" fill="${gl.c}" stroke="${INK}" stroke-width=".8" transform="translate(${sp()})"/><circle r=".7" fill="#fbe3a0" transform="translate(${sp()})"/>`;
    else for (let j = 0; j < 3; j++) gar += `<g stroke="${INK}" transform="translate(${sp()}) rotate(${(rnd() * 360) | 0}) scale(.75)">${SHAPES.herb(gl.c)}</g>`;
  }
  if (!tops.length && !noodle && !rice) gar += `<text x="50" y="62" font-size="34" text-anchor="middle">${GM[r.g].e}</text>`;
  return artCache[r.id] = `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">${out}${gar}</svg>`;
}
// khung minh họa; nếu build tìm thấy ảnh thật (photos/<id>.webp|jpg|png) thì ảnh phủ lên hình vẽ
const art = (r, cls = '') => `<span class="art ${cls}"${r.img ? ` style="background-image:url('${esc(r.img)}')"` : ''}>${r.img ? '' : artSVG(r)}</span>`;
