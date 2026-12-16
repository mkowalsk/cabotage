// Auto-jeu IA contre IA, à 2 joueurs, sur la logique extraite de index.html.
// Usage : node tools/selfplay.js index.html <niveauA> <niveauB> <parties> [péage] [budget_ms] [ordre] [pièces en plus pour le 1er joueur]
//   niveaux : forte | moyenne | facile ; péage : off | full | half | cap ; ordre : rich | richf | snake | alt | token | poor.
// Valeurs par défaut = le jeu : péage full, 700 ms par décision, ordre rich (égalité : ordre de la table), pas de bonus.
// Le premier joueur alterne : la partie g met A en position g%2. Les égalités parfaites sont comptées à part.
// Variables d'environnement : ROUNDS (nombre exact de simulations par coup, à la place du budget en ms) et SEED (graine) ;
// avec les deux, la mesure est reproductible et ne dépend plus de la charge de la machine. MAP : la carte (base par défaut).
const fs=require('fs');
if(process.env.SEED){let a=+process.env.SEED>>>0;Math.random=()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const html=fs.readFileSync(process.argv[2],'utf8');
const code=html.slice(html.indexOf('const S3'),html.indexOf('/* ---------- déroulement'));
const L=new Function(code+';useMap(process.env.MAP||"base");return {R,START,COST,SPEC,mk,shuffle,GK,aiPlan,doM,scoreAll,pay,seat};')();
const rounds=+process.env.ROUNDS||0;

function play(levels,toll,budget,order,bonus){
  const n=levels.length;
  const s={n,toll,budget,rounds,order,tie:'table',first:0,target:n===2?12:9,
    players:levels.map(()=>({coins:n===2?12:10,goods:Object.fromEntries(L.GK.map(g=>[g,0])),supply:11,cities:3,picks:0})),
    units:L.R.map(()=>Array(n).fill(0)),city:L.R.map(()=>Array(n).fill(0)),
    deck:L.shuffle(L.SPEC.map(([c,g],id)=>L.mk(c,g,id))),market:[]};
  s.units[L.START]=Array(n).fill(3);s.market=s.deck.splice(0,6);s.players[0].coins+=bonus;
  let cur=0,turn=0,mid=-1,tollIn=Array(n).fill(0),selfPaid=0,tmax=0;
  while(s.players.some(P=>P.picks<s.target)){
    const t0=Date.now(),pl=L.aiPlan(s,cur,levels[cur]);tmax=Math.max(tmax,Date.now()-t0);
    const P=s.players[cur],card=s.market[pl.i];
    const pr=L.pay(s,cur,pl.i);
    if(pr.a){tollIn[pr.to]+=pr.a;if(pr.to===cur)selfPaid++}
    pl.moves.forEach(m=>L.doM(s,cur,m));P.goods[card.g]++;P.picks++;
    s.market.splice(pl.i,1);if(s.deck.length)s.market.push(s.deck.shift());
    s.lastP=cur;cur=L.seat(s);turn++;
    if(turn===s.target){const t=L.scoreAll(s).res.map(r=>r.total);mid=t[0]>t[1]?0:t[1]>t[0]?1:-1}
  }
  const res=L.scoreAll(s).res.map((r,p)=>({...r,p,c:s.players[p].coins}));
  const rank=[...res].sort((a,b)=>b.total-a.total||b.c-a.c||b.reg-a.reg);
  const tie=rank[0].total===rank[1].total&&rank[0].c===rank[1].c&&rank[0].reg===rank[1].reg;
  return {w:tie?-1:rank[0].p,res,mid,tollIn,selfPaid,tmax};
}

const [,,,a,b,N,toll='full',budget='700',order='rich',bonus='0']=process.argv;
let wa=0,ties=0,diff=0,absd=0,firstW=0,midLead=0,midWin=0,toll0=0,self=0,coinsEnd=0,tm=0;
for(let g=0;g<+N;g++){
  const ia=g%2,lv=ia?[b,a]:[a,b];
  const r=play(lv,toll,+budget,order,+bonus);
  if(r.w<0)ties++;
  if(r.w===ia)wa++;
  if(r.w===0)firstW++;
  if(r.mid>=0){midLead++;if(r.mid===r.w)midWin++}
  const d=r.res[ia].total-r.res[1-ia].total;diff+=d;absd+=Math.abs(d);
  toll0+=r.tollIn[0]+r.tollIn[1];self+=r.selfPaid;coinsEnd+=r.res[0].c+r.res[1].c;tm=Math.max(tm,r.tmax);
}
const n=+N,pct=x=>(100*x).toFixed(0)+' %';
console.log(`péage=${toll} ordre=${order} bonus=${bonus} ${rounds?`${rounds} simulations/coup`:`${budget} ms/coup`}${process.env.SEED?` graine ${process.env.SEED}`:''} | ${a} vs ${b} | ${a} gagne ${wa}/${n} | égalités parfaites ${ties} | écart moyen ${(diff/n).toFixed(2)} | écart absolu ${(absd/n).toFixed(2)}`
 +` | 1er joueur gagne ${firstW}/${n} (${pct(firstW/n)}) | meneur à mi-partie gagne ${midLead?pct(midWin/midLead):'-'} (${midLead} parties)`
 +` | péage perçu ${(toll0/n).toFixed(1)}/partie, dont à soi ${(self/n).toFixed(1)} achats | pièces finales ${(coinsEnd/n/2).toFixed(1)}/joueur | décision max ${tm} ms`);
