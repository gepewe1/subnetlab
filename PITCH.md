# SubnetLab — pitch (Track 2 Developer Tools)

**Problem.** Subnet teams tune incentive mechanisms blind. The feedback loop is deploy →
wait tempos → guess. By the time you learn sybil clones captured 40% of emissions,
real TAO has paid for fake work.

**Product.** SubnetLab: a deterministic, dependency-free incentive stress-test lab.
Miners (honest/lazy/sybil/copier/bursty), stake-weighted validators with noise and bias,
consensus, tunable weight clipping, bond EMA. Four attack scenarios, one verdict metric:
honest emission share. Pure ES-module engine, importable into any subnet test suite;
static UI that runs anywhere, including GitHub Pages.

**Proof.** Baseline honest share 85.9%; under a sybil attack (8 clones capture
~40% of emissions) it falls to 51.5% (seed 42, 30 tempos — the same run shown
in the live demo). Copier cartel: 74.4%. Lazy flood: 63.1%. The clip-quantile
knob lets you A/B mechanism tweaks in seconds, same seed, reproducible.
Engine covered by a test suite (`node tests/sim.test.mjs`).

**Market.** Every current and future subnet team (100+ live subnets, new ones weekly),
plus validators who want to sanity-check weight-setting before it costs them bonds.

**Go-to-market.** Open source (MIT), zero-install demo, engine on npm-style import path.
Free forever as a developer tool; the wedge is becoming the default pre-deploy check
in subnet templates and hackathon starter kits.

**Ask.** Track 2 recognition + feedback from subnet teams at the Federation hubs.

**Links.**
- Live demo: https://gepewe1.github.io/subnetlab/
- Code (MIT): https://github.com/gepewe1/subnetlab
- Demo video: https://youtu.be/nw7SWZ6Zi6E
- Pitch video: https://youtu.be/o8-pQQg7Ays
- HackQuest project: https://www.hackquest.io/projects/SubnetLab-4Xmnya
