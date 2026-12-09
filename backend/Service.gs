// Run in a spreadsheet-bound V8 project with the generated Keys and Core files.
function props_(){return PropertiesService.getScriptProperties()}
function reject_(){throw Error('Invalid request or authorization.')}
function b64_(value){return Utilities.base64EncodeWebSafe(value).replace(/=+$/,'')}
function digest_(value){return b64_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,value,Utilities.Charset.UTF_8))}
function signature_(payload){const secret=props_().getProperty('SIGNING_KEY');if(!secret)throw Error('Service configuration required.');return b64_(Utilities.computeHmacSha256Signature(payload,secret))}
function equal_(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0}
function sign_(session){const body=b64_(Utilities.newBlob(JSON.stringify(session)).getBytes());return body+'.'+signature_(body)}
function verified_(ticket){
  if(typeof ticket!=='string'||ticket.length>40000)reject_();
  const parts=ticket.split('.');if(parts.length!==2||!equal_(parts[1],signature_(parts[0])))reject_();
  const session=JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[0])).getDataAsString());
  if(session.version!==1||typeof session.authorized!=='boolean')reject_();
  return session;
}
function workbook_(){
  const id=props_().getProperty('PRODUCTION_BOOK');
  if(!id)throw Error('Reporting workbook is required.');
  return SpreadsheetApp.openById(id);
}
function authorized_(name,grant){
  if(typeof grant!=='string'||grant.length<32||grant.length>160)return false;
  const entry=JSON.parse(props_().getProperty('DEVELOPER_GRANTS')||'{}')[name.trim().toLowerCase()];
  return JSON.parse(props_().getProperty('DEVELOPER_NAMES')||'[]').includes(name.trim().toLowerCase())&&!!entry&&entry.expires>Date.now()&&equal_(entry.hash,digest_(grant));
}
// Run from the private editor only. Give each named developer their own expiring credential.
function issueDeveloperGrant_(name){
  const p=props_(), key=name.trim().toLowerCase();
  if(!JSON.parse(p.getProperty('DEVELOPER_NAMES')||'[]').includes(key))reject_();
  const value=Utilities.getUuid()+Utilities.getUuid();
  const grants=JSON.parse(p.getProperty('DEVELOPER_GRANTS')||'{}');
  grants[key]={hash:digest_(value),expires:Date.now()+86400000};p.setProperty('DEVELOPER_GRANTS',JSON.stringify(grants));return value;
}
function rate_(key,limit){
  const cache=CacheService.getScriptCache(), bucket=digest_(key+':'+Math.floor(Date.now()/60000));
  const count=Number(cache.get(bucket)||0);if(count>=limit)throw Error('Busy. Please retry shortly.');
  cache.put(bucket,String(count+1),65);
}
function start_(request){
  const {ids,exam,mode}=request;
  if(!AssessmentCore.nameValid(request.name)||!Object.hasOwn(EXAMS,exam))reject_();
  const name=request.name.trim(), spec=EXAMS[exam];
  if(!Array.isArray(ids)||!ids.length||ids.length>100||new Set(ids).size!==ids.length||ids.some(id=>typeof id!=='string'||!Object.hasOwn(spec.keys,id)))reject_();
  if(typeof mode!=='string'||!Object.hasOwn(spec.modes,mode))reject_();
  const limit=spec.modes[mode];if(ids.length>limit)reject_();
  if(mode.startsWith('70-question')&&(ids.length!==Math.min(70,spec.unique)||new Set(ids.map(id=>spec.keys[id].prompt)).size!==ids.length))reject_();
  if((mode==='exam'||mode.startsWith('Form '))&&!spec.forms.some(form=>form.length===ids.length&&ids.every(id=>form.includes(id))))reject_();
  const authorized=authorized_(name,request.grant);
  if(request.grant&&!authorized)reject_();
  rate_('name:'+name.toLowerCase(),12);
  const book=workbook_(), threshold=book.getSheetByName('Configuration').getRange('B2').getValue();
  if(typeof threshold!=='number'||threshold<0||threshold>1)throw Error('Invalid passing threshold.');
  const session={version:1,id:Utilities.getUuid(),exam,mode,ids,name,threshold,authorized,start:Date.now()};
  if(authorized)session.grantHash=digest_(request.grant);
  return {id:session.id,ticket:sign_(session),authorized,threshold};
}
function generated_(session,keys){
  if(!session.authorized)reject_();
  let seed=[...session.id].reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0)|0,7);
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const ids=session.ids.slice();for(let i=ids.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
  // A lab can also contribute a fraction of a point. Include attainable partial
  // credit when choosing a target for a short drill.
  const lab=ids.find(id=>keys[id].fields), steps=lab?keys[lab].fields.length:1;
  const candidates=[];
  for(let full=0;full<=ids.length;full++){
    for(let partial=0;partial<(full===ids.length?1:steps);partial++){
      const ratio=(full+partial/steps)/ids.length;
      candidates.push({full,partial,distance:Math.max(.92-ratio,ratio-.98,0)});
    }
  }
  const nearest=Math.min(...candidates.map(v=>v.distance));
  const possible=candidates.filter(v=>Math.abs(v.distance-nearest)<1e-10);
  const target=possible[Math.floor(random()*possible.length)];
  const fullIds=new Set(ids.filter(id=>!target.partial||id!==lab).slice(0,target.full));
  const choose=xs=>xs[Math.floor(random()*xs.length)];
  return Object.fromEntries(ids.map(id=>{
    const key=keys[id], full=fullIds.has(id);
    if(key.fields)return [id,Object.fromEntries(key.fields.map((field,index)=>{
      const right=full||(id===lab&&index<target.partial);
      return [field.key,right?field.correct:(choose(field.options.filter(v=>v!==field.correct))||'No match')];
    }))];
    if(full)return [id,key.correct];
    const distractors=key.options.filter(v=>!key.correct.includes(v));
    return [id,distractors.length?[choose(distractors)]:key.correct.slice(1)];
  }));
}
function resultRow_(attempt,result,duration,now){
  const local=Utilities.formatDate(now,'America/New_York','yyyy-MM-dd HH:mm:ss').split(/[- :]/).map(Number);
  const date=Date.UTC(local[0],local[1]-1,local[2])/86400000+25569;
  const time=(local[3]*3600+local[4]*60+local[5])/86400;
  return [attempt.name,EXAMS[attempt.exam].title,attempt.mode,date,time,result.ratio,result.correct,result.incorrect,result.total,duration/86400,result.status,attempt.id].map(v=>typeof v==='string'&&/^\s*[=+\-@]/.test(v)?"'"+v:v);
}
function ensureTab_(book,title){
  if(book.getSheetByName(title))return;
  const tab=book.insertSheet(title),source=book.getSheetByName('All Results');
  source.getRange('A1:L1').copyTo(tab.getRange('A1:L1'));tab.setFrozenRows(1);
  source.getRange('A2:L2').copyFormatToRange(tab,1,12,2,tab.getMaxRows());
  tab.getRange('A2').setFormula('=IFNA(FILTER(\'All Results\'!A2:L,\'All Results\'!B2:B="'+title.replace(/"/g,'""')+'"),"")');
  tab.setConditionalFormatRules(source.getConditionalFormatRules().map(rule=>rule.copy().setRanges([tab.getRange('F2:F')]).build()));
  tab.getRange('A1:L').createFilter();tab.autoResizeColumns(1,12);
}
function finish_(request){
  const a=verified_(request.ticket);
  if(a.id!==request.id)reject_();
  if(request.generate){
    const name=a.name.trim().toLowerCase(), p=props_();
    const entry=JSON.parse(p.getProperty('DEVELOPER_GRANTS')||'{}')[name];
    if(!a.authorized||!JSON.parse(p.getProperty('DEVELOPER_NAMES')||'[]').includes(name)||!entry||entry.expires<=Date.now()||!equal_(a.grantHash,entry.hash))reject_();
  }
  const keys=EXAMS[a.exam].keys;
  const answers=request.generate?generated_(a,keys):request.answers;
  if(!answers||typeof answers!=='object'||Array.isArray(answers)||Object.keys(answers).some(id=>!a.ids.includes(id)))reject_();
  for(const [id,value] of Object.entries(answers)){
    const key=keys[id];
    if(key.fields){if(!value||typeof value!=='object'||Array.isArray(value)||Object.entries(value).some(([k,v])=>!key.fields.some(f=>f.key===k)||typeof v!=='string'||v.length>1000))reject_()}
    else if(!Array.isArray(value)||value.length>32||new Set(value).size!==value.length||value.some(v=>typeof v!==typeof key.correct[0]||!key.options.includes(v)))reject_();
  }
  const result=AssessmentCore.summary(keys,a.ids,answers,a.threshold);
  const book=workbook_(),sheet=book.getSheetByName('All Results');
  const row=sheet.getRange('L:L').createTextFinder(a.id).matchEntireCell(true).findNext();
  if(row){
    const old=sheet.getRange(row.getRow(),6,1,6).getValues()[0];
    if(Math.abs(old[0]-result.ratio)>1e-10||old[1]!==result.correct)reject_();
    return {id:a.id,result:{ratio:old[0],correct:old[1],incorrect:old[2],total:old[3],status:old[5]},...(request.generate?{answers}:{})};
  }
  if(Date.now()-a.start>30*86400000)throw Error('Attempt expired.');
  const seconds=Math.floor((Date.now()-a.start)/1000);
  if(!Number.isFinite(request.duration)||request.duration<0)reject_();
  ensureTab_(book,EXAMS[a.exam].title);
  sheet.appendRow(resultRow_(a,result,Math.min(seconds,request.duration),new Date()));SpreadsheetApp.flush();
  console.info(JSON.stringify({event:'recorded',id:a.id,generated:!!request.generate}));
  return {id:a.id,result,...(request.generate?{answers}:{})};
}
function doPost(e){
  let lock,reply;
  try{
    const raw=e?.postData?.contents;if(typeof raw!=='string'||raw.length>90000)reject_();
    const data=JSON.parse(raw);if(!data||!['start','finish'].includes(data.action))reject_();
    lock=LockService.getScriptLock();lock.waitLock(12000);rate_('global',120);
    const result=data.action==='start'?start_(data):finish_(data);reply={ok:true,...result};
  }catch(error){console.warn('Assessment request failed: '+error.message);reply={ok:false,error:'Request could not be accepted. Check registration or retry shortly.'}}
  finally{if(lock?.hasLock())lock.releaseLock()}
  return ContentService.createTextOutput(JSON.stringify(reply)).setMimeType(ContentService.MimeType.JSON);
}
function doGet(){return ContentService.createTextOutput('Assessment reporting service')}
// Owner-side editor command. The short-lived credential is displayed once.
function issueDeveloperCredential(){
  const ui=SpreadsheetApp.getUi(), prompt=ui.prompt('Issue a developer credential','Authorized developer full name',ui.ButtonSet.OK_CANCEL);
  if(prompt.getSelectedButton()!==ui.Button.OK)return;
  const value=issueDeveloperGrant_(prompt.getResponseText());
  ui.alert('Private developer access','Append the following to the examination URL and deliver the link privately. It expires in 24 hours.\n\n#grant='+value,ui.ButtonSet.OK);
}

