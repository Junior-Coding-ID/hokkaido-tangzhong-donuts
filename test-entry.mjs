// Local test machine for the Donut Duel entry.
// Runs main.ts twice and checks /output/entry.txt against the locked
// contract: 992 characters, 999 UTF-8 bytes, 9 lines, no trailing newline,
// all required recipe parts present, byte-identical across runs.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const OUT = "/output/entry.txt";
const EXPECTED_CHARS = 992;
const EXPECTED_BYTES = 999;
const EXPECTED_LINES = 9;

let pass = 0;
let fail = 0;
function check(name, ok, detail = "") {
  if (ok) {
    pass++;
    console.log(`PASS ${name}`);
  } else {
    fail++;
    console.log(`FAIL ${name} ${detail}`);
  }
}

function runOnce() {
  execFileSync(process.execPath, ["main.ts"], {
    cwd: new URL(".", import.meta.url).pathname,
    stdio: "pipe",
  });
  return readFileSync(OUT);
}

const first = runOnce();
const second = runOnce();
check("two runs byte-identical", first.equals(second));

const text = first.toString("utf8");
check("valid UTF-8 round-trip", Buffer.from(text, "utf8").equals(first));
check("char count 992", [...text].length === EXPECTED_CHARS, `got ${[...text].length}`);
check("byte count 999", first.length === EXPECTED_BYTES, `got ${first.length}`);
const lines = text.split("\n");
check("9 lines", lines.length === EXPECTED_LINES, `got ${lines.length}`);
check("no trailing newline", !text.endsWith("\n"));
check("not only whitespace", text.trim().length > 0);

// Content requirements from the judge brief (RULES.txt).
for (const ing of [
  "1000g high-protein flour",
  "540g whole milk",
  "160g eggs",
  "110g sugar",
  "140g soft unsalted butter",
  "16g salt",
  "12g instant yeast",
]) {
  check(`ingredient: ${ing}`, text.includes(ing));
}
check("knead step with time", text.includes("knead salt, butter (3 parts) 10m"));
check("proof steps with times+temps", text.includes("proof 60m (27°C)") && text.includes("proof 45m (27°C)"));
check("fry step with time+temp", text.includes("Fry 4 in 5cm neutral oil (175°C)") && text.includes("90s/side"));
check("two glazes", text.includes("Brown Butter") && text.includes("Dark Mocha"));
check("tip 1: reheat oil", text.includes("Reheat oil 175°C/batch"));
check("tip 2: oven proofing", text.includes("off oven + mug of hot water"));
check("tip 3: room-temp storage", text.includes("room-temp airtight"));
check("flour math 60+940=1000", text.includes("60g flour") && text.includes("940g flour"));
check("milk math 300+240=540", text.includes("300g milk") && text.includes("240g milk"));
check("yield 30 rings", text.includes("(30 rings)"));
check("tangzhong 65C", text.includes("65°C thick paste"));

console.log("sha256:", createHash("sha256").update(first).digest("hex"));
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
