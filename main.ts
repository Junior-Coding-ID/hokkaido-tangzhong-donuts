// Donut Duel entry — Hokkaido Tangzhong Donuts (30 rings).
// One complete recipe for 1 kg of high-protein flour: exact amounts of
// flour, yeast, sugar, eggs, milk, butter and salt, kneading / proofing /
// frying steps with times and temperatures, two glazes, three tips.
// Writes the locked recipe byte-identical to /output/entry.txt:
// 9 lines, 992 characters, 999 UTF-8 bytes, no trailing newline.
import { mkdirSync, writeFileSync } from "node:fs";

const OUTPUT_PATH = "/output/entry.txt";

// The recipe, exactly as locked. Each line is one string; lines are joined
// with a single "\n" and no trailing newline is added.
const LINES: string[] = [
  "Hokkaido Tangzhong Donuts (30 rings)",
  "1000g high-protein flour, 540g whole milk, 160g eggs (2 whole, 3 yolks), 110g sugar, 140g soft unsalted butter, 16g salt, 12g instant yeast.",
  "1. Whisk 60g flour, 300g milk from above 3m to 65°C thick paste; cool 25°C.",
  "2. Mix paste, 940g flour, 240g milk (20°C), eggs, sugar, yeast 5m; knead salt, butter (3 parts) 10m (20m hand) till stretches thin.",
  "3. Cover, proof 60m (27°C) to double; press flat, rest 10m to relax gluten.",
  "4. Roll 1.5cm, cut 8cm rings (3cm holes), 1/parchment square; rest scraps 15m. Cover, proof 45m (27°C); poke rebounds slowly.",
  "5. Fry 4 in 5cm neutral oil (175°C); tongs-peel paper (15s), 90s/side till golden, flip once, rack-cool.",
  "Glazes (whisk 160g icing sugar, pinch salt each; dip warm): 1) Brown Butter: 25g (weighed post-brown), 25g warm milk, 5g vanilla. 2) Dark Mocha: 25g cocoa, 65g hot espresso.",
  "Tips: Reheat oil 175°C/batch (no grease); off oven + mug of hot water (rise); room-temp airtight (soft; cold hardens starch).",
];

// Join with single newlines: 9 lines, 8 newlines, nothing after the last line.
const ENTRY = LINES.join("\n");

// Gate guards: the sealed scorer accepts 1–1000 characters, not only
// whitespace. Fail loudly here instead of shipping an invalid entry.
const charCount = [...ENTRY].length;
if (charCount < 1 || charCount > 1000) {
  throw new Error(`entry is ${charCount} characters, outside the 1-1000 gate`);
}
if (ENTRY.trim().length === 0) {
  throw new Error("entry is only whitespace");
}
if (ENTRY.endsWith("\n")) {
  throw new Error("entry must not end with a trailing newline");
}

// /output is a bind-mount on the grader: never delete it, only create it
// if missing and write the single file into it.
mkdirSync("/output", { recursive: true });
writeFileSync(OUTPUT_PATH, ENTRY, "utf8");
