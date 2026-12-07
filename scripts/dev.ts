export {};
await import('./build');
const server=Bun.serve({port:Number(process.env.PORT??3000),async fetch(request){const path=decodeURIComponent(new URL(request.url).pathname);if(path.includes('..'))return new Response('Not found',{status:404});let file=Bun.file(`dist${path==='/'?'/index.html':path}`);if(!await file.exists()){if(!path.includes('.'))file=Bun.file('dist/index.html');else return new Response('Not found',{status:404});}return new Response(file,{headers:{'Cache-Control':'no-cache'}});}});
console.log(`Pickle at ${server.url}`);
