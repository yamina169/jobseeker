# admin_panel/utils_csv.py
import os
import json
import time
from pathlib import Path
from collections import deque
import pandas as pd
from django.conf import settings

BASE_DIR = Path(settings.BASE_DIR)
OUTPUT_FILE = BASE_DIR / "data" / "offres_unifiees.csv"
INDEX_FILE = BASE_DIR / "data" / "offres_unifiees.index.json"
LOCK_FILE = BASE_DIR / "data" / "offres_unifiees.lock"

UNIFIED_COLUMNS = [
    "job_id",
    "source",
    "title",
    "company",
    "region",
    "sector",
    "short_description",
    "full_description",
    "education",
    "experience",
    "contract",
    "skills",
    "salary",
    "date",
    "url"
]

def ensure_dirs():
    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)

def acquire_lock(timeout=30):
    ensure_dirs()
    start = time.time()
    while True:
        try:
            fd = os.open(str(LOCK_FILE), os.O_CREAT | os.O_EXCL | os.O_WRONLY)
            os.write(fd, str(os.getpid()).encode())
            os.close(fd)
            return
        except FileExistsError:
            if time.time() - start > timeout:
                raise TimeoutError("Impossible d'acquérir le lock (timeout).")
            time.sleep(0.05)

def release_lock():
    try:
        if LOCK_FILE.exists():
            LOCK_FILE.unlink()
    except Exception:
        pass

def load_index():
    ensure_dirs()
    if not INDEX_FILE.exists():
        return {"count": 0, "urls": {}}
    with open(INDEX_FILE, "r", encoding="utf-8") as f:
        return json.load(f)

def save_index(index):
    with open(INDEX_FILE, "w", encoding="utf-8") as f:
        json.dump(index, f, ensure_ascii=False)

def read_all_jobs():
    """Retourne la liste des dicts (tout le CSV)."""
    ensure_dirs()
    if not OUTPUT_FILE.exists():
        return []
    df = pd.read_csv(OUTPUT_FILE, dtype=str, encoding='utf-8-sig')
    # Normaliser: remplacer NaN par None
    rows = df.fillna('').to_dict(orient='records')
    # Convert job_id to int si possible
    for r in rows:
        try:
            r['job_id'] = int(r.get('job_id')) if r.get('job_id') else None
        except:
            pass
    return rows

def append_jobs(records, source="admin"):
    """
    records: list[dict] (les clés doivent correspondre aux colonnes UNIFIED_COLUMNS sans job_id)
    Retourne: {'added': x, 'skipped': y, 'total': z}
    """
    ensure_dirs()
    if not records:
        return {"added": 0, "skipped": 0, "total": load_index().get("count", 0)}

    acquire_lock()
    try:
        index = load_index()
        existing_urls = set(index.get("urls", {}).keys())

        # filter duplicates by url
        new_recs = [r for r in records if r.get("url") and r.get("url") not in existing_urls]
        skipped = len(records) - len(new_recs)

        normalized = []
        for rec in new_recs:
            r = {c: "" for c in UNIFIED_COLUMNS}
            r.update(rec)
            r["source"] = rec.get("source", source)
            normalized.append(r)

        new_df = pd.DataFrame(normalized, columns=UNIFIED_COLUMNS)

        current_count = index.get("count", 0)
        if not OUTPUT_FILE.exists():
            new_df = new_df.reset_index(drop=True)
            new_df.index = new_df.index + 1
            new_df["job_id"] = new_df.index.astype(int)
            new_df.to_csv(OUTPUT_FILE, index=False, encoding="utf-8-sig")
            index["count"] = len(new_df)
            for _, row in new_df.iterrows():
                index.setdefault("urls", {})[row["url"]] = int(row["job_id"])
            save_index(index)
            return {"added": len(new_df), "skipped": skipped, "total": index["count"]}

        # append
        start_id = current_count + 1
        new_df = new_df.reset_index(drop=True)
        new_df.index = new_df.index + start_id
        new_df["job_id"] = new_df.index.astype(int)
        new_df.to_csv(OUTPUT_FILE, mode="a", index=False, header=False, encoding="utf-8-sig")
        for _, row in new_df.iterrows():
            index.setdefault("urls", {})[row["url"]] = int(row["job_id"])
        index["count"] = current_count + len(new_df)
        save_index(index)
        return {"added": len(new_df), "skipped": skipped, "total": index["count"]}
    finally:
        release_lock()

def update_job(job_id, new_data):
    """Met à jour une ligne existante par job_id. Retourne True si ok."""
    ensure_dirs()
    if not OUTPUT_FILE.exists():
        return False
    acquire_lock()
    try:
        df = pd.read_csv(OUTPUT_FILE, dtype=str, encoding='utf-8-sig')
        if 'job_id' not in df.columns:
            return False
        # trouver ligne
        mask = df['job_id'].astype(str) == str(job_id)
        if not mask.any():
            return False
        for key, val in new_data.items():
            if key in df.columns:
                df.loc[mask, key] = val
        # sauvegarder atomiquement
        tmp = OUTPUT_FILE.with_suffix(".tmp.csv")
        df.to_csv(tmp, index=False, encoding="utf-8-sig")
        tmp.replace(OUTPUT_FILE)
        # rebuild index
        rebuild_index_from_csv()
        return True
    finally:
        release_lock()

def delete_job(job_id):
    """Supprime une ligne par job_id. Retourne True si supprimé."""
    ensure_dirs()
    if not OUTPUT_FILE.exists():
        return False
    acquire_lock()
    try:
        df = pd.read_csv(OUTPUT_FILE, dtype=str, encoding='utf-8-sig')
        if 'job_id' not in df.columns:
            return False
        original_len = len(df)
        df = df[df['job_id'].astype(str) != str(job_id)]
        if len(df) == original_len:
            return False
        # reassign job_id 1..n
        df = df.reset_index(drop=True)
        df.index = df.index + 1
        df['job_id'] = df.index.astype(int)
        tmp = OUTPUT_FILE.with_suffix(".tmp.csv")
        df.to_csv(tmp, index=False, encoding="utf-8-sig")
        tmp.replace(OUTPUT_FILE)
        rebuild_index_from_csv()
        return True
    finally:
        release_lock()

def rebuild_index_from_csv():
    """Reconstruit INDEX_FILE depuis le CSV."""
    ensure_dirs()
    if not OUTPUT_FILE.exists():
        save_index({"count": 0, "urls": {}})
        return
    df = pd.read_csv(OUTPUT_FILE, dtype=str, encoding='utf-8-sig')
    index = {"count": len(df), "urls": {}}
    if 'url' in df.columns and 'job_id' in df.columns:
        for _, row in df.iterrows():
            index["urls"][str(row['url'])] = int(row['job_id']) if row['job_id'] else None
    save_index(index)
