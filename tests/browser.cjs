const {chromium}=require('playwright');
const fs=require('fs'),http=require('http'),path=require('path'),assert=require('node:assert/strict');
const base=path.resolve(__dirname,'..'), catalog=require(base+'/catalog.json');
const types={'.js':'application/javascript','.css':'text/css','.html':'text/html','.woff2':'font/woff2','.webp':'image/webp'};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost'), file=path.resolve(base,'.'+decodeURIComponent(u.pathname));
 if(!file.startsWith(base+path.sep)||file.includes('.private')||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return}
 res.setHeader('Content-Type',types[path.extname(file)]||'text/plain');fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const root='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1400,height:900}});await page.route('**/assets/config.js',route=>route.fulfill({contentType:'application/javascript',body:'window.assessmentConfig={endpoint:""}'}));const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.goto(root+'practice/index.html');assert.equal(await page.locator('.catalog article').count(),4);
 await page.setViewportSize({width:390,height:844});
 for(const exam of catalog){
   const sw=exam.id==='software';const modes=sw?['70-question','Form 1','Form 2','Form 3','Easy','Intermediate','Hard','PBQ','Recall','missed','70-timed','Full timed']:['70-question','exam','exam','exam',...(['azure','network'].includes(exam.id)?['sprint']:[]),'memory','pbq','hard','missed'];
   await page.goto(root+exam.url);
   for(const mode of modes){
     if(mode==='70-question') await page.locator('#seventy').click();
     else if(sw)await page.evaluate(m=>{if(m==='missed')retakeMissed();else if(m==='70-timed'){setMode('exam');beginSeventy()}else if(m.startsWith('Form')||m==='Full timed'){if(m==='Full timed')setMode('exam');beginFull()}else focusDrill(m)},mode);
     else await page.evaluate(m=>{if(m==='exam')startExam();else startDrill(m)},mode);
     await page.waitForSelector('dialog[open]');
     await page.locator('#participant').fill(' Example Learner ');await page.locator('.identity [type=submit]').click();
     await page.waitForSelector('dialog[open]',{state:'hidden'});
     const info=await page.evaluate(sw=>{const a=sw?attempt:s.active;return {n:a.ids.length,uniq:new Set(a.ids).size,name:a.record.name,doc:document.documentElement.scrollWidth,view:innerWidth}},sw);
     assert.equal(info.name,'Example Learner');assert.equal(info.uniq,info.n);assert.ok(info.n>0);if(mode.startsWith('70'))assert.equal(info.n,70);
     if(info.doc>info.view+1)throw Error(exam.id+' horizontal overflow: '+info.doc);
     await page.evaluate(sw=>{if(sw){go(1);flag();go(0)}else{navigate(1);document.querySelector('#flagBtn')?.click();navigate(-1)}},sw);

     await page.evaluate(async sw=>{if(sw)await finish(true);else await submitExam(true)},sw);
     await page.waitForSelector('.assessment-result');assert.match(await page.locator('.assessment-result').innerText(),/Example Learner/);
     if(!sw)await page.locator('#reviewAll').click();
     if(mode!=='missed'||!sw)await page.evaluate(sw=>{if(sw)home();else home()},sw);
   }
   console.log(exam.id+': '+modes.length+' modes/forms completed');
 }
 assert.deepEqual(errors,[]);await page.close();
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
