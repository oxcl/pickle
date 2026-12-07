import {mkdir,rm,cp,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
await rm('dist',{recursive:true,force:true});await mkdir('dist',{recursive:true});await cp('public','dist',{recursive:true});
for(const entry of ['app','worker']){const result=await Bun.build({entrypoints:[`src/${entry}.ts`],outdir:'dist',target:'browser',format:'esm',external:['/assets/*'],minify:true,naming:`${entry}.[ext]`});if(!result.success){console.error(result.logs);process.exit(1);}}
async function files(dir:string):Promise<string[]>{const entries=await readdir(dir,{withFileTypes:true});return (await Promise.all(entries.map(e=>e.isDirectory()?files(`${dir}/${e.name}`):[`${dir}/${e.name}`]))).flat();}
const assets=(await files('dist')).map(f=>f==='dist/index.html'?'/':f.replace(/^dist/,'')).filter(f=>!['/_headers','/_redirects'].includes(f)).sort();const hash=createHash('sha256');hash.update(await Bun.file(import.meta.path).text());hash.update(await Bun.file('public/_headers').text());for(const path of assets)hash.update(new Uint8Array(await Bun.file(path==='/'?'dist/index.html':'dist'+path).arrayBuffer()));const version=hash.digest('hex').slice(0,12);
await Bun.write('dist/sw.js',`const CACHE='pickle-${version}';const ASSETS=${JSON.stringify(assets)};
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('pickle-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==self.location.origin||e.request.method!=='GET')return;e.respondWith(caches.open(CACHE).then(async cache=>{if(e.request.mode==='navigate')return (await cache.match('/'))||fetch(e.request);const hit=await cache.match(e.request);if(hit)return hit;return fetch(e.request);}));});`);
console.log(`Built Pickle ${version} · ${assets.length} offline assets`);
