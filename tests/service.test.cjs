const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const crypto=require('node:crypto');
const catalog=require('../catalog.json');
function fixture(){
  const props=new Map([['PRODUCTION_BOOK','results'],['SIGNING_KEY','test-only'],['DEVELOPER_NAMES','["sample developer"]']]);
  const rows=[], logs=[], cache=new Map();let locked=false;
  const p={getProperty:k=>props.get(k),setProperty:(k,v)=>props.set(k,v)};
  const sheet={getRange:(r,c)=>r==='B2'?{getValue:()=>0.7}:r==='L:L'?{createTextFinder:id=>({matchEntireCell:()=>({findNext:()=>{const i=rows.findIndex(row=>row[11]===id);return i<0?null:{getRow:()=>i+2}}})})}:{getValues:()=>[rows[r-2].slice(c-1,c+5)]},appendRow:row=>{assert.ok(locked);rows.push(row)}};
  const env={PropertiesService:{getScriptProperties:()=>p},CacheService:{getScriptCache:()=>({get:k=>cache.get(k),put:(k,v)=>cache.set(k,v)})},
    Utilities:{getUuid:crypto.randomUUID,DigestAlgorithm:{SHA_256:1},Charset:{UTF_8:1},base64EncodeWebSafe:b=>Buffer.from(b).toString('base64url'),base64DecodeWebSafe:s=>Buffer.from(s,'base64url'),newBlob:b=>({getBytes:()=>Buffer.from(b),getDataAsString:()=>Buffer.from(b).toString()}),computeDigest:(_,v)=>crypto.createHash('sha256').update(v).digest(),computeHmacSha256Signature:(v,k)=>crypto.createHmac('sha256',k).update(v).digest(),formatDate:()=>'2026-12-09 12:23:34'},
    SpreadsheetApp:{openById:id=>{assert.equal(id,'results');return {getSheetByName:()=>sheet}},flush:()=>{}},
    LockService:{getScriptLock:()=>({waitLock:()=>{assert.equal(locked,false);locked=true},hasLock:()=>locked,releaseLock:()=>locked=false})},
    ContentService:{MimeType:{JSON:1},createTextOutput:s=>({setMimeType:()=>JSON.parse(s)})},console:{info:v=>logs.push(v),warn:()=>{}}};
  const ctx=vm.createContext(env);
  vm.runInContext(readFileSync('.private/Code.gs','utf8'),ctx);
  const core=vm.runInContext('AssessmentCore',ctx);
  const post=data=>ctx.doPost({postData:{contents:JSON.stringify(data)}});
  return {core,post,rows,logs,ctx};
}
for(const exam of catalog)test(exam.title+' bank, unique selection and scoring',()=>{
 const {core}=fixture(), bank=require('../banks/'+exam.id+'.json');
 assert.equal(bank.length,300);assert.equal(new Set(bank.map(q=>q.id)).size,300);
 const chosen=core.uniqueSample(bank);assert.equal(chosen.length,70);
 assert.equal(new Set(chosen.map(q=>(q.stem||q.q).trim().toLowerCase())).size,70);
 assert.notDeepEqual(core.uniqueSample(bank).map(q=>q.id),chosen.map(q=>q.id));
 for(const q of bank){const key=core.key(q), correct=key.fields?Object.fromEntries(key.fields.map(f=>[f.key,f.correct])):key.correct;
 assert.equal(core.grade(key,correct),1);assert.equal(core.grade(key,undefined),0);
 if(key.fields){delete correct[key.fields[0].key];assert.equal(core.grade(key,correct),(key.fields.length-1)/key.fields.length)}}
 assert.equal(core.uniqueSample([bank[0],bank[0],{...bank[0],id:'alias'}]).length,1);
});
test('registration, authorization, one workbook, matching row schema and retry',()=>{
 const {core,post,rows,ctx,logs}=fixture(), bank=require('../banks/azure.json'), ids=core.uniqueSample(bank).map(q=>q.id);
 const start={action:'start',ids,mode:'70-question',exam:'azure',name:'  SaMpLe DeVeLoPeR  '};
 const grant=ctx.issueDeveloperGrant_('Sample Developer');
 for(const name of ['Sample Developerr','Sample','Sample D','Sample Developer123','Sample  Developer']){
   assert.equal(post({...start,name,grant}).ok,false);
 }
 const auth=post({...start,grant});assert.ok(auth.authorized);
 const normal=post(start);assert.equal(normal.authorized,false);
 const finish=a=>({action:'finish',ticket:a.ticket,id:a.id,answers:{},duration:20});
 assert.equal(post({...finish(normal),generate:true}).ok,false);
 assert.equal(post({...finish(normal),ticket:normal.ticket+'x'}).ok,false);
 assert.equal(post({...start,ids:ids.slice(1)}).ok,false);
 const development=post({...finish(auth),generate:true});
 assert.ok(development.result.ratio>=.92&&development.result.ratio<=.98);
 const ordinary=post({...finish(normal),answers:development.answers});
 assert.deepEqual(ordinary.result,development.result);
 assert.deepEqual(rows[0].slice(0,11),rows[1].slice(0,11));assert.equal(rows[0][0],'SaMpLe DeVeLoPeR');
 assert.equal(post({...finish(auth),generate:true}).ok,true);assert.equal(rows.length,2);
 assert.ok(logs.some(s=>JSON.parse(s).generated));assert.ok(logs.some(s=>!JSON.parse(s).generated));
});
test('name validation, malformed submissions, invalid and duplicate IDs',()=>{
 const {core,post}=fixture();
 for(const n of [' Ada Lovelace ','Мария Петрова','José O’Neill'])assert.ok(core.nameValid(n));
 for(const n of ['', '    ','=FORMULA()','Ada','123 456'])assert.ok(!core.nameValid(n));
 for(const ids of [[],['unknown'],['az9-001','az9-001']]) assert.equal(post({action:'start',exam:'azure',mode:'memory',name:'Test Person',ids}).ok,false);
 assert.equal(post({action:'finish',score:100}).ok,false);
});
