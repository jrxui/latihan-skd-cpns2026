# -*- coding: utf-8 -*-
"""Validator terpadu: jalankan validate.js + seluruh tes di folder tests/."""
import os, re, subprocess, sys

BASE = os.path.dirname(os.path.abspath(__file__))
TESTS = os.path.join(BASE, 'tests')

def run(cmd, cwd=BASE):
    print('=' * 70)
    print('>', ' '.join(cmd))
    p = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, encoding='utf-8', errors='replace')
    out = (p.stdout or '') + (p.stderr or '')
    print(out.strip())
    if p.returncode != 0:
        print('✗ GAGAL:', os.path.basename(cmd[-1]))
    return p.returncode == 0

ok = True

# 1. Sintaks JS
html = open(os.path.join(BASE, 'index.html'), encoding='utf-8').read()
m = re.search(r'<script>(.*?)</script>', html, re.DOTALL)
if not m:
    print('✗ Tag <script> tidak ditemukan'); sys.exit(1)
tmp = os.path.join(os.environ.get('TEMP', '.'), 'cpns_check_syntax.js')
open(tmp, 'w', encoding='utf-8').write(m.group(1))
print('=' * 70)
if run(['node', '--check', tmp]):
    print('✓ JS SYNTAX: VALID')
else:
    ok = False

# 2. Validator utama
if not run(['node', 'validate.js']):
    ok = False

# 3. Semua tes regresi
if os.path.isdir(TESTS):
    files = sorted(f for f in os.listdir(TESTS) if f.endswith('.js'))
    for f in files:
        if not run(['node', os.path.join(TESTS, f)]):
            ok = False
else:
    print('⚠️ Folder tests/ tidak ditemukan')

print('=' * 70)
print('=== VALIDASI', 'BERHASIL ✓' if ok else 'GAGAL ✗', '===')
sys.exit(0 if ok else 1)
