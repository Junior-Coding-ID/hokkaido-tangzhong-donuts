// hokkaido-tangzhong-donuts — make.fun "Donut Duel: The 1 kg High-Protein"
// Entrypoint: writes the v2 recipe (Sponge Apple & Blueberry Donuts, 9 lines,
// 992 bytes LF) byte-identical to /output/entry.txt, with no trailing newline.
//
// Contract (kit RULES.txt): /output/entry.txt must be UTF-8 text of at most
// 1000 characters, exactly the submitted recipe, one entry per file.
// This file is written fresh in-session for v2; it reads recipe.txt from
// the same directory and validates it before writing.
//
// Why a sponge: the recipe pre-ferments 300g flour + 180g milk + 3g yeast
// for 60-90 minutes before the main mix. That sponge is what develops the
// flavour and dough strength, so the entrypoint treats the sponge line as
// load-bearing — any drift in the recipe text (even one character) fails
// validation and nothing is written.
//
// Storage note (fix2): the GitHub web editor always appends ONE trailing
// newline on save, so the GitHub copy of recipe.txt is 993 bytes while the
// local file is 992 bytes. The judged recipe is the same 992-character
// text in both. This entrypoint therefore strips AT MOST ONE trailing LF
// before validating, and writes exactly the stripped 992 bytes. Two
// trailing newlines, any CR, or any other difference is still a hard
// failure — the tolerance is for the editor's single LF only.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const RECIPE_PATH = fileURLToPath(new URL("./recipe.txt", import.meta.url));
const OUTPUT_DIR = "/output";
const OUTPUT_FILE = `${OUTPUT_DIR}/entry.txt`;

// Per-line character counts of the v2 FINAL LOCK, verified by the parent.
const EXPECTED_LINE_LENGTHS = [31, 155, 82, 157, 105, 101, 170, 97, 86];
const EXPECTED_CONTENT_CHARS = 984; // sum of EXPECTED_LINE_LENGTHS
const EXPECTED_BYTES = 992; // 984 content chars + 8 LF separators
const EXPECTED_SHA256 =
  "b3c83552f974642724e1a89036b416353d37790b8e0d180e5e997787e9415b3a";

// Strips at most one trailing LF (0x0a) from the stored buffer and reports
// whether one was stripped, so the caller can log the storage status.
// Throws if a second trailing LF remains — that is two newlines, not the
// editor's single one — or if any CR byte is present anywhere.
function stripSingleTrailingLF(buf: Buffer): {
  body: Buffer;
  trailingLF: boolean;
} {
  if (buf.includes(0x0d)) {
    throw new Error("recipe must use LF line endings only (no CR byte)");
  }
  let body = buf;
  let trailingLF = false;
  if (body.length > 0 && body[body.length - 1] === 0x0a) {
    body = body.subarray(0, body.length - 1);
    trailingLF = true;
  }
  if (body.length > 0 && body[body.length - 1] === 0x0a) {
    throw new Error(
      "recipe must not end with two trailing newlines (at most one tolerated)",
    );
  }
  return { body, trailingLF };
}

// Checks the 9-line shape of the decoded recipe and returns the total
// content characters (984). Kept separate from the byte/hash checks so a
// line-shape drift is reported on its own, before any hash comparison.
function checkLineLengths(lines: string[]): number {
  if (lines.length !== EXPECTED_LINE_LENGTHS.length) {
    throw new Error(
      `recipe must have ${EXPECTED_LINE_LENGTHS.length} lines, got ${lines.length}`,
    );
  }
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].length !== EXPECTED_LINE_LENGTHS[i]) {
      throw new Error(
        `line ${i + 1} must be ${EXPECTED_LINE_LENGTHS[i]} chars, got ${lines[i].length}`,
      );
    }
  }
  return lines.reduce((sum, line) => sum + line.length, 0);
}

// Validates the judged recipe text end to end and returns it with its
// sha256, so the caller never hashes the same buffer twice.
// The input must already be the stripped 992-byte body: any trailing
// newline, CR, or length drift is a hard failure here, never a fix-up.
// Throws on the first mismatch so a bad recipe can never reach /output.
function validateRecipe(body: Buffer): { text: string; sha: string } {
  if (body.length !== EXPECTED_BYTES) {
    throw new Error(
      `recipe must be ${EXPECTED_BYTES} bytes LF, got ${body.length}`,
    );
  }
  const text = body.toString("utf8");
  if (text.endsWith("\n")) {
    throw new Error("recipe must not end with a trailing newline");
  }
  const contentChars = checkLineLengths(text.split("\n"));
  if (contentChars !== EXPECTED_CONTENT_CHARS) {
    throw new Error(
      `recipe content must be ${EXPECTED_CONTENT_CHARS} chars, got ${contentChars}`,
    );
  }
  const sha = createHash("sha256").update(body).digest("hex");
  if (sha !== EXPECTED_SHA256) {
    throw new Error(`recipe sha256 mismatch: got ${sha}`);
  }
  return { text, sha };
}

function main(): void {
  const stored = readFileSync(RECIPE_PATH);
  const { body, trailingLF } = stripSingleTrailingLF(stored);
  const { text, sha } = validateRecipe(body);
  const lineCount = text.split("\n").length;

  mkdirSync(OUTPUT_DIR, { recursive: true });
  // Write the judged recipe exactly, with no trailing newline, so the
  // file is byte-identical to the judged recipe (992 bytes LF).
  writeFileSync(OUTPUT_FILE, body);
  // Verification summary, on two lines so each fact is greppable on its
  // own: first what was written, then the storage status of the source
  // file (the editor's single trailing LF, if present, is tolerated and
  // reported here — never silently swallowed).
  console.log(
    `wrote ${body.length} bytes (${lineCount} lines, ${EXPECTED_CONTENT_CHARS} content chars, sha256 ${sha.slice(0, 12)}…) to ${OUTPUT_FILE}`,
  );
  const storage = trailingLF
    ? `${stored.length} bytes on disk, 1 trailing LF tolerated`
    : `${stored.length} bytes on disk, no trailing newline`;
  console.log(`storage: ${storage} — judged text is the ${body.length}-byte strip`);
}

main();
