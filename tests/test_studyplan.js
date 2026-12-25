// Tes fitur Jadwal Resmi Terbaru, Hitung Mundur, dan Rencana Belajar Harian dari IRT.
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf-8');
let s = html.match(/<script>([\s\S]*?)<\/script>/)[1];
s += `;globalThis.__SP = {
  JADWAL_CPNS_2026, JADWAL_SOURCE, JADWAL_SOURCE_POKOK,
  SKD_MULAI_ISO, SKD_SELESAI_ISO, RENCANA_AKHIR_ISO,
  formatRentangJadwal, formatTanggalIndo, formatTanggalLengkap,
  jadwalHariSampai, statusJadwal, ringkasanJadwal, countdownSkd, spAngka,
  buildStudyPlan, bankSubRegistry, renderStudyPlan, openStudyPlan, hideStudyPlan,
  goToMenu, startQuiz, openAnalytics, mulaiTugasRencana,
  spRenderCountdownHTML, spRenderRencana
};`;

function mk() {
  const c = new Set();
  const attrs = {};
  const o = {
    _html: '', style: {}, textContent: '', children: [], disabled: false, checked: false,
    classList: {
      add: x => c.add(x), remove: x => c.delete(x), contains: x => c.has(x),
      toggle: (x, f) => { const on = f === undefined ? !c.has(x) : f; on ? c.add(x) : c.delete(x); return on; }
    },
    appendChild(ch) { this.children.push(ch); },
    addEventListener() {},
    setAttribute(k, v) { attrs[k] = String(v); },
    getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrs, k) ? attrs[k] : null; }
  };
  Object.defineProperty(o, 'innerHTML', { get() { return this._html; }, set(v) { this._html = String(v); if (v === '') this.children = []; } });
  Object.defineProperty(o, 'className', { get() { return [...c].join(' '); }, set(v) { c.clear(); String(v).split(/\s+/).filter(Boolean).forEach(x => c.add(x)); } });
  return o;
}

// Kunci "hari ini" ke 25 Des 2026 (waktu lokal) agar tes UI tidak bergantung tanggal sistem.
class FixedDate extends Date {
  constructor(...args) {
    if (args.length === 0) super('2026-12-25T10:00:00');
    else super(...args);
  }
  static now() { return new Date('2026-12-25T10:00:00').getTime(); }
}

const els = {}, store = {};
const localStorage = {
  getItem: k => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: k => { delete store[k]; }
};
let scrolled = 0;
const box = {
  document: {
    getElementById: id => els[id] || (els[id] = mk()),
    createElement: () => mk(),
    querySelectorAll: () => [],
    addEventListener() {}
  },
  window: { scrollTo: () => { scrolled++; } },
  Date: FixedDate,
  setInterval: () => 1,
  clearInterval() {},
  console,
  localStorage
};
vm.runInContext(s, vm.createContext(box));
const SP = box.__SP;

let fail = 0;
function check(label, cond, detail = '') {
  console.log(`${cond ? '✓' : '✗'} ${label}${detail ? ' — ' + detail : ''}`);
  if (!cond) fail++;
}

console.log('=== 1. JADWAL RESMI TERBARU (BKN 9002/2026) ===');
check('Sumber utama memuat Surat Dinas BKN 9002/2026', SP.JADWAL_SOURCE.includes('9002/B-KS.04.01/SD/K/2026'));
check('Sumber memuat tanggal 21 Desember 2026', SP.JADWAL_SOURCE.includes('21 Desember 2026'));
check('Acuan aturan memuat Permenpan RB 18/2026', SP.JADWAL_SOURCE_POKOK.includes('Permenpan RB No. 18 Tahun 2026'));
check('Acuan aturan memuat Kepmenpan RB 674/2026', SP.JADWAL_SOURCE_POKOK.includes('674 Tahun 2026'));
check('Acuan aturan memuat Kepmenpan RB 672/2026', SP.JADWAL_SOURCE_POKOK.includes('672 Tahun 2026'));
check('Acuan aturan memuat Kepmenpan RB 613/2026', SP.JADWAL_SOURCE_POKOK.includes('613 Tahun 2026'));
check('Jadwal resmi berisi 27 tahapan', SP.JADWAL_CPNS_2026.length === 27, String(SP.JADWAL_CPNS_2026.length));
check('Nomor tahapan berurutan 1-27', SP.JADWAL_CPNS_2026.every((x, i) => x.no === i + 1));
const byId = id => SP.JADWAL_CPNS_2026.find(x => x.id === id);
check('Pendaftaran diperpanjang 27 Nov-27 Des 2026', byId('pendaftaran').mulai === '2026-11-27' && byId('pendaftaran').selesai === '2026-12-27');
check('Pelaksanaan SKD 2-21 Feb 2027', byId('pelaksanaan-skd').mulai === '2027-02-02' && byId('pelaksanaan-skd').selesai === '2027-02-21');
check('SKB CAT 30 Mar-6 Apr 2027', byId('pelaksanaan-skb-cat').mulai === '2027-03-30' && byId('pelaksanaan-skb-cat').selesai === '2027-04-06');
check('SKB Non-CAT 3-12 Apr 2027', byId('pelaksanaan-skb-noncat').mulai === '2027-04-03' && byId('pelaksanaan-skb-noncat').selesai === '2027-04-12');
check('Pengumuman hasil CPNS 15-20 Apr 2027', byId('pengumuman-hasil').mulai === '2027-04-15' && byId('pengumuman-hasil').selesai === '2027-04-20');
check('Pengisian DRH NIP 3-17 Mei 2027', byId('pengisian-drh').mulai === '2027-05-03' && byId('pengisian-drh').selesai === '2027-05-17');
check('Usul penetapan NIP 8-22 Mei 2027', byId('usul-nip').mulai === '2027-05-08' && byId('usul-nip').selesai === '2027-05-22');
check('Rentang pendaftaran terformat', SP.formatRentangJadwal(byId('pendaftaran')) === '27 Nov–27 Des 2026', SP.formatRentangJadwal(byId('pendaftaran')));
check('Rentang seleksi administrasi lintas tahun', SP.formatRentangJadwal(byId('seleksi-administrasi')) === '27 Nov 2026–4 Jan 2027', SP.formatRentangJadwal(byId('seleksi-administrasi')));
check('Rentang SKD terformat', SP.formatRentangJadwal(byId('pelaksanaan-skd')) === '2–21 Feb 2027', SP.formatRentangJadwal(byId('pelaksanaan-skd')));
check('Rentang pasca sanggah terformat', SP.formatRentangJadwal(byId('pasca-sanggah-akhir')) === '29 Apr–2 Mei 2027', SP.formatRentangJadwal(byId('pasca-sanggah-akhir')));

const t25 = new Date(2026, 11, 25, 10, 0, 0);
check('Status pendaftaran pada 25 Des = berlangsung', SP.statusJadwal(byId('pendaftaran'), t25).key === 'berlangsung');
check('Status SKD pada 25 Des = akan datang', SP.statusJadwal(byId('pelaksanaan-skd'), t25).key === 'akan');
check('Status pengumuman seleksi pada 25 Des = selesai', SP.statusJadwal(byId('pengumuman'), t25).key === 'selesai');
const snap25 = SP.ringkasanJadwal(t25);
check('Tahap aktif 25 Des memuat pendaftaran', snap25.aktif.some(x => x.id === 'pendaftaran'));
check('Tahap berikutnya 25 Des = pengumuman hasil administrasi', snap25.berikutnya && snap25.berikutnya.id === 'pengumuman-adm');
check('Hari sampai SKD dari 25 Des = 39', SP.jadwalHariSampai(SP.SKD_MULAI_ISO, t25) === 39, String(SP.jadwalHariSampai(SP.SKD_MULAI_ISO, t25)));

console.log('\n=== 2. HITUNG MUNDUR SKD ===');
const cWib = SP.countdownSkd(new Date('2026-12-25T10:00:00+07:00'));
check('Fase sebelum SKD = menuju', cWib.fase === 'menuju');
check('Sisa tepat 38 hari 14 jam 0 menit 0 detik', cWib.hari === 38 && cWib.jam === 14 && cWib.menit === 0 && cWib.detik === 0, `${cWib.hari}h ${cWib.jam}j ${cWib.menit}m ${cWib.detik}d`);
const cStart = SP.countdownSkd(new Date('2027-02-02T00:00:00+07:00'));
check('Tepat 2 Feb 2027 00:00 WIB = SKD berlangsung', cStart.fase === 'berlangsung');
const cMid = SP.countdownSkd(new Date('2027-02-10T10:00:00+07:00'));
check('10 Feb 2027 = SKD berlangsung', cMid.fase === 'berlangsung');
check('Hitung mundur saat berlangsung menuju akhir SKD', cMid.hari === 11 && cMid.jam === 14, `${cMid.hari}h ${cMid.jam}j`);
const cAfter = SP.countdownSkd(new Date('2027-02-22T00:00:00+07:00'));
check('22 Feb 2027 = SKD selesai', cAfter.fase === 'selesai');
check('Sisa waktu nol setelah selesai', cAfter.hari === 0 && cAfter.jam === 0 && cAfter.menit === 0 && cAfter.detik === 0);
const htmlCountdown = SP.spRenderCountdownHTML(new Date(2026, 11, 25, 10, 0, 0));
check('Hero countdown memuat H-39', htmlCountdown.includes('H-39'));
check('Hero countdown memuat sumber resmi', htmlCountdown.includes('9002/B-KS.04.01/SD/K/2026'));
check('Hero countdown memuat tahap aktif', htmlCountdown.includes('Pendaftaran Seleksi'));
check('Format angka desimal memakai koma', SP.spAngka(62.5, 1) === '62,5' && SP.spAngka(12.345, 2) === '12,35', SP.spAngka(62.5, 1));

console.log('\n=== 3. GENERATOR RENCANA HARIAN DARI IRT ===');
const weak = { cat: 'TWK', sub: 'Nasionalisme', total: 20, correct: 6, totalScore: 30, maxScore: 100, timeSum: 1600, wSum: 20, wCorrect: 6, personalB: 0.8, calibN: 20 };
const strong = { cat: 'TKP', sub: 'Pelayanan Publik', total: 20, correct: 20, totalScore: 90, maxScore: 100, timeSum: 900, wSum: 20, wCorrect: 20, personalB: -0.5, calibN: 20 };
const registry = [
  { cat: 'TWK', sub: 'Nasionalisme', count: 100 },
  { cat: 'TKP', sub: 'Pelayanan Publik', count: 100 },
  { cat: 'TIU', sub: 'Silogisme', count: 100 }
];
const plan = SP.buildStudyPlan([weak, strong], t25, { registry });
check('Rencana punya data IRT', plan.hasData === true);
check('Rencana mulai 25 Des 2026', plan.days[0].date === '2026-12-25' && plan.days[0].isToday);
check('Rencana berakhir 1 Feb 2027 (H-1)', plan.days[plan.days.length - 1].date === '2027-02-01' && plan.days[plan.days.length - 1].isFinal);
check('Total 39 hari (25 Des-1 Feb)', plan.jumlahHari === 39 && plan.days.length === 39, String(plan.jumlahHari));
check('Semua hari punya minimal 1 tugas', plan.days.every(d => d.tasks.length >= 1));
check('Hari biasa punya 2 tugas', plan.days.filter(d => !d.isSimulasi && !d.isFinal).every(d => d.tasks.length === 2));
check('Hari Minggu = simulasi 110 soal + review', plan.days.filter(d => d.isSimulasi).every(d => d.tasks[0].jenis === 'simulasi' && d.tasks[0].qty === 110 && d.tasks[1].jenis === 'review'));
check('Ada 6 hari Minggu simulasi', plan.hariSimulasi === 6, String(plan.hariSimulasi));
const finalDay = plan.days[plan.days.length - 1];
check('H-1 hanya review ringan + pemanasan', finalDay.tasks[0].jenis === 'review' && finalDay.tasks[1].jenis === 'pemanasan' && finalDay.totalMenit <= 45, `${finalDay.tasks.length} tugas, ${finalDay.totalMenit} mnt`);
const allTasks = plan.days.reduce((a, d) => a.concat(d.tasks), []);
check('Sub-kategori belum terdiagnosis dapat tugas diagnostik', allTasks.some(t => t.jenis === 'diagnostik' && t.sub === 'Silogisme'));
check('Sub prioritas tinggi lebih sering muncul daripada sub kuat', allTasks.filter(t => t.sub === 'Nasionalisme').length > allTasks.filter(t => t.sub === 'Pelayanan Publik').length,
  `Nasionalisme ${allTasks.filter(t => t.sub === 'Nasionalisme').length} vs Pelayanan ${allTasks.filter(t => t.sub === 'Pelayanan Publik').length}`);
check('Tidak ada teks undefined/NaN pada rencana', !JSON.stringify(plan).includes('undefined') && !JSON.stringify(plan).includes('NaN'));
check('Semua tugas drill punya sub-kategori valid', allTasks.filter(t => t.aksi === 'drill').every(t => t.cat && t.sub && t.qty > 0));
const plan2 = SP.buildStudyPlan([weak, strong], t25, { registry });
check('Rencana deterministik untuk data & tanggal sama', JSON.stringify(plan.days) === JSON.stringify(plan2.days));
const planOnlySkb = SP.buildStudyPlan([{ cat: 'SKB', sub: 'Kearsipan', total: 10, correct: 6, totalScore: 30, maxScore: 50, timeSum: 500 }], t25, {});
check('Data hanya SKB belum cukup untuk rencana SKD', planOnlySkb.hasData === false && planOnlySkb.days.length === 0);
const planEmpty = SP.buildStudyPlan([], t25, { registry });
check('Tanpa data IRT = empty state terstruktur', planEmpty.hasData === false && planEmpty.days.length === 0);
const planRun = SP.buildStudyPlan([weak, strong], new Date('2027-02-10T10:00:00+07:00'), { registry });
check('Saat SKD berlangsung tidak membuat rencana harian baru', planRun.hasData === true && planRun.days.length === 0 && planRun.fase === 'berlangsung');
const planDone = SP.buildStudyPlan([weak, strong], new Date('2027-03-01T10:00:00+07:00'), { registry });
check('Setelah SKD fase selesai', planDone.days.length === 0 && planDone.fase === 'selesai');
const reg = SP.bankSubRegistry();
check('Registry bank SKD lengkap 21 sub-kategori', reg.length === 21, String(reg.length));

console.log('\n=== 4. INTEGRASI HALAMAN & MENU ===');
check('Menu utama memuat tombol openStudyPlan', html.includes('onclick="openStudyPlan()"'));
check('Menu utama memuat jadwal resmi terbaru', html.includes('Surat Dinas BKN No. 9002/B-KS.04.01/SD/K/2026') && html.includes('27 Nov–27 Des 2026') && html.includes('SKD 2–21 Feb 2027'));
check('Menu tidak lagi memuat rentang pendaftaran lama', !html.includes('27 Nov–21 Des 2026') && !html.includes('27 Nov - 21 Des 2026'));
check('Halaman studyPlanPage ada dan tersembunyi awal', html.includes('id="studyPlanPage"') && html.includes('id="studyPlanContent"'));
check('Header punya elemen hitung mundur', html.includes('id="headerCountdown"'));
check('CSS rencana belajar tersedia', html.includes('.sp-hero') && html.includes('.sp-days') && html.includes('.sp-count-grid'));

// Seed data IRT nyata di localStorage
const seeded = {
  attempts: [
    { qid: 'a1', cat: 'TWK', sub: 'Nasionalisme', correct: false, score: 0, timeSpent: 82, diff: 'menengah', ts: 1, mode: 'FULL' },
    { qid: 'a2', cat: 'TWK', sub: 'Integritas', correct: true, score: 5, timeSpent: 44, diff: 'mudah', ts: 2, mode: 'FULL' },
    { qid: 'a3', cat: 'TIU', sub: 'Silogisme', correct: false, score: 0, timeSpent: 70, diff: 'menengah', ts: 3, mode: 'FULL' },
    { qid: 'a4', cat: 'TIU', sub: 'Deret Angka', correct: false, score: 0, timeSpent: 95, diff: 'sulit', ts: 4, mode: 'FULL' },
    { qid: 'a5', cat: 'TKP', sub: 'Pelayanan Publik', correct: true, score: 5, timeSpent: 35, diff: 'menengah', ts: 5, mode: 'FULL' },
    { qid: 'a6', cat: 'TKP', sub: 'Profesionalisme', correct: true, score: 4, timeSpent: 41, diff: 'mudah', ts: 6, mode: 'FULL' }
  ],
  sessions: [{ ts: 6, mode: 'FULL', n: 6, theta: 48.5, mastery: 55.0, catMastery: { TWK: 50, TIU: 0, TKP: 90 } }],
  calib: {}, subCalib: {}
};
localStorage.setItem('cpns_irt_v1', JSON.stringify(seeded));

SP.openStudyPlan();
const planHtml = els.studyPlanContent.innerHTML;
check('Halaman rencana belajar tampil', !els.studyPlanPage.classList.contains('hidden'));
check('Halaman lain tersembunyi saat rencana tampil', els.menuPage.classList.contains('hidden') && els.analyticsPage.classList.contains('hidden') && els.quizPage.classList.contains('hidden'));
check('Konten memuat hero hitung mundur', planHtml.includes('Menuju Pelaksanaan SKD') && planHtml.includes('H-39'));
check('Konten memuat sumber jadwal resmi', planHtml.includes('9002/B-KS.04.01/SD/K/2026') && planHtml.includes('Kepmenpan RB No. 613 Tahun 2026'));
check('Konten menampilkan 27 tahapan', planHtml.includes('27 Tahapan') && (planHtml.match(/class="sp-stage(?: [^"]*)?"/g) || []).length === 27, String((planHtml.match(/class="sp-stage(?: [^"]*)?"/g) || []).length));
check('Konten memuat ringkasan IRT & prioritas', planHtml.includes('Ringkasan IRT') && planHtml.includes('Nasionalisme') && planHtml.includes('skor prioritas'));
check('Konten memuat rencana 39 hari', planHtml.includes('Rencana Hari per Hari') && planHtml.includes('39 Hari') && (planHtml.match(/class="sp-day(?: [^"]*)?"/g) || []).length === 39, String((planHtml.match(/class="sp-day(?: [^"]*)?"/g) || []).length));
check('Konten memuat simulasi & H-1', planHtml.includes('Simulasi CAT SKD 110 soal') && planHtml.includes('H-1 · Besok SKD'));
check('Konten memakai desimal koma', planHtml.includes('mastery') && !/mastery \d+\.\d+%/.test(planHtml));
check('Konten bebas jadwal lama', !planHtml.includes('27 Nov–21 Des 2026') && !planHtml.includes('27 Nov - 21 Des 2026'));
check('Header countdown terisi H-39', els.headerCountdown.textContent.includes('H-39'));
check('Stat menu terisi hitung mundur', els.studyPlanMenuStat.textContent.includes('H-39'));

// Navigasi keluar dari halaman rencana
SP.startQuiz('TWK');
check('Mulai kuis menyembunyikan halaman rencana', els.studyPlanPage.classList.contains('hidden'));
SP.openStudyPlan();
SP.openAnalytics();
check('Buka analitik menyembunyikan halaman rencana', els.studyPlanPage.classList.contains('hidden') && !els.analyticsPage.classList.contains('hidden'));
SP.openStudyPlan();
SP.goToMenu();
check('Kembali ke menu menyembunyikan halaman rencana', els.studyPlanPage.classList.contains('hidden') && !els.menuPage.classList.contains('hidden'));

// Empty state tanpa data IRT
localStorage.removeItem('cpns_irt_v1');
SP.openStudyPlan();
const emptyHtml = els.studyPlanContent.innerHTML;
check('Tanpa data IRT menampilkan empty state rencana', emptyHtml.includes('Rencana Harian Menunggu Data IRT') && emptyHtml.includes('Belum ada riwayat latihan TWK/TIU/TKP'));
check('Empty state tetap menampilkan hitung mundur & jadwal resmi', emptyHtml.includes('Menuju Pelaksanaan SKD') && emptyHtml.includes('27 Tahapan'));
check('Empty state menyediakan CTA latihan', emptyHtml.includes('Mulai Simulasi SKD') && emptyHtml.includes('Buka Analitik IRT'));

// Aksi tombol tugas
let clickedAksi = '';
const fakeBtn = {
  getAttribute(k) {
    if (k === 'data-aksi') return clickedAksi;
    if (k === 'data-cat') return 'TWK';
    if (k === 'data-sub') return 'Integritas';
    return null;
  }
};
SP.openStudyPlan();
clickedAksi = 'analitik';
SP.mulaiTugasRencana(fakeBtn);
check('Tombol review membuka halaman analitik', !els.analyticsPage.classList.contains('hidden') && els.studyPlanPage.classList.contains('hidden'));
SP.openStudyPlan();
clickedAksi = 'drill';
SP.mulaiTugasRencana(fakeBtn);
check('Tombol drill memulai kuis sub-kategori', !els.quizPage.classList.contains('hidden') && els.studyPlanPage.classList.contains('hidden'));

console.log(`\n=== SELESAI: ${fail} kegagalan ===`);
process.exit(fail ? 1 : 0);
