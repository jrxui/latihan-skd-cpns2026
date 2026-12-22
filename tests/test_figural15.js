// Verifikasi 15 soal Figural Serial baru: struktur SVG, kunci, render createSVG.
const fs = require('fs');
const vm = require('vm');
const html = fs.readFileSync('C:\\Users\\astut\\OneDrive\\Documents\\Default Project\\latihan-skd-cpns2026\\index.html', 'utf-8');
let s = html.match(/<script>([\s\S]*?)<\/script>/)[1];
s += ';globalThis.__X={bank:questionBank,createSVG,renderFigural};';
const els = {};
function mk() {
  const o = { _html: '', className: '', style: {}, textContent: '', children: [], disabled: false,
    classList:{add(){},remove(){},contains(){return false},toggle(){}},
    appendChild(c){this.children.push(c)}, addEventListener(){}, setAttribute(){} };
  Object.defineProperty(o, 'innerHTML', { get(){return this._html}, set(v){this._html=v} });
  return o;
}
const box = { document:{getElementById:id=>els[id]||(els[id]=mk()),createElement:()=>mk(),addEventListener(){}}, setInterval:()=>1, clearInterval(){}, console };
vm.runInContext(s, vm.createContext(box));
const X = box.__X;

const newQs = X.bank.TIU.filter(q => q.subCategory === 'Serial' && /Figural Serial #/.test(q.explanation));
const expected = 'DDCEAABEACBCBED';
let fail = 0;
function check(l, c, d='') { console.log(`${c?'✓':'✗'} ${l}${d?' — '+d:''}`); if(!c) fail++; }

check('Jumlah soal baru = 15', newQs.length === 15, `dapat ${newQs.length}`);
check('Kunci urut sesuai sumber', newQs.map(q => 'ABCDE'[q.correct]).join('') === expected, newQs.map(q => 'ABCDE'[q.correct]).join(''));
check('Semua punya 5 opsi objek SVG', newQs.every(q => q.options.length === 5 && q.options.every(o => typeof o === 'object' && /^<g transform="scale\(0\.6\)">/.test(o.figural))));
check('Semua sequence = 4 gambar + tanda ?', newQs.every(q => q.figural.type === 'sequence' && q.figural.items.length === 5 && q.figural.items[4] === null));
check('Semua fragmen melalui createSVG valid', newQs.every(q => q.options.every(o => {
  const svg = X.createSVG(o.figural);
  return svg.startsWith('<svg') && svg.includes('<g transform="scale(0.6)">') && svg.endsWith('</svg>');
})));

// renderFigural ke area uji (stub: periksa child node, bukan innerHTML induk)
X.renderFigural(newQs[0].figural, 'figuralArea');
const container = els.figuralArea.children[0];
const boxes = container ? container.children.filter(c => /svg/.test(c.innerHTML)) : [];
const markBox = container ? container.children.filter(c => c.textContent === '?') : [];
check('Container figural ter-buat', container && container.className === 'figural-container');
check('4 kotak SVG + 4 panah + 1 tanya', container && container.children.length === 9, container ? String(container.children.length) : '-');
check('4 fragmen SVG ter-render', boxes.length === 4, String(boxes.length));
check('SVG berskala 0.6', boxes.every(b => b.innerHTML.includes('scale(0.6)')));
check('Ada kotak tanda tanya', markBox.length === 1);

console.log(`\n=== SELESAI: ${fail} kegagalan ===`);
process.exit(fail ? 1 : 0);
