// Avantage de place : N IA identiques jouent l'une contre l'autre ; on compte les victoires par place.
// Usage : node tools/seats.js index.html <joueurs> <parties> [péage off|full|half|cap] [ordre rich|richf|snake|alt|token|poor] [cartes par joueur] [niveau] [budget_ms]
// Valeurs par défaut = le jeu : péage full, ordre rich, 12 cartes à 2 joueurs et 9 à 3, IA forte, 700 ms.
// Place 0 = A (joue la première carte), 1 = B, 2 = C.
// Variables d'environnement :
//   TIE    départage pour les ordres poor/rich : table (défaut, celui du jeu) | token | score | last ;
//   ROUNDS nombre exact de simulations par coup de l'IA forte, à la place du budget en ms :
//          la force de l'IA ne dépend plus alors de la charge de la machine ;
//   SEED   graine du hasard (entier) : avec ROUNDS, la mesure est reproductible ;
//   MAP    carte (clé de MAPS dans index.html : base, cayes, couronne), base par défaut.
const fs=require('fs');
if(process.env.SEED){let a=+process.env.SEED>>>0;Math.random=()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const html=fs.readFileSync(process.argv[2],'utf8');
const code=html.slice(html.indexOf('const S3'),html.indexOf('/* ---------- déroulement'));
const L=new Function(code+';useMap(process.env.MAP||"base");return {R,START,SPEC,mk,shuffle,GK,aiPlan,doM,scoreAll,pay,seat};')();

const [,,,np,N,toll='full',order='rich',tgt,level='forte',budget='700']=process.argv;
const n=+np,target=tgt?+tgt:(n===2?12:9),rounds=+process.env.ROUNDS||0;
// 36 cartes, 6 en rangée : au-delà de 30 cartes jouées la rangée se vide.
if(!(n>=2&&n<=3)||!(target>0)||n*target>30||!['snake','alt','token','poor','rich','richf'].includes(order)||!['off','full','half','cap'].includes(toll)){
  console.error(`Paramètres invalides : ${n} joueurs × ${target} cartes, ordre=${order}, péage=${toll}`);process.exit(1)}

function play(){
  const s={n,toll,budget:+budget,rounds,order,tie:process.env.TIE||'table',first:0,target,
    players:Array.from({length:n},()=>({coins:n===2?12:10,goods:Object.fromEntries(L.GK.map(g=>[g,0])),supply:11,cities:3,picks:0})),
    units:L.R.map(()=>Array(n).fill(0)),city:L.R.map(()=>Array(n).fill(0)),
    deck:L.shuffle(L.SPEC.map(([c,g],id)=>L.mk(c,g,id))),market:[]};
  s.units[L.START]=Array(n).fill(3);s.market=s.deck.splice(0,6);
  let last=-1,ties=0,dbl=0;
  while(s.players.some(P=>P.picks<s.target)){
    const t=s.players.reduce((a,P)=>a+P.picks,0),r=Math.floor(t/n);
    const rem=s.players.filter(P=>P.picks===r),top=Math.max(...rem.map(P=>P.coins));
    if(t>0&&rem.length>1&&rem.filter(P=>P.coins===top).length>1)ties++;
    const cur=L.seat(s);if(cur===s.lastP)dbl++;
    const pl=L.aiPlan(s,cur,level),P=s.players[cur],card=s.market[pl.i];
    L.pay(s,cur,pl.i);pl.moves.forEach(m=>L.doM(s,cur,m));P.goods[card.g]++;P.picks++;
    s.market.splice(pl.i,1);if(s.deck.length)s.market.push(s.deck.shift());
    last=cur;s.lastP=cur;
  }
  const res=L.scoreAll(s).res.map((r,p)=>({t:r.total,p,c:s.players[p].coins,reg:r.reg}));
  const rank=[...res].sort((a,b)=>b.t-a.t||b.c-a.c||b.reg-a.reg);
  const tie=rank[1].t===rank[0].t&&rank[1].c===rank[0].c&&rank[1].reg===rank[0].reg;
  return {w:rank[0].p,tie,tot:res.map(r=>r.t),last,ties,dbl};
}

const wins=Array(n).fill(0),sum=Array(n).fill(0);let ties=0,last=-1,cties=0,dbl=0;
for(let g=0;g<+N;g++){const r=play();if(r.tie)ties++;else wins[r.w]++;r.tot.forEach((t,p)=>sum[p]+=t);last=r.last;cties+=r.ties;dbl+=r.dbl}
const L3='ABC';
console.log(`${n} joueurs, ${target} cartes, ordre=${order}${['poor','rich'].includes(order)?`, départage=${process.env.TIE||'table'}`:''}, péage=${toll}, ${rounds?`${rounds} simulations/coup`:`${budget} ms/coup`}${process.env.SEED?`, graine ${process.env.SEED}`:''}, ${N} parties (dernière carte : ${L3[last]})`
 +` | victoires ${wins.map((w,p)=>`${L3[p]} ${w} (${(100*w/N).toFixed(1)} %)`).join(', ')}${ties?`, égalités parfaites ${ties}`:''}`
 +` | score moyen ${sum.map((x,p)=>`${L3[p]} ${(x/N).toFixed(1)}`).join(', ')}`
 +` | égalités de pièces à départager ${(cties/N).toFixed(1)}/partie (hors 1er coup) | doubles tours ${(dbl/N).toFixed(1)}/partie`);
