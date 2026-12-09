const fs = require('node:fs');
const vm = require('node:vm');
const crypto = require('node:crypto');
const {minify} = require('terser');
const catalog = require('../catalog.json');
const read = path => fs.readFileSync(path,'utf8');
async function bundle(path, code) {
  const result=await minify(code,{mangle:{toplevel:false},compress:{passes:2},format:{comments:false}});
  fs.writeFileSync(path,result.code+'\n');
}
async function build(){
  const coreSource=read('src/core.js');
  const core=vm.runInNewContext(coreSource+'\nAssessmentCore');
  await bundle('assets/platform.min.js',coreSource+'\n'+read('src/platform.js'));
  const specs={};
  for(const exam of catalog){
    const bank=JSON.parse(read('banks/'+exam.id+'.json'));
    const adapter=read('src/exams/'+exam.id+'.js');
    const rotation=exam.engine==='rotation';
    const forms=rotation?JSON.parse(adapter.match(/const FORM_BANK=(\[.*?\]);/s)[1]):[1,2,3].map(n=>bank.filter(q=>q.form===n).map(q=>q.id));
    const modes={'70-question':70,exam:100,memory:30,pbq:16,hard:25,missed:40,sprint:50};
    if(!rotation){
      for(const mode of ['practice','exam']){
        for(const form of [1,2,3])modes['Form '+form+' · '+mode]=100;
        modes['70-question · '+mode]=70;
      }
      for(const [mode,size] of Object.entries({'Easy drill':15,'Intermediate drill':15,'Hard drill':15,'PBQ drill':16,'Acronyms & memory drill':30,'Missed-item review':100}))modes[mode+' · practice']=size;
    }
    const keys=Object.fromEntries(bank.map(q=>{
      const k=core.key(q);k.prompt=crypto.createHash('sha256').update((q.stem||q.q).normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase()).digest('hex').slice(0,24);
      if(k.fields)k.fields.forEach((field,i)=>{field.options=(q.fields||q.tasks)[i].options||[]});
      else k.options=typeof k.correct[0]==='number'?q.options.map((_,i)=>i):(q.kind==='tf'?['True','False']:q.options);
      return [q.id,k];
    }));
    specs[exam.id]={title:exam.title,forms,unique:new Set(Object.values(keys).map(k=>k.prompt)).size,modes,keys};
    await bundle('assets/'+exam.id+'.min.js','const BANK='+JSON.stringify(bank)+';\n'+(rotation?read('src/rotation.js'):'')+'\n'+adapter);
  }
  fs.mkdirSync('.private',{recursive:true});
  fs.writeFileSync('.private/Code.gs',coreSource+'\n'+read('backend/Service.gs')+'\nconst EXAMS='+JSON.stringify(specs)+';\n');
  fs.copyFileSync('backend/appsscript.json','.private/appsscript.json');
}
build().catch(error=>{console.error(error);process.exitCode=1});

