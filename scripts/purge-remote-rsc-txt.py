#!/usr/bin/env python3
"""Delete Next.js RSC *.txt flight dumps from Hostinger FTP (keep robots.txt).

Uses NLST of known directories instead of a full recursive LIST walk (too slow on shared hosting).
"""
from __future__ import annotations

import ftplib
import os
import sys

HOTSPOT_DIRS = [
    "",
    "workspace",
    "workspace/apps",
    "workspace/settings",
    "workspace/knowledge",
    "workspace/workflows",
    "workspace/trust",
    "workspace/store",
    "workspace/marketplace",
    "docs",
    "docs/solutions",
    "docs/technology",
    "platform",
    "industries",
]


def nlst_txt(ftp: ftplib.FTP, directory: str) -> list[str]:
    try:
        if directory:
            names = ftp.nlst(directory)
        else:
            names = ftp.nlst()
    except ftplib.error_perm:
        return []
    except ftplib.error_temp:
        return []
    out: list[str] = []
    for name in names:
        base = name.rsplit("/", 1)[-1]
        if base.endswith(".txt") and base != "robots.txt":
            out.append(name if "/" in name or not directory else f"{directory}/{base}")
    return out


def main() -> int:
    host = os.environ["FTP_HOST"]
    user = os.environ["FTP_USER"]
    password = os.environ["FTP_PASS"]
    remote = os.environ.get("FTP_REMOTE_DIR", "/")
    ftp = ftplib.FTP()
    ftp.connect(host, 21, timeout=45)
    ftp.login(user, password)
    if remote and remote not in ("/", ""):
        ftp.cwd(remote)

    removed = 0
    seen: set[str] = set()
    for d in HOTSPOT_DIRS:
        for path in nlst_txt(ftp, d):
            if path in seen:
                continue
            seen.add(path)
            try:
                ftp.delete(path)
                print(f"deleted {path}")
                removed += 1
            except ftplib.error_perm as exc:
                # try basename under dir
                base = path.rsplit("/", 1)[-1]
                alt = f"{d}/{base}" if d else base
                if alt != path:
                    try:
                        ftp.delete(alt)
                        print(f"deleted {alt}")
                        removed += 1
                        continue
                    except ftplib.error_perm:
                        pass
                print(f"skip {path}: {exc}", file=sys.stderr)

    ftp.quit()
    print(f"purged {removed} .txt files")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
