function hash(s){let h=2166136261>>>0;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),16777619)>>>0}return h}

function randomizer(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296}}

function shuffle(xs,r){for(let i=xs.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[xs[i],xs[j]]=[xs[j],xs[i]]}return xs}

function save(){try{localStorage.setItem(STORE,JSON.stringify(s))}catch(e){}}

function bankMatrix(){const pools={};for(const d of DOMAINS)for(const t of TIERS)pools[d+'|'+t]=[];for(const q of BANK)pools[q.domain+'|'+q.difficulty].push(q);return pools}

function buildForms(seed){
 const rand=randomizer(seed); const forms=FORM_BANK.map(a=>shuffle(a.slice(),rand));
 return shuffle(forms,rand);
}

function nextInfo(){return {form:s.nextForm>=3?1:s.nextForm+1,cycle:s.nextForm>=3?s.cycle+1:s.cycle}}

function current(){return s.active?.ids?.map(id=>BYID[id])||[]}

function response(q){const a=s.active?.answers?.[q.id];return q.type==='pbq'?(a&&typeof a==='object'&&!Array.isArray(a)?a:{}):(Array.isArray(a)?a:[])}

function complete(q){const a=response(q);return q.type==='pbq'?q.fields.every(f=>!!a[f.key]):a.length>0}

function flagged(q){return !!s.active.flags[q.id]}

function completeCount(){return current().filter(complete).length}

function grade(q){return AssessmentCore.grade(AssessmentCore.key(q),response(q))}

function gradeSum(questions){return questions.reduce((v,q)=>v+grade(q),0)}

function shuffleOptions(q,which){let pool=q.type==='pbq'?q.fields[which].options.map(x=>x):q.options.map((_,i)=>i);return shuffle(pool,randomizer((s.active?.orderSeed??s.seed??1)^hash(q.id+':'+which)))}

function notifyTime(){if(!s.active)return;const a=s.active;if(a.timed&&!a.submitted){a.seconds=Math.max(0,Math.ceil((a.deadline-Date.now())/1000));if(a.seconds<=0){submitExam(true);return;} }const mm=Math.floor(a.seconds/60),ss=a.seconds%60;$('timeChip').textContent=(a.timed?'⏱ ':'Untimed · ')+`${String(mm).padStart(2,'0')}:${String(ss).padStart(2,'0')}`;}

function startTicker(){if(ticker)clearInterval(ticker);ticker=setInterval(()=>{if(s.active&&!s.active.submitted){notifyTime();if(Date.now()%10<2)save()}},1000);}

function home(){Platform.bind(null);save();$('examView').hidden=true;$('homeView').hidden=false;renderHome();}

function setResponseMC(q,value){if(s.active.submitted)return;const old=response(q).slice();if(q.type==='multi'){s.active.answers[q.id]=old.includes(value)?old.filter(x=>x!==value):[...old,value]}else s.active.answers[q.id]=[value];save();render()}

function setPBQ(q,key,value){if(s.active.submitted)return;s.active.answers[q.id]={...response(q),[key]:value};save();render()}

function move(i){s.active.pos=Math.max(0,Math.min(current().length-1,i));save();render();window.scrollTo({top:0,behavior:'smooth'})}

function moveNextBlank(){const q=current(),pos=s.active.pos;for(let k=1;k<=q.length;k++){const ix=(pos+k)%q.length;if(!complete(q[ix])){move(ix);return}}move((pos+1)%q.length)}

function navigate(delta){const q=current(),pos=s.active.pos;if(s.active.submitted&&reviewMissed){for(let k=1;k<=q.length;k++){let ix=(pos+k*delta+q.length*100)%q.length;if(grade(q[ix])<.999){move(ix);return}}}move(pos+delta)}

async function submitExam(force=false){const a=s.active;if(!a||a.submitted)return;const answered=completeCount();if(!force&&answered<current().length&&!confirm(`You have ${current().length-answered} incomplete questions. Submit now?`))return;
 if(!await Platform.complete(a,save))return;
 a.submitted=true;a.seconds=Math.max(0,a.timed?Math.ceil((a.deadline-Date.now())/1000):a.seconds);a.timed=false;
 const score=gradeSum(current());s.history.push({cycle:a.cycle,form:a.form,mode:a.mode||'exam',date:new Date().toISOString(),score:Math.round(score*100)/100,total:current().length,answered,missedIds:current().filter(q=>grade(q)<.999).map(q=>q.id)});save();render();window.scrollTo({top:0,behavior:'smooth'});}

function formatPct(x){return Math.round(x*10)/10+'%'}

function breakdown(rows){return `<div class="score-col">${rows.map(([label,score,total])=>`<div class="meterrow"><div class="meterhead"><span>${esc(label)}</span><b>${formatPct(total?score/total*100:0)}</b></div><div class="meter"><span style="width:${total?score/total*100:0}%"></span></div></div>`).join('')}</div>`}

function choiceOrder(q,i){return shuffleOptions(q,i)}

function correctAnswerText(q){return q.correct.map(i=>q.options[i]).join(' · ')}

function fieldButtonChoices(q,f,idx,cls='plugchoices'){const value=response(q)[f.key]||'';return `<div style="font-size:13px;font-weight:900;margin:9px 0;color:#bdcfe5">${idx+1}. ${esc(f.label)}</div><div class="${cls}">${choiceOrder(q,idx).map(x=>`<button type="button" class="diagram-node clickable ${value===x?'active':''}" data-pbq-field="${f.key}" data-pbq-value="${esc(encodeURIComponent(x))}" ${s.active.submitted?'disabled':''}>${esc(x)}</button>`).join('')}</div>`}

function scenePanel(body,title='LIVE SIMULATION'){return `<div class="simPanel"><h4>${esc(title)}</h4>${body}</div>`}

function nodeFlow(nodes){const labels=nodes||[];return `<div class="diagram-grid">${labels.map((x,i)=>`<div class="diagram-node" style="border-color:${i%3===0?'#578db5':'#4a6585'}">${esc(x)}</div>`).join('')}</div>`}

function wireQuestionHandlers(q){const el=$('questionCard');
 el.onclick=e=>{const btn=e.target.closest('button');if(!btn)return;
  if(btn.dataset.choose!==undefined){setResponseMC(q,Number(btn.dataset.choose));return}
  if(btn.dataset.pbqField){setPBQ(q,btn.dataset.pbqField,decodeURIComponent(btn.dataset.pbqValue));return}
  if(btn.id==='prevBtn'){navigate(-1);return}if(btn.id==='nextBtn'){navigate(1);return}if(btn.id==='nextBlank'){moveNextBlank();return}if(btn.id==='flagBtn'){s.active.flags[q.id]=!s.active.flags[q.id];save();render();return}if(btn.id==='submitMain'){submitExam();return}
  if(btn.id==='runCommand'){const value=$('terminalCommand')?.value.trim()||'';if(!value)return;const cmds=q.commands||{};const k=Object.keys(cmds).find(k=>k.toLowerCase()===value.toLowerCase());const out=k?cmds[k]:'Command not available in this read-only simulation.';terminalMemory[q.id]=(terminalMemory[q.id]||'C:\\>')+'\nC:\\> '+value+'\n'+out;$('terminalOutput').textContent=terminalMemory[q.id];$('terminalCommand').value='';return}
 };
 el.onchange=e=>{if(e.target.matches('select[data-field]'))setPBQ(q,e.target.dataset.field,decodeURIComponent(e.target.value||''))};
 el.onkeydown=e=>{if(e.target.id==='terminalCommand'&&e.key==='Enter'){$('runCommand')?.click();e.preventDefault()}};
}
