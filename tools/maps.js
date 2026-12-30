// Comparaison des cartes de l'archipel, sur la logique extraite de index.html.
// Usage :
//   node tools/maps.js index.html check
//     géométrie de chaque carte : régions par île, îles qui se touchent (interdit), distance du Port à chaque île.
//   node tools/maps.js index.html <carte> <joueurs> <parties> [niveaux, séparés par des virgules]
//     une ligne JSON par partie : place du gagnant, points par joueur (régions, îles, marchandises, pièces), ventes et péage,
//     comptoirs, navigation. Les niveaux tournent d'une partie à l'autre (partie g : le niveau j joue
//     à la place (j+g) mod n) ; par défaut, tous en IA forte. Péage du jeu (full), ordre du jeu (rich).
// Variables d'environnement : ROUNDS (simulations par coup de l'IA forte, sinon 700 ms), SEED (graine).
const fs=require('fs');
if(process.env.SEED){let a=+process.env.SEED>>>0;Math.random=()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const html=fs.readFileSync(process.argv[2],'utf8');
const code=html.slice(html.indexOf('const S3'),html.indexOf('/* ---------- déroulement'));
const L=new Function(code+';return {MAPS,useMap,get:()=>({R,ISL,START,SPEC,D,ORIG,NR}),mk,shuffle,GK,aiPlan,doM,scoreAll,pay,seat,deal,refill,COINS,TARGET,deckSpec};')();

if(process.argv[3]==='check'){
  for(const id of Object.keys(L.MAPS)){
    L.useMap(id);const {R,ISL,START,SPEC,D}=L.get(),bad=[];
    for(const a of R)for(const b of R)if(a.k<b.k&&a.i!==b.i){
      const dr=Math.abs(a.r-b.r),dc=Math.abs(a.c-b.c);
      if((dr===0&&Math.abs(dc-1)<1e-6)||(dr===1&&Math.abs(dc-.5)<1e-6))bad.push(`${a.n}-${b.n}`)}
    const cells=new Set(R.map(h=>`${h.c},${h.r}`));
    const odd=R.filter(h=>(h.r%2===1)!==(h.c%1!==0)||h.c<0||h.c>6.5||h.r<0||h.r>4).map(h=>h.n);
    const isl=ISL.map((I,i)=>{const hs=R.filter(h=>h.i===i);
      const conn=hs.every(a=>hs.every(b=>D[a.k][b.k]<=hs.length-1));
      return `${I.n} ${hs.length} rég. (${I.g}) à ${Math.min(...hs.map(h=>D[START][h.k]))}-${Math.max(...hs.map(h=>D[START][h.k]))} du Port${conn?'':' NON CONNEXE'}`});
    console.log(`${id} : ${R.length} régions, ${SPEC.length} cartes, ${cells.size===R.length?'':'CASES EN DOUBLE, '}${bad.length?'ÎLES QUI SE TOUCHENT '+bad.join(' '):'îles séparées'}${odd.length?', HORS GRILLE '+odd.join(' '):''}\n  ${isl.join('\n  ')}`);
  }
  process.exit(0);
}

const [,,,map,np,N,lv='forte']=process.argv;
L.useMap(map);const {R,ISL,START,SPEC,NR,ORIG}=L.get();
const n=+np,levels=lv.split(','),rounds=+process.env.ROUNDS||0;
function play(g){
  const lvAt=p=>levels[((p-g)%n+n)%n%levels.length];
  const s={n,toll:'full',budget:700,rounds,order:'rich',tie:'table',first:0,target:L.TARGET[n],
    players:Array.from({length:n},()=>({coins:L.COINS,goods:Object.fromEntries(L.GK.map(g=>[g,0])),supply:11,cities:3,picks:0})),
    units:R.map(()=>Array(n).fill(0)),city:R.map(()=>Array(n).fill(0)),
    deck:L.shuffle(L.deckSpec(n).map(([c,g],id)=>L.mk(c,g,id))),market:[]};
  s.units[START]=Array(n).fill(3);L.deal(s);
  const st=Array.from({length:n},()=>({buy:0,sale:0,tollIn:0,tollOut:0,nav:0,recP:0,recC:0,cityPort:0,cityFar:0,firstIsl:-1}));
  let t=0;
  while(s.players.some(P=>P.picks<s.target)){
    const cur=L.seat(s),pl=L.aiPlan(s,cur,lvAt(cur)),P=s.players[cur],card=s.market[pl.i];
    const q=L.pay(s,cur,pl.i);if(q.sale){st[cur].buy++;st[q.seller].sale+=q.sale}if(q.toll){st[q.ctl].tollIn+=q.toll;st[cur].tollOut+=q.toll}
    for(const m of pl.moves){L.doM(s,cur,m);const x=st[cur];
      if(m.k==='N')x.nav++;else if(m.k==='R')m.r===START?x.recP++:x.recC++;
      else if(m.k==='F')R[m.r].i===R[START].i?x.cityPort++:x.cityFar++}
    P.goods[card.g]++;P.picks++;
    L.refill(s,pl.i);
    s.lastP=cur;t++;
    const {islOwn}=L.scoreAll(s);islOwn.forEach(o=>{if(o>=0&&st[o].firstIsl<0)st[o].firstIsl=t});
  }
  const {res,own,islOwn}=L.scoreAll(s);
  const rank=res.map((r,p)=>({p,t:r.total,c:s.players[p].coins,reg:r.reg})).sort((a,b)=>b.t-a.t||b.c-a.c||b.reg-a.reg);
  const tie=rank[1].t===rank[0].t&&rank[1].c===rank[0].c&&rank[1].reg===rank[0].reg;
  /* Régions tenues par le contrôleur de chaque île contrôlée ; îles sans contrôleur. */
  const held=islOwn.map((o,i)=>o<0?null:R.filter(h=>h.i===i&&own[h.k]===o).length);
  return {g,w:tie?-1:rank[0].p,lv:Array.from({length:n},(_,p)=>lvAt(p)),
    pts:res.map(r=>[r.reg,r.isl,r.goods,r.arg,r.total]),coins:s.players.map(P=>P.coins),
    islOwn,held,neutral:R.filter(h=>own[h.k]<0&&s.units[h.k].some(u=>u)).length,empty:R.filter(h=>!s.units[h.k].some(u=>u)&&!s.city[h.k].some(c=>c)).length,
    st};
}
for(let g=0;g<+N;g++)console.log(JSON.stringify(play(g+(+process.env.OFFSET||0))));
