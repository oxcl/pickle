import {chromium,expect} from 'playwright/test';
import {mkdir} from 'node:fs/promises';
const origin=process.env.TEST_URL??'http://localhost:3000';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'/home/user/.nix-profile/bin/google-chrome',headless:true,args:['--no-sandbox']});
await mkdir('artifacts',{recursive:true});
const context=await browser.newContext({viewport:{width:1440,height:1050},deviceScaleFactor:1});
const page=await context.newPage();const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
await page.goto(origin);await page.locator('.thinking').waitFor({state:'hidden'});await expect(page.locator('h1')).toHaveText('My first list');await page.locator('.mascot canvas.loaded').waitFor();
await page.screenshot({path:'artifacts/items-empty-desktop.png',fullPage:true});
await page.getByRole('button',{name:'Try a little example'}).click();await page.locator('.item-row').first().waitFor();await expect(page.locator('.item-row')).toHaveCount(6);
await page.waitForTimeout(650);await page.screenshot({path:'artifacts/items-desktop.png',fullPage:true});
await page.getByRole('button',{name:'Play',exact:true}).click();await page.locator('.game-card').waitFor();
await page.waitForTimeout(650);await page.screenshot({path:'artifacts/play-desktop.png',fullPage:true});
// Force each of the fourteen actual UI games through the persisted settings, with reload/replay.
const gameTypes=['duel','tug','winner','bestworst','fix','mini','easy','mind','line','save','gap','tier','coins','place'];
for(const game of gameTypes){
 await page.evaluate(async type=>{const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('pickle',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});const state:any=await new Promise(resolve=>{const r=db.transaction('app').objectStore('app').get('state');r.onsuccess=()=>resolve(r.result);});for(const [t,g] of Object.entries(state.settings.games)) (g as any).enabled=t===type;delete state.lists.find((l:any)=>l.id===state.active).draft;await new Promise<void>(resolve=>{const tx=db.transaction('app','readwrite');tx.objectStore('app').put(state,'state');tx.oncomplete=()=>resolve();});db.close();},game);
 await page.goto(origin+'/#play');await page.reload();await page.locator(`.game-${game}`).waitFor();
 if(game==='duel')await page.locator('[data-action="choose"]').first().click();
 if(game==='tug'){await page.locator('#tug-input').fill('2');await page.locator('[data-action="submit"]').click();}
 if(game==='winner'){await page.locator('[data-action="choose"]').first().click();await page.locator('[data-action="submit"]').click();}
 if(game==='bestworst'){await page.locator('[data-action="bestworst"]').nth(0).click();await page.locator('[data-action="bestworst"]').nth(3).click();await page.locator('[data-action="submit"]').click();}
 if(game==='fix')await page.locator('[data-action="fix-higher"]').click();
 if(game==='mini'){await page.locator('[data-action="mini-down"]').first().click();await page.locator('[data-action="submit"]').click();}
 if(game==='easy'){await page.locator('[data-action="easy-pair"]').first().click();await page.locator('[data-action="choose"]').first().click();}
 if(game==='mind')await page.locator('[data-action="mind-no"]').click();
 if(game==='line'){await page.locator('[data-action="toggle-line"]').first().click();await page.locator('[data-action="submit"]').click();}
 if(game==='save'){await page.locator('[data-action="toggle-save"]').nth(0).click();await page.locator('[data-action="toggle-save"]').nth(1).click();await page.locator('[data-action="submit"]').click();}
 if(game==='gap'){await page.locator('[data-value-id]').first().fill('95');await page.locator('[data-action="submit"]').click();}
 if(game==='tier'){await page.locator('[data-value-id]').first().selectOption('3');await page.locator('[data-action="submit"]').click();}
 if(game==='coins'){for(let i=0;i<10;i++)await page.locator('[data-action="coin-plus"]').nth(i%4).click();await page.locator('[data-action="submit"]').click();}
 if(game==='place'){await page.locator('[data-action="place-at"]').first().click();await page.locator('[data-action="submit"]').click();}
 await page.locator(`.game-${game}`).waitFor();console.log(`✓ ${game}`);
}
await page.getByRole('button',{name:'Ranking',exact:true}).click();await expect(page.locator('.ranking-row')).toHaveCount(6);await page.waitForTimeout(650);await page.screenshot({path:'artifacts/ranking-desktop.png',fullPage:true});
await page.locator('[data-action="rank-up"]').nth(2).click();await page.locator('.ranking-row').first().waitFor();
await page.getByRole('button',{name:'Insights',exact:true}).click();await page.waitForTimeout(650);await page.screenshot({path:'artifacts/insights-desktop.png',fullPage:true});
await expect(page.locator('.stat').nth(2).locator('strong')).toHaveText('14');
await page.getByRole('navigation').getByRole('button',{name:'Settings',exact:true}).click();await page.waitForTimeout(650);await page.screenshot({path:'artifacts/settings-desktop.png',fullPage:true});
await page.getByRole('button',{name:'Dark',exact:true}).click();await page.waitForTimeout(650);await page.screenshot({path:'artifacts/settings-dark-desktop.png',fullPage:true});await page.getByRole('button',{name:'Light',exact:true}).click();
// Persisted history, worker and asset availability after an offline reload.
await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload();await page.waitForFunction(()=>!!navigator.serviceWorker.controller);await context.setOffline(true);await page.reload();await page.locator('.game-setting').first().waitFor();await page.getByRole('button',{name:'Play',exact:true}).click();await page.locator('.game-card').waitFor();console.log('✓ offline reload + worker inference');await context.setOffline(false);
// Mobile layout on every page, including long text overflow.
await page.setViewportSize({width:390,height:844});
for(const name of ['Items','Play','Ranking','Insights','Settings']){await page.getByRole('navigation').getByRole('button',{name,exact:true}).click();await page.waitForTimeout(650);await page.screenshot({path:`artifacts/${name.toLowerCase()}-mobile.png`,fullPage:true});const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);if(overflow)throw Error(`Horizontal overflow on ${name}`);}
if(errors.length)throw Error(errors.join('\n'));console.log('✓ desktop, dark, mobile; no page errors');
await browser.close();
