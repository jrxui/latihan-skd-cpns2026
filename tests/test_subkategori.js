// Tes pemilih sub-kategori: menu kategori -> pilih sub -> latihan fokus.
const fs = require('fs');
const vm = require('vm');
const html = fs.readFileSync('C:\\Users\\astut\\OneDrive\\Documents\\Default Project\\latihan-skd-cpns2026\\index.html', 'utf-8');
let s = html.match(/<script>([\s\S]*?)<\/script>/)[1];
s += `;globalThis.__S = {
  showSubCategories, startSubQuiz, startQuiz, goToMenu,
  getQuestions: () => questions,
  getSub: () => currentSubCategory,
  bank: questionBank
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
  Object.defineProperty(o, 'innerHTML', { get() { return this._html; }, set(v) { this._html = v; if (v === '') this.children = []; } });
  return o;
}
const els = {};
const sandbox = {
  document: { getElementById: id => els[id] || (els[id] = mk()), createElement: () => mk(), querySelectorAll: () => [], addEventListener() {} },
  setInterval: () => 1, clearInterval() {}, console
};
vm.runInContext(s, vm.createContext(sandbox));
const S = sandbox.__S;
let fail = 0;
function check(l, c, d = '') { console.log(`${c ? '✓' : '✗'} ${l}${d ? ' — ' + d : ''}`); if (!c) fail++; }
const hid = id => els[id].classList.contains('hidden');
const vis = id => !els[id].classList.contains('hidden');

console.log('=== 1. BUKA PEMILIH TWK ===');
S.showSubCategories('TWK');
check('subPage tampil', vis('subPage'));
check('menuPage hilang', hid('menuPage'));
check('Judul sesuai kategori', /TWK/.test(els.subTitle.textContent), els.subTitle.textContent);
// TWK = kategori SKD -> ada kartu adaptif: 1 semua + 1 adaptif + 5 sub = 7
check('Kartu = 1 semua + 1 adaptif + 5 sub', els.subGrid.children.length === 7, `dapat ${els.subGrid.children.length}`);
check('Ada kartu "Semua"', els.subGrid.children[0]._html.includes('Semua Sub-Kategori'));
check('Ada kartu Latihan Adaptif', els.subGrid.children.some(c => c._html.includes('Latihan Adaptif')));
const twkTotal = S.bank.TWK.length;
const biTotal = S.bank.TWK.filter(q => q.subCategory === 'Bahasa Indonesia').length;
check(`TWK = ${twkTotal} soal di deskripsi`, new RegExp(twkTotal + ' soal').test(els.subDesc.textContent), els.subDesc.textContent);
check(`Kartu Bahasa Indonesia = ${biTotal} soal`, els.subGrid.children.some(c => c._html.includes('Bahasa Indonesia') && new RegExp(biTotal + ' soal').test(c._html)));

console.log('\n=== 2. FOKUS SUB-KATEGORI ===');
S.startSubQuiz('TIU', 'Analogi');
const qs = S.getQuestions();
const anaTotal = S.bank.TIU.filter(q => q.subCategory === 'Analogi').length;
check('Sub tersimpan', S.getSub() === 'Analogi');
check(`Semua ${anaTotal} soal Analogi dimuat (fokus sub)`, qs.length === anaTotal, `dapat ${qs.length}`);
check('Semua subCategory = Analogi', qs.every(q => q.subCategory === 'Analogi'));
check('subPage hilang, quiz tampil', hid('subPage') && vis('quizPage'));

console.log('\n=== 3. SEMUA SUB-KATEGORI ===');
S.showSubCategories('SKB');
S.getQuestions(); // tidak mengubah
S.startQuiz('SKB');
check('Sub direset saat buka pemilih', S.getSub() === null);
check(`SKB semua = ${S.bank.SKB.length} soal`, S.getQuestions().length === S.bank.SKB.length, `dapat ${S.getQuestions().length}`);

console.log('\n=== 4. KEMBALI KE MENU ===');
S.goToMenu();
check('Menu tampil', vis('menuPage'));
check('subPage hilang', hid('subPage'));
check('Sub direset', S.getSub() === null);

console.log('\n=== 5. CAT TIDAK TERGANGGU ===');
S.startQuiz('FULL');
check('CAT tetap 110 soal', S.getQuestions().length === 110, `dapat ${S.getQuestions().length}`);
check('Sub=null di CAT', S.getSub() === null);

console.log(`\n=== SELESAI: ${fail} kegagalan ===`);
process.exit(fail ? 1 : 0);
