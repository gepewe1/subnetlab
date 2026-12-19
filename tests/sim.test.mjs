import{createNetwork,step,runScenario,SCENARIOS}from'../js/sim.js';
import assert from'node:assert';
// deterministic
const a=runScenario({seed:7},10),b=runScenario({seed:7},10);
assert.equal(a.final.gini,b.final.gini,'deterministic');
// emissions sum to pool
const net=createNetwork({seed:1});const s=step(net);
assert.ok(Math.abs(s.miners.reduce((x,m)=>x+m.emission,0)-100)<0.01,'emission pool');
// honest beats lazy on average
const r=runScenario({seed:3,...SCENARIOS.baseline},30);
assert.ok(r.final.byStrategy.honest.emission/r.final.byStrategy.honest.count>
  r.final.byStrategy.lazy.emission/r.final.byStrategy.lazy.count,'honest>lazy');
// sybil attack dilutes honest share vs baseline
const atk=runScenario({seed:3,...SCENARIOS.sybilAttack},30);
assert.ok(atk.final.honestShare<r.final.honestShare,'sybil dilutes');
// gini in range
assert.ok(r.final.gini>=0&&r.final.gini<=1);
console.log('all tests pass', {gini:r.final.gini,honestShare:r.final.honestShare,sybilHonestShare:atk.final.honestShare});
