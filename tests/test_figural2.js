// Verifikasi 15 soal Figural Serial Paket 2 (kunci, SVG, render).
const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync('C:\\Users\\astut\\OneDrive\\Documents\\Default Project\\latihan-skd-cpns2026\\index.html','utf8');
let s=html.match(/<script>([\s\S]*?)<\/script>/)[1];
s+=';globalThis.__X={bank:questionBank,createSVG,renderFigural,renderGrid};';
const els={};
function mk(){const c=new Set();const o={_html:'',className:'',style:{},textContent:'',children:[],disabled:false,
 classList:{add:x=>c.add(x),remove:x=>c.delete(x),contains:x=>c.has(x),toggle:(x,f)=>{const on=f===undefined?!c.has(x):f;on?c.add(x):c.delete(x)}},
 appendChild(ch){this.children.push(ch)},addEventListener(){},setAttribute(){}};
 Object.defineProperty(o,'innerHTML',{get(){return this._html},set(v){this._html=v;if(v==='')this.children=[]}});
 Object.defineProperty(o,'className',{get(){return [...c].join(' ')},set(v){c.clear();String(v).split(/\s+/).filter(Boolean).forEach(x=>c.add(x))}});
 return o;}
const box={document:{getElementById:id=>els[id]||(els[id]=mk()),createElement:()=>mk(),querySelectorAll:()=>[],addEventListener(){}},setInterval:()=>1,clearInterval(){},console};
vm.runInContext(s,vm.createContext(box));
const X=box.__X;
const qs=X.bank.TIU.filter(q=>q.subCategory==='Serial' && /Paket 2 #/.test(q.explanation));
const expected='DAABCCAEABECDCE'; // Q9 dikoreksi D -> A
let fail=0;
function check(l,c,d=''){console.log(`${c?'✓':'✗'} ${l}${d?' — '+d:''}`);if(!c)fail++;}

check('Jumlah soal Paket 2 = 15',qs.length===15,`dapat ${qs.length}`);
check('Kunci urut (Q9=A koreksi)',qs.map(q=>'ABCDE'[q.correct]).join('')===expected,qs.map(q=>'ABCDE'[q.correct]).join(''));
check('Tiap soal 5 opsi SVG',qs.every(q=>q.options.length===5&&q.options.every(o=>typeof o==='object'&&/scale\(0\.6\)/.test(o.figural))));
check('items = 4 SVG + null',qs.every(q=>q.figural.items.length===5&&q.figural.items[4]===null));
check('Tanpa undefined/NaN',qs.every(q=>!JSON.stringify(q).includes('undefined')&&!JSON.stringify(q).includes('NaN')));
check('Q9 pembahasan menjelaskan koreksi',qs.find(q=>/Paket 2 #9/.test(q.explanation)).explanation.includes('D, tetapi keySvg'));
check('Q6 C tidak r=undefined',!qs.find(q=>/Paket 2 #6/.test(q.explanation)).options[2].figural.includes('r=\\"undefined\\"'));

// render regression
const q=qs[0];
X.renderFigural(q.figural,'figuralArea');
X.renderGrid(null,'gridArea');
check('Figural tampil & tidak terhapus',els.figuralArea.children.length>0&&els.gridArea.children.length===0);
check('createSVG valid',qs.every(q=>q.options.every(o=>X.createSVG(o.figural).endsWith('</svg>'))));

console.log(`\n=== SELESAI: ${fail} kegagalan ===`);
process.exit(fail?1:0);
