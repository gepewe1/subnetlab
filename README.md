# SubnetLab — stress-test your Bittensor incentive mechanism before you deploy it

**Track 2: Developer Tools & Infrastructure · 2026 Bittensor Global Hackathon (HackQuest)**

Every subnet team tunes its incentive mechanism blind: deploy to testnet, wait tempos,
guess why emissions leaked to lazy miners or sybil clones. SubnetLab is a deterministic
local lab for that loop. Simulate miners, validators, stake-weighted consensus, weight
clipping and bond EMA — then attack your own mechanism with sybil clones, lazy floods
and copier cartels, and read the verdict in one number: **honest emission share**.

## Run it

No build step, no dependencies, no API key:

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

Or just open `index.html` via any static host (GitHub Pages ready).

## Use the engine in your own tests

The simulator is a pure ES module (`js/sim.js`), deterministic per seed:

```js
import { runScenario, SCENARIOS } from './js/sim.js';
const atk = runScenario({ seed: 3, ...SCENARIOS.sybilAttack }, 30);
console.log(atk.final.honestShare); // 53.1 — mechanism leaking
```

```bash
node tests/sim.test.mjs   # engine test suite
```

## What it models

| Piece | Model |
|---|---|
| Miners | 5 strategies: honest, lazy, sybil clone, weight copier, bursty |
| Validators | stake-weighted, per-validator scoring noise + bias |
| Consensus | stake-weighted average of normalized validator weights |
| Weight clipping | quantile cap (tunable) — the anti-whale / anti-copy knob |
| Emissions | fixed pool per tempo, split by clipped consensus |
| Bonds | EMA update toward consensus share |
| Metrics | honest emission share, emission Gini, per-strategy breakdown |

## Scenarios

Baseline · Sybil attack (40% clones) · Lazy flood · Copier cartel.
Each is A/B-testable: same seed, change the clip quantile, watch honest share move.
Runs export to JSON for your design docs.

## Why it matters

Incentive mechanism design is 30% of Track 1 judging and the difference between a subnet
that pays for real work and one captured by clones. SubnetLab turns that design loop from
days of testnet waiting into seconds of local, reproducible simulation.

MIT licensed. Built during the hackathon window; no pre-existing code.
