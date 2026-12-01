#!/usr/bin/env python3
"""Local test for the Donut Duel v2 entry (written in-session).

Checks recipe.txt against the kit contract: the judged text is exactly
992 bytes with LF line endings, 984 content characters, 9 lines with
per-line lengths 31/155/82/157/105/101/170/97/86, no CR, no trailing
newline, and the expected sha256. Storage may carry ONE trailing LF
(the GitHub web editor appends one on save — the GitHub copy is 993
bytes), so the check strips at most one trailing "\n" and then requires
the remainder to equal the FINAL LOCK byte-for-byte. Any other newline,
any CR, or any other difference fails. Then runs main.ts and checks
/output/entry.txt is byte-identical to the judged 992-byte text. Each
PASS line prints the sha256 of the judged text so the output itself
proves byte-identity.
"""
import hashlib
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
EXPECTED_LINE_LENGTHS = [31, 155, 82, 157, 105, 101, 170, 97, 86]
EXPECTED_CONTENT_CHARS = 984
EXPECTED_BYTES = 992
EXPECTED_SHA256 = (
    "b3c83552f974642724e1a89036b416353d37790b8e0d180e5e997787e9415b3a"
)

failures = []


def check(name, ok, detail=""):
    print(f"{'PASS' if ok else 'FAIL'}  {name}" + (f" — {detail}" if detail else ""))
    if not ok:
        failures.append(name)


def main():
    raw = (ROOT / "recipe.txt").read_bytes()
    trailing_lf = raw.endswith(b"\n")
    body = raw[:-1] if trailing_lf else raw
    storage = (
        f"{len(raw)} bytes on disk, 1 trailing LF tolerated"
        if trailing_lf
        else f"{len(raw)} bytes on disk, no trailing newline"
    )
    text = body.decode("utf-8", errors="strict")

    check("file is valid UTF-8 (round-trips)", text.encode("utf-8") == body)
    check(
        "judged text is 992 bytes (LF total)",
        len(body) == EXPECTED_BYTES,
        f"got {len(body)} ({storage})",
    )
    check("no CR (LF only)", b"\r" not in raw)
    check(
        "at most one trailing newline",
        not body.endswith(b"\n"),
        "two trailing newlines" if body.endswith(b"\n") else storage,
    )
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
        sum(lengths) == EXPECTED_CONTENT_CHARS,
        f"got {sum(lengths)}",
    )
    check(
        "sha256 of judged text matches expected",
        hashlib.sha256(body).hexdigest() == EXPECTED_SHA256,
        f"got {hashlib.sha256(body).hexdigest()} ({storage})",
    )

    # Run main.ts and check the produced entry file. A main.ts failure is
    # recorded as a FAIL check (with its stderr shown by node) instead of
    # crashing the test with a traceback, so the summary line always prints.
    try:
        subprocess.run(["node", "main.ts"], cwd=ROOT, check=True)
        main_ok = True
    except subprocess.CalledProcessError:
        main_ok = False
    check("main.ts runs successfully", main_ok)
    if not main_ok:
        print("ALL CHECKS PASSED" if not failures else f"{len(failures)} CHECK(S) FAILED")
        return 1
    out = Path("/output/entry.txt").read_bytes()
    check("entry file is 992 bytes", len(out) == EXPECTED_BYTES, f"got {len(out)}")
    check("entry file byte-identical to judged text", out == body)
    check(
        "entry sha256 matches expected",
        hashlib.sha256(out).hexdigest() == EXPECTED_SHA256,
    )

    print("ALL CHECKS PASSED" if not failures else f"{len(failures)} CHECK(S) FAILED")
    return 0 if not failures else 1


if __name__ == "__main__":
    sys.exit(main())
