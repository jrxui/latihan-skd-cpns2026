// Tes mode CAT Rolling dinamis (jumlah putaran dari bank SKD): seleksi, anti-pengulangan, progresi level.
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
  getRounds: () => ROLLING_ROUNDS,
  getBankInfo: () => ROLLING_BANK,
  tierForRound: rollingTierForRound,
  setAnswers: a => { userAnswers = a; },
  showResults,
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

console.log('\n=== 2. JUMLAH PUTARAN DINAMIS DARI BANK SKD ===');
const totalSkd = R.bank.TWK.length + R.bank.TIU.length + R.bank.TKP.length;
const expectedRounds = Math.ceil(totalSkd / 110);
check('Total bank SKD = TWK + TIU + TKP', R.getBankInfo().total === totalSkd, String(totalSkd));
check('Per putaran = 110 soal', R.getBankInfo().perRound === 110);
check('ROLLING_ROUNDS = ceil(bank SKD / 110)', R.getRounds() === expectedRounds, `${R.getRounds()} vs ${expectedRounds}`);
check('Bank saat ini menghasilkan lebih dari 20 putaran', R.getRounds() > 20, `${R.getRounds()} putaran`);
const totalStr = String(totalSkd).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
check('Label menu mengikuti jumlah putaran dinamis',
  !!(els.rollingMenuTitle && els.rollingMenuTitle.textContent === `CAT Rolling ${R.getRounds()} Putaran`),
  els.rollingMenuTitle ? els.rollingMenuTitle.textContent : '');
check('Statistik menu menyebut bank SKD aktual',
  !!(els.rollingMenuStat && els.rollingMenuStat.textContent === `${R.getRounds()} putaran × 110 soal | bank SKD ${totalStr} soal`),
  els.rollingMenuStat ? els.rollingMenuStat.textContent : '');

console.log('\n=== 3. PROGRESI LEVEL PER PUTARAN (proporsional) ===');
const N = R.getRounds();
check('Putaran 1 = mudah', R.tierForRound(1)==='mudah');
check('Putaran terakhir = sulit', R.tierForRound(N)==='sulit');
check('Tier 20 putaran tetap kompatibel (1/4 mudah, 5/8 menengah, 9/14 cukup-sulit, 15/20 sulit)',
  R.tierForRound(1,20)==='mudah' && R.tierForRound(4,20)==='mudah' &&
  R.tierForRound(5,20)==='menengah' && R.tierForRound(8,20)==='menengah' &&
  R.tierForRound(9,20)==='cukup-sulit' && R.tierForRound(14,20)==='cukup-sulit' &&
  R.tierForRound(15,20)==='sulit' && R.tierForRound(20,20)==='sulit');
const tierOrder = ['mudah','menengah','cukup-sulit','sulit'];
let monotonic = true;
for (let r=2;r<=N;r++) {
  if (tierOrder.indexOf(R.tierForRound(r)) < tierOrder.indexOf(R.tierForRound(r-1))) monotonic = false;
}
check('Level naik monoton mudah → sulit', monotonic);
const tierCounts = { mudah:0, menengah:0, 'cukup-sulit':0, sulit:0 };
for (let r=1;r<=N;r++) tierCounts[R.tierForRound(r)]++;
const expCounts = {
  mudah: Math.floor(N*0.20),
  menengah: Math.floor(N*0.40) - Math.floor(N*0.20),
  'cukup-sulit': Math.floor(N*0.70) - Math.floor(N*0.40),
  sulit: N - Math.floor(N*0.70)
};
check('Proporsi tier 20/20/30/30 sesuai', JSON.stringify(tierCounts)===JSON.stringify(expCounts), JSON.stringify(tierCounts));

console.log('\n=== 4. PUTARAN 1 ===');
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

console.log('\n=== 5. PUTARAN 2 (anti-pengulangan) ===');
R.nextRollingRound();
check('Putaran = 2', R.getRound()===2);
const qs2 = R.getQuestions();
check('110 soal lagi', qs2.length===110);
const overlap = qs2.filter(q => usedAfter1.has(q._id));
check('Tidak mengulang soal putaran 1', overlap.length===0, `overlap ${overlap.length}`);
check('rollingUsed bertambah jadi 220', R.getUsed().size===220, String(R.getUsed().size));

console.log(`\n=== 6. SEMUA ${N} PUTARAN (mekanisme + reuse) ===`);
let okAll = true, dupRound = 0;
for (let r=3; r<=N; r++) {
  R.nextRollingRound();
  const qs = R.getQuestions();
  if (qs.length !== 110) okAll = false;
  if (new Set(qs.map(q=>q._id)).size !== 110) dupRound++;
}
check(`Semua ${N} putaran tetap menghasilkan 110 soal (reuse saat bank habis, tidak crash)`, okAll);
check('Tidak ada duplikat dalam satu putaran sepanjang rolling', dupRound===0, `duplikat ${dupRound}`);
check(`Putaran terakhir = ${N}`, R.getRound()===N, String(R.getRound()));
const bankSize = R.bank.TWK.length + R.bank.TIU.length + R.bank.TKP.length;
console.log('  Bank TWK+TIU+TKP =', bankSize, `| used setelah ${N} putaran =`, R.getUsed().size);
check('Used <= bank (reuse bila bank habis)', R.getUsed().size <= bankSize);
const expectedUsed = Math.min(30*N, R.bank.TWK.length) + Math.min(35*N, R.bank.TIU.length) + Math.min(45*N, R.bank.TKP.length);
check('Cakupan maksimal: soal belum keluar dipakai lebih dulu per kategori', R.getUsed().size===expectedUsed, `${R.getUsed().size} vs ${expectedUsed}`);

console.log('\n=== 7. HASIL PUTARAN TERAKHIR (UI DINAMIS) ===');
R.setAnswers(new Array(110).fill(null));
R.showResults();
check('Tombol lanjut berubah jadi selesai di putaran terakhir',
  /Selesai Rolling/.test(els.rollingNextBtn ? els.rollingNextBtn.textContent : ''),
  els.rollingNextBtn ? els.rollingNextBtn.textContent : '');
check(`Info hasil menyebut Putaran ${N}/${N}`,
  els.scoreInfo ? els.scoreInfo.innerHTML.includes(`Putaran ${N}/${N}`) : false,
  els.scoreInfo ? (els.scoreInfo.innerHTML.match(/Putaran \d+\/\d+/) || [''])[0] : '');

console.log('\n=== 8. STOP ===');
R.stopRolling();
check('Mode nonaktif', R.getMode()===false);

console.log(`\n=== SELESAI: ${fail} kegagalan ===`);
process.exit(fail?1:0);
