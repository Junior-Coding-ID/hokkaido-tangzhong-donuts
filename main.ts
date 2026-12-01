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

// Validates the recipe buffer end to end and returns its decoded text.
// Throws on the first mismatch so a bad recipe can never reach /output.
function validateRecipe(buf: Buffer): string {
  // Line endings first: CRLF would be 1000 bytes (at the kit limit) and
  // must never be written, so any CR is a hard failure, not a fix-up.
  if (buf.includes(0x0d)) {
    throw new Error("recipe must use LF line endings only (no CR byte)");
  }
  if (buf.length !== EXPECTED_BYTES) {
    throw new Error(`recipe must be ${EXPECTED_BYTES} bytes LF, got ${buf.length}`);
  }
  const text = buf.toString("utf8");
  if (text.endsWith("\n")) {
    throw new Error("recipe must not end with a trailing newline");
  }
  const contentChars = checkLineLengths(text.split("\n"));
  if (contentChars !== EXPECTED_CONTENT_CHARS) {
    throw new Error(
      `recipe content must be ${EXPECTED_CONTENT_CHARS} chars, got ${contentChars}`,
    );
  }
  const sha = createHash("sha256").update(buf).digest("hex");
  if (sha !== EXPECTED_SHA256) {
    throw new Error(`recipe sha256 mismatch: got ${sha}`);
  }
  return text;
}

function main(): void {
  const buf = readFileSync(RECIPE_PATH);
  const text = validateRecipe(buf);
  const lineCount = text.split("\n").length;
  const sha = createHash("sha256").update(buf).digest("hex");

  mkdirSync(OUTPUT_DIR, { recursive: true });
  // Write the recipe exactly, with no trailing newline, so the file is
  // byte-identical to the judged recipe (992 bytes LF).
  writeFileSync(OUTPUT_FILE, buf);
  // Verification summary: the log must show which exact recipe was
  // written, so a later read-back can be matched against the FINAL LOCK.
  console.log(
    `wrote ${buf.length} bytes (${lineCount} lines, ${EXPECTED_CONTENT_CHARS} content chars, sha256 ${sha.slice(0, 12)}…) to ${OUTPUT_FILE}`,
  );
}

main();
