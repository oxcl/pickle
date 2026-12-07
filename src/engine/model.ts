import type {Item,Observation,Posterior} from '../types';
import {cholesky,dot,kendall,normal,positiveInverse,random,zeros} from './math';
import {easyFactor,evaluate,terms} from './likelihood';
export function infer(items:Item[],events:Observation[]):Posterior {
 const ids=[...new Set([...items.map(i=>i.id),...events.flatMap(e=>e.items)])],n=ids.length,index=new Map(ids.map((id,i)=>[id,i]));
 if(!n)return {ids:[],mean:[],covariance:[],order:[],confidence:0,ranks:{}};
 const prepared=events.map(e=>({e,indices:e.items.map(id=>index.get(id)!),ts:terms(e)}));
 function objective(x:number[]){let loss=dot(x,x)/8;const g=x.map(v=>v/4),h=zeros(n);for(let i=0;i<n;i++)h[i][i]=.25;
 for(const {e,indices,ts} of prepared){const local=indices.map(i=>x[i]),a=evaluate(ts,local),b=easyFactor(e,local);loss+=a.loss+b.loss;indices.forEach((i,k)=>{g[i]+=a.g[k]+b.g[k];indices.forEach((j,l)=>h[i][j]+=a.h[k][l]+b.h[k][l]);});}return {loss,g,h};}
 let x=Array(n).fill(0);const perturb=random(719);
 for(let iter=0;iter<64;iter++){const o=objective(x),stabilized=positiveInverse(o.h),cov=stabilized.covariance,step=cov.map(r=>dot(r,o.g));if(Math.max(...step.map(Math.abs))<1e-5){if(!stabilized.jitter)break;x=x.map(v=>v+(perturb()-.5)*.1);continue;}let rate=1;while(rate>.001){const next=x.map((v,i)=>v-rate*step[i]);if(objective(next).loss<=o.loss+1e-9){x=next;break;}rate/=2;}if(rate<=.001)break;}
 const full=positiveInverse(objective(x).h).covariance,active=items.map(i=>index.get(i.id)!),mean=active.map(i=>x[i]),covariance=active.map(i=>active.map(j=>full[i][j])),activeIds=items.map(i=>i.id),order=[...activeIds].sort((a,b)=>mean[activeIds.indexOf(b)]-mean[activeIds.indexOf(a)]),confidence=kendall(mean,covariance);
 const ranks:Posterior['ranks']={},r=random(9137),L=cholesky(covariance),samples=384,sums=Array(active.length).fill(0),squares=Array(active.length).fill(0),same=Array(active.length).fill(0);
 for(let s=0;s<samples;s++){const z=active.map(()=>normal(r)),v=mean.map((m,i)=>m+dot(L[i],z)),sorted=activeIds.map((_,i)=>i).sort((a,b)=>v[b]-v[a]);sorted.forEach((i,k)=>{sums[i]+=k+1;squares[i]+=(k+1)**2;if(order[k]===activeIds[i])same[i]++;});}
 activeIds.forEach((id,i)=>{const m=sums[i]/samples;ranks[id]={mean:m,sd:Math.sqrt(Math.max(0,squares[i]/samples-m*m)),certainty:same[i]/samples};});
 return {ids:activeIds,mean,covariance,order,confidence,ranks};
}
