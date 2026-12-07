import type {Observation} from '../types';
import {dot,softmax,sigmoid,zeros} from './math';
export type Term = {kind:'choice'; features:number[][]; selected:number; weight?:number} | {kind:'normal'; feature:number[]; target:number; precision:number} | {kind:'ordinal'; feature:number[]; category:number; thresholds:number[]} | {kind:'ddm'; feature:number[]; time:number};
const combinations=(n:number,k:number):number[][]=>{const out:number[][]=[];function go(a:number[],s:number){if(a.length===k){out.push(a);return;}for(let i=s;i<n;i++)go([...a,i],i+1);}go([],0);return out;};
/** One event is one joint likelihood; factorizations below are conditional (PL), not duplicated pairwise votes. */
export function terms(e:Observation):Term[]{
 const n=e.items.length, a=e.answer, basis=(i:number,v=1)=>Array.from({length:n},(_,j)=>i===j?v:0), diff=(i:number,j:number,s=1)=>basis(i,s).map((v,k)=>v-basis(j,s)[k]), idx=(id:string|undefined)=>e.items.indexOf(id??''), out:Term[]=[];
 const choice=(features:number[][],selected:number,weight=1)=>{if(selected>=0&&selected<features.length)out.push({kind:'choice',features,selected,weight});};
 const binary=(i:number,j:number,winner:number,equal=false,timing=false)=>{
   // Davidson's three-outcome extension: conditional on not tying, exactly Bradley–Terry.
   choice([diff(i,j,.5),diff(j,i,.5),basis(-1)],equal?2:winner===i?0:1);
   // Conditional first-passage time of a symmetric-bound DDM, noise=1, bound=.5.
   // Drift-dependent density is cosh(.5*v) exp(-t*v²/2); drift-free terms cancel.
   // A weak power likelihood and censoring keep reading/interruptions from dominating.
   if(!equal&&timing&&e.timingTrusted!==false&&e.ms>=800&&e.ms<=12000)out.push({kind:'ddm',feature:diff(i,j),time:Math.max(.35,(e.ms-500)/2200)});
 };
 switch(e.game){
 case 'duel':case 'mind':binary(0,1,idx(a.choice),a.equal,true);break;
 case 'tug':out.push({kind:'ordinal',feature:diff(0,1),category:Math.round((a.strength??0)+2),thresholds:[-1.8,-.45,.45,1.8]});break;
 case 'winner':choice(e.items.map((_,i)=>basis(i)),idx(a.choice));break;
 case 'bestworst':{const pairs:number[][]=[],f:number[][]=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i!==j){pairs.push([i,j]);f.push(diff(i,j));}choice(f,pairs.findIndex(([i,j])=>i===idx(a.choice)&&j===idx(a.second)));break;}
 case 'mini':{let remaining=[...e.items];for(const id of a.order??[]){if(remaining.length<2)break;choice(remaining.map(id=>basis(idx(id))),remaining.indexOf(id));remaining=remaining.filter(x=>x!==id);}break;}
 case 'save':case 'line':{const selected=a.selected??[], subsets=combinations(n,selected.length);if(selected.length&&selected.length<n)choice(subsets.map(s=>Array.from({length:n},(_,i)=>s.includes(i)?1:0)),subsets.findIndex(s=>s.every(i=>selected.includes(e.items[i]))));break;}
 case 'tier':for(let i=0;i<n;i++)out.push({kind:'ordinal',feature:basis(i),category:a.values?.[e.items[i]]??1,thresholds:[-1,0,1]});break;
 case 'gap':case 'coins':{
   const v=e.items.map(id=>a.values?.[id]??0), raw=e.game==='coins'?v.map(x=>Math.log(x+.5)):v.map(x=>x/25), center=raw.reduce((a,b)=>a+b,0)/n;
   // Joint centered Gaussian measurement, expressed in an orthonormal Helmert basis.
   // This respects correlated differences and never counts all pairs independently.
   for(let k=1;k<n;k++){const f=Array(n).fill(0),scale=Math.sqrt(k*(k+1));for(let i=0;i<k;i++)f[i]=1/scale;f[k]=-k/scale;out.push({kind:'normal',feature:f,target:dot(f,raw.map(x=>x-center)),precision:e.game==='coins'?.65:.8});}break;
 }
 case 'easy':{const pair=a.pair??0, i=pair*2,j=i+1;binary(i,j,idx(a.choice),a.equal,true);break;}
 case 'fix':{const target=1,refs=[0,2];const features=[0,1,2].map(p=>{const f=basis(target,1-p);refs.forEach((j,k)=>f[j]=(k<p?1:-1)/2);return f;});choice(features,(a.direction??0)+1);break;}
 case 'place':{const target=0,refs=e.items.slice(1),pos=a.position??0; // A conditional insertion likelihood, not a claim that reference order is ground truth.
   const f=Array.from({length:refs.length+1},(_,p)=>{const v=basis(target,(refs.length-2*p)/refs.length);refs.forEach((id,k)=>{v[idx(id)]=(k<p?1:-1)/refs.length;});return v;});choice(f,pos);break;}
 }
 return out;
}
export function evaluate(ts:Term[],x:number[]){const n=x.length,g=Array(n).fill(0),h=zeros(n);let loss=0;
 const add=(f:number[],d:number,q:number)=>{for(let i=0;i<n;i++){g[i]+=d*f[i];for(let j=0;j<n;j++)h[i][j]+=q*f[i]*f[j];}};
 for(const t of ts){if(t.kind==='choice'){const logits=t.features.map(f=>dot(f,x)),p=softmax(logits),w=t.weight??1;loss-=w*Math.log(Math.max(1e-30,p[t.selected]));const m=Array.from({length:n},(_,i)=>p.reduce((s,v,k)=>s+v*t.features[k][i],0));for(let i=0;i<n;i++){g[i]+=w*(m[i]-t.features[t.selected][i]);for(let j=0;j<n;j++)h[i][j]+=w*(p.reduce((s,v,k)=>s+v*t.features[k][i]*t.features[k][j],0)-m[i]*m[j]);}}
 else if(t.kind==='normal'){const d=dot(t.feature,x)-t.target;loss+=.5*t.precision*d*d;add(t.feature,t.precision*d,t.precision);}
 else if(t.kind==='ddm'){const v=dot(t.feature,x),z=.5*v;loss+=.1*(.5*t.time*v*v-(Math.abs(z)+Math.log1p(Math.exp(-2*Math.abs(z)))-Math.LN2));add(t.feature,.1*(t.time*v-.5*Math.tanh(z)),.1*(t.time-.25*(1-Math.tanh(z)**2)));}
 else {const v=dot(t.feature,x), hi=t.category===t.thresholds.length?Infinity:t.thresholds[t.category],lo=t.category===0?-Infinity:t.thresholds[t.category-1];const fn=(z:number)=>-Math.log(Math.max(1e-20,sigmoid(hi-z)-sigmoid(lo-z))),eps=.001,l=fn(v);loss+=l;add(t.feature,(fn(v+eps)-fn(v-eps))/(2*eps),Math.max(0,(fn(v+eps)-2*l+fn(v-eps))/(eps*eps)));}}
 return {loss,g,h};
}
/** Distinguishability choice: joint nonlinear RRC factor, conditional on pair chosen. */
export function easyFactor(e:Observation,x:number[],fisher=false){if(e.game!=='easy')return {loss:0,g:Array(x.length).fill(0),h:zeros(x.length)};const d1=x[0]-x[1],d2=x[2]-x[3],p=sigmoid(.4*(d1*d1-d2*d2)),y=e.answer.pair===0?1:0;const f=[.8*d1,-.8*d1,-.8*d2,.8*d2];return {loss:-.3*Math.log(Math.max(1e-20,y?p:1-p)),g:f.map(v=>.3*(p-y)*v),h:f.map((v,i)=>f.map((w,j)=>.3*(p*(1-p)*v*w+(fisher?0:p-y)*(i<2&&j<2?(i===j?.8:-.8):i>=2&&j>=2?(i===j?-.8:.8):0))))};}
