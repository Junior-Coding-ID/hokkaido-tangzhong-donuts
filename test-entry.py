#!/usr/bin/env python3
"""Local test for the Donut Duel v2 entry (written in-session).

Checks recipe.txt against the kit contract: exactly 992 bytes with LF
line endings, 984 content characters, 9 lines with per-line lengths
31/155/82/157/105/101/170/97/86, no CR, no trailing newline, and the
expected sha256. Then runs main.ts and checks /output/entry.txt is
byte-identical to recipe.txt.
"""
import hashlib
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
EXPECTED_LINE_LENGTHS = [31, 155, 82, 157, 105, 101, 170, 97, 86]
EXPECTED_SHA256 = (
    "b3c83552f974642724e1a89036b416353d37790b8e0d180e5e997787e9415b3a"
)

failures = []


def check(name, ok, detail=""):
    print(f"{'PASS' if ok else 'FAIL'}  {name}" + (f" — {detail}" if detail else ""))
    if not ok:
        failures.append(name)


def main():
    buf = (ROOT / "recipe.txt").read_bytes()
    text = buf.decode("utf-8")

    check("file is valid UTF-8 (round-trips)", text.encode("utf-8") == buf)
    check("file is 992 bytes (LF total)", len(buf) == 992, f"got {len(buf)}")
    check("no CR (LF only)", b"\r" not in buf)
    check("no trailing newline", not text.endswith("\n"))
    lines = text.split("\n")
    check("file has 9 lines", len(lines) == 9, f"got {len(lines)}")
    lengths = [len(line) for line in lines]
    check(
        "per-line lengths are 31/155/82/157/105/101/170/97/86",
        lengths == EXPECTED_LINE_LENGTHS,
        f"got {lengths}",
    )
    check(
        "content characters total 984",
        sum(lengths) == 984,
        f"got {sum(lengths)}",
    )
    check(
        "sha256 matches expected",
        hashlib.sha256(buf).hexdigest() == EXPECTED_SHA256,
        f"got {hashlib.sha256(buf).hexdigest()}",
    )

    # Run main.ts and check the produced entry file.
    subprocess.run(["node", "main.ts"], cwd=ROOT, check=True)
    out = Path("/output/entry.txt").read_bytes()
    check("entry file is 992 bytes", len(out) == 992, f"got {len(out)}")
    check("entry file byte-identical to recipe.txt", out == buf)
    check(
        "entry sha256 matches expected",
        hashlib.sha256(out).hexdigest() == EXPECTED_SHA256,
    )

    print("ALL CHECKS PASSED" if not failures else f"{len(failures)} CHECK(S) FAILED")
    return 0 if not failures else 1


if __name__ == "__main__":
    sys.exit(main())
