# -*- coding: utf-8 -*-
"""Auto-sync GitHub: pantau perubahan file di folder ini, lalu commit & push otomatis.

Dijalankan background via sync-github-bg.bat atau Task Scheduler (onlogon).
Log: sync-log.txt (tidak ikut di-commit).
Tanpa dependensi eksternal — hanya pustaka standar Python.
"""
import os
import subprocess
import time
from datetime import datetime

FOLDER = os.path.dirname(os.path.abspath(__file__))
LOG = os.path.join(FOLDER, "sync-log.txt")
GIT = r"C:\Program Files\Git\cmd\git.exe"
INTERVAL = 10          # detik: jeda polling
DEBOUNCE = 3           # detik: jeda stabilisasi tulis (termasuk OneDrive)
IGNORE_DIRS = {".git", "__pycache__"}
IGNORE_FILES = {"sync-log.txt", ".sync.lock"}
LOCK = os.path.join(FOLDER, ".sync.lock")


def log(msg):
    line = f"[{datetime.now():%Y-%m-%d %H:%M:%S}] {msg}"
    try:
        with open(LOG, "a", encoding="utf-8") as f:
            f.write(line + "\n")
    except OSError:
        pass


def git(*args):
    try:
        exe = GIT if os.path.exists(GIT) else "git"
        r = subprocess.run([exe] + list(args), cwd=FOLDER,
                           capture_output=True, text=True, timeout=180)
        return r.returncode, (r.stdout or "") + (r.stderr or "")
    except FileNotFoundError:
        return 127, "git.exe tidak ditemukan"
    except subprocess.TimeoutExpired:
        return 124, "timeout"


def snapshot():
    """Keadaan file: path -> (mtime_ns, ukuran). Murah dipanggil tiap detik."""
    state = {}
    for root, dirs, files in os.walk(FOLDER):
        dirs[:] = [d for d in dirs if d not in IGNORE_DIRS]
        for f in files:
            if f in IGNORE_FILES:
                continue
            p = os.path.join(root, f)
            try:
                st = os.stat(p)
                state[p] = (st.st_mtime_ns, st.st_size)
            except OSError:
                pass
    return state


def has_remote():
    rc, _ = git("remote", "get-url", "origin")
    return rc == 0


def sync_once():
    rc, out = git("add", "-A")
    if rc != 0:
        log(f"GAGAL git add: {out.strip()[:200]}")
        return
    msg = f"auto-update {datetime.now():%Y-%m-%d %H:%M:%S}"
    rc, out = git("commit", "-m", msg)
    if rc != 0:
        if "nothing to commit" in out.lower():
            return
        log(f"GAGAL git commit: {out.strip()[:300]}")
        return
    if not has_remote():
        log("COMMIT lokal OK - remote 'origin' belum diset; push dilewati.")
        return
    rc, out = git("push", "origin", "HEAD")
    if rc == 0:
        log(f"PUSH OK: {msg}")
    else:
        log(f"GAGAL push: {out.strip()[:300]}")


def wait_stable():
    """Tunggu sampai dua snapshot berturut-turut identik (tulis selesai)."""
    stable = None
    for _ in range(10):           # maksimum ~30 detik
        time.sleep(DEBOUNCE)
        now = snapshot()
        if now == stable:
            break
        stable = now
    return stable if stable is not None else snapshot()


def already_running():
    """Anti-duplikat: cek instance watcher lain masih hidup via lockfile+PID."""
    if not os.path.exists(LOCK):
        return False
    try:
        with open(LOCK, encoding="utf-8") as f:
            pid = int(f.read().strip())
    except (ValueError, OSError):
        return False
    try:
        r = subprocess.run(["tasklist", "/FI", f"PID eq {pid}"],
                           capture_output=True, text=True, timeout=15)
        return str(pid) in (r.stdout or "")
    except (OSError, subprocess.TimeoutExpired):
        return False


def main():
    if already_running():
        return                    # instance lain sudah jalan
    try:
        with open(LOCK, "w", encoding="utf-8") as f:
            f.write(str(os.getpid()))
    except OSError:
        pass
    log("Watcher auto-sync mulai.")
    prev = snapshot()
    try:
        while True:
            time.sleep(INTERVAL)
            cur = snapshot()
            if cur == prev:
                continue
            stable = wait_stable()
            if stable == prev:
                continue          # perubahan sudah balik semula
            prev = stable
            sync_once()
    finally:
        try:
            os.remove(LOCK)
        except OSError:
            pass


if __name__ == "__main__":
    main()
