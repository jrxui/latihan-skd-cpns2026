// Tes: (1) konfigurasi strata & rolling 20 (2) stratifiedPick (3) mode Simulasi SKB (4) hasil skor SKB.
const fs = require('fs'), vm = require('vm');
const html = fs.readFileSync('C:\\Users\\astut\\OneDrive\\Documents\\Default Project\\latihan-skd-cpns2026\\index.html', 'utf-8');
let s = html.match(/<script>([\s\S]*?)<\/script>/)[1];
s += `;globalThis.__S = {
  startQuiz, showResults, stratifiedPick, startSKBSim, confirmSKBSim,
  getQuestions: () => questions,
  getMode: () => currentMode,
  getTimeLimit: () => timeLimitSeconds,
  getRounds: () => ROLLING_ROUNDS,
  tierForRound: rollingTierForRound,
  getSkb: () => ({ n: SKB_SIM_COUNT, dur: SKB_SIM_DURATION }),
  setAnswers: a => { userAnswers = a; },
  bank: questionBank
};`;
function mk() {
  const c = new Set();
  const o = { _html:'', style:{}, textContent:'', children:[], disabled:false, checked:false,
    classList:{add:x=>c.add(x),remove:x=>c.delete(x),contains:x=>c.has(x),toggle:(x,f)=>{const on=f===undefined?!c.has(x):f;on?c.add(x):c.delete(x)}},
    appendChild(ch){this.children.push(ch)}, addEventListener(){}, setAttribute(){} };
  Object.defineProperty(o,'innerHTML',{get(){return this._html},set(v){this._html=String(v); if(v==='')this.children=[]}});
  Object.defineProperty(o,'className',{get(){return [...c].join(' ')},set(v){c.clear();String(v).split(/\s+/).filter(Boolean).forEach(x=>c.add(x))}});
  return o;
}
const els={};
const box={document:{getElementById:id=>els[id]||(els[id]=mk()),createElement:()=>mk(),querySelectorAll:()=>[],addEventListener(){}},setInterval:()=>1,clearInterval(){},console};
vm.runInContext(s, vm.createContext(box));
const S=box.__S;
let fail=0;
function check(l,c,d=''){console.log(`${c?'✓':'✗'} ${l}${d?' — '+d:''}`);if(!c)fail++;}

console.log('=== 1. KONFIGURASI (strata & rolling dinamis) ===');
check('SKB_SIM_COUNT = 100', S.getSkb().n === 100);
check('SKB_SIM_DURATION = 5400 dtk (90 menit)', S.getSkb().dur === 5400);
const totalSkd = S.bank.TWK.length + S.bank.TIU.length + S.bank.TKP.length;
const expectedRounds = Math.ceil(totalSkd / 110);
check('ROLLING_ROUNDS = ceil(bank SKD / 110)', S.getRounds() === expectedRounds, `${S.getRounds()} vs ${expectedRounds}`);
check('ROLLING_ROUNDS > 20 (bank SKD > 2200)', S.getRounds() > 20, `${S.getRounds()} putaran`);
check('Tier 20 putaran tetap kompatibel (1&4 mudah, 5&8 menengah, 9&14 cukup-sulit, 15&20 sulit)',
  S.tierForRound(1,20)==='mudah' && S.tierForRound(4,20)==='mudah' &&
  S.tierForRound(5,20)==='menengah' && S.tierForRound(8,20)==='menengah' &&
  S.tierForRound(9,20)==='cukup-sulit' && S.tierForRound(14,20)==='cukup-sulit' &&
  S.tierForRound(15,20)==='sulit' && S.tierForRound(20,20)==='sulit');
check('Tier dinamis: awal mudah, akhir sulit',
  S.tierForRound(1)==='mudah' && S.tierForRound(S.getRounds())==='sulit');

console.log('\n=== 2. STRATIFIED PICK ===');
S.startQuiz('FULL');
const qs = S.getQuestions();
check('FULL = 110 soal', qs.length === 110, `dapat ${qs.length}`);
const covered = {};
qs.forEach(q => { covered[q.category+'|'+q.subCategory] = true; });
let miss = [];
['TWK','TIU','TKP'].forEach(cat => {
  new Set(S.bank[cat].map(q => q.subCategory)).forEach(sb => {
    if (!covered[cat+'|'+sb]) miss.push(cat+'|'+sb);
  });
});
check('Semua sub-kategori TWK/TIU/TKP terwakili dalam 1 sesi', miss.length===0, miss.join(','));
let okCount=true, okUniq=true, okCover=true;
for (let t=0;t<30;t++){
  const pool = S.bank.TIU;
  const picks = S.stratifiedPick(pool, 35);
  if (picks.length !== 35) okCount = false;
  if (new Set(picks.map(q=>q._id)).size !== 35) okUniq = false;
  const got = new Set(picks.map(q=>q.subCategory));
  new Set(pool.map(q=>q.subCategory)).forEach(sb => { if(!got.has(sb)) okCover = false; });
}
check('stratifiedPick(TIU,35) × 30: jumlah tepat 35', okCount);
check('stratifiedPick(TIU,35) × 30: tanpa duplikat', okUniq);
check('stratifiedPick(TIU,35) × 30: semua sub-kategori terwakili', okCover);
const big = S.stratifiedPick(S.bank.TKP, 500);
check('Pool < n: kembalikan seluruh pool, tanpa duplikat',
  big.length===S.bank.TKP.length && new Set(big.map(q=>q._id)).size===big.length);

console.log('\n=== 3. SIMULASI SKB (mode SKBSIM) ===');
S.startSKBSim();
check('Info modal terisi', /100 soal strata/.test(els['skbSimInfo'] ? els['skbSimInfo'].textContent : ''),
  (els['skbSimInfo'] ? els['skbSimInfo'].textContent : '').slice(0,60));
S.confirmSKBSim();
const sk = S.getQuestions();
check('Mode = SKBSIM', S.getMode()==='SKBSIM');
check('100 soal', sk.length===100, `dapat ${sk.length}`);
check('Semua kategori SKB', sk.every(q=>q.category==='SKB'));
const sc={}; sk.forEach(q=>sc[q.subCategory]=(sc[q.subCategory]||0)+1);
check('Strata 25/25/25/25 (4 sub-kategori)', Object.keys(sc).length===4 && Object.values(sc).every(v=>v===25), JSON.stringify(sc));
check('Timer 90 menit (5400 dtk)', S.getTimeLimit()===5400, String(S.getTimeLimit()));
check('Tanpa duplikat', new Set(sk.map(q=>q._id)).size===100);

console.log('\n=== 4. HASIL SKB (semua dijawab benar) ===');
S.setAnswers(sk.map(q=>q.correct));
S.showResults();
check('Skor = 500', String(els['totalScore'].textContent)==='500', String(els['totalScore'].textContent));
check('Badge menyebut 500/500', /Nilai SKB simulasi: 500\/500/.test(els['resultBadge'].textContent),
  els['resultBadge'].textContent.slice(0,70));
check('Info menyebut strata & garis 70%', /25 masing-masing/.test(els['scoreInfo'].innerHTML) && /70%/.test(els['scoreInfo'].innerHTML));
check('Skor maks = dari 500', /dari 500/.test(els['maxScore'].textContent), String(els['maxScore'].textContent));

console.log(`\n=== SELESAI: ${fail} kegagalan ===`);
process.exit(fail?1:0);
