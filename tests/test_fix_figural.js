// Regresi: renderFigural tidak boleh dihapus renderGrid; Q6 tidak ada r="undefined".
const fs = require('fs'), vm = require('vm');
const html = fs.readFileSync('C:\\Users\\astut\\OneDrive\\Documents\\Default Project\\latihan-skd-cpns2026\\index.html', 'utf-8');
let s = html.match(/<script>([\s\S]*?)<\/script>/)[1];
s += `;globalThis.__F = {
  startSubQuiz, startQuiz, catBegin, renderQuestion, renderFigural, renderGrid, getQuestions: () => questions,
  goToMenu, bank: questionBank
};`;
function mk() {
  const c = new Set();
  const o = { _html:'', className:'', style:{}, textContent:'', children:[], disabled:false, checked:false,
    classList:{add:x=>c.add(x),remove:x=>c.delete(x),contains:x=>c.has(x),toggle:(x,f)=>{const on=f===undefined?!c.has(x):f;on?c.add(x):c.delete(x)}},
    appendChild(ch){this.children.push(ch)}, addEventListener(){}, setAttribute(){} };
  Object.defineProperty(o,'innerHTML',{get(){return this._html},set(v){this._html=v; if(v==='') this.children=[]}});
  Object.defineProperty(o,'className',{get(){return [...c].join(' ')},set(v){c.clear();String(v).split(/\s+/).filter(Boolean).forEach(x=>c.add(x))}});
  return o;
}
const els={};
const box={document:{getElementById:id=>els[id]||(els[id]=mk()),createElement:()=>mk(),querySelectorAll:()=>[],addEventListener(){}},setInterval:()=>1,clearInterval(){},console};
vm.runInContext(s, vm.createContext(box));
const F=box.__F;
let fail=0;
function check(l,c,d=''){console.log(`${c?'✓':'✗'} ${l}${d?' — '+d:''}`); if(!c) fail++;}

console.log('=== 1. TIDAK ADA SVG RUSAK ===');
const all = F.bank.TIU.flatMap(q => (q.figural ? [JSON.stringify(q.figural)] : []).concat(q.options.map(o=>typeof o==='object'?JSON.stringify(o):'')));
check('Tanpa r="undefined"', all.every(x => !x.includes('r=\\"undefined\\"') && !x.includes('r="undefined"')));

console.log('\n=== 2. MODE LATIHAN SERIAL ===');
F.startSubQuiz('TIU','Serial');
F.renderQuestion();
check('figuralArea terisi', els.figuralArea.children.length > 0, String(els.figuralArea.children.length));
check('figural-container dibuat', els.figuralArea.children[0] && els.figuralArea.children[0].className === 'figural-container');
check('gridArea tetap kosong', els.gridArea.children.length === 0);

console.log('\n=== 3. MODE LATIHAN DERET TABEL ===');
F.startSubQuiz('TIU','Deret Angka');
// Soal diacak (shuffleArray); pindahkan soal bertipe grid ke posisi 0 agar tes deterministik
const qs3 = F.getQuestions();
const gi3 = qs3.findIndex(q => q.grid);
if (gi3 > 0) { const [gq] = qs3.splice(gi3, 1); qs3.unshift(gq); }
F.renderQuestion();
check('figuralArea kosong', els.figuralArea.children.length === 0);
check('gridArea terisi', /grid-wrap|grid-table/.test(els.gridArea.innerHTML), els.gridArea.innerHTML.slice(0,60));

console.log('\n=== 4. AREA CAT (render langsung) ===');
const serialQ = F.bank.TIU.find(q => q.subCategory === 'Serial' && /Figural Serial #/.test(q.explanation));
F.renderFigural(serialQ.figural, 'catFiguralArea');
F.renderGrid(null, 'catGridArea');
check('catFiguralArea terisi', els.catFiguralArea.children.length > 0, String(els.catFiguralArea.children.length));
check('catGridArea kosong setelah renderGrid(null)', els.catGridArea.children.length === 0);

console.log(`\n=== SELESAI: ${fail} kegagalan ===`);
process.exit(fail?1:0);
