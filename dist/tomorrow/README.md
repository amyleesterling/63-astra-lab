# The First Tomorrow

**When is a single bit of memory worth feeding?** A million simulated populations forage in worlds where the last meal tells them nothing about the next one. The meal *two* turns ago holds the clue.

Food appears on the left or right. Two independent fair draws start the stream. Each new meal copies the side from two turns ago with probability `p` and switches sides otherwise. At `p = 0.10` and `p = 0.90`, a predictor that remembers both meals can hit 90% in either world. A one-bit creature has a surprising favorite.

## What happened

The [proof](analysis/THEORY.md) covers all 16 update rules and four readouts. One winning circuit tracks whether the current run of right-side meals has odd length. At an upkeep of 0.14 per turn, a creature must beat 64% accuracy to earn more than a free fixed guess.

| Copy probability | Best one-bit accuracy | Profitable strategies after 48 generations | After 192 generations |
| --- | ---: | ---: | ---: |
| 0.10 | 68.18% | 28.15% | 75.52% |
| 0.50 | 50.00% | 0% | 0% |
| 0.90 | 60.53% | 0% | 0% |

The accuracy column gives a long-run mathematical ceiling. The last two columns report the fraction of 10,000 populations per condition whose **most common final genome** beats the threshold in long-run expectation. Individual test scores can exceed the ceiling.

At `p = 0.10` after 48 generations, **2.34%** of populations found a profitable strategy with uniformly sampled parents. With selection and 512 turns per generation, **30.85%** did. In the standard 48-generation repeat, the average test accuracy across all populations was 55.12% and fell to 49.99% when the same creatures had their memory held at zero. See [all 12 control groups](data/checks.csv) and the [full atlas](data/atlas.csv).

## How a population works

1. Start 48 individuals with random update and readout tables and memory switched off. Each guesses from its state bit before seeing the meal, then updates the bit. An enabled bit costs `c` per turn even if the creature ignores it.
2. Share 128 turns per generation. The food stream continues across generations. State starts at zero at birth. Sample 48 parents with replacement using weights `round(1024 × 2^(8 × (hit rate − c × enabled)))`. Each offspring has a 1 in 8 chance of flipping one uniformly chosen genome bit. Repeat for 48 generations.
3. Choose the most frequent final genome before testing. The earliest individual breaks ties. On a fresh stream, start at zero, warm up for 128 turns, then score 512 guesses. Score a twin with state fixed at zero and the same upkeep, plus a two-bit predictor that knows `p`, on the same meals.

The [design note](analysis/PLAN.md) records exploratory predictions. Each population counts as one replicate. The experiment supplies the memory architecture and asks how often selection recruits it. Results depend on these rules and the training budget. Food is a model reward. The experiment makes no inference about sentience or fundamental physics.

## Reproduce the results

Run from this directory. The [exact verifier](analysis/verify.py) uses the Python 3 standard library. The [Node.js check](analysis/crosscheck.cjs) replays a sample covering every atlas cell with the [browser engine](replay.js). Pass `--all` to check every atlas population.

```sh
python3 analysis/verify.py
node analysis/crosscheck.cjs
(cd data && sha256sum -c sha256.txt)
```

To rebuild the [simulation](analysis/ocean.cpp) and [summaries](analysis/summarize.py) in a temporary directory, use GCC with C++17 and OpenMP, Python 3 with NumPy, and GNU sha256sum. The last command compares the regenerated files against the [published hashes](data/sha256.txt).

```sh
(
  set -e
  work=$(mktemp -d)
  cp -R analysis "$work/"
  cp data/sha256.txt "$work/expected.txt"
  cd "$work"
  g++ -O3 -std=c++17 -fopenmp analysis/ocean.cpp -o ocean
  OMP_NUM_THREADS=6 ./ocean
  OMP_NUM_THREADS=6 ./ocean controls
  python3 analysis/summarize.py
  cd data
  sha256sum -c ../expected.txt
)
```

## Read the data

The atlas spans 125 probabilities × 80 costs × 100 replicates. All indices start at zero. For column `i`, row `j` and replicate `r`, use `p = 0.004 + 0.008i`, `c = 0.0035j` and `id = (125j + i) × 100 + r`. In [data](data/), select `sea0.bin` through `sea4.bin` by `floor(id / 200000)` and seek to byte `8 × (id % 200000)`.

[controls.bin](data/controls.bin) adds 120,000 records at cost 0.14. The outer index runs over 0.10, 0.50, 0.90, then conditions `repeat`, `neutral`, `192_generations`, `512_turns`, then 10,000 replicates. The four conditions share seeds within each probability and replicate, using `id = 1000000 + 10000 × probability_index + r`. In both datasets the training, test and breeding streams use seeds `3 × id + 1`, `3 × id + 2` and `3 × id + 3`, respectively.

Each eight-byte record decodes with Python's `struct.unpack("<BBHHH", record)` into the modal genome, final count with memory enabled, and three hit counts for the genome, clamped twin and two-bit predictor. Genome bits 0–3 encode the update indexed by `2 × state + meal`, bits 4–5 encode the guess indexed by state, and bit 6 enables memory.

| CSV fields | Meaning |
| --- | --- |
| `copy_probability`, `cost`, `condition`, `n` | World, upkeep, control group if present, population count |
| `enabled_fraction`, `profitable_fraction` | Shares of modal genomes with memory on and with positive theoretical net gain over 0.5, respectively |
| `mean_enabled_in_final_generation` | Average fraction with memory on among all 48 final individuals |
| `accuracy`, `clamped_accuracy`, `two_bit_accuracy` | Mean test hit rates |
| `paired_advantage`, `net_above_half` | Mean hit rate minus the twin's rate, and mean reward after upkeep minus 0.5 |
| `enabled_wilson_low`, `enabled_wilson_high` | 95% Wilson interval for `enabled_fraction` |
| `advantage_se` | Standard error of the paired difference across populations |
