// Tes mode CAT Rolling 20 putaran: seleksi, anti-pengulangan, progresi level.
const fs = require('fs'), vm = require('vm');
const html = fs.readFileSync('C:\\Users\\astut\\OneDrive\\Documents\\Default Project\\latihan-skd-cpns2026\\index.html', 'utf-8');
let s = html.match(/<script>([\s\S]*?)<\/script>/)[1];
s += `;globalThis.__R = {
  startRollingCAT, nextRollingRound, stopRolling,
  getQuestions: () => questions,
  getRound: () => rollingRound,
  getMode: () => rollingMode,
  getUsed: () => rollingUsed,
  getStats: () => rollingStats,
  tierForRound: rollingTierForRound,
  assignDifficulty,
  bank: questionBank
};`;
function mk() {
  const c = new Set();
  const o = { _html:'', className:'', style:{}, textContent:'', children:[], disabled:false, checked:false,
    classList:{add:x=>c.add(x),remove:x=>c.delete(x),contains:x=>c.has(x),toggle:(x,f)=>{const on=f===undefined?!c.has(x):f;on?c.add(x):c.delete(x)}},
    appendChild(ch){this.children.push(ch)}, addEventListener(){}, setAttribute(){} };
  Object.defineProperty(o,'innerHTML',{get(){return this._html},set(v){this._html=String(v); if(v==='')this.children=[]}});
  Object.defineProperty(o,'className',{get(){return [...c].join(' ')},set(v){c.clear();String(v).split(/\s+/).filter(Boolean).forEach(x=>c.add(x))}});
  return o;
}
const els={};
const box={document:{getElementById:id=>els[id]||(els[id]=mk()),createElement:()=>mk(),querySelectorAll:()=>[],addEventListener(){}},setInterval:()=>1,clearInterval(){},console};
vm.runInContext(s, vm.createContext(box));
const R=box.__R;
let fail=0;
function check(l,c,d=''){console.log(`${c?'✓':'✗'} ${l}${d?' — '+d:''}`);if(!c)fail++;}

console.log('=== 1. PENUGASAN LEVEL KESULITAN ===');
const all = [...R.bank.TWK, ...R.bank.TIU, ...R.bank.TKP];
check('Semua soal punya difficulty', all.every(q => ['mudah','menengah','cukup-sulit','sulit'].includes(q.difficulty)));
const tiers = {};
all.forEach(q => tiers[q.difficulty] = (tiers[q.difficulty]||0)+1);
console.log('  Distribusi level:', JSON.stringify(tiers));
check('Ada soal di tiap level ( TWK/TIU/TKP )', ['mudah','menengah','cukup-sulit'].every(t => tiers[t] > 0));
check('Semua soal punya _id unik', new Set(all.map(q=>q._id)).size === all.length);

console.log('\n=== 2. PROGRESI LEVEL PER PUTARAN ===');
check('Putaran 1 = mudah', R.tierForRound(1)==='mudah');
check('Putaran 4 = mudah', R.tierForRound(4)==='mudah');
check('Putaran 5 = menengah', R.tierForRound(5)==='menengah');
check('Putaran 8 = menengah', R.tierForRound(8)==='menengah');
check('Putaran 9 = cukup-sulit', R.tierForRound(9)==='cukup-sulit');
check('Putaran 14 = cukup-sulit', R.tierForRound(14)==='cukup-sulit');
check('Putaran 15 = sulit', R.tierForRound(15)==='sulit');
check('Putaran 20 = sulit', R.tierForRound(20)==='sulit');

console.log('\n=== 3. PUTARAN 1 ===');
R.startRollingCAT();
check('Mode rolling aktif', R.getMode()===true);
check('Putaran = 1', R.getRound()===1);
const qs1 = R.getQuestions();
check('110 soal', qs1.length===110, `dapat ${qs1.length}`);
const c1={}; qs1.forEach(q=>c1[q.category]=(c1[q.category]||0)+1);
check('TWK 30', c1.TWK===30, String(c1.TWK));
check('TIU 35', c1.TIU===35, String(c1.TIU));
check('TKP 45', c1.TKP===45, String(c1.TKP));
check('Tidak ada duplikat dalam putaran', new Set(qs1.map(q=>q._id)).size===110);
const usedAfter1 = new Set(R.getUsed());
check('rollingUsed terisi 110', usedAfter1.size===110, String(usedAfter1.size));

console.log('\n=== 4. PUTARAN 2 (anti-pengulangan) ===');
R.nextRollingRound();
check('Putaran = 2', R.getRound()===2);
const qs2 = R.getQuestions();
check('110 soal lagi', qs2.length===110);
const overlap = qs2.filter(q => usedAfter1.has(q._id));
check('Tidak mengulang soal putaran 1', overlap.length===0, `overlap ${overlap.length}`);
check('rollingUsed bertambah jadi 220', R.getUsed().size===220, String(R.getUsed().size));

console.log('\n=== 5. SEMUA 20 PUTARAN (mechanism + reuse) ===');
let okAll = true;
for (let r=3; r<=20; r++) {
  R.nextRollingRound();
  const n = R.getQuestions().length;
  if (n !== 110) okAll = false;
}
check('Semua 20 putaran tetap menghasilkan 110 soal (reuse saat bank habis, tidak crash)', okAll);
check('Putaran terakhir = 20', R.getRound()===20);
const bankSize = R.bank.TWK.length + R.bank.TIU.length + R.bank.TKP.length;
console.log('  Bank TWK+TIU+TKP =', bankSize, '| used setelah 20 putaran =', R.getUsed().size);
check('Used <= bank (reuse bila bank habis)', R.getUsed().size <= bankSize);

console.log('\n=== 6. STOP ===');
R.stopRolling();
check('Mode nonaktif', R.getMode()===false);

console.log(`\n=== SELESAI: ${fail} kegagalan ===`);
process.exit(fail?1:0);
