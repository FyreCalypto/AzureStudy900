const fs=require('fs'),http=require('http'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),{chromium}=require(root+'/node_modules/playwright');
const endpoint=process.env.CHECK_ENDPOINT;
if(!endpoint||!process.env.CHECK_NAME||!process.env.CHECK_GRANT_FILE)throw Error('Set a disposable test deployment, test name and private grant file.');
if(fs.readFileSync(root+'/assets/config.js','utf8').includes(endpoint))throw Error('Use a separate test deployment for this check.');
const files=new Map(['/index.html','/assets/config.js','/assets/platform.min.js','/assets/azure.min.js','/assets/exam-additions.css'].map(p=>[p,root+p]));
const server=http.createServer((req,res)=>{if(req.url==='/assets/config.js'){res.setHeader('Content-Type','application/javascript');res.end('window.assessmentConfig='+JSON.stringify({endpoint}));return}const file=files.get(req.url.split('?')[0]);if(!file){res.writeHead(404).end();return}res.setHeader('Content-Type',file.endsWith('js')?'application/javascript':file.endsWith('css')?'text/css':'text/html');fs.createReadStream(file).pipe(res)});
(async()=>{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,headless:true});
 const url='http://127.0.0.1:'+server.address().port+'/index.html', pages=[];
 try{
  for(const dev of [true,false]){
   const page=await browser.newPage({viewport:{width:1280,height:900}});pages.push(page);
   await page.addInitScript(()=>{let seed=1234;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)});
   page.on('dialog',d=>d.accept());
   page.on('pageerror',e=>console.log('Page error',e.message));
   await page.goto(url+(dev?'#grant='+fs.readFileSync(process.env.CHECK_GRANT_FILE,'utf8').trim():''));
   await page.locator('#seventy').click();await page.locator('#participant').fill(process.env.CHECK_NAME);
   await page.locator('[type=submit]').click();await page.waitForFunction(()=>!document.querySelector('dialog').open||document.querySelector('.identity .error').textContent);
   assert.equal(await page.locator('.identity .error').textContent(),'');
   assert.equal(await page.evaluate(()=>s.active.record.authorized),dev);
   if(dev){
    await page.keyboard.press('Control+Shift+C');assert.equal(await page.locator('.dev-light').count(),0);
    await page.keyboard.press('Control+Shift+Y');assert.equal(await page.locator('.dev-light').count(),1);
    await page.waitForSelector('.dev-light',{state:'detached',timeout:2500});
    await page.evaluate(()=>submitExam(true));await page.locator('.assessment-result').waitFor();
   }else{
    await page.keyboard.press('Control+Shift+Y');assert.equal(await page.locator('.dev-light').count(),0);
    const input=await pages[0].evaluate(()=>({ids:s.active.ids,answers:s.active.answers}));assert.deepEqual(await page.evaluate(()=>s.active.ids),input.ids);
    await page.evaluate(v=>{s.active.answers=v;save()},input.answers);
    let interrupted=false;
    await page.route(endpoint,async route=>{if(!interrupted&&route.request().postDataJSON().action==='finish'){interrupted=true;await route.abort()}else await route.continue()});
    await page.evaluate(()=>submitExam(true));await page.waitForFunction(()=>document.querySelector('[data-receipt]')?.textContent.includes('pending'));
    await page.evaluate(()=>window.dispatchEvent(new Event('online')));
    await page.waitForFunction(()=>document.querySelector('[data-receipt]')?.textContent.startsWith('Recorded'),null,{timeout:45000});
    const duplicate=await page.evaluate(async endpoint=>{const a=s.active;return (await fetch(endpoint,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({action:'finish',ticket:a.record.ticket,id:a.record.id,answers:a.answers,duration:10})})).json()},endpoint);
    assert.equal(duplicate.ok,true);assert.ok(interrupted);
   }
  }
  const snapshots=await Promise.all(pages.map(p=>p.locator('#resultView').innerText()));assert.equal(snapshots[0],snapshots[1]);
  const screenshots=await Promise.all(pages.map(p=>p.locator('#resultView').screenshot({animations:'disabled'})));assert.deepEqual(screenshots[0],screenshots[1]);
  const denied=await pages[1].evaluate(async endpoint=>{const a=s.active;return(await fetch(endpoint,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({action:'finish',ticket:a.record.ticket,id:a.record.id,answers:{},generate:true,duration:0})})).json()},endpoint);
  assert.equal(denied.ok,false);console.log('PASS live CORS, authorized generation, unauthorized rejection, retry, duplicate, text and pixel parity');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e.message.slice(0,800));server.close();process.exitCode=1});
