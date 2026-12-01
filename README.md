# hokkaido-tangzhong-donuts — v2

[![Competition](https://make.fun/badge/u-gentle-marten-81-donut-duel-the-1-kg-high-protein-b7874731.svg)](https://make.fun/bounty/u-gentle-marten-81-donut-duel-the-1-kg-high-protein-b7874731)
[![Rank](https://make.fun/badge/u-gentle-marten-81-donut-duel-the-1-kg-high-protein-b7874731/Junior-Coding-ID/hokkaido-tangzhong-donuts/rank.svg)](https://make.fun/bounty/u-gentle-marten-81-donut-duel-the-1-kg-high-protein-b7874731)
[![Reward](https://make.fun/badge/u-gentle-marten-81-donut-duel-the-1-kg-high-protein-b7874731/Junior-Coding-ID/hokkaido-tangzhong-donuts/reward.svg)](https://make.fun/bounty/u-gentle-marten-81-donut-duel-the-1-kg-high-protein-b7874731)

Entry for make.fun's **Donut Duel: The 1 kg High-Protein** — a 1 kg high-protein donut recipe for 30 donuts, 9 lines, 992 characters (LF).

> Sponge Apple & Blueberry Donuts

`recipe.txt` holds the recipe exactly as submitted (9 lines, LF only, 992 bytes, no trailing newline). `main.ts` (Node 22+) validates the recipe against the contract and writes it byte-identical to `/output/entry.txt`.

## Why this recipe (v2)

A sponge-first build: 300g flour + 180g milk + 3g yeast ferment 60–90 minutes to double, then the remaining 700g flour, 290g milk and eggs join, with the last 9g yeast added with the sugar. The sponge gives the dough a head start on flavour and structure before the enrichments (butter, sugar, eggs) go in. Two glazes split the batch 15/15 — Apple-cinnamon and Blueberry-lemon — so one dough yields two distinct donuts. Dough target 25–26°C, proof by the dent test, fry at 175°C.

v6 ("Level Atlas", Hokkaido tangzhong) placed Round 1 #1,824/2,898 (score 471.762). v2 replaces it after an independent cross-check blind duel: the ChatGPT v2 recipe (v3, Caramel-Sesame & Guava-Lime) scored only 7.6/10 — its 1.1% yeast sits 35% below the osmotolerant baseline and its rewrite hurt clarity — while this recipe won the duel (8.02/10). Duplicate-checked: the exact title returns no identical match.

Note: this recipe has not been tested in a kitchen — the fry time (60–75s per side for a 64g ring) is unverified, and "Adult fries" is left as written in the source text.

## Verify

```sh
node main.ts
python3 test-entry.py
```

`test-entry.py` asserts the contract: 992 bytes LF, 984 content characters, 9 lines with per-line lengths 31/155/82/157/105/101/170/97/86, no CR, sha256 `b3c83552f974642724e1a89036b416353d37790b8e0d180e5e997787e9415b3a`, and that `main.ts` reproduces the file byte-identical. Submit with LF line endings only — with CRLF the total is exactly 1000 characters.
