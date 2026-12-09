const Platform = (() => {
  const suffix = '';
  const storage = {
    get(key,session=false){try{return (session?sessionStorage:localStorage).getItem(key)}catch{return null}},
    set(key,value,session=false){try{(session?sessionStorage:localStorage).setItem(key,value);return true}catch{return false}}
  };
  const endpoint = window.assessmentConfig.endpoint;
  const token = new URLSearchParams(location.hash.slice(1)).get('grant');
  if(token){storage.set('assessment.developer.grant',token,true);history.replaceState(null,'',location.pathname+location.search)}
  const dialog=document.createElement('dialog');
  dialog.className='identity';
  dialog.innerHTML='<form><p class="overline">Assessment registration</p><h2>Your examination</h2><p>Your full name appears on your examination record.</p><label for="participant">Full name</label><input id="participant" type="text" autocomplete="name" maxlength="100" required><p class="detail" id="recording"></p><p class="error" role="alert"></p><div class="actions"><button type="submit" class="primary">Begin assessment →</button><button type="button" class="cancel">Cancel</button></div></form>';
  dialog.querySelector('[type=submit]').classList.add('btn');
  dialog.querySelector('.cancel').classList.add('btn','ghost');
  document.body.append(dialog);
  const input=dialog.querySelector('input'), error=dialog.querySelector('.error');
  const form=dialog.querySelector('form');
  let admitted=null, active=null, committing=false, settle=null;
  async function api(data){
    if(!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(endpoint)) throw Error('Reporting has not been connected.');
    const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(data),credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000)});
    if(!res.ok)throw Error('The reporting service is unavailable.');
    const response=await res.json();
    if(!response.ok)throw Error(response.error || 'The service could not record this attempt.');
    return response;
  }
  function identify(ids,mode){
    if(dialog.open)return Promise.resolve(null);
    return new Promise(resolve=>{
      settle=resolve;admitted={ids,mode};input.value=storage.get('assessment.name'+suffix)||'';error.textContent='';
      dialog.querySelector('#recording').textContent=endpoint?'Your results will be recorded automatically when you finish.':'Reporting is offline. This attempt will be saved on this device.';
      dialog.showModal();input.focus();
    });
  }
  dialog.addEventListener('close',()=>{settle?.(null);settle=null});
  dialog.querySelector('.cancel').onclick=()=>dialog.close();
  form.onsubmit=async event=>{
    event.preventDefault();if(committing)return;
    const name=input.value.trim();if(!AssessmentCore.nameValid(name)){error.textContent='Enter your first and last name.';input.focus();return}
    committing=true;form.querySelector('button').disabled=true;
    try{
      const data={action:'start',exam:document.body.dataset.exam,mode:admitted.mode,ids:admitted.ids,name};
      const grant=storage.get('assessment.developer.grant',true);if(grant)data.grant=grant;
      const auth=endpoint||grant ? await api(data) : {id:crypto.randomUUID()};
      if(!dialog.open)return;
      storage.set('assessment.name'+suffix,name);
      const result={id:auth.id,ticket:auth.ticket||'',name,authorized:!!auth.authorized,generate:false,threshold:auth.threshold??0.7};
      const done=settle;settle=null;dialog.close();done(result);
    }catch(e){error.textContent=e.message}finally{form.querySelector('button').disabled=false;committing=false}
  };
  function bind(attempt,save){active=attempt?{attempt,save}:null}
  window.addEventListener('keydown',event=>{
    const a=active?.attempt;
    if(!a?.record?.authorized||!a.record.ticket||a.finished||a.submitted||!event.ctrlKey||!event.shiftKey||event.altKey||event.metaKey||event.code!=='KeyY')return;
    event.preventDefault();if(event.repeat)return;
    a.record.generate=true;active.save();
    document.querySelector('.dev-light')?.remove();const light=document.createElement('i');light.className='dev-light';light.setAttribute('aria-hidden','true');document.body.append(light);setTimeout(()=>light.remove(),1000);
  });
  const prefix='assessment.pending.';
  const messages=new Map(), busy=new Set();
  function status(id,msg){messages.set(id,msg);for(const el of document.querySelectorAll('[data-receipt]'))if(el.dataset.receipt===id)el.textContent=msg}
  function receipt(a){
    if(!a.record)return '';
    const id=a.record.id;if(!/^[\w-]+$/.test(id))return '';
    return '<p role="status" data-receipt="'+id+'"></p>';
  }
  function refresh(a){
    if(a?.record){const id=a.record.id;status(id,messages.get(id)||storage.get('assessment.receipt.'+id)||(a.record.ticket?'Waiting for reporting confirmation.':'Saved on this device.'))}
  }
  const volatile=new Map();
  async function transmit(id){
    if(busy.has(id))return;busy.add(id);
    try{
      const raw=storage.get(prefix+id) || volatile.get(id);if(!raw)return;
      const result=await api(JSON.parse(raw));
      const note='Recorded · '+result.result.status+' · '+(result.result.ratio*100).toFixed(1)+'%';
      storage.set('assessment.receipt.'+id,note);status(id,note);volatile.delete(id);localStorage.removeItem(prefix+id);
    }catch{status(id,'Recording pending. Automatic retry is enabled.')}finally{busy.delete(id)}
  }
  function retry(){try{for(const key of Object.keys(localStorage))if(key.startsWith(prefix))transmit(key.slice(prefix.length))}catch{}for(const id of volatile.keys())transmit(id)}
  window.addEventListener('online',retry);setInterval(retry,45000);queueMicrotask(retry);
  async function finish(a){
    if(!a.record?.ticket)return true;
    const id=a.record.id, data={action:'finish',ticket:a.record.ticket,id,answers:a.answers,generate:!!a.record.generate,duration:Math.max(0,Math.round((Date.now()-(a.startedAt||a.start))/1000))};
    if(data.generate){
      try{const response=await api(data);a.answers=response.answers;storage.set('assessment.receipt.'+id,'Recorded · '+response.result.status+' · '+(response.result.ratio*100).toFixed(1)+'%');return true}
      catch{status(id,'Unable to finish. Reconnecting to the reporting service.');return false}
    }
    const raw=JSON.stringify(data);if(!storage.set(prefix+id,raw))volatile.set(id,raw);
    transmit(id);return true;
  }
  const finishing=new WeakSet();
  async function complete(a,save){
    if(finishing.has(a))return false;
    finishing.add(a);
    try {
      if(!await finish(a)){
        const notice=document.createElement('p');notice.role='status';notice.className='retry-notice';notice.textContent='Completion pending. Reconnecting automatically.';document.querySelector('.retry-notice')?.remove();document.body.append(notice);
        setTimeout(()=>{notice.remove();if(active?.attempt===a&&!a.finished&&!a.submitted){if(typeof submitExam==='function')submitExam(true);else window.finish(true)}},15000);
        return false;
      }
      save();return true;
    }finally{finishing.delete(a)}
  }
  function resultHeader(a,points,total){
    if(!a.record)return '';
    const ratio=points/total, label=ratio>=a.record.threshold?'Pass':'Fail';
    const name=document.createElement('span');name.textContent=a.record.name;
    return '<div class="assessment-result"><strong>'+name.innerHTML+' · '+(ratio*100).toFixed(1)+'% · '+label+'</strong>'+receipt(a)+'</div>';
  }
  function selection(panel,begin,pending){
    const button=document.createElement('button');button.type='button';button.id='seventy';
    button.className='btn primary';button.textContent='Start 70-question assessment';
    button.onclick=begin;button.disabled=!!pending;
    const anchor=panel.querySelector('#startBtn,button[onclick="beginFull()"]');
    if(anchor)anchor.insertAdjacentElement('afterend',button);else panel.prepend(button);
  }
  return {identify,bind,complete,selection,resultHeader,refresh,suffix};
})();
