const {chromium}=require('/tmp/demo-test/node_modules/playwright');
const assert=require('node:assert/strict');
const content=require('../data/content.json');
const base='http://127.0.0.1:8765/demo/lexbl/';
(async()=>{const browser=await chromium.launch({headless:true});try{
for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:780}]){
 const ctx=await browser.newContext({viewport,serviceWorkers:'block'});const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const route of ['',...content.map(p=>p.slug+'/'),'apply/','readiness/']){
  const res=await page.goto(base+route);assert.equal(res.status(),200,route);assert.equal(await page.locator('h1').count(),1,route);
  await page.locator('footer').waitFor();assert.equal(await page.locator('.brand-logo').count(),1);await page.locator('.brand-logo').evaluate(img=>img.decode());assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow at '+viewport.width+' '+route);
 }
 await page.goto(base);await page.locator('.hero-visual').waitFor();await page.locator('.luxe-hero-image').evaluate(img=>img.decode());for(const img of await page.locator('.feature-photo img,.luxe-campus img').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(el=>el.decode());}await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
 if(viewport.width>=768){await page.waitForFunction(()=>document.querySelector('.art-layer').style.getPropertyValue('--shift')!=='');const start=await page.locator('.art-layer').evaluate(e=>e.style.getPropertyValue('--shift'));await page.evaluate(()=>scrollTo({top:220,behavior:'instant'}));await page.waitForFunction(v=>document.querySelector('.art-layer').style.getPropertyValue('--shift')!==v,start);}
 else{const toggle=page.getByRole('button',{name:'Open navigation'});await toggle.click();await page.waitForFunction(()=>document.querySelector('.menu-toggle').getAttribute('aria-expanded')==='true');await page.locator('#site-navigation').getByRole('link',{name:'Process',exact:true}).click();await page.waitForURL('**/process/');assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'false');}
 await page.goto(base+'readiness/');await page.locator('input[type=checkbox]').first().check();await page.getByText('1 of 6 planning topics identified').waitFor();await page.getByRole('button',{name:'Reset'}).click();await page.getByText('0 of 6 planning topics identified').waitFor();
 await page.goto(base+'apply/');await page.locator('[name=organisation]').fill('Example Trust');await page.locator('[name=entity]').selectOption('Trust');await page.locator('[name=state]').fill('Maharashtra');await page.locator('[name=city]').fill('Example City');await page.locator('[name=pathway]').selectOption('New school');await page.locator('[name=opening]').selectOption('Exploratory');await page.locator('[name=consent]').check();await page.getByRole('button',{name:'Preview sample brief'}).click();await page.getByText('Sample brief prepared locally; not submitted.').waitFor();const download=page.waitForEvent('download');await page.getByRole('button',{name:'Download JSON brief'}).click();assert.equal((await download).suggestedFilename(),'lexbl-sample.json');
 assert.deepEqual(errors,[]);await ctx.close();console.log('LexBL: '+(content.length+3)+' routes, navigation and forms verified at '+viewport.width+'px');
}
const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce',serviceWorkers:'block'});const page=await ctx.newPage();await page.goto(base);assert.equal(await page.locator('.art-layer').evaluate(e=>getComputedStyle(e).transform),'none');await ctx.close();console.log('Reduced-motion preference respected');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
