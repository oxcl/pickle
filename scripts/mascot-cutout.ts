import {chromium} from 'playwright';
// Remove only paper connected to the boundary; enclosed cream eyes remain intact.
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'/home/user/.nix-profile/bin/google-chrome',args:['--no-sandbox']});
const page=await browser.newPage();
const png=await page.evaluate(async data=>{
 const img=new Image();img.src=`data:image/png;base64,${data}`;await img.decode();const canvas=document.createElement('canvas');canvas.width=img.width;canvas.height=img.height;const ctx=canvas.getContext('2d')!;ctx.drawImage(img,0,0);const pixels=ctx.getImageData(0,0,img.width,img.height),d=pixels.data,w=img.width,h=img.height,seen=new Uint8Array(w*h),queue=new Int32Array(w*h);let head=0,tail=0;
 const visit=(p:number)=>{if(p<0||p>=w*h||seen[p])return;seen[p]=1;const k=p*4,r=d[k],g=d[k+1],b=d[k+2];if(r>150&&g>140&&b>100&&r-g<35&&g-b<40){queue[tail++]=p;d[k+3]=0;}};
 for(let x=0;x<w;x++){visit(x);visit((h-1)*w+x);}for(let y=0;y<h;y++){visit(y*w);visit(y*w+w-1);}while(head<tail){const p=queue[head++];if(p%w)visit(p-1);if(p%w<w-1)visit(p+1);visit(p-w);visit(p+w);}
 ctx.putImageData(pixels,0,0);return canvas.toDataURL('image/png').split(',')[1];
},Buffer.from(await Bun.file('design/mascot-original.png').arrayBuffer()).toString('base64'));
await Bun.write('public/assets/pickle-mascot.png',Buffer.from(png,'base64'));await browser.close();
