// Tes simulasi CAT resmi: 110 soal (30/35/45), bobot, skor maks 550, NAB.
const fs = require('fs');
const vm = require('vm');
const html = fs.readFileSync('C:\\Users\\astut\\OneDrive\\Documents\\Default Project\\latihan-skd-cpns2026\\index.html', 'utf-8');
let script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
script += `
;globalThis.__API = {
  startQuiz, showResults, goToMenu,
  getQuestions: () => questions,
  getMode: () => currentMode,
  getPlan: () => CAT_PLAN,
  getNab: () => CAT_NAB,
  getTotalNab: () => CAT_TOTAL_NAB,
  getDuration: () => CAT_DURATION,
  setAnswers: a => { userAnswers = a; },
  getAnswers: () => userAnswers,
  bank: questionBank
};`;

// DOM stub dengan elemen tersimpan per id agar textContent bisa dibaca
const els = {};
function el() {
  return {
    classList: { add(){}, remove(){} }, style: {}, textContent: '', innerHTML: '',
    appendChild(){}, addEventListener(){}, setAttribute(){}, disabled: false, children: []
  };
}
const sandbox = {
  document: {
    getElementById: id => (els[id] || (els[id] = el())),
    createElement: () => el(),
    addEventListener: () => {}
  },
  setInterval: () => 0, clearInterval: () => {}, console
};
vm.runInContext(script, vm.createContext(sandbox));
const A = sandbox.__API;

let fail = 0;
function check(label, cond, detail = '') {
  console.log(`${cond ? '✓' : '✗'} ${label}${detail ? ' — ' + detail : ''}`);
  if (!cond) fail++;
}

console.log('=== KONFIGURASI KISI-KISI ===');
check('CAT_PLAN = 30/35/45', JSON.stringify(A.getPlan()) === JSON.stringify({TWK:30,TIU:35,TKP:45}), JSON.stringify(A.getPlan()));
check('NAB per tes = 65/80/166', JSON.stringify(A.getNab()) === JSON.stringify({TWK:65,TIU:80,TKP:166}));
check('NAB kumulatif = 311', A.getTotalNab() === 311);
check('Durasi = 100 menit', A.getDuration() === 6000);

console.log('\n=== SAMPLING SOAL ===');
A.startQuiz('FULL');
const qs = A.getQuestions();
const counts = {};
qs.forEach(q => counts[q.category] = (counts[q.category] || 0) + 1);
check('Total = 110 soal', qs.length === 110, `dapat ${qs.length}`);
check('TWK = 30', counts.TWK === 30, `dapat ${counts.TWK}`);
check('TIU = 35', counts.TIU === 35, `dapat ${counts.TIU}`);
check('TKP = 45', counts.TKP === 45, `dapat ${counts.TKP}`);
check('Tidak ada SKB di SKD', !counts.SKB, `SKB=${counts.SKB || 0}`);
check('Semua soal unik', new Set(qs).size === 110);
check('Bank cukup (TWK≥30, TIU≥35, TKP≥45)',
  A.bank.TWK.length >= 30 && A.bank.TIU.length >= 35 && A.bank.TKP.length >= 45,
  `${A.bank.TWK.length}/${A.bank.TIU.length}/${A.bank.TKP.length}`);

console.log('\n=== SKOR SEMUA BENAR ===');
A.setAnswers(qs.map(q => q.correct));
A.showResults();
check('Skor total = 550', els.totalScore.textContent === 550, `dapat ${els.totalScore.textContent}`);
check('Max ditampilkan 550', /dari 550/.test(els.maxScore.textContent), els.maxScore.textContent);
check('Badge LULUS', /LULUS/.test(els.resultBadge.textContent) && !/BELUM/.test(els.resultBadge.textContent), els.resultBadge.textContent.slice(0,80));
check('NAB per kategori muncul', /TWK 150\/65/.test(els.resultBadge.textContent) && /TIU 175\/80/.test(els.resultBadge.textContent) && /TKP 225\/166/.test(els.resultBadge.textContent));
check('Kumulatif 550/311', /550\/311/.test(els.resultBadge.textContent));

console.log('\n=== SKOR SEMUA KOSONG ===');
A.startQuiz('FULL');
const qs2 = A.getQuestions();
A.setAnswers(new Array(110).fill(null));
A.showResults();
check('Skor total = 0', els.totalScore.textContent === 0, `dapat ${els.totalScore.textContent}`);
check('Badge BELUM LULUS', /BELUM LULUS/.test(els.resultBadge.textContent), els.resultBadge.textContent.slice(0,80));

console.log('\n=== MODE LATIHAN PER KATEGORI TETAP ===');
A.startQuiz('TWK');
check(`TWK latihan = ${A.bank.TWK.length} soal`, A.getQuestions().length === A.bank.TWK.length, `dapat ${A.getQuestions().length}`);
A.showResults();
check('Latihan pakai NAB proporsional', /proporsional/.test(els.scoreInfo.innerHTML));

console.log(`\n=== SELESAI: ${fail} kegagalan ===`);
process.exit(fail ? 1 : 0);
