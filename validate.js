// Validator terpadu bank soal & konfigurasi aplikasi CPNS 2026.
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const FILE = path.join(__dirname, 'index.html');
const html = fs.readFileSync(FILE, 'utf-8');
const match = html.match(/<script>([\s\S]*?)<\/script>/);
if (!match) { console.error('✗ Tag <script> tidak ditemukan'); process.exit(1); }

let script = match[1];
script += `
;globalThis.__V = {
  bank: questionBank,
  plan: CAT_PLAN, nab: CAT_NAB, totalNab: CAT_TOTAL_NAB, duration: CAT_DURATION,
  createSVG
};`;

function mk() {
  const c = new Set();
  const o = {
    _html: '', className: '', style: {}, textContent: '', children: [], disabled: false, checked: false,
    classList: {
      add: x => c.add(x), remove: x => c.delete(x), contains: x => c.has(x),
      toggle: (x, f) => { const on = f === undefined ? !c.has(x) : f; on ? c.add(x) : c.delete(x); return on; }
    },
    appendChild(ch) { this.children.push(ch); }, addEventListener() {}, setAttribute() {}
  };
  Object.defineProperty(o, 'innerHTML', { get(){ return this._html; }, set(v){ this._html = v; if (v === '') this.children = []; } });
  Object.defineProperty(o, 'className', { get(){ return [...c].join(' '); }, set(v){ c.clear(); String(v).split(/\s+/).filter(Boolean).forEach(x => c.add(x)); } });
  return o;
}
const box = {
  document: {
    getElementById: id => (box.__els[id] || (box.__els[id] = mk())),
    createElement: () => mk(), querySelectorAll: () => [], addEventListener() {}
  },
  __els: {}, setInterval: () => 1, clearInterval() {}, console
};
try { vm.runInContext(script, vm.createContext(box)); }
catch (e) { console.error('✗ Eksekusi script gagal:', e.message); process.exit(1); }

const V = box.__V;
let fail = 0;
function check(label, cond, detail = '') {
  console.log(`${cond ? '✓' : '✗'} ${label}${detail ? ' — ' + detail : ''}`);
  if (!cond) fail++;
}

const WHITELIST = {
  TWK: ['Nasionalisme','Integritas','Bela Negara','Empat Konsensus Kebangsaan','Bahasa Indonesia'],
  TIU: ['Silogisme','Penalaran Induktif','Analitis','Berhitung','Deret Angka','Perbandingan Kuantitatif','Soal Cerita','Serial','Analogi','Penalaran Matriks'],
  TKP: ['Pelayanan Publik','Jejaring Kerja','Sosial Budaya','Adaptasi TIK','Profesionalisme','Anti Radikalisme'],
  SKB: ['Pengelolaan Surat','Kearsipan','Pengelolaan Data','Dukungan Administrasi']
};

console.log('=== 1. STRUKTUR KATEGORI ===');
const keys = Object.keys(V.bank);
check('Tepat 4 kategori', keys.length === 4 && ['TWK','TIU','TKP','SKB'].every(k => keys.includes(k)), keys.join(', '));
check('Tidak ada key FIGURAL/DERET', !keys.includes('FIGURAL') && !keys.includes('DERET'));

console.log('\n=== 2. STRUKTUR TIAP SOAL ===');
let total = 0;
const dist = {};
const seen = new Map();
const dupes = [];
const structErrors = [];
for (const cat of keys) {
  dist[cat] = {};
  for (const q of V.bank[cat]) {
    total++;
    dist[cat][q.subCategory] = (dist[cat][q.subCategory] || 0) + 1;
    const id = `${cat}/${q.subCategory}`;
    if (!q.category) structErrors.push(`${id}: category kosong`);
    if (q.category !== cat) structErrors.push(`${id}: category mismatch (${q.category})`);
    if (!WHITELIST[cat] || !WHITELIST[cat].includes(q.subCategory)) structErrors.push(`${id}: sub-kategori di luar kisi-kisi`);
    if (!q.question || typeof q.question !== 'string') structErrors.push(`${id}: question kosong`);
    if (!Array.isArray(q.options) || q.options.length !== 5) structErrors.push(`${id}: opsi harus 5 (dapat ${q.options ? q.options.length : 0})`);
    if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct > 4) structErrors.push(`${id}: correct di luar 0-4`);
    if (!q.explanation || q.explanation.length < 20) structErrors.push(`${id}: explanation terlalu pendek`);
    const key = q.category + '|' + q.subCategory + '|' + q.question + '|' +
                JSON.stringify(q.figural || q.grid || '') + '|' + JSON.stringify(q.options);
    if (seen.has(key)) dupes.push(key.slice(0, 70));
    seen.set(key, true);
    if (q.figural) {
      if (!q.figural.type) structErrors.push(`${id}: figural tanpa type`);
      if (q.figural.type === 'sequence') {
        if (!Array.isArray(q.figural.items) || q.figural.items.length < 2) structErrors.push(`${id}: sequence items invalid`);
      }
      q.options.forEach((o, i) => {
        if (typeof o !== 'object') { structErrors.push(`${id}: opsi ${i} bukan object`); return; }
        if (typeof o.figural === 'string') {
          if (!V.createSVG(o.figural).endsWith('</svg>')) structErrors.push(`${id}: opsi ${i} SVG invalid`);
        } else if (o.figural === null && typeof o.text === 'string') {
          // opsi berupa label teks (mis. "3 Sudut") — valid
        } else {
          structErrors.push(`${id}: opsi ${i} tidak punya figural/text yang valid`);
        }
      });
    }
    if (q.grid && !(q.grid.rows || q.grid.x || q.grid.left)) structErrors.push(`${id}: grid tanpa data`);
  }
}
check('Semua struktur soal valid', structErrors.length === 0, structErrors.slice(0, 5).join(' | '));
check('Tidak ada soal duplikat', dupes.length === 0, dupes.slice(0, 3).join(' | '));
check('Total soal >= baseline 967 (bertambah sesuai pengembangan)', total >= 967, `dapat ${total}`);
console.log('  Distribusi:', JSON.stringify(Object.fromEntries(keys.map(k => [k, Object.values(dist[k]).reduce((a,b)=>a+b,0)]))));
Object.keys(dist).forEach(k => console.log(`    ${k}:`, JSON.stringify(dist[k])));

console.log('\n=== 3. KONFIGURASI SIMULASI CAT ===');
check('CAT_PLAN 30/35/45', JSON.stringify(V.plan) === JSON.stringify({TWK:30,TIU:35,TKP:45}), JSON.stringify(V.plan));
check('NAB 65/80/166', JSON.stringify(V.nab) === JSON.stringify({TWK:65,TIU:80,TKP:166}));
check('NAB kumulatif 311', V.totalNab === 311);
check('Durasi 100 menit', V.duration === 6000);
check('Bank cukup untuk sampling', V.bank.TWK.length >= 30 && V.bank.TIU.length >= 35 && V.bank.TKP.length >= 45);

console.log('\n=== 4. KEBERSIHAN DATA ===');
const dump = JSON.stringify(V.bank);
check('Tanpa karakter CJK/Cyrillic', !/[\u4e00-\u9fff\u0400-\u04ff]/.test(dump));
check('Tanpa literal undefined/NaN', !/"(undefined|NaN)"/.test(dump) && !dump.includes('r=\\"undefined\\"'));
check('Area figural & grid terpisah', script.includes("areaId || 'gridArea'") && script.includes("'catGridArea'") && !script.includes("renderGrid(q.grid, 'catFiguralArea')"));

console.log('\n=== 5. STATISTIK MENU ===');
const expectedStats = [
  `5 sub-kategori | ${V.bank.TWK.length} soal`,
  `10 sub-kategori | ${V.bank.TIU.length} soal`,
  `6 sub-kategori | ${V.bank.TKP.length} soal`,
  `4 sub-kategori | ${V.bank.SKB.length} soal`
];
expectedStats.forEach(s => check(`Menu: ${s}`, html.includes(s)));

console.log(`\n=== HASIL: ${fail} kegagalan ===`);
process.exit(fail ? 1 : 0);
