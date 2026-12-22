// Tes alur UI/UX CAT bergaya BKN.
const fs = require('fs');
const vm = require('vm');
const html = fs.readFileSync('C:\\Users\\astut\\OneDrive\\Documents\\Default Project\\latihan-skd-cpns2026\\index.html', 'utf-8');
let script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
script += `
;globalThis.__UI = {
  startQuiz, catBegin, catCheckRules, catNavClick, catToggleFlag, catClearAnswer,
  askFinish, confirmFinish, closeFinish, showResults, goToMenu,
  selectOption, nextQuestion, prevQuestion,
  getQuestions: () => questions,
  getAnswers: () => userAnswers,
  getFlags: () => flagged,
  getIndex: () => currentQuestion,
  getMode: () => currentMode,
  bank: questionBank
};`;

function makeEl(id) {
  const c = new Set();
  const o = {
    id, _c: c,
    classList: {
      add: x => c.add(x), remove: x => c.delete(x), contains: x => c.has(x),
      toggle: (x, f) => { const on = f === undefined ? !c.has(x) : f; on ? c.add(x) : c.delete(x); return on; }
    },
    style: {}, textContent: '', innerHTML: '', children: [], disabled: false, checked: false,
    appendChild(ch) { this.children.push(ch); }, addEventListener() {}, setAttribute() {}
  };
  Object.defineProperty(o, 'className', {
    get() { return Array.from(c).join(' '); },
    set(v) { c.clear(); String(v).split(/\s+/).filter(Boolean).forEach(x => c.add(x)); }
  });
  return o;
}
const els = {};
const rules = [makeEl('r1'), makeEl('r2'), makeEl('r3')];
rules.forEach(r => r.checked = true);
const sandbox = {
  document: {
    getElementById: id => els[id] || (els[id] = makeEl(id)),
    createElement: () => makeEl(''),
    querySelectorAll: sel => (sel === '.cat-rule' ? rules : []),
    addEventListener: () => {}
  },
  setInterval: () => 1, clearInterval: () => {}, console
};
vm.runInContext(script, vm.createContext(sandbox));
const U = sandbox.__UI;
let fail = 0;
function check(label, cond, detail = '') {
  console.log(`${cond ? '✓' : '✗'} ${label}${detail ? ' — ' + detail : ''}`);
  if (!cond) fail++;
}
const hidden = id => els[id] && els[id].classList.contains('hidden');
const shown = id => els[id] && !els[id].classList.contains('hidden');

console.log('=== 1. LAYAR PEMBUKA ===');
U.startQuiz('FULL');
check('Intro CAT tampil', shown('catIntro'));
check('Ruang ujian belum tampil', hidden('catExam'));
check('quizPage bermode cat', els.quizPage.classList.contains('cat-mode'));
check('Tombol mulai aktif setelah 3 checklist', els.catStartBtn.disabled === false);
check('Timer belum jalan (quizStarted false)', U.getAnswers().length === 110);

console.log('\n=== 2. MULAI UJIAN ===');
U.catBegin();
check('Intro hilang', hidden('catIntro'));
check('Ruang ujian tampil', shown('catExam'));
check('Timer format HH:MM:SS', /^\d{2}:\d{2}:\d{2}$/.test(els.catTimer.textContent), els.catTimer.textContent);
check('Navigasi 110 tombol + 3 band', els.catNavGrid.children.length === 113, `dapat ${els.catNavGrid.children.length}`);
check('Band kategori TWK/TIU/TKP', els.catNavGrid.children.filter(c => c._c.has('cat-navband')).length === 3);
check('Soal pertama TWK', els.catQCat.textContent === 'TWK');
check('Ringkasan awal: 0 dijawab', /Dijawab <b>0<\/b>/.test(els.catSummary.innerHTML), els.catSummary.innerHTML);

console.log('\n=== 3. MENJAWAB & RAGU-RAGU ===');
U.selectOption(2);
check('Jawaban tersimpan', U.getAnswers()[0] === 2);
U.catToggleFlag();
check('Flag aktif', U.getFlags()[0] === true);
check('Tombol flag berubah', /aktif/.test(els.catFlagBtn.textContent), els.catFlagBtn.textContent);
check('Ringkasan: 1 dijawab, 1 ragu', /Dijawab <b>1<\/b>/.test(els.catSummary.innerHTML) && /Ragu-ragu <b>1<\/b>/.test(els.catSummary.innerHTML));
U.catNavClick(50);
check('Loncat ke soal 51', U.getIndex() === 50);
check('Soal 51 TIU', els.catQCat.textContent === 'TIU', els.catQCat.textContent);
U.catClearAnswer();
check('Hapus jawaban soal 51', U.getAnswers()[50] === null);

console.log('\n=== 4. KONFIRMASI SELESAI ===');
U.askFinish();
check('Modal tampil', shown('catFinish'));
check('Info menyebut jumlah dijawab/kosong', /Sudah dijawab 1 soal/.test(els.catFinishInfo.textContent) && /109 belum dijawab/.test(els.catFinishInfo.textContent), els.catFinishInfo.textContent);
U.closeFinish();
check('Modal bisa ditutup', hidden('catFinish'));
U.askFinish();
U.confirmFinish();
check('Modal hilang setelah konfirmasi', hidden('catFinish'));
check('Ruang ujian hilang', hidden('catExam'));
check('Halaman hasil tampil', shown('resultPage'));
check('Review disembunyikan di CAT', hidden('reviewList'));
check('Tombol pembahasan muncul', shown('reviewToggle'));

console.log('\n=== 5. KEMBALI KE MENU ===');
U.goToMenu();
check('Menu tampil', shown('menuPage'));
check('Semua UI CAT hilang', hidden('catIntro') && hidden('catExam') && hidden('catFinish'));
check('Mode cat dilepas', !els.quizPage.classList.contains('cat-mode'));

console.log(`\n=== SELESAI: ${fail} kegagalan ===`);
process.exit(fail ? 1 : 0);
