

const STORE='network-n10-009-300-messer-2026-v1'+Platform.suffix;
const FORM_BANK=[["net-253","net-265","net-196","net-115","net-091","net-187","net-190","net-019","net-154","net-061","net-232","net-199","net-133","net-244","net-259","net-031","net-058","net-139","net-208","net-268","net-118","net-013","net-094","net-263","net-241","net-175","net-238","net-250","net-255","net-267","net-235","net-112","net-121","net-124","net-220","net-258","net-067","net-160","net-022","net-223","net-254","net-055","net-229","net-214","net-142","net-178","net-046","net-136","net-264","net-145","net-151","net-181","net-262","net-082","net-184","net-004","net-261","net-085","net-266","net-109","net-247","net-010","net-100","net-130","net-070","net-163","net-211","net-172","net-028","net-040","net-097","net-148","net-260","net-052","net-205","net-202","net-169","net-157","net-025","net-064","net-073","net-217","net-103","net-256","net-001","net-049","net-166","net-193","net-106","net-007","net-076","net-037","net-257","net-127","net-088","net-226","net-043","net-016","net-034","net-079"],["net-116","net-041","net-047","net-227","net-206","net-128","net-155","net-092","net-101","net-059","net-080","net-182","net-038","net-272","net-218","net-278","net-173","net-095","net-023","net-074","net-140","net-029","net-203","net-026","net-209","net-221","net-158","net-273","net-170","net-200","net-053","net-188","net-271","net-197","net-050","net-179","net-224","net-098","net-281","net-276","net-134","net-119","net-236","net-275","net-269","net-164","net-137","net-167","net-143","net-233","net-077","net-191","net-014","net-230","net-086","net-068","net-248","net-011","net-279","net-194","net-277","net-161","net-110","net-044","net-283","net-245","net-032","net-017","net-239","net-083","net-008","net-149","net-215","net-065","net-104","net-002","net-071","net-282","net-089","net-131","net-062","net-212","net-284","net-152","net-122","net-251","net-113","net-274","net-020","net-125","net-242","net-185","net-146","net-005","net-035","net-280","net-056","net-270","net-107","net-176"],["net-018","net-096","net-189","net-297","net-243","net-228","net-298","net-129","net-036","net-180","net-099","net-246","net-213","net-237","net-123","net-114","net-120","net-153","net-072","net-159","net-060","net-289","net-111","net-039","net-084","net-006","net-192","net-054","net-292","net-057","net-201","net-144","net-285","net-171","net-108","net-286","net-291","net-183","net-078","net-204","net-132","net-162","net-198","net-075","net-012","net-117","net-045","net-063","net-126","net-138","net-290","net-009","net-156","net-231","net-027","net-042","net-003","net-294","net-165","net-293","net-105","net-225","net-051","net-087","net-168","net-300","net-249","net-287","net-296","net-135","net-090","net-081","net-048","net-207","net-147","net-288","net-177","net-150","net-069","net-234","net-066","net-240","net-033","net-216","net-141","net-219","net-210","net-174","net-195","net-222","net-186","net-024","net-252","net-030","net-093","net-295","net-299","net-015","net-021","net-102"]];
const DOMAINS=["Networking Concepts", "Network Implementation", "Network Operations", "Network Security", "Network Troubleshooting"];
const WEIGHTS={"Networking Concepts": 23, "Network Implementation": 20, "Network Operations": 19, "Network Security": 14, "Network Troubleshooting": 24};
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
   candidates=[];const r=randomizer((Math.random()*4294967295)>>>0);const domainCounts=[12,10,9,7,12];
   for(let i=0;i<DOMAINS.length;i++){const pool=shuffle(BANK.filter(q=>q.domain===DOMAINS[i]),r);candidates.push(...pool.slice(0,domainCounts[i]));}
   take=50;label='50-minute quick simulation';
 }
 else if(mode==='memory'){candidates=BANK.filter(q=>q.memory);take=30;label='Concept recall';}
 else if(mode==='pbq'){candidates=BANK.filter(q=>q.type==='pbq');take=16;label='Network diagnostic PBQ lab';}
 else if(mode==='hard'){candidates=BANK.filter(q=>q.difficulty==='Hard');take=25;label='Hard networking challenge';}
 else if(mode==='missed'){
   const last=s.history.slice().reverse().find(h=>h.missedIds&&h.missedIds.length);
   if(!last){alert('Finish a practice session with missed questions first.');return;}
   candidates=last.missedIds.map(id=>BYID[id]).filter(Boolean);take=Math.min(40,candidates.length);label='Missed question review';
 }
 const ids=shuffle(candidates.slice(),rand).slice(0,take).map(q=>q.id);
 if(!ids.length){alert('No questions available for this drill.');return;}
 const record=await Platform.identify(ids,mode);if(!record)return;
 s.active={record,orderSeed:crypto.getRandomValues(new Uint32Array(1))[0],ids,pos:0,answers:{},flags:{},submitted:false,cycle:s.cycle,form:label,startedAt:Date.now(),seconds:mode==='sprint'?3000:0,deadline:mode==='sprint'?Date.now()+3000000:0,timed:mode==='sprint',reviewOnly:false,mode};
 if(mode==="70-question"){const mins=Number($("timerLength")?.value??90);Object.assign(s.active,{seconds:mins*60,deadline:Date.now()+mins*60000,timed:mins>0})}
 reviewMissed=false;terminalMemory={};save();$('homeView').hidden=true;$('examView').hidden=false;startTicker();render();
}

function renderHome(){
 const next=nextInfo(),pending=s.active&&!s.active.submitted,tries=s.history.length;
 $('topStatus').textContent=pending?'Practice in progress':'300 questions · 3 unique exam forms';
 $('homeView').innerHTML=`
 <div class="hero"><div class="eyebrow">COMPTIA NETWORK+ N10-009 · PROFESSOR MESSER STUDY EDITION</div><h1>Build the network. <span class="accent">Diagnose the failure.</span></h1>
 <p class="lede">A complete offline 300-question Network+ practice studio, structured around CompTIA’s N10-009 (V9) exam objectives and Professor Messer’s 87-video free course. Three non-overlapping forms, realistic networking decisions, subnetting labs, and clear explanations.</p>
 <div class="v8banner"><strong>NETWORK+ V9 · N10-009</strong><span>23% Networking Concepts · 20% Implementation · 19% Operations · 14% Security · 24% Troubleshooting</span><span>Official exam: up to 90 questions in 90 minutes, passing score 720/900 (scaled). This independent practice tool uses extended 100-question forms.</span></div>
 <div class="statgrid"><div class="statbox"><strong>300</strong><span>Independently authored questions</span></div><div class="statbox"><strong>100</strong><span>Per rotating exam form</span></div><div class="statbox"><strong>48</strong><span>Interactive 3-decision PBQ labs</span></div><div class="statbox"><strong>90</strong><span>Concept and acronym recall questions</span></div></div></div>
 <div class="resourcepanel"><div class="eyebrow">RECOMMENDED LEARNING</div><h2>Study with Professor Messer</h2><p>Follow the objective-aligned videos, then use these original questions to test your understanding of the same technologies. The practice questions were not copied from his course or tests.</p>
 <div class="resource-links"><a href="https://www.professormesser.com/network-plus/n10-009/n10-009-video/n10-009-training-course/" target="_blank" rel="noopener">▶ Professor Messer · Free N10-009 course (87 videos)</a>
 <a href="https://www.professormesser.com/get-n10-009-network-plus-certified/" target="_blank" rel="noopener">▣ Messer's Network+ study resources</a>
 <a href="https://www.professormesser.com/network-plus/n10-009/n10-009-study-group/n10-009-network-study-group-replay/" target="_blank" rel="noopener">▶ N10-009 live study-group replays</a>
 <a href="https://www.comptia.org/en-us/certifications/network/" target="_blank" rel="noopener">▣ CompTIA · Official Network+ exam details</a></div>
 </div>
 <div class="homegrid"><div class="card"><div class="eyebrow">EXAM PRACTICE</div><h2>${pending?(s.active.mode!=='exam'?`Continue ${esc(s.active.form)}`:`Continue form ${s.active.form} of 3`):`Start rotation ${next.cycle} · Form ${next.form}/3`}</h2>
 <p>${pending?'Your answers and current position are saved locally in this browser.':'The first three forms cover all 300 distinct questions with no repeats; later rotations reshuffle the same bank.'}</p>
 <div class="featuregrid"><div class="feature"><b>30 Easy</b>Concept identification and recall</div><div class="feature"><b>45 Intermediate</b>Network operations and implementation</div><div class="feature"><b>25 Hard</b>Diagnostics and close technical distinctions</div><div class="feature"><b>16 Interactive PBQs</b>Three independently scored actions per lab</div></div>
 <div class="selectrow"><label for="timerLength">Practice timer</label><select id="timerLength" ${pending?'disabled':''}><option value="90">90 minutes · extended 100 questions</option><option value="120">120 minutes · relaxed review</option><option value="0">Untimed · study mode</option></select><button id="startBtn" type="button" class="btn">${pending?'Resume test':'Start 100-question form'}</button>${pending?'<button class="btn warn" id="discardBtn" type="button">Discard attempt</button>':''}</div>
 <p class="notebox">You should not compare raw practice percentages directly with CompTIA’s scaled 720 passing score. PBQs here are three-action simulations, not exact replicas of the real Network+ interface.</p></div>
 <div class="card"><div class="eyebrow">OBJECTIVE COVERAGE</div><h2>Five domain blueprint</h2><div class="domainbars">${DOMAINS.map(d=>`<div class="domainbar"><span>${esc(d)}</span><b>${WEIGHTS[d]}%</b><div class="track"><div class="fill" style="width:${WEIGHTS[d]*3.8}%"></div></div></div>`).join('')}</div>
 <h3>Recent attempts</h3><div class="history">${tries?s.history.slice(-6).reverse().map(h=>`<div class="historyrow"><span>${h.mode&&h.mode!=='exam'?esc(h.form):`Rotation ${h.cycle} · Form ${h.form}`}<br><span class="muted">${new Date(h.date).toLocaleDateString()}</span></span><strong>${h.score.toFixed(1)} / ${h.total||100}</strong></div>`).join(''):'<span class="muted">No submitted sessions yet. Your completed results will appear here.</span>'}</div></div></div>
 <div class="card drillbar"><div class="eyebrow">FOCUSED PRACTICE · DOES NOT ADVANCE FULL EXAM ROTATION</div><h2>Fix your weak spots</h2><p>Try a realistic quick assessment, memorize network technologies and ports, work through PBQs, and revisit misses.</p>
 <div class="drillbuttons"><button class="btn" id="sprintDrill" ${pending?'disabled':''}>50-minute simulation · 50 questions</button><button class="btn ghost" id="memoryDrill" ${pending?'disabled':''}>Concept recall · 30</button><button class="btn ghost" id="pbqDrill" ${pending?'disabled':''}>Interactive PBQs · 16</button><button class="btn ghost" id="hardDrill" ${pending?'disabled':''}>Hard challenge · 25</button><button class="btn ghost" id="missedDrill" ${pending?'disabled':''}>Retake recent misses</button></div>
 <p class="notebox">All questions and explanations are original study content aligned to CompTIA N10-009 and Messer's publicly available topic index. Not sponsored or endorsed by Professor Messer or CompTIA. Keep studying unfamiliar material, especially subnetting and troubleshooting!</p></div>`;
 Platform.selection($('homeView'),()=>startDrill('70-question'),pending);
 $('startBtn').onclick=startExam;
 for(const [id,mode] of [['sprintDrill','sprint'],['memoryDrill','memory'],['pbqDrill','pbq'],['hardDrill','hard'],['missedDrill','missed']]){const b=$(id);if(b)b.onclick=()=>startDrill(mode)}
 const discard=$('discardBtn');if(discard)discard.onclick=()=>{if(confirm('Discard this attempt and move to the next form? Saved answers will be lost.')){s.active=null;save();renderHome()}};
}

function exportResults(){if(!s.active?.submitted){alert('Submit your exam before exporting results.');return}
 const q=current(),lines=[`CompTIA Network+ N10-009 — 300-question practice studio`,`Rotation ${s.active.cycle}, attempt ${s.active.form}`,`Score: ${gradeSum(q).toFixed(2)} / ${q.length}`,`Answered completely: ${completeCount()} / ${q.length}`,'','MISSED OR PARTIALLY CREDITED QUESTIONS',''];
 for(let i=0;i<q.length;i++){let x=q[i],g=grade(x);if(g>=.999)continue;lines.push(`#${i+1} [${x.domain} · ${x.difficulty}] ${x.stem}`,`Earned: ${(g*100).toFixed(0)}% of point`);
 if(x.type==='pbq'){for(const f of x.fields)lines.push(`${f.label}: Answered ${response(x)[f.key]||'(blank)'} | Correct: ${f.correct}`)}else{lines.push(`Your answer: ${response(x).map(j=>x.options[j]).join('; ')||'(blank)'}`,`Correct: ${x.correct.map(j=>x.options[j]).join('; ')}`)}lines.push(`Explanation: ${x.why}`,'')}
 const blob=new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=`NetworkPlus_N10-009_Practice_${String(s.active.form).replace(/[^a-z0-9]/gi,'_')}_Results.txt`;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
}

function renderResults(){const q=current(),score=gradeSum(q),notFull=q.map((x,i)=>grade(x)<.999?i:-1).filter(i=>i>=0);const domainRows=DOMAINS.map(d=>{const list=q.filter(x=>x.domain===d);return [d,gradeSum(list),list.length]});const tierRows=TIERS.map(t=>{const list=q.filter(x=>x.difficulty===t);return [t,gradeSum(list),list.length]});const lab=q.filter(x=>x.type==='pbq');
 $('resultView').hidden=false;
 $('resultView').innerHTML=`<div class="results"><div class="eyebrow">${s.active.mode!=="exam"?s.active.form:`Exam complete · rotation ${s.active.cycle} · form ${s.active.form}/3`}</div><h2>Practice results</h2><div class="large-score">${score.toFixed(1)}<small style="font-size:26px;letter-spacing:0;color:#b7c9e1"> / ${q.length}</small></div><p style="color:#b3c4df">${completeCount()} fully answered · ${notFull.length} missed or partially credited · Lab score ${gradeSum(lab).toFixed(1)} / ${lab.length}</p><div class="score-columns">${breakdown(domainRows)}${breakdown(tierRows)}</div><h3>Review weak spots</h3><div class="missedchips">${notFull.length?notFull.map(i=>`<button data-jump="${i}">Question ${i+1}</button>`).join(''):'<span class="muted">Perfect result — no missed items.</span>'}</div><div class="split" style="flex-wrap:wrap"><button class="btn ghost" id="reviewAll" type="button">Review all questions</button><button class="btn ghost" id="reviewMissed" type="button">Review only missed</button><button class="btn" id="nextExam" type="button">${s.active.mode!=="exam"?"Back to overview":s.nextForm===3?'Start new 300-question rotation':'Start next unique attempt'}</button><button class="btn ghost" id="exportResults" type="button">Download missed-question report</button></div><p class="muted" style="font-size:12px">Practice percentages do not convert directly to the official CompTIA 720/900 scaled passing score. Our three-action PBQs award partial credit for practice; CompTIA determines official exam scoring.</p></div>`;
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
 const explain=submitted?`<div class="answerFeedback ${score>.999?'good':'bad'}"><h4>${score>.999?'✓ Correct':'Review this question'} ${q.type==='pbq'?'· '+Math.round(score*100)+'% lab credit':''}</h4><p>${esc(q.why)}</p><div class="sourceRef"><b>Study alignment:</b> ${esc(q.source||'CompTIA Network+ N10-009 objectives')} · <a href="https://www.professormesser.com/network-plus/n10-009/n10-009-video/n10-009-training-course/" target="_blank" rel="noopener" style="color:#8acffc">Review Professor Messer course ↗</a></div>${q.type==='pbq'?q.fields.map(f=>`<div class="reviewOption ${response(q)[f.key]===f.correct?'yes':'no'}"><b>${esc(f.label)}</b><div>Your choice: ${esc(response(q)[f.key]||'(no selection)')}</div><div>Correct: ${esc(f.correct)}</div></div>`).join(''):`<div class="reviewOptions">Correct: <b>${esc(correctAnswerText(q))}</b></div>`}</div>`:'';
 return `<div class="qtop"><span class="qidx">QUESTION ${i+1} / ${current().length}</span><span class="tag ${q.difficulty.toLowerCase()}">${esc(q.difficulty)}</span><span class="tag">${esc(q.domain)}</span>${q.type==='pbq'?'<span class="tag pbq">NETWORK PBQ LAB</span>':q.type==='multi'?'<span class="tag">SELECT ALL THAT APPLY</span>':''}${q.memory?'<span class="tag">MEMORIZATION</span>':''}</div><h2 class="stem">${esc(q.stem)}</h2>${q.type==='multi'?'<p class="helper">Select every correct answer. This question uses exact-match grading.</p>':''}${opts}${hint}${explain}<div class="qactions"><button class="btn ghost" id="prevBtn" type="button" ${i===0?'disabled':''}>← Previous</button><button class="btn ghost" id="flagBtn" type="button">${flagged(q)?'⚑ Unflag':'⚑ Flag'}</button><span class="spacer"></span><button class="btn ghost" id="nextBlank" type="button">Next unanswered</button><button class="btn ink" id="nextBtn" type="button">${i===current().length-1?'Back to first →':'Next question →'}</button>${!submitted?'<button class="btn" id="submitMain" type="button">Submit session</button>':''}</div>`;
}
function fieldSelect(q,f,idx){const value=response(q)[f.key]||'',options=choiceOrder(q,idx);return `<div class="simfield"><label for="sel-${idx}">${idx+1}. ${esc(f.label)}</label><select class="simselect ${value?'chosen':''}" id="sel-${idx}" data-field="${f.key}" ${s.active.submitted?'disabled':''}><option value="">Select a diagnosis or choice…</option>${options.map(x=>`<option value="${esc(encodeURIComponent(x))}" ${value===x?'selected':''}>${esc(x)}</option>`).join('')}</select></div>`}

function networkDiagram(q){
 const maps={concepts:['SOURCE / APPLICATION','NETWORK FUNCTION','TARGET / OUTCOME'],subnet:['IPv4 / PREFIX','SUBNET BOUNDARY','HOST CAPACITY'],implementation:['ACCESS / ROUTING','CONFIGURATION CHOICE','EXPECTED FORWARDING'],operations:['MONITOR / SERVICE','OBSERVED EVENT','REQUIRED ACTION'],security:['UNTRUSTED SEGMENT','SECURITY CONTROL','PROTECTED RESOURCE'],troubleshoot:['FAULT SYMPTOM','DIAGNOSIS / TOOL','REMEDIATION']};
 const labels=maps[q.kind]||maps.concepts;
 return `<div class="azure-workspace"><div class="azure-workspace-head"><span class="az-dot"></span> NETWORK OPERATIONS CONSOLE <span class="az-muted">SIMULATED LAB · OFFLINE</span></div><div class="azure-workspace-title">${esc(q.visual||q.topic)}</div><div class="azure-flow">${labels.map((label,i)=>`<div class="azure-flow-node"><span class="node-num">0${i+1}</span>${esc(label)}</div>`).join('<div class="flow-arrow">→</div>')}</div><p class="azure-workspace-sub">Evaluate each ticket and choose the best matching network technology, diagnosis, or value. Three decisions; partial credit.</p></div>`;
}
function renderPBQ(q){return `<div class="lab"><div class="labtop"><span class="liveDot"></span> ${esc(q.topic)} · 3 independent networking decisions · partial credit</div><div class="labscene"><p>${esc(q.scene)}</p>${networkDiagram(q)}<div class="simfields">${q.fields.map((f,i)=>fieldSelect(q,f,i)).join('')}</div><p class="muted" style="font-size:11px;margin:15px 0 0">Training simulation with three decisions; each correct selection is worth one-third of the lab score. No commands run on live switches or routers.</p></div></div>`}

$('homeBtn').onclick=home;$('navToggle').onclick=()=>{$('sidePanel').classList.toggle('open');navVisible=$('sidePanel').classList.contains('open')};$('submitSide').onclick=()=>submitExam();$('exportSide').onclick=exportResults;
window.addEventListener('keydown',e=>{if(!$('examView').hidden&&s.active&&!s.active.submitted&&!['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName)&&!e.ctrlKey&&!e.metaKey){if(e.key==='ArrowRight')navigate(1);if(e.key==='ArrowLeft')navigate(-1)}});
window.addEventListener('beforeunload',save);
if(s.active&&!s.active.submitted&&!s.active.record){renderHome()}else if(s.active){if(s.active.submitted||s.active.ids?.length>0){$('homeView').hidden=true;$('examView').hidden=false;startTicker();render()}else renderHome()}else renderHome();
