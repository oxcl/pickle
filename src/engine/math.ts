export const sigmoid = (x:number) => x>=0 ? 1/(1+Math.exp(-x)) : Math.exp(x)/(1+Math.exp(x));
export function softmax(x:number[]) {const m=Math.max(...x), e=x.map(v=>Math.exp(v-m)), s=e.reduce((a,b)=>a+b,0); return e.map(v=>v/s);}
export const dot=(a:number[],b:number[])=>a.reduce((s,v,i)=>s+v*b[i],0);
export const zeros=(n:number)=>Array.from({length:n},()=>Array(n).fill(0) as number[]);
export function inverse(a:number[][]) {
 const n=a.length, m=a.map((r,i)=>[...r,...Array.from({length:n},(_,j)=>+(i===j))]);
 for(let i=0;i<n;i++){let p=i;for(let j=i+1;j<n;j++)if(Math.abs(m[j][i])>Math.abs(m[p][i]))p=j; [m[i],m[p]]=[m[p],m[i]];const d=m[i][i];if(Math.abs(d)<1e-12)throw Error('Singular precision');for(let k=0;k<2*n;k++)m[i][k]/=d;for(let j=0;j<n;j++)if(j!==i){const f=m[j][i];for(let k=0;k<2*n;k++)m[j][k]-=f*m[i][k];}}
 return m.map(r=>r.slice(n));
}
export function positiveInverse(a:number[][]){
 const n=a.length;let jitter=0;
 for(let attempt=0;attempt<20;attempt++){
  const m=a.map((row,i)=>row.map((v,j)=>v+(i===j?jitter:0))),L=zeros(n);let valid=true;
  for(let i=0;i<n&&valid;i++)for(let j=0;j<=i;j++){let s=m[i][j];for(let k=0;k<j;k++)s-=L[i][k]*L[j][k];if(i===j){if(s<=1e-9){valid=false;break;}L[i][j]=Math.sqrt(s);}else L[i][j]=s/L[j][j];}
  if(valid)return {covariance:inverse(m),jitter};jitter=jitter===0?.01:jitter*4;
 }
 throw Error('Unable to stabilize precision');
}
export function cholesky(a:number[][]){const n=a.length,L=zeros(n);for(let i=0;i<n;i++)for(let j=0;j<=i;j++){let s=a[i][j];for(let k=0;k<j;k++)s-=L[i][k]*L[j][k];L[i][j]=i===j?Math.sqrt(Math.max(1e-10,s)):s/L[j][j];}return L;}
export function random(seed:number){let a=seed|0;return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
export function normal(r:()=>number){return Math.sqrt(-2*Math.log(Math.max(1e-10,r())))*Math.cos(2*Math.PI*r());}
export function cdf(x:number){const s=x<0?-1:1,z=Math.abs(x)/Math.SQRT2,t=1/(1+.3275911*z);const erf=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-z*z);return .5*(1+s*erf);}
export function kendall(mean:number[],cov:number[][]){let s=0,n=mean.length;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const v=Math.max(1e-8,cov[i][i]+cov[j][j]-2*cov[i][j]);s+=2*cdf(Math.abs(mean[i]-mean[j])/Math.sqrt(v))-1;}return n<2?0:100*s/(n*(n-1)/2);}
