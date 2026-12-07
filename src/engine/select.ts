import {GAMES,type Answer,type Game,type GameType,type List,type Observation,type Posterior,type Settings} from '../types';
import {cholesky,dot,inverse,kendall,normal,random,softmax} from './math';
import {easyFactor,evaluate,terms} from './likelihood';
export function outcomes(type:GameType,ids:string[]):Answer[]{const n=ids.length;
 switch(type){case 'duel':case 'mind':return [{choice:ids[0]},{choice:ids[1]},{equal:true}];case 'tug':return [-2,-1,0,1,2].map(strength=>({strength}));case 'winner':return ids.map(choice=>({choice}));case 'bestworst':return ids.flatMap(choice=>ids.filter(id=>id!==choice).map(second=>({choice,second})));case 'save':return ids.flatMap((id,i)=>ids.slice(i+1).map(b=>({selected:[id,b]})));case 'line':return Array.from({length:(1<<n)-2},(_,i)=>({selected:ids.filter((_,j)=>(i+1)&(1<<j))}));case 'mini':{function permutations(a:string[]):string[][]{return a.length<2?[a]:a.flatMap((id,i)=>permutations(a.filter((_,j)=>i!==j)).map(rest=>[id,...rest]));}return permutations(ids).map(order=>({order}));}case 'fix':return [-1,0,1].map(direction=>({direction}));case 'place':return ids.map((_,position)=>({position}));case 'easy':return [0,1].flatMap(pair=>[0,1].map(i=>({pair,choice:ids[pair*2+i]})));case 'coins':case 'gap':case 'tier':return ids.map((_,i)=>({values:Object.fromEntries(ids.map((id,j)=>[id,type==='coins'?(j===i?11-n:1):type==='gap'?(j===i?90:25):j===i?3:1]))}));}
}
export function expectedGain(p:Posterior,type:GameType,ids:string[]){
 const ix=ids.map(id=>p.ids.indexOf(id)),k=ix.length,n=p.ids.length,C=p.covariance,local=ix.map(i=>ix.map(j=>C[i][j])),x=ix.map(i=>p.mean[i]);
 const observations=outcomes(type,ids).map(answer=>({id:'candidate',game:type,items:ids,answer,ms:0,at:0} as Observation));
 const prepared=observations.map(e=>({e,ts:terms(e)}));
 const alternatives=prepared.map(({e,ts})=>{const a=evaluate(ts,x),b=easyFactor(e,x,true);return {loss:a.loss+b.loss,g:a.g.map((v,i)=>v+b.g[i]),h:a.h.map((row,i)=>row.map((v,j)=>v+b.h[i][j]))};});
 // Posterior-predictive integration, with common seeded draws across candidates.
 // Continuous games use representative quadrature responses rather than enumerating a continuum.
 const rng=random(1207),L=cholesky(local),probs=alternatives.map(()=>0),draws=24;
 for(let s=0;s<draws;s++){const z=ids.map(()=>normal(rng)),sample=x.map((v,i)=>v+dot(L[i],z)),predictive=softmax(prepared.map(({e,ts})=>-evaluate(ts,sample).loss-easyFactor(e,sample).loss));predictive.forEach((v,i)=>probs[i]+=v/draws);}
 let expected=0;
 for(let o=0;o<alternatives.length;o++){
 const {g,h}=alternatives[o],M=Array.from({length:k},(_,i)=>Array.from({length:k},(_,j)=>+(i===j)+dot(local[i],h.map(row=>row[j])))),inv=inverse(M),B=h.map(row=>Array.from({length:k},(_,j)=>dot(row,inv.map(r=>r[j]))));
 const next=C.map((row,i)=>row.map((v,j)=>v-ix.reduce((s,a,u)=>s+C[i][a]*ix.reduce((t,b,v)=>t+B[u][v]*C[b][j],0),0)));
 const mean=p.mean.map((v,i)=>v-ix.reduce((s,a,u)=>s+next[i][a]*g[u],0));
 expected+=probs[o]*kendall(mean,next);
 }
 return Math.max(0,expected-p.confidence);
}
export function selectGame(list:List,p:Posterior,settings:Settings,serial=0):Game|null {
 const eligible=(Object.keys(GAMES) as GameType[]).filter(t=>settings.games[t].enabled&&list.items.length>=GAMES[t].min);if(!eligible.length)return null;
 const seed=list.events.length*7919+serial*3571+list.items.reduce((s,i)=>s+i.id.charCodeAt(0),0),rng=random(seed),recent=list.events.filter(e=>e.source!=='manual').slice(-4),candidates:(Game&{score:number})[]=[];
 // Candidate item sets focus on uncertain relationships, with exploration for new items.
 const uncertain=[...p.ids].sort((a,b)=>p.ranks[b].sd-p.ranks[a].sd);
 for(const type of eligible)for(let c=0;c<2;c++){
   const count=GAMES[type].min===2?2:Math.min(type==='easy'?4:type==='fix'?3:4,p.ids.length),first=c===0?uncertain[Math.floor(rng()*Math.min(3,uncertain.length))]:p.ids[Math.floor(rng()*p.ids.length)],pool=p.ids.filter(id=>id!==first).sort((a,b)=>{
    const i=p.ids.indexOf(first),ia=p.ids.indexOf(a),ib=p.ids.indexOf(b);return Math.abs(p.mean[i]-p.mean[ia])/Math.sqrt(Cvar(i,ia))-Math.abs(p.mean[i]-p.mean[ib])/Math.sqrt(Cvar(i,ib));
   });
   function Cvar(i:number,j:number){return Math.max(.001,p.covariance[i][i]+p.covariance[j][j]-2*p.covariance[i][j]);}
   let ids=[first,...pool.slice(0,count-1)];if(type==='fix')ids.sort((a,b)=>p.order.indexOf(a)-p.order.indexOf(b));else if(type==='place')ids=[ids[0],...ids.slice(1).sort((a,b)=>p.order.indexOf(a)-p.order.indexOf(b))];else for(let i=ids.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}
   const played=list.events.filter(e=>e.game===type&&e.timingTrusted!==false&&e.ms>=500&&e.ms<120000),cost=played.length?(played.reduce((s,e)=>s+e.ms/1000,0)+GAMES[type].cost*3)/(played.length+3):GAMES[type].cost;
   const gain=expectedGain(p,type,ids),repeats=recent.filter(e=>e.game===type).length,variety=1/(1+repeats*.65),preference=settings.games[type].preference,score=(gain+.05)*variety*preference/Math.sqrt(cost)*( .82+rng()*.36);
   candidates.push({type,items:ids,gain,cost,serial,score,reason:`I’m checking relationships among these items. This game is estimated to improve pairwise confidence by ${gain.toFixed(1)} points in about ${Math.round(cost)} seconds. Your game preferences and recent variety also count.`});
 }
 candidates.sort((a,b)=>b.score-a.score);const {score,...game}=candidates[0];return game;
}
