#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Audit kesiapan soal terhadap kisi-kisi resmi Menpan RB 674/2026.
Mengekstrak semua soal dari index.html dan memetakan ke sub-kategori kisi-kisi.
"""
import re
import json

FILE = r'C:\Users\astut\OneDrive\Documents\Default Project\latihan-skd-cpns2026\index.html'

# KISI-KISI RESMI Menpan RB 674/2026 (Bagian F.1 - Materi SKD)
KISIKISI = {
    "TWK": {
        "nama": "Tes Wawasan Kebangsaan",
        "sub": ["Nasionalisme", "Integritas", "Bela Negara", "Empat Konsensus Kebangsaan", "Bahasa Indonesia"],
        "target_soal": 30, "bobot": "benar=5, salah=0", "max": 150, "NAB": 65
    },
    "TIU": {
        "nama": "Tes Intelegensia Umum",
        "sub": ["Silogisme", "Penalaran Induktif", "Analitis", "Berhitung", "Deret Angka",
                "Perbandingan Kuantitatif", "Soal Cerita", "Serial", "Analogi", "Penalaran Matriks"],
        "target_soal": 35, "bobot": "benar=5, salah=0", "max": 175, "NAB": 80
    },
    "TKP": {
        "nama": "Tes Karakteristik Pribadi",
        "sub": ["Pelayanan Publik", "Jejaring Kerja", "Sosial Budaya", "Adaptasi TIK",
                "Profesionalisme", "Anti Radikalisme"],
        "target_soal": 45, "bobot": "benar=1-5, salah=0", "max": 225, "NAB": 166
    }
}

def extract_questions(html):
    """Ekstrak semua objek soal dari questionBank."""
    questions = []
    # Cari setiap blok soal yang dimulai dengan { category:
    pattern = re.compile(
        r'\{\s*category:\s*"(\w+)",\s*subCategory:\s*"([^"]+)",\s*question:\s*"((?:[^"\\]|\\.)*)"',
        re.DOTALL
    )
    for m in pattern.finditer(html):
        questions.append({
            "category": m.group(1),
            "subCategory": m.group(2),
            "question": m.group(3)[:80].replace("\\n", " ")
        })
    return questions

def main():
    with open(FILE, 'r', encoding='utf-8') as f:
        html = f.read()

    questions = extract_questions(html)

    print("=" * 70)
    print("AUDIT SOAL vs KISI-KISI RESMI MENPAN RB 674/2026")
    print("=" * 70)
    print(f"\nTotal soal terdeteksi: {len(questions)}\n")

    # Hitung per kategori & sub-kategori
    from collections import Counter, defaultdict
    cat_count = Counter(q["category"] for q in questions)
    sub_count = defaultdict(list)
    for q in questions:
        sub_count[(q["category"], q["subCategory"])].append(q)

    # Pemetaan kategori aplikasi -> kisi-kisi resmi
    # FIGURAL di aplikasi = bagian dari TIU (kemampuan figural)
    print("-" * 70)
    print("REKAP PER KATEGORI APLIKASI")
    print("-" * 70)
    for cat, cnt in sorted(cat_count.items()):
        print(f"  {cat:10s}: {cnt} soal")

    print("\n" + "-" * 70)
    print("REKAP PER SUB-KATEGORI (pemetaan ke kisi-kisi)")
    print("-" * 70)

    # Gabungkan FIGURAL ke TIU untuk perbandingan dengan kisi-kisi
    tiu_subs = {}
    for (cat, sub), qs in sub_count.items():
        if cat == "FIGURAL":
            tiu_subs[sub] = len(qs)
        elif cat == "TIU":
            tiu_subs[sub] = tiu_subs.get(sub, 0) + len(qs)

    print("\n[TKP - Tes Karakteristik Pribadi]")
    for sub in KISIKISI["TKP"]["sub"]:
        found = len(sub_count.get(("TKP", sub), []))
        status = "OK" if found > 0 else "MISSING"
        print(f"  {sub:35s}: {found} soal  [{status}]")

    print("\n[TWK - Tes Wawasan Kebangsaan]")
    for sub in KISIKISI["TWK"]["sub"]:
        found = len(sub_count.get(("TWK", sub), []))
        status = "OK" if found > 0 else "MISSING"
        print(f"  {sub:35s}: {found} soal  [{status}]")

    print("\n[TIU - Tes Intelegensia Umum] (verbal + numerik + figural)")
    for sub in KISIKISI["TIU"]["sub"]:
        found = tiu_subs.get(sub, 0)
        status = "OK" if found > 0 else "MISSING"
        print(f"  {sub:35s}: {found} soal  [{status}]")

    # Cek sub-kategori aplikasi yang TIDAK ada di kisi-kisi
    print("\n" + "-" * 70)
    print("CEK SUB-KATEGORI APLIKASI YANG TIDAK ADA DI KISI-KISI")
    print("-" * 70)
    all_valid_subs = set(KISIKISI["TWK"]["sub"] + KISIKISI["TIU"]["sub"] + KISIKISI["TKP"]["sub"])
    orphan = []
    for (cat, sub), qs in sub_count.items():
        if sub not in all_valid_subs:
            orphan.append((cat, sub, len(qs)))
    if orphan:
        for cat, sub, cnt in orphan:
            print(f"  [ORPHAN] {cat} / {sub}: {cnt} soal  <-- TIDAK ADA DI KISI-KISI")
    else:
        print("  Tidak ada sub-kategori yatim. Semua sesuai kisi-kisi.")

    print("\n" + "=" * 70)
    print("DAFTAR LENGKAP SOAL")
    print("=" * 70)
    for i, q in enumerate(questions, 1):
        print(f"{i:2d}. [{q['category']:7s} | {q['subCategory']:28s}] {q['question']}...")

if __name__ == "__main__":
    main()