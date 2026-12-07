import {GAMES,defaultSettings,type State,type List,type Observation,type GameType} from './types';
export const uid=()=>crypto.randomUUID();
export const makeList=(name:string):List=>({id:uid(),name,items:[],events:[],created:Date.now()});
export function freshState():State{const list=makeList('My first list');return {version:1,lists:[list],active:list.id,settings:defaultSettings(),onboarded:false};}
let db:IDBDatabase;
async function database(){if(db)return db;db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('pickle',1);r.onupgradeneeded=()=>r.result.createObjectStore('app');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});return db;}
export async function load():Promise<State>{const d=await database();return new Promise((resolve,reject)=>{const r=d.transaction('app').objectStore('app').get('state');r.onsuccess=()=>resolve(r.result??freshState());r.onerror=()=>reject(r.error);});}
export async function save(state:State){const d=await database();return new Promise<void>((resolve,reject)=>{const t=d.transaction('app','readwrite');t.objectStore('app').put(state,'state');t.oncomplete=()=>resolve();t.onerror=()=>reject(t.error);});}
export function exportSession(list:List){return JSON.stringify({format:'pickle',version:1,list},null,2);}
const object=(x:unknown):x is Record<string,any>=>!!x&&typeof x==='object'&&!Array.isArray(x);
const text=(x:unknown,max=10000):x is string=>typeof x==='string'&&x.length>0&&x.length<=max;
export function importSession(raw:string):List{
 if(raw.length>10_000_000)throw Error('This file is too large (10 MB maximum).');const data=JSON.parse(raw);if(!object(data)||data.format!=='pickle'||data.version!==1||!object(data.list))throw Error('Choose a version 1 Pickle session file.');const l=data.list;
 if(!text(l.name,200)||!Array.isArray(l.items)||l.items.length>250||!Array.isArray(l.events)||l.events.length>10000)throw Error('The list is invalid or too large.');
 const seen=new Set<string>();for(const i of l.items){if(!object(i)||!text(i.id,100)||!text(i.text)||seen.has(i.id))throw Error('Invalid or duplicate item.');seen.add(i.id);}
 for(const e of l.events){if(!object(e)||!text(e.id,100)||!Object.hasOwn(GAMES,e.game)||!Array.isArray(e.items)||e.items.length<2||e.items.length>12||new Set(e.items).size!==e.items.length||!e.items.every((id:unknown)=>text(id,100))||!object(e.answer)||!Number.isFinite(e.ms)||e.ms<0||!Number.isFinite(e.at)||e.at<0||e.confidence!==undefined&&(!Number.isFinite(e.confidence)||e.confidence<0||e.confidence>100)||e.predictedGain!==undefined&&(!Number.isFinite(e.predictedGain)||e.predictedGain<0||e.predictedGain>100)||e.timingTrusted!==undefined&&typeof e.timingTrusted!=='boolean'||e.source!==undefined&&e.source!=='manual')throw Error('Invalid feedback event.');validateAnswer(e as Observation);}
 return {id:uid(),name:l.name,items:l.items.map((i:any)=>({id:i.id,text:i.text})),events:l.events,created:Number.isFinite(l.created)?l.created:Date.now()};
}
export function validateAnswer(e:Observation){const a=e.answer,ids=e.items,one=(id:unknown)=>typeof id==='string'&&ids.includes(id),number=(v:unknown,min:number,max:number)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
 if(a.choice!==undefined&&!one(a.choice)||a.second!==undefined&&!one(a.second)||a.order!==undefined&&(!Array.isArray(a.order)||a.order.length!==ids.length||new Set(a.order).size!==ids.length||!a.order.every(one))||a.selected!==undefined&&(!Array.isArray(a.selected)||new Set(a.selected).size!==a.selected.length||!a.selected.every(one))||a.values!==undefined&&(!object(a.values)||Object.keys(a.values).length!==ids.length||!ids.every(id=>number(a.values![id],0,100))))throw Error('Invalid answer values.');
 const game=e.game as GameType;let valid=Object.hasOwn(GAMES,game)&&ids.length>=GAMES[game].min;
 if(!valid)throw Error('Invalid game item count.');
 if(['duel','mind'].includes(game))valid=a.equal===true||one(a.choice);
 if(game==='tug')valid=number(a.strength,-2,2)&&Number.isInteger(a.strength);
 if(game==='winner')valid=one(a.choice);
 if(game==='bestworst')valid=one(a.choice)&&one(a.second)&&a.choice!==a.second;
 if(game==='mini')valid=!!a.order;
 if(game==='save')valid=a.selected?.length===2;
 if(game==='line')valid=!!a.selected?.length&&a.selected.length<ids.length;
 if(game==='easy')valid=(a.pair===0||a.pair===1)&&(a.equal===true||ids.slice(a.pair*2,a.pair*2+2).includes(a.choice??''))&&ids.length===4;
 if(game==='fix')valid=[-1,0,1].includes(a.direction!);
 if(game==='place')valid=Number.isInteger(a.position)&&number(a.position,0,ids.length-1);
 if(['tier','gap','coins'].includes(game))valid=!!a.values&&ids.every(id=>number(a.values![id],0,game==='tier'?3:game==='coins'?10:100));
 if(game==='coins')valid=valid&&Object.values(a.values!).reduce((s,n)=>s+n,0)===10;
 if(!valid)throw Error(`Invalid ${game} answer.`);
}
