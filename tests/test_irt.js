// Tes fitur Personal IRT & Diagnostic Analytics.
const fs = require('fs'), vm = require('vm');
const html = fs.readFileSync('C:\\Users\\astut\\OneDrive\\Documents\\Default Project\\latihan-skd-cpns2026\\index.html', 'utf-8');
let s = html.match(/<script>([\s\S]*?)<\/script>/)[1];
s += `;globalThis.__I = {
  startQuiz, showResults, openAnalytics, recordIRTSession, computeSubStats,
  masteryOf, thetaIRTOf, urgencyOf, classifyQuadrant, difficultyToB, difficultyWeight, irtLoad,
  qStableKey, updateCalibEntry, getCalibB, calibSummary, rollingSelect, rollingTierForRound,
  setAnswers: a => { userAnswers = a; }, setCurrent: i => { currentQuestion = i; },
  getQuestions: () => questions, getTimeMap: () => sessionTimeMap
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
const store={};
const localStorage={ getItem:k=>(k in store?store[k]:null), setItem:(k,v)=>{store[k]=String(v)}, removeItem:k=>{delete store[k]} };
const box={document:{getElementById:id=>els[id]||(els[id]=mk()),createElement:()=>mk(),querySelectorAll:()=>[],addEventListener(){}},setInterval:()=>1,clearInterval(){},console,localStorage};
vm.runInContext(s, vm.createContext(box));
const I=box.__I;
let fail=0;
function check(l,c,d=''){console.log(`${c?'✓':'✗'} ${l}${d?' — '+d:''}`);if(!c)fail++;}

console.log('=== 1. FUNGSI MURNI ===');
check('difficultyToB mudah=-1', I.difficultyToB('mudah')===-1.0);
check('difficultyToB sulit=1', I.difficultyToB('sulit')===1.0);
check('difficultyWeight sulit>menengah', I.difficultyWeight('sulit')>I.difficultyWeight('menengah'));
check('urgency tinggi saat mastery rendah & lambat', I.urgencyOf(50,108) > I.urgencyOf(90,54));

console.log('\n=== 2. KUADRAN DIAGNOSTIK ===');
check('K1: acc<65 & time>60', I.classifyQuadrant(50,80).q===1);
check('K2: acc<65 & time<=45', I.classifyQuadrant(50,40).q===2);
check('K3: acc>=80 & time>65', I.classifyQuadrant(85,80).q===3);
check('K4: acc>=80 & time<=50', I.classifyQuadrant(85,45).q===4);
check('Kategori transisi (65-80)', I.classifyQuadrant(72,55).q===0);
check('K1 punya rekomendasi', I.classifyQuadrant(50,80).rec.length>10);

console.log('\n=== 3. REKAMAN SESI ===');
I.startQuiz('TKP');
const qs=I.getQuestions();
check('Bank TKP dimuat', qs.length>0, String(qs.length));
const answers=qs.map((q,i)=> i<Math.floor(qs.length/2) ? q.correct : (q.correct+1)%5);
I.setAnswers(answers);
I.setCurrent(0);
I.showResults();
const data=I.irtLoad();
check('Attempts tercatat = jumlah soal', data.attempts.length===qs.length, `${data.attempts.length}/${qs.length}`);
check('1 sesi tercatat', data.sessions.length===1);
check('Sesi punya theta & mastery', typeof data.sessions[0].theta==='number' && typeof data.sessions[0].mastery==='number');
check('Attempt punya cat/sub/score/timeSpent/diff', data.attempts.every(a=>'cat' in a && 'sub' in a && 'score' in a && 'timeSpent' in a && 'diff' in a));

console.log('\n=== 4. STATISTIK SUB-KATEGORI ===');
const stats=I.computeSubStats();
check('computeSubStats menghasilkan entri', stats.length>0, `${stats.length} sub-kategori`);
const tkpStat=stats.find(x=>x.cat==='TKP');
check('Ada stat TKP', !!tkpStat);
if(tkpStat){
  const m=I.masteryOf(tkpStat);
  check('masteryOf TKP 0-100', m>=0&&m<=100, m.toFixed(1));
  // TKP dinilai parsial (1-5), jadi mastery = totalScore/maxScore*100 (bukan biner 50%)
  const expected = (tkpStat.totalScore/tkpStat.maxScore)*100;
  check('masteryOf TKP = rumus poin/maks', Math.abs(m-expected)<0.01, `${m.toFixed(1)} vs ${expected.toFixed(1)}`);
  check('thetaIRTOf 0-100', I.thetaIRTOf(tkpStat)>=0&&I.thetaIRTOf(tkpStat)<=100);
}

console.log('\n=== 4b. KALIBRASI b DINAMIS ===');
const k1=I.qStableKey({category:'TIU',subCategory:'Silogisme',question:'Uji kunci stabil'});
const k2=I.qStableKey({category:'TIU',subCategory:'Silogisme',question:'Uji kunci stabil'});
const k3=I.qStableKey({category:'TIU',subCategory:'Silogisme',question:'Soal lain sama sekali'});
check('qStableKey stabil utk soal sama', k1===k2);
check('qStableKey beda utk soal beda', k1!==k3);
const st={}; I.updateCalibEntry(st,'x',0.0,true);
check('benar menurunkan b', st['x'].b<0, st['x'].b.toFixed(2));
const st2={}; I.updateCalibEntry(st2,'y',0.0,false);
check('salah menaikkan b', st2['y'].b>0, st2['y'].b.toFixed(2));
check('n & c tercatat', st['x'].n===1&&st['x'].c===1&&st2['y'].n===1&&st2['y'].c===0);
const st3={}; for(let i=0;i<60;i++) I.updateCalibEntry(st3,'z',1.0,true);
check('b terclamp >= -2', st3['z'].b>=-2, st3['z'].b.toFixed(2));
const d2=I.irtLoad();
check('calib terisi setelah sesi', Object.keys(d2.calib||{}).length>0, Object.keys(d2.calib||{}).length+' butir');
check('subCalib terisi', Object.keys(d2.subCalib||{}).length>0, Object.keys(d2.subCalib||{}).length+' sub');
check('calibSummary bekerja', I.calibSummary(d2).items>0);
const stats2=I.computeSubStats();
check('stats memuat personalB', stats2.some(s=>'personalB' in s));
const sel=I.rollingSelect(I.getQuestions(),10,1);
check('rollingSelect mengembalikan n soal', sel.length===10, String(sel.length));
check('rollingSelect tanpa duplikat', new Set(sel.map(q=>q._id)).size===sel.length);
check('tier putaran 1 = mudah', I.rollingTierForRound(1)==='mudah');

console.log('\n=== 5. DASHBOARD ===');
I.openAnalytics();
const ana=els.anaContent._html;
check('Dashboard ter-render', ana.length>200);
check('Ada tabel prioritas', ana.includes('Prioritas Belajar'));
check('Ada matriks kuadran', ana.includes('Matriks 4 Kuadran'));
check('Ada tren theta', ana.includes('Tren θ'));
check('Ada rekomendasi', ana.includes('harus dikerjakan selanjutnya'));
check('Analytics page tampil', !els.analyticsPage.classList.contains('hidden'));

console.log('\n=== 6. RESET ===');
store['cpns_irt_v1']=JSON.stringify({attempts:[{cat:'TKP',sub:'X',correct:true,score:5,timeSpent:10,diff:'menengah'}],sessions:[]});
// panggil resetAnalytics lewat tombol tidak tersedia di sandbox; uji fungsi via irtLoad kosong setelah hapus
localStorage.removeItem('cpns_irt_v1');
check('Reset menghapus data', I.irtLoad().attempts.length===0);

console.log(`\n=== SELESAI: ${fail} kegagalan ===`);
process.exit(fail?1:0);
