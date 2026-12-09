const SAVILL_CHAPTERS={"Describe cloud computing":83,"Describe the benefits of using cloud services":510,"Describe cloud service types":1329,"Describe the core architectural components of Azure":4092,"Describe Azure compute and networking services":5227,"Describe Azure storage services":6935,"Describe Azure identity, access, and security":2881,"Describe cost management in Azure":709,"Describe features and tools in Azure for governance and compliance":4424,"Describe features and tools for managing and deploying Azure resources":5227,"Describe monitoring tools in Azure":8030};

const STORE='azure-az900-300-savill-2026-v1'+Platform.suffix;
const FORM_BANK=[["az9-197","az9-203","az9-148","az9-259","az9-071","az9-142","az9-037","az9-191","az9-196","az9-194","az9-102","az9-035","az9-199","az9-151","az9-002","az9-202","az9-283","az9-140","az9-093","az9-038","az9-069","az9-149","az9-028","az9-292","az9-138","az9-280","az9-208","az9-298","az9-143","az9-256","az9-204","az9-094","az9-145","az9-030","az9-205","az9-007","az9-144","az9-253","az9-032","az9-001","az9-136","az9-207","az9-277","az9-147","az9-070","az9-004","az9-193","az9-039","az9-031","az9-265","az9-139","az9-096","az9-006","az9-137","az9-146","az9-274","az9-286","az9-141","az9-005","az9-036","az9-152","az9-072","az9-067","az9-065","az9-103","az9-097","az9-095","az9-271","az9-200","az9-033","az9-295","az9-105","az9-003","az9-034","az9-009","az9-206","az9-150","az9-268","az9-101","az9-198","az9-064","az9-092","az9-190","az9-209","az9-195","az9-008","az9-100","az9-201","az9-289","az9-192","az9-091","az9-066","az9-104","az9-210","az9-153","az9-068","az9-029","az9-099","az9-098","az9-262"],["az9-109","az9-214","az9-116","az9-266","az9-107","az9-011","az9-081","az9-010","az9-108","az9-162","az9-043","az9-048","az9-226","az9-260","az9-290","az9-112","az9-159","az9-111","az9-018","az9-299","az9-254","az9-161","az9-078","az9-077","az9-073","az9-227","az9-049","az9-042","az9-044","az9-171","az9-225","az9-050","az9-076","az9-115","az9-293","az9-157","az9-231","az9-041","az9-120","az9-220","az9-269","az9-114","az9-284","az9-296","az9-219","az9-168","az9-275","az9-074","az9-117","az9-229","az9-156","az9-079","az9-118","az9-166","az9-287","az9-281","az9-051","az9-158","az9-013","az9-040","az9-213","az9-221","az9-045","az9-223","az9-217","az9-167","az9-012","az9-155","az9-211","az9-017","az9-216","az9-106","az9-047","az9-263","az9-212","az9-119","az9-164","az9-272","az9-228","az9-224","az9-110","az9-113","az9-257","az9-016","az9-278","az9-230","az9-046","az9-169","az9-015","az9-080","az9-222","az9-160","az9-165","az9-215","az9-075","az9-170","az9-014","az9-218","az9-154","az9-163"],["az9-189","az9-122","az9-089","az9-024","az9-244","az9-184","az9-123","az9-061","az9-088","az9-235","az9-264","az9-172","az9-130","az9-285","az9-267","az9-181","az9-234","az9-087","az9-239","az9-090","az9-178","az9-126","az9-121","az9-297","az9-082","az9-086","az9-124","az9-188","az9-180","az9-084","az9-247","az9-291","az9-129","az9-083","az9-132","az9-060","az9-273","az9-248","az9-185","az9-288","az9-135","az9-021","az9-019","az9-250","az9-057","az9-053","az9-238","az9-252","az9-174","az9-133","az9-025","az9-054","az9-131","az9-282","az9-062","az9-128","az9-300","az9-176","az9-232","az9-134","az9-173","az9-059","az9-127","az9-240","az9-177","az9-055","az9-179","az9-233","az9-294","az9-022","az9-242","az9-237","az9-186","az9-058","az9-243","az9-187","az9-251","az9-183","az9-279","az9-276","az9-255","az9-182","az9-027","az9-023","az9-052","az9-020","az9-085","az9-125","az9-246","az9-236","az9-261","az9-175","az9-249","az9-258","az9-241","az9-056","az9-026","az9-270","az9-245","az9-063"]];
const DOMAINS=["Cloud Concepts", "Azure Architecture and Services", "Azure Management and Governance"];
const WEIGHTS={"Cloud Concepts": 28, "Azure Architecture and Services": 38, "Azure Management and Governance": 34};
const TIERS=['Easy','Intermediate','Hard'];
const $=x=>document.getElementById(x);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

let s={seed:null,cycle:1,nextForm:0,active:null,history:[]};
try{const raw=JSON.parse(localStorage.getItem(STORE)||'null');if(raw&&typeof raw==='object'&&Array.isArray(raw.history)&&Number.isInteger(raw.nextForm))s={...s,...raw};}catch(e){}
let reviewMissed=false,ticker=null,navVisible=false,terminalMemory={};

const MATRIX=bankMatrix(), BYID=Object.fromEntries(BANK.map(q=>[q.id,q]));

async function startExam(){
 if(s.active&&!s.active.submitted){if(!s.active.record){s.active.record=await Platform.identify(s.active.ids,s.active.mode||'exam');if(!s.active.record)return;save();startTicker()}$('examView').hidden=false;$('homeView').hidden=true;render();return;}
 const previous={seed:s.seed,nextForm:s.nextForm,cycle:s.cycle};
 if(s.seed===null||s.nextForm>=3){s.seed=(Math.random()*4294967295)>>>0;s.nextForm=0;if(s.history.length)s.cycle++;}
 const formNo=s.nextForm,ids=buildForms(s.seed)[formNo];
 const minutes=Number($('timerLength')?.value||90);
 const record=await Platform.identify(ids,"exam");if(!record){Object.assign(s,previous);return}
 s.active={record,orderSeed:crypto.getRandomValues(new Uint32Array(1))[0],ids,pos:0,answers:{},flags:{},submitted:false,cycle:s.cycle,form:formNo+1,startedAt:Date.now(),seconds:minutes*60,deadline:Date.now()+minutes*60000,timed:minutes>0,reviewOnly:false,mode:"exam"};
 s.nextForm+=1;reviewMissed=false;terminalMemory={};save();$('homeView').hidden=true;$('examView').hidden=false;startTicker();render();
}
async function startDrill(mode){
 if(s.active&&!s.active.submitted){alert('Finish or discard your current session before starting a drill.');return;}
 const rand=randomizer((Math.random()*4294967295)>>>0);
 let candidates=[];let take=0;let label='';
 if(mode==='70-question'){candidates=AssessmentCore.uniqueSample(BANK);take=candidates.length;label='Assessment selection · '+take+' questions';}
 if(mode==='sprint'){
   candidates=[];const r=randomizer((Math.random()*4294967295)>>>0);const domainCounts=[14,19,17];
   for(let i=0;i<DOMAINS.length;i++){const pool=shuffle(BANK.filter(q=>q.domain===DOMAINS[i]),r);candidates.push(...pool.slice(0,domainCounts[i]));}
   take=50;label='45-minute quick simulation';
 }
 else if(mode==='memory'){candidates=BANK.filter(q=>q.memory);take=30;label='Concept recall';}
 else if(mode==='pbq'){candidates=BANK.filter(q=>q.type==='pbq');take=16;label='Azure matching scenario lab';}
 else if(mode==='hard'){candidates=BANK.filter(q=>q.difficulty==='Hard');take=25;label='Hard Azure service challenge';}
 else if(mode==='missed'){
   const last=s.history.slice().reverse().find(h=>h.missedIds&&h.missedIds.length);
   if(!last){alert('Finish a practice session with missed questions first.');return;}
   candidates=last.missedIds.map(id=>BYID[id]).filter(Boolean);take=Math.min(40,candidates.length);label='Missed question review';
 }
 const ids=shuffle(candidates.slice(),rand).slice(0,take).map(q=>q.id);
 if(!ids.length){alert('No questions available for this drill.');return;}
 const record=await Platform.identify(ids,mode);if(!record)return;
 s.active={record,orderSeed:crypto.getRandomValues(new Uint32Array(1))[0],ids,pos:0,answers:{},flags:{},submitted:false,cycle:s.cycle,form:label,startedAt:Date.now(),seconds:mode==='sprint'?2700:0,deadline:mode==='sprint'?Date.now()+2700000:0,timed:mode==='sprint',reviewOnly:false,mode};
 if(mode==="70-question"){const mins=Number($("timerLength")?.value??90);Object.assign(s.active,{seconds:mins*60,deadline:Date.now()+mins*60000,timed:mins>0})}
 reviewMissed=false;terminalMemory={};save();$('homeView').hidden=true;$('examView').hidden=false;startTicker();render();
}

function renderHome(){
 const next=nextInfo(),pending=s.active&&!s.active.submitted,tries=s.history.length;
 $('topStatus').textContent=pending?'Practice in progress':'300 questions · 3 unique exam forms';
 $('homeView').innerHTML=`
 <div class="hero"><div class="eyebrow">MICROSOFT AZURE FUNDAMENTALS · AZ-900</div><h1>Understand Azure. <span class="accent">Pass with confidence.</span></h1>
 <p class="lede">A 300-question, offline practice studio mapped to Microsoft's skills measured as of July 20, 2026. Built as an independent study companion to John Savill's Azure Fundamentals training. Practice across three unique 100-question forms, interactive Azure matching scenarios, and focused recall drills.</p>
 <div class="v8banner"><strong>UPDATED FOR THE JULY 2026 AZ-900 OBJECTIVES</strong><span>28% Cloud Concepts · 38% Azure Architecture &amp; Services · 34% Management &amp; Governance</span><span>Official AZ-900 passing score: 700 (scaled). Microsoft fundamentals exams typically allow 45 minutes for exam questions. This is a practice tool with extended 100-question forms.</span></div>
 <div class="statgrid"><div class="statbox"><strong>300</strong><span>Independently authored questions</span></div><div class="statbox"><strong>100</strong><span>Per rotating exam form</span></div><div class="statbox"><strong>48</strong><span>Interactive 3-step Azure matching labs</span></div><div class="statbox"><strong>90</strong><span>Service names &amp; concept drills</span></div></div></div>
 <div class="resourcepanel"><div class="eyebrow">Recommended study resources</div><h2>Learn it with John Savill + Microsoft Learn</h2><p>Study the concept, then answer questions without hints. Review the explanations and revisit your weak areas.</p>
 <div class="resource-links"><a href="https://www.youtube.com/watch?v=ukzA54oxToc" target="_blank" rel="noopener">▶ John Savill · AZ-900 2027 Study Cram (Nov 30, 2026)</a>
 <a href="https://www.youtube.com/channel/UCpIn7ox7j7bH_OFj7tYouOQ" target="_blank" rel="noopener">▶ John Savill's Technical Training channel</a>
 <a href="https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-900" target="_blank" rel="noopener">▣ Microsoft's official AZ-900 study guide</a>
 <a href="https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/" target="_blank" rel="noopener">▣ Official Microsoft practice assessment &amp; exam details</a></div>
 </div>
 <div class="homegrid"><div class="card"><div class="eyebrow">EXAM PRACTICE</div><h2>${pending?(s.active.mode!=='exam'?`Continue ${esc(s.active.form)}`:`Continue form ${s.active.form} of 3`):`Start rotation ${next.cycle} · Form ${next.form}/3`}</h2>
 <p>${pending?'Your answers and navigation are automatically preserved in this browser.':'The first three forms cover all 300 questions with no repeat items. New rotations reshuffle the same bank.'}</p>
 <div class="featuregrid"><div class="feature"><b>30 Easy</b>Fundamentals and identification</div><div class="feature"><b>45 Intermediate</b>Azure service selection and real-world scenarios</div><div class="feature"><b>25 Hard</b>Close distinctions and architecture trade-offs</div><div class="feature"><b>16 Matching Labs</b>Three scored decisions per lab</div></div>
 <div class="selectrow"><label for="timerLength">Practice timer</label><select id="timerLength" ${pending?'disabled':''}><option value="90">90 minutes · extended 100 questions</option><option value="120">120 minutes · relaxed review</option><option value="0">Untimed · learning mode</option></select><button id="startBtn" type="button" class="btn">${pending?'Resume test':'Start 100-question form'}</button>${pending?'<button class="btn warn" id="discardBtn" type="button">Discard attempt</button>':''}</div>
 <p class="notebox">Microsoft's actual fundamentals exam question time is generally 45 minutes. Use the <strong>45-minute quick simulation</strong> below for more realistic pacing. Raw practice percentages are not Microsoft's scaled scores.</p></div>
 <div class="card"><div class="eyebrow">COVERAGE DASHBOARD</div><h2>Official exam objective alignment</h2><div class="domainbars">${DOMAINS.map(d=>`<div class="domainbar"><span>${esc(d)}</span><b>${WEIGHTS[d]}%</b><div class="track"><div class="fill" style="width:${WEIGHTS[d]*2.63}%"></div></div></div>`).join('')}</div>
 <h3>Recent results</h3><div class="history">${tries?s.history.slice(-6).reverse().map(h=>`<div class="historyrow"><span>${h.mode&&h.mode!=='exam'?esc(h.form):`Rotation ${h.cycle} · Form ${h.form}`}<br><span class="muted">${new Date(h.date).toLocaleDateString()}</span></span><strong>${h.score.toFixed(1)} / ${h.total||100}</strong></div>`).join(''):'<span class="muted">No submitted sessions yet. Your performance history will appear here.</span>'}</div></div></div>
 <div class="card drillbar"><div class="eyebrow">FOCUSED PRACTICE · DOES NOT USE YOUR FULL EXAM FORMS</div><h2>Train what you haven't mastered yet</h2><p>Try a fast 45-minute scenario simulation, review services by name, solve Azure matching exercises, or revisit missed questions.</p>
 <div class="drillbuttons"><button class="btn" id="sprintDrill" ${pending?'disabled':''}>45-minute realistic sprint · 50 questions</button><button class="btn ghost" id="memoryDrill" ${pending?'disabled':''}>Concept recall · 30</button><button class="btn ghost" id="pbqDrill" ${pending?'disabled':''}>Interactive matching labs · 16</button><button class="btn ghost" id="hardDrill" ${pending?'disabled':''}>Hard challenge · 25</button><button class="btn ghost" id="missedDrill" ${pending?'disabled':''}>Retake recent misses</button></div>
 <p class="notebox">Question text and explanations are independently authored, not copied from Microsoft exams or John Savill's videos. These matching labs are educational simulations, not a claim about the number or kind of interactive questions on the official test. Not affiliated with or endorsed by Microsoft or John Savill.</p></div>`;
 Platform.selection($('homeView'),()=>startDrill('70-question'),pending);
 $('startBtn').onclick=startExam;
 for(const [id,mode] of [['sprintDrill','sprint'],['memoryDrill','memory'],['pbqDrill','pbq'],['hardDrill','hard'],['missedDrill','missed']]){const b=$(id);if(b)b.onclick=()=>startDrill(mode)}
 const discard=$('discardBtn');if(discard)discard.onclick=()=>{if(confirm('Discard this attempt and move to the next form? Saved answers will be lost.')){s.active=null;save();renderHome()}};
}

function exportResults(){if(!s.active?.submitted){alert('Submit your exam before exporting results.');return}
 const q=current(),lines=[`Microsoft AZ-900 Azure Fundamentals — 300-question practice studio`,`Rotation ${s.active.cycle}, attempt ${s.active.form}`,`Score: ${gradeSum(q).toFixed(2)} / ${q.length}`,`Answered completely: ${completeCount()} / ${q.length}`,'','MISSED OR PARTIALLY CREDITED QUESTIONS',''];
 for(let i=0;i<q.length;i++){let x=q[i],g=grade(x);if(g>=.999)continue;lines.push(`#${i+1} [${x.domain} · ${x.difficulty}] ${x.stem}`,`Earned: ${(g*100).toFixed(0)}% of point`);
 if(x.type==='pbq'){for(const f of x.fields)lines.push(`${f.label}: Answered ${response(x)[f.key]||'(blank)'} | Correct: ${f.correct}`)}else{lines.push(`Your answer: ${response(x).map(j=>x.options[j]).join('; ')||'(blank)'}`,`Correct: ${x.correct.map(j=>x.options[j]).join('; ')}`)}lines.push(`Explanation: ${x.why}`,'')}
 const blob=new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=`AZ900_Azure_Practice_${String(s.active.form).replace(/[^a-z0-9]/gi,'_')}_Results.txt`;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
}

function renderResults(){const q=current(),score=gradeSum(q),notFull=q.map((x,i)=>grade(x)<.999?i:-1).filter(i=>i>=0);const domainRows=DOMAINS.map(d=>{const list=q.filter(x=>x.domain===d);return [d,gradeSum(list),list.length]});const tierRows=TIERS.map(t=>{const list=q.filter(x=>x.difficulty===t);return [t,gradeSum(list),list.length]});const lab=q.filter(x=>x.type==='pbq');
 $('resultView').hidden=false;
 $('resultView').innerHTML=`<div class="results"><div class="eyebrow">${s.active.mode!=="exam"?s.active.form:`Exam complete · rotation ${s.active.cycle} · form ${s.active.form}/3`}</div><h2>Practice results</h2><div class="large-score">${score.toFixed(1)}<small style="font-size:26px;letter-spacing:0;color:#b7c9e1"> / ${q.length}</small></div><p style="color:#b3c4df">${completeCount()} fully answered · ${notFull.length} missed or partially credited · Lab score ${gradeSum(lab).toFixed(1)} / ${lab.length}</p><div class="score-columns">${breakdown(domainRows)}${breakdown(tierRows)}</div><h3>Review weak spots</h3><div class="missedchips">${notFull.length?notFull.map(i=>`<button data-jump="${i}">Question ${i+1}</button>`).join(''):'<span class="muted">Perfect result — no missed items.</span>'}</div><div class="split" style="flex-wrap:wrap"><button class="btn ghost" id="reviewAll" type="button">Review all questions</button><button class="btn ghost" id="reviewMissed" type="button">Review only missed</button><button class="btn" id="nextExam" type="button">${s.active.mode!=="exam"?"Back to overview":s.nextForm===3?'Start new 300-question rotation':'Start next unique attempt'}</button><button class="btn ghost" id="exportResults" type="button">Download missed-question report</button></div><p class="muted" style="font-size:12px">Raw practice scores are not the official Microsoft scaled score (passing threshold: 700). Matching exercises award partial credit in this simulator; Microsoft determines actual exam scoring.</p></div>`;
 $('resultView').insertAdjacentHTML('afterbegin',Platform.resultHeader(s.active,gradeSum(q),q.length));Platform.refresh(s.active);
 $('nextExam').onclick=()=>{if(s.active.mode!=='exam')home();else startExam()};$('exportResults').onclick=exportResults;
 $('reviewAll').onclick=()=>{reviewMissed=false;render();move(0)};
 $('reviewMissed').onclick=()=>{reviewMissed=true;render();if(notFull.length)move(notFull[0])};
 $('resultView').querySelectorAll('[data-jump]').forEach(el=>el.onclick=()=>move(Number(el.dataset.jump)));
}
function renderNav(){const q=current(),a=s.active;$('navGrid').innerHTML=q.map((x,i)=>`<button type="button" class="num ${i===a.pos?'active':''} ${complete(x)?'done':''} ${flagged(x)?'flagged':''} ${x.type==='pbq'?'pbq-num':''}" aria-label="Question ${i+1}${x.type==='pbq'?', PBQ':''}" data-jump="${i}">${i+1}</button>`).join('');$('navGrid').querySelectorAll('[data-jump]').forEach(el=>el.onclick=()=>move(Number(el.dataset.jump)));
 $('pbqJump').innerHTML=q.map((x,i)=>x.type==='pbq'?`<button data-jump="${i}">${i+1}</button>`:'').join('');$('pbqJump').querySelectorAll('[data-jump]').forEach(el=>el.onclick=()=>move(Number(el.dataset.jump)));
 $('domainMini').innerHTML=DOMAINS.map(d=>{let list=q.filter(x=>x.domain===d);return `<div class="meterrow"><div class="meterhead"><span>${esc(d)}</span><span>${list.filter(complete).length}/${list.length}</span></div><div class="meter"><span style="width:${list.length?list.filter(complete).length/list.length*100:0}%"></span></div></div>`}).join('');
 $('submitSide').hidden=a.submitted;$('exportSide').hidden=!a.submitted;
}
function render(){const a=s.active;Platform.bind(a,save);if(!a)return renderHome();const questions=current(),q=questions[a.pos],answered=completeCount();
 $('topStatus').textContent=a.submitted?'Session submitted':`Question ${a.pos+1} / ${questions.length}`;
 $('examTitle').textContent=a.mode!=="exam"?a.form:`Rotation ${a.cycle} · Attempt ${a.form} / 3`;
 $('examMeta').innerHTML=`<span>${answered}/${questions.length} complete</span><span>•</span><span>${questions.filter(q=>q.difficulty==='Easy').length} easy · ${questions.filter(q=>q.difficulty==='Intermediate').length} intermediate · ${questions.filter(q=>q.difficulty==='Hard').length} hard</span><span>•</span><span>${questions.filter(x=>x.type==='pbq').length} matching labs</span><span>•</span><span>${Object.values(a.flags).filter(Boolean).length} flagged</span>${a.submitted?'<span class="tag">SUBMITTED</span>':''}`;
 $('progressbar').style.width=(answered/questions.length*100)+'%';notifyTime();renderNav();
 $('questionCard').innerHTML=renderQuestion(q,a.pos);wireQuestionHandlers(q);
 if(a.submitted)renderResults();else $('resultView').hidden=true;
}

function renderQuestion(q,i){const a=s.active,submitted=a.submitted,score=grade(q);let opts='';
 if(q.type==='pbq')opts=renderPBQ(q);
 else {
  const selected=response(q),order=choiceOrder(q,-1);
  opts=`<div class="options">${order.map((ix,orderI)=>{const chosen=selected.includes(ix),correct=submitted&&q.correct.includes(ix);return `<button type="button" data-choose="${ix}" class="option ${chosen?'selected':''} ${submitted&&correct?'correctAfter':''} ${submitted&&chosen&&!correct?'wrongAfter':''}" ${submitted?'disabled':''}><span class="letter">${String.fromCharCode(65+orderI)}</span><span class="optiontext">${esc(q.options[ix])}</span>${submitted&&correct?'✓':submitted&&chosen?'✕':''}</button>`}).join('')}</div>`;
 }
 const hint=submitted?'':`<details class="hint"><summary>Reveal a hint</summary><p>${esc(q.hint||'Review the exact service behavior and requirement before choosing.')}</p></details>`;
 const explain=submitted?`<div class="answerFeedback ${score>.999?'good':'bad'}"><h4>${score>.999?'✓ Correct':'Review this question'} ${q.type==='pbq'?'· '+Math.round(score*100)+'% lab credit':''}</h4><p>${esc(q.why)}</p><div class="sourceRef"><b>Study alignment:</b> ${esc(q.source||'Microsoft AZ-900 study objectives (July 2026)')} · <a href="https://www.youtube.com/watch?v=ukzA54oxToc&t=${SAVILL_CHAPTERS[q.objective]||0}s" target="_blank" rel="noopener" style="color:#8acffc">Study related John Savill chapter ↗</a></div>${q.type==='pbq'?q.fields.map(f=>`<div class="reviewOption ${response(q)[f.key]===f.correct?'yes':'no'}"><b>${esc(f.label)}</b><div>Your choice: ${esc(response(q)[f.key]||'(no selection)')}</div><div>Correct: ${esc(f.correct)}</div></div>`).join(''):`<div class="reviewOptions">Correct: <b>${esc(correctAnswerText(q))}</b></div>`}</div>`:'';
 return `<div class="qtop"><span class="qidx">QUESTION ${i+1} / ${current().length}</span><span class="tag ${q.difficulty.toLowerCase()}">${esc(q.difficulty)}</span><span class="tag">${esc(q.domain)}</span>${q.type==='pbq'?'<span class="tag pbq">MATCHING SCENARIO</span>':q.type==='multi'?'<span class="tag">SELECT ALL THAT APPLY</span>':''}${q.memory?'<span class="tag">MEMORIZATION</span>':''}</div><h2 class="stem">${esc(q.stem)}</h2>${q.type==='multi'?'<p class="helper">Select every correct answer. This question uses exact-match grading.</p>':''}${opts}${hint}${explain}<div class="qactions"><button class="btn ghost" id="prevBtn" type="button" ${i===0?'disabled':''}>← Previous</button><button class="btn ghost" id="flagBtn" type="button">${flagged(q)?'⚑ Unflag':'⚑ Flag'}</button><span class="spacer"></span><button class="btn ghost" id="nextBlank" type="button">Next unanswered</button><button class="btn ink" id="nextBtn" type="button">${i===current().length-1?'Back to first →':'Next question →'}</button>${!submitted?'<button class="btn" id="submitMain" type="button">Submit session</button>':''}</div>`;
}
function fieldSelect(q,f,idx){const value=response(q)[f.key]||'',options=choiceOrder(q,idx);return `<div class="simfield"><label for="sel-${idx}">${idx+1}. ${esc(f.label)}</label><select class="simselect ${value?'chosen':''}" id="sel-${idx}" data-field="${f.key}" ${s.active.submitted?'disabled':''}><option value="">Choose a configuration…</option>${options.map(x=>`<option value="${esc(encodeURIComponent(x))}" ${value===x?'selected':''}>${esc(x)}</option>`).join('')}</select></div>`}

function azureDiagram(q){
 const maps={
  cloud:['BUSINESS REQUIREMENT','CLOUD SERVICE MODEL','EXPECTED OUTCOME'],
  architecture:['WORKLOAD / NETWORK','AZURE RESOURCE CHOICE','DESIGNED SOLUTION'],
  governance:['RESOURCE / TELEMETRY','POLICY OR TOOL','COMPLIANT RESULT']};
 const labels=maps[q.kind]||maps.cloud;
 return `<div class="azure-workspace"><div class="azure-workspace-head"><span class="az-dot"></span> AZURE CONFIGURATION REVIEW <span class="az-muted">SANDBOX · NO LIVE AZURE CONNECTION</span></div><div class="azure-workspace-title">${esc(q.visual||q.topic)}</div><div class="azure-flow">${labels.map((label,i)=>`<div class="azure-flow-node"><span class="node-num">0${i+1}</span>${esc(label)}</div>`).join('<div class="flow-arrow">→</div>')}</div><p class="azure-workspace-sub">Review all three requirements. You can earn partial credit for each correct selection.</p></div>`;
}
function renderPBQ(q){return `<div class="lab"><div class="labtop"><span class="liveDot"></span> ${esc(q.topic)} · 3 independent decisions · partial credit</div><div class="labscene"><p>${esc(q.scene)}</p>${azureDiagram(q)}<div class="simfields">${q.fields.map((f,i)=>fieldSelect(q,f,i)).join('')}</div><p class="muted" style="font-size:11px;margin:15px 0 0">Educational matching simulation. Every correct choice earns one-third of this lab question's score. This does not connect to an Azure subscription.</p></div></div>`}

$('homeBtn').onclick=home;$('navToggle').onclick=()=>{$('sidePanel').classList.toggle('open');navVisible=$('sidePanel').classList.contains('open')};$('submitSide').onclick=()=>submitExam();$('exportSide').onclick=exportResults;
window.addEventListener('keydown',e=>{if(!$('examView').hidden&&s.active&&!s.active.submitted&&!['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName)&&!e.ctrlKey&&!e.metaKey){if(e.key==='ArrowRight')navigate(1);if(e.key==='ArrowLeft')navigate(-1)}});
window.addEventListener('beforeunload',save);
if(s.active&&!s.active.submitted&&!s.active.record){renderHome()}else if(s.active){if(s.active.submitted||s.active.ids?.length>0){$('homeView').hidden=true;$('examView').hidden=false;startTicker();render()}else renderHome()}else renderHome();
