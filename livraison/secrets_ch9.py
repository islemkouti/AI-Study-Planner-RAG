"""Motifs du Lab CH9. Sortie limitée à des compteurs, sans valeurs ni extraits."""
from pathlib import Path
import subprocess
import argparse
import re

CLES = re.compile(r'gsk_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_\-]{30,}|sk-[A-Za-z0-9_\-]{20,}'
                  r'|hf_[A-Za-z0-9]{30,}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}')
AFFECTATION = re.compile(r"""[A-Z]+_(?:API_)?(?:KEY|TOKEN)\s*[:=]\s*["']?([A-Za-z0-9_\-\.]{16,})""")
EXCLUS = [':(exclude)rag_backend/evaluation/**',':(exclude)**/TEST/**',':(exclude)**/test.json']


def trouver_secrets(texte):
    positions = [(m.start(i),m[i]) for pattern,i in ((CLES,0),(AFFECTATION,1))
                 for m in pattern.finditer(texte)]
    return list(dict.fromkeys(f"{v[:4]}…({len(v)} caractères)" for _,v in sorted(positions)))


def git(*args):
    return subprocess.check_output(['git',*args,'--','.',*EXCLUS])


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--courant',action='store_true')
    args=parser.parse_args()
    chemins = git('ls-files','-co','--exclude-standard','-z').decode().split('\0')
    signaux = 0
    for nom in chemins:
        if not nom:
            continue
        p=Path(nom)
        if not p.is_file() or p.is_symlink():
            continue
        raw=p.read_bytes()
        if b'\0' not in raw[:8192] and not raw.startswith(b'%PDF'):
            signaux+=len(trouver_secrets(raw.decode('utf8','replace')))
    if args.courant:
        print(f"CH9 : fichiers courants = {signaux} signaux.")
        return int(bool(signaux))
    historique=git('log','--all','--no-ext-diff','--no-textconv','-p','--format=%B').decode('utf8','replace')
    anciens=len(trouver_secrets(historique))
    print(f"CH9 : fichiers courants = {signaux} signaux, historique = {anciens} signaux.")
    return int(bool(signaux or anciens))


if __name__ == '__main__':
    raise SystemExit(main())
