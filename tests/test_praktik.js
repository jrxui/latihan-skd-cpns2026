// Tes alur simulasi SKB Praktik Kerja + Wawancara.
const fs = require('fs'), vm = require('vm');
const html = fs.readFileSync('C:\\Users\\astut\\OneDrive\\Documents\\Default Project\\latihan-skd-cpns2026\\index.html', 'utf-8');
let s = html.match(/<script>([\s\S]*?)<\/script>/)[1];
s += `;globalThis.__P = {
  startSKBPraktik, prakNext, goToMenu, PRAK_TYPING_TEXT, PRAK_FORMULAS, PRAK_ORDER,
  setTyped: v => { prakTyped = v; },
  setFormula: (i,v) => { prakFormula[i] = v; },
  setOrder: (i,v) => { prakOrder[i] = v; },
  setSelf: (i,v) => { prakSelf[i] = v; },
  getScores: () => prakScores,
  getStep: () => prakStep
};`;
function mk() {
  const c = new Set();
  const o = { _html:'', className:'', style:{}, textContent:'', children:[], disabled:false, checked:false,
    classList:{add:x=>c.add(x),remove:x=>c.delete(x),contains:x=>c.has(x),toggle:(x,f)=>{const on=f===undefined?!c.has(x):f;on?c.add(x):c.delete(x)}},
    appendChild(ch){this.children.push(ch)}, addEventListener(){}, setAttribute(){} };
  Object.defineProperty(o,'innerHTML',{get(){return this._html},set(v){this._html=String(v); if(v==='')this.children=[]}});
  return o;
}
const els={};
const box={document:{getElementById:id=>els[id]||(els[id]=mk()),createElement:()=>mk(),querySelectorAll:()=>[],addEventListener(){}},setInterval:()=>1,clearInterval(){},console};
vm.runInContext(s, vm.createContext(box));
const P=box.__P;
let fail=0;
function check(l,c,d=''){console.log(`${c?'✓':'✗'} ${l}${d?' — '+d:''}`);if(!c)fail++;}

console.log('=== 1. PENGANTAR ===');
P.startSKBPraktik();
check('prakPage tampil', !els.prakPage.classList.contains('hidden'));
check('Langkah 1', P.getStep()===0);
check('Judul praktik', /praktik kerja/i.test(els.prakContent.innerHTML));

console.log('\n=== 2. MENGETIK ===');
P.prakNext();
check('Langkah 2', P.getStep()===1);
check('Teks target tampil', els.prakContent.innerHTML.includes('Dengan hormat'));
check('Timer 90 detik', els.prakContent.innerHTML.includes('01:30'));
P.setTyped(P.PRAK_TYPING_TEXT);
P.prakNext();
check('Skor mengetik 100', P.getScores().typing===100, String(P.getScores().typing));

console.log('\n=== 3. RUMUS EXCEL ===');
check('Langkah 3', P.getStep()===2);
P.PRAK_FORMULAS.forEach((f,i)=>P.setFormula(i, f.a[0]));
P.prakNext();
check('3/3 rumus benar', P.getScores().formulaBenar===3 && P.getScores().formula===100);

console.log('\n=== 4. URUTAN KERJA ===');
check('Langkah 4', P.getStep()===3);
P.PRAK_ORDER.forEach((q,i)=>P.setOrder(i,q.c));
P.prakNext();
check('3/3 urutan benar', P.getScores().orderBenar===3 && P.getScores().order===100);

console.log('\n=== 5. WAWANCARA & HASIL ===');
check('Langkah 5', P.getStep()===4);
check('Rubrik BerAKHLAK tampil', els.prakContent.innerHTML.includes('Rubrik'));
[0,1,2].forEach(i=>P.setSelf(i,5));
P.prakNext();
check('Langkah hasil', P.getStep()===5);
check('Wawancara 100', P.getScores().wawancara===100);
check('Praktik 100', P.getScores().praktik===100);
check('Nilai akhir 100', P.getScores().akhir===100);
check('Hasil tampil', /Nilai praktik/.test(els.prakContent.innerHTML));

console.log('\n=== 6. KEMBALI ===');
P.goToMenu();
check('Menu tampil', !els.menuPage.classList.contains('hidden'));
check('prakPage hilang', els.prakPage.classList.contains('hidden'));

console.log(`\n=== SELESAI: ${fail} kegagalan ===`);
process.exit(fail?1:0);
