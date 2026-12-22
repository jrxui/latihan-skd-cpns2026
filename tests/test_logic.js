// Tes fungsional: validasi logika soal & fungsi figural
const fs = require('fs');

// Baca file HTML dan ekstrak script
const html = fs.readFileSync('C:\\Users\\astut\\OneDrive\\Documents\\Default Project\\latihan-skd-cpns2026\\index.html', 'utf-8');
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
if (!scriptMatch) { console.log('FAIL: script not found'); process.exit(1); }

// Ekstrak hanya bagian shapes dan questionBank (hindari DOM-dependent code)
let script = scriptMatch[1];
// Tambahkan ekspor agar questionBank & shapes bisa diakses dari luar
script += '\n;globalThis.__QB = questionBank; globalThis.__SHAPES = shapes; globalThis.__CSVG = typeof createSVG !== "undefined" ? createSVG : null;';

// Buat sandbox dengan stub untuk fungsi DOM
const sandbox = {
  document: {
    getElementById: () => ({ classList: { add(){}, remove(){} }, style:{}, textContent:'', innerHTML:'' }),
    addEventListener: () => {}
  },
  setInterval: () => 0,
  clearInterval: () => {},
  console: console
};

// Evaluasi script dalam konteks terkontrol
const vm = require('vm');
const context = vm.createContext(sandbox);

try {
  vm.runInContext(script, context);
} catch (e) {
  console.log('FAIL: Script execution error:', e.message);
  process.exit(1);
}

const questionBank = sandbox.__QB || context.__QB;
const shapes = sandbox.__SHAPES || context.__SHAPES;

if (!questionBank) { console.log('FAIL: questionBank not accessible'); process.exit(1); }

console.log('=== TES FUNGSIONAL SOAL SKD CPNS 2026 ===\n');

// 1. Validasi struktur semua soal
let totalQuestions = 0;
let errors = [];
const allCats = ['TWK', 'TIU', 'TKP', 'SKB']; // 4 kategori resmi; Figural & Deret masuk TIU
const actualCats = Object.keys(questionBank);
console.log(`Kategori questionBank: ${actualCats.join(', ')}`);
if (actualCats.length !== 4 || allCats.some(c => !actualCats.includes(c))) {
  errors.push(`Kategori harus tepat TWK, TIU, TKP, SKB (dapat: ${actualCats.join(', ')})`);
}
const figInTiu = questionBank.TIU.filter(q => ['Serial','Analogi','Penalaran Matriks'].includes(q.subCategory)).length;
const deretInTiu = questionBank.TIU.filter(q => q.subCategory === 'Deret Angka').length;
console.log(`TIU → Figural: ${figInTiu} soal | Deret Angka: ${deretInTiu} soal`);
if (figInTiu < 48 || deretInTiu < 102) errors.push(`Merge TIU tidak lengkap (fig=${figInTiu}, deret=${deretInTiu})`);

for (const cat of allCats) {
  const qs = questionBank[cat];
  if (!qs) { errors.push(`Kategori ${cat} tidak ditemukan`); continue; }
  
  qs.forEach((q, i) => {
    totalQuestions++;
    const id = `${cat}[${i}]`;
    
    // Cek field wajib
    if (!q.category) errors.push(`${id}: category kosong`);
    if (!q.subCategory) errors.push(`${id}: subCategory kosong`);
    if (!q.question) errors.push(`${id}: question kosong`);
    if (!q.options || q.options.length !== 5) errors.push(`${id}: options harus 5, dapat ${q.options ? q.options.length : 0}`);
    if (q.correct === undefined || q.correct < 0 || q.correct > 4) errors.push(`${id}: correct di luar range 0-4`);
    if (!q.explanation) errors.push(`${id}: explanation kosong`);
    
    // Cek figural jika ada
    if (q.figural) {
      if (!q.figural.type) errors.push(`${id}: figural tanpa type`);
      if (q.figural.type === 'sequence' && !q.figural.items) errors.push(`${id}: sequence tanpa items`);
      if (q.figural.type === 'analogy' && (!q.figural.left || !q.figural.right)) errors.push(`${id}: analogy tanpa left/right`);
      if (q.figural.type === 'matrix' && !q.figural.cells) errors.push(`${id}: matrix tanpa cells`);
    }
  });
}

console.log(`Total soal: ${totalQuestions}`);
console.log(`Struktur error: ${errors.length}`);
if (errors.length > 0) {
  errors.forEach(e => console.log('  - ' + e));
} else {
  console.log('  Semua struktur soal VALID ✓');
}

// 2. Tes fungsi SVG figural
console.log('\n=== TES FUNGSI SVG FIGURAL ===');
const svgTests = [
  ['circle', shapes.circle(true)],
  ['circle outline', shapes.circle(false)],
  ['square', shapes.square(true)],
  ['triangle', shapes.triangle(true)],
  ['triangleDown', shapes.triangleDown()],
  ['diamond', shapes.diamond(true)],
  ['star', shapes.star(true)],
  ['arrow right', shapes.arrow('right')],
  ['arrow down', shapes.arrow('down')],
  ['arrow left', shapes.arrow('left')],
  ['arrow up', shapes.arrow('up')],
  ['circleHalf', shapes.circleHalf()],
];

// createSVG membungkus konten shapes menjadi SVG utuh
const createSVG = sandbox.__CSVG || context.__CSVG;
let svgErrors = 0;
svgTests.forEach(([name, content]) => {
  // shapes mengembalikan fragmen SVG; cek ada elemen SVG yang valid
  const hasSvgElement = /<(circle|rect|polygon|path|g)\b/.test(content);
  let wrapped = '';
  if (createSVG) {
    wrapped = createSVG(content);
  }
  const wrappedValid = !createSVG || (wrapped.includes('<svg') && wrapped.includes('</svg>') && wrapped.includes(content));
  if (!content || !hasSvgElement || !wrappedValid) {
    console.log(`  FAIL: ${name} -> konten="${content ? content.substring(0,40) : 'kosong'}"`);
    svgErrors++;
  }
});
console.log(`SVG figural: ${svgTests.length} dites, ${svgErrors} error`);
if (svgErrors === 0) console.log('  Semua fungsi SVG & createSVG bekerja ✓');

// 3. Verifikasi kunci jawaban soal logika penting
console.log('\n=== VERIFIKASI KUNCI JAWABAN SOAL LOGIKA ===');
const criticalChecks = [
  // [kategori, subCategory, field yg dicek, nilai diharapkan, deskripsi]
];

// Cek soal Analitis (seating) - jawaban harus E (index 1 = "B. E")
const analitis = questionBank.TIU.find(q => q.subCategory === 'Analitis' && q.question.includes('lima meja'));
if (analitis) {
  const optB = analitis.options[1];
  console.log(`Analitis (seating) kunci=${analitis.correct}, opsi B="${optB}"`);
  console.log(analitis.correct === 1 && optB.includes('E') ? '  ✓ LOGIKA BENAR (E di posisi kanan)' : '  ✗ CEK ULANG');
}

// Cek soal Analogi figural (panah) - jawaban harus A (panah atas)
const analogi = questionBank.TIU.find(q => q.subCategory === 'Analogi' && q.question.includes('panah ke kiri'));
if (analogi) {
  const optA = analogi.options[0];
  console.log(`Analogi (panah) kunci=${analogi.correct}, opsi A tersedia: ${!!optA.figural}`);
  console.log(analogi.correct === 0 ? '  ✓ LOGIKA BENAR (panah atas, rotasi 90 CW)' : '  ✗ CEK ULANG');
}

// Cek soal Silogisme (modus ponens)
const silogisme = questionBank.TIU.find(q => q.subCategory === 'Silogisme' && q.question.includes('sertifikat'));
if (silogisme) {
  console.log(`Silogisme (modus ponens) kunci=${silogisme.correct}`);
  console.log(silogisme.correct === 1 ? '  ✓ LOGIKA BENAR (Q berlaku)' : '  ✗ CEK ULANG');
}

console.log('\n=== TES SELESAI ===');