// Tes latihan adaptif (kalibrasi b) per kategori: jumlah = kuota SKD, merata semua sub-kategori.
const fs = require('fs'), vm = require('vm');
const html = fs.readFileSync('C:\\Users\\astut\\OneDrive\\Documents\\Default Project\\latihan-skd-cpns2026\\index.html', 'utf-8');
let s = html.match(/<script>([\s\S]*?)<\/script>/)[1];
s += `;globalThis.__A = {
  buildCalibratedSet, computeUserB, startCalibratedQuiz, CAT_PLAN, irtLoad, bank: questionBank,
  getQuestions: () => questions, getMode: () => currentMode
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
const A=box.__A;
let fail=0;
function check(l,c,d=''){console.log(`${c?'✓':'✗'} ${l}${d?' — '+d:''}`);if(!c)fail++;}
function distOf(set){ const d={}; set.forEach(q=>d[q.subCategory]=(d[q.subCategory]||0)+1); return d; }
function bankSubs(cat){ const s=new Set(); A.bank[cat].forEach(q=>s.add(q.subCategory)); return s; }

console.log('=== 1. KUOTA, CAKUPAN, MERATA ===');
const quotas={TWK:30,TIU:35,TKP:45};
for(const cat of ['TWK','TIU','TKP']){
  const set=A.buildCalibratedSet(cat);
  check(`${cat} jumlah = ${quotas[cat]}`, set.length===quotas[cat], `dapat ${set.length}`);
  const d=distOf(set);
  const counts=Object.values(d);
  const max=Math.max(...counts), min=Math.min(...counts);
  const allSubs=bankSubs(cat);
  const covered=Object.keys(d);
  check(`${cat} semua sub-kategori bank terwakili (${allSubs.size})`, covered.length===allSubs.size, `${covered.length}/${allSubs.size}`);
  check(`${cat} distribusi merata (max-min<=1)`, max-min<=1, `min=${min} max=${max}`);
  check(`${cat} tanpa duplikat`, new Set(set.map(q=>q.question)).size===set.length);
}

console.log('\n=== 2. computeUserB ===');
const b0=A.computeUserB();
check('computeUserB numerik [-2,2]', typeof b0==='number' && b0>=-2 && b0<=2, String(b0));
store['cpns_irt_v1']=JSON.stringify({attempts:[],sessions:[{ts:1,mode:'TWK',n:10,theta:50,mastery:90,catMastery:{}}],calib:{},subCalib:{}});
check('mastery 90 -> b positif', A.computeUserB()>0, A.computeUserB().toFixed(2));
store['cpns_irt_v1']=JSON.stringify({attempts:[],sessions:[{ts:1,mode:'TWK',n:10,theta:50,mastery:20,catMastery:{}}],calib:{},subCalib:{}});
check('mastery 20 -> b negatif', A.computeUserB()<0, A.computeUserB().toFixed(2));
delete store['cpns_irt_v1'];

console.log('\n=== 3. startCalibratedQuiz ===');
A.startCalibratedQuiz('TKP');
check('mode = TKP', A.getMode()==='TKP');
check('questions = 45', A.getQuestions().length===45, `dapat ${A.getQuestions().length}`);
check('quizPage tampil', !els.quizPage.classList.contains('hidden'));
check('bukan cat-mode', !els.quizPage.classList.contains('cat-mode'));

console.log('\n=== 4. KALIBRASI TIDAK MERUSAK STRUKTUR ===');
store['cpns_irt_v1']=JSON.stringify({attempts:[],sessions:[{ts:1,mode:'TIU',n:5,theta:50,mastery:50,catMastery:{}}],calib:{},subCalib:{}});
const setT=A.buildCalibratedSet('TIU');
check('set tetap 35 dgn kalibrasi', setT.length===35, String(setT.length));
const dT=distOf(setT); const cT=Object.values(dT);
check('tetap merata dgn kalibrasi', Math.max(...cT)-Math.min(...cT)<=1);
delete store['cpns_irt_v1'];

console.log(`\n=== SELESAI: ${fail} kegagalan ===`);
process.exit(fail?1:0);
