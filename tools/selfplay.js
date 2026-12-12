const fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8');
const code=html.slice(html.indexOf('const S3'),html.indexOf('/* ---------- déroulement'));
const L=new Function(code+';return {R,NR,START,COST,SPEC,mk,shuffle,GK,aiPlan,doM,scoreAll};')();
function play(levels,first){
  const n=levels.length;
  const s={n,target:n===2?12:9,players:levels.map(()=>({coins:n===2?12:10,goods:Object.fromEntries(L.GK.map(g=>[g,0])),supply:11,cities:3,picks:0})),
    budget:150,units:L.R.map(()=>Array(n).fill(0)),city:L.R.map(()=>Array(n).fill(0)),deck:L.shuffle(L.SPEC.map(([c,g],id)=>L.mk(c,g,id))),market:[]};
  s.units[L.START]=Array(n).fill(3);s.market=s.deck.splice(0,6);
  let cur=first,t=0,tmax=0;
  while(s.players.some(P=>P.picks<s.target)){
    const t0=Date.now();const pl=L.aiPlan(s,cur,levels[cur]);const dt=Date.now()-t0;t+=dt;tmax=Math.max(tmax,dt);
    const P=s.players[cur];P.coins-=L.COST[pl.i];pl.moves.forEach(m=>L.doM(s,cur,m));
    P.goods[s.market[pl.i].g]++;P.picks++;s.market.splice(pl.i,1);if(s.deck.length)s.market.push(s.deck.shift());
    cur=(cur+1)%n;
  }
  const res=L.scoreAll(s).res.map((r,p)=>({...r,p,c:s.players[p].coins}));
  res.sort((a,b)=>b.total-a.total||b.c-a.c||b.reg-a.reg);
  return {w:res[0].p,res,tmax};
}
const [a,b,N]=[process.argv[3],process.argv[4],+process.argv[5]];
let wa=0,tm=0,diff=0;
for(let g=0;g<N;g++){const lv=g%2?[b,a]:[a,b];const r=play(lv,0);const ia=g%2?1:0;if(r.w===ia)wa++;tm=Math.max(tm,r.tmax);
  const sa=r.res.find(x=>x.p===ia).total,sb=r.res.find(x=>x.p!==ia).total;diff+=sa-sb;}
console.log(`${a} vs ${b}: ${a} gagne ${wa}/${N}, écart moyen ${(diff/N).toFixed(2)}, décision max ${tm} ms`);
