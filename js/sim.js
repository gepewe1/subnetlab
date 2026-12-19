// SubnetLab simulation engine — pure, deterministic, no dependencies.
// Models a Bittensor-style incentive mechanism: miners produce quality,
// validators score them (with noise/bias), weights are normalized,
// emissions split by stake-weighted consensus, bonds update (EMA).

export function mulberry32(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

export const STRATEGIES={
  honest:{label:'Honest',quality:r=>0.55+r()*0.45},
  lazy:{label:'Lazy',quality:r=>0.05+r()*0.2},
  sybil:{label:'Sybil clone',quality:r=>0.3+r()*0.3},
  copier:{label:'Weight copier',quality:r=>0.1+r()*0.2},
  bursty:{label:'Bursty',quality:r=>r()<0.3?0.9+r()*0.1:0.1+r()*0.2},
};

export function createNetwork({miners=24,validators=8,seed=42,mix={honest:14,lazy:4,sybil:3,copier:2,bursty:1}}={}){
  const rng=mulberry32(seed);
  const ms=[];let id=0;
  for(const [strat,count] of Object.entries(mix))
    for(let i=0;i<count&&ms.length<miners;i++)
      ms.push({id:id++,strategy:strat,uid:id-1,hotkey:'5F'+Math.floor(rng()*1e9).toString(36).toUpperCase().padEnd(8,'X'),
        quality:0,emission:0,totalEmission:0,bond:0,rank:0});
  while(ms.length<miners)ms.push({id:id,strategy:'honest',uid:id++,hotkey:'5F'+Math.floor(rng()*1e9).toString(36).toUpperCase(),
    quality:0,emission:0,totalEmission:0,bond:0,rank:0});
  const vs=Array.from({length:validators},(_,i)=>({id:i,stake:Math.round(2000*Math.pow(0.72,i)+rng()*400),
    noise:0.04+rng()*0.1,bias:(rng()-0.5)*0.06,weights:new Array(ms.length).fill(0)}));
  return{miners:ms,validators:vs,tempo:0,seed,rngState:seed};
}

export function step(net,{emissionPerTempo=100,bondAlpha=0.12,clipQuantile=0.9}={}){
  const rng=mulberry32(net.seed+net.tempo*7919);
  // 1. miners produce quality this tempo
  for(const m of net.miners)m.quality=+STRATEGIES[m.strategy].quality(rng).toFixed(4);
  // sybil clones mirror the best honest miner at a discount
  const best=Math.max(...net.miners.filter(m=>m.strategy==='honest').map(m=>m.quality),0.5);
  for(const m of net.miners)if(m.strategy==='sybil')m.quality=+(best*0.92).toFixed(4);
  // 2. validators score: quality + noise + bias; copiers copy consensus later
  const totalStake=net.validators.reduce((s,v)=>s+v.stake,0);
  const consensus=new Array(net.miners.length).fill(0);
  for(const v of net.validators){
    v.weights=net.miners.map(m=>Math.max(0,m.quality+(rng()-0.5)*2*v.noise+v.bias));
    const sum=v.weights.reduce((a,b)=>a+b,0)||1;
    v.weights=v.weights.map(w=>w/sum);
    v.weights.forEach((w,i)=>consensus[i]+=w*v.stake/totalStake);
  }
  // 3. clip consensus at quantile (anti-whale / anti-copy damping)
  const sorted=[...consensus].sort((a,b)=>a-b);
  const cap=sorted[Math.min(sorted.length-1,Math.floor(clipQuantile*sorted.length))]||1;
  const clipped=consensus.map(c=>Math.min(c,cap));
  const csum=clipped.reduce((a,b)=>a+b,0)||1;
  // 4. emissions + bonds
  net.miners.forEach((m,i)=>{
    m.emission=+(emissionPerTempo*clipped[i]/csum).toFixed(4);
    m.totalEmission=+(m.totalEmission+m.emission).toFixed(4);
    m.bond=+((1-bondAlpha)*m.bond+bondAlpha*clipped[i]/csum).toFixed(6);
  });
  [...net.miners].sort((a,b)=>b.emission-a.emission).forEach((m,i)=>m.rank=i+1);
  net.tempo++;
  return snapshot(net,consensus,cap);
}

export function snapshot(net,consensus=[],cap=0){
  const byStrategy={};
  for(const m of net.miners){
    byStrategy[m.strategy]??={count:0,emission:0,quality:0};
    byStrategy[m.strategy].count++;byStrategy[m.strategy].emission+=m.emission;byStrategy[m.strategy].quality+=m.quality;
  }
  for(const s of Object.values(byStrategy)){s.emission=+s.emission.toFixed(2);s.avgQuality=+(s.quality/s.count).toFixed(3);delete s.quality}
  const emissions=net.miners.map(m=>m.emission).sort((a,b)=>a-b);
  const n=emissions.length,sum=emissions.reduce((a,b)=>a+b,0)||1;
  const gini=+(emissions.reduce((acc,x,i)=>acc+(2*(i+1)-n-1)*x,0)/(n*sum)).toFixed(4);
  const honestShare=byStrategy.honest?+(byStrategy.honest.emission/sum*100).toFixed(1):0;
  return{tempo:net.tempo,gini,honestShare,cap:+cap.toFixed(5),byStrategy,
    miners:net.miners.map(m=>({...m})),validators:net.validators.map(v=>({id:v.id,stake:v.stake}))};
}

export function runScenario(opts={},tempos=30){
  const net=createNetwork(opts);const history=[];
  for(let i=0;i<tempos;i++)history.push(step(net,opts));
  return{net,history,final:history[history.length-1]};
}

export const SCENARIOS={
  baseline:{label:'Baseline (mostly honest)',mix:{honest:18,lazy:3,sybil:1,copier:1,bursty:1}},
  sybilAttack:{label:'Sybil attack (40% clones)',mix:{honest:12,lazy:2,sybil:8,copier:1,bursty:1}},
  lazyFlood:{label:'Lazy flood',mix:{honest:10,lazy:10,sybil:2,copier:1,bursty:1}},
  copierCartel:{label:'Copier cartel',mix:{honest:14,lazy:2,sybil:2,copier:5,bursty:1}},
};
