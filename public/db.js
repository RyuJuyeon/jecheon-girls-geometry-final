'use strict';
// Supabase 학습 기록 연동 (선택 기능).
// - 설정(supabase-config.js의 url·anonKey)이 없으면 아무 네트워크 요청도 하지 않고, 사이트는 지금처럼 localStorage로만 동작한다.
// - 학생은 이름 대신 선생님이 나눠 준 '학습 코드'로 이 기기를 연결한다(Supabase 익명 로그인). 개인정보는 보내지 않는다.
// - 채점 결과는 먼저 이 기기의 보낼 목록(큐)에 쌓고, 연결되면 보낸다. 실패하면 남겨 두었다가 다음에 다시 보낸다.
(function(root){
 const CFG=root.GEOMETRY_DB_CONFIG||{};
 const enabled=typeof CFG.url==='string'&&/^https:\/\/[^\s/]+/.test(CFG.url)&&typeof CFG.anonKey==='string'&&CFG.anonKey.length>20;
 const QKEY='geometry-sync-queue-v1',LKEY='geometry-db-link-v1',MAXQ=1000,TIMEOUT=10000;
 const MODES={bank:'practice',lab:'lab',review:'review'};
 const read=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v??d}catch{return d}};
 const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
 const uuid=()=>root.crypto?.randomUUID?root.crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g,()=>(Math.random()*16|0).toString(16));
 const ID=/^[A-Za-z0-9_-]{1,60}$/;
 let client=null,loading=null,learnerId=null,flushing=false,timer=null,lastError='',lastSync=read('geometry-db-last-sync',null);
 const withTimeout=(p,ms=TIMEOUT)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error('연결 시간이 초과되었어요.')),ms))]);
 function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('연결 도구를 불러오지 못했어요.'));document.head.appendChild(s)})}
 async function getClient(){
  if(!enabled)return null;if(client)return client;
  loading=loading||withTimeout(loadScript(CFG.vendor||'vendor/supabase.js')).then(()=>{client=root.supabase.createClient(CFG.url,CFG.anonKey,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'geometry-db-auth'}});return client}).catch(e=>{loading=null;throw e});
  return loading;
 }
 async function session(){const c=await getClient();const {data}=await withTimeout(c.auth.getSession());if(data?.session)return data.session;const r=await withTimeout(c.auth.signInAnonymously());if(r.error)throw r.error;return r.data.session}
 const link=()=>{const l=read(LKEY,null);return l&&typeof l.label==='string'?l:null};
 const queue=()=>{const q=read(QKEY,[]);return Array.isArray(q)?q:[]};
 function status(){return {enabled,linked:!!link(),link:link(),pending:queue().length,lastSync,lastError,online:root.navigator?.onLine!==false}}
 const emit=()=>root.dispatchEvent(new CustomEvent('geometry-db-status',{detail:status()}));
 function enqueue(kind,payload){
  if(!enabled||!link())return false;
  const q=queue();q.push({kind,ev:uuid(),at:new Date().toISOString(),payload});
  write(QKEY,q.slice(-MAXQ));emit();schedule(300);return true;
 }
 function schedule(ms=2000){clearTimeout(timer);timer=setTimeout(()=>flush().catch(()=>{}),ms)}
 const nice=e=>{const m=String(e?.message||e||'');return /fetch|network|Failed|timeout|초과/i.test(m)?'인터넷 연결을 확인해 주세요. 기록은 이 기기에 남아 있어요.':/not signed|JWT|auth/i.test(m)?'로그인이 만료됐어요. 학습 코드를 다시 연결해 주세요.':m.slice(0,120)};
 // 큐를 보낸다. 성공한 것만 큐에서 지운다.
 async function flush(){
  if(!enabled||!link()||flushing)return status();
  if(root.navigator?.onLine===false){lastError='인터넷에 연결되어 있지 않아요. 기록은 이 기기에 남아 있어요.';emit();return status()}
  flushing=true;
  try{
   await session();const c=await getClient();
   if(!learnerId){const r=await withTimeout(c.rpc('current_learner_id'));if(r.error)throw r.error;learnerId=r.data;if(!learnerId){write(LKEY,null);throw new Error('학습 코드 연결이 끊겼어요. 다시 연결해 주세요.')}}
   let q=queue();
   while(q.length){
    const batch=q.slice(0,50),att=batch.filter(e=>e.kind==='attempt'),tim=batch.filter(e=>e.kind==='timed'),rea=batch.filter(e=>e.kind==='reason');
    if(att.length){const r=await withTimeout(c.from('attempts').upsert(att.map(e=>({learner_id:learnerId,question_id:e.payload.id,unit:'-',is_correct:!!e.payload.correct,answer_inputs:(e.payload.inputs||[]).slice(0,8).map(x=>String(x).slice(0,60)),mode:e.payload.mode||'practice',duration_sec:e.payload.duration??null,time_limit_sec:e.payload.limit??null,client_event_id:e.ev,submitted_at:e.at})),{onConflict:'learner_id,client_event_id',ignoreDuplicates:true}));if(r.error)throw r.error}
    if(tim.length){const r=await withTimeout(c.from('timed_sessions').upsert(tim.map(e=>({learner_id:learnerId,score:e.payload.score,answer_score:e.payload.ans,write_score:e.payload.write,question_count:e.payload.n,in_time_count:e.payload.inTime,speed:e.payload.speed,client_event_id:e.ev,submitted_at:e.at})),{onConflict:'learner_id,client_event_id',ignoreDuplicates:true}));if(r.error)throw r.error}
    for(const e of rea){const r=await withTimeout(c.rpc('set_mistake_reason',{p_question:e.payload.id,p_reason:e.payload.reason}));if(r.error)throw r.error}
    const done=new Set(batch.map(e=>e.ev));q=queue().filter(e=>!done.has(e.ev));write(QKEY,q);
   }
   lastError='';lastSync=new Date().toISOString();write('geometry-db-last-sync',lastSync);
  }catch(e){lastError=nice(e);schedule(30000)}
  finally{flushing=false;emit()}
  return status();
 }
 async function claim(code){
  if(!enabled)return {ok:false,error:'데이터베이스 연결이 설정되지 않았어요.'};
  const clean=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(clean.length!==8)return {ok:false,error:'학습 코드는 8자리예요. 예: ABCD-2345'};
  try{await session();const c=await getClient();const r=await withTimeout(c.rpc('claim_learning_code',{p_code:clean}));if(r.error)throw r.error;
   if(!r.data?.ok)return {ok:false,error:'학습 코드를 다시 확인해 주세요.'};
   learnerId=null;write(LKEY,{label:r.data.label,className:r.data.class_name,linkedAt:new Date().toISOString()});lastError='';emit();flush().catch(()=>{});return {ok:true,label:r.data.label,className:r.data.class_name}}
  catch(e){const m=String(e?.message||'');lastError=/too many/i.test(m)?'코드를 여러 번 틀렸어요. 한 시간 뒤에 다시 해 주세요.':nice(e);emit();return {ok:false,error:lastError}}
 }
 async function release(){try{const c=await getClient();if(c)await withTimeout(c.rpc('release_learning_code'))}catch{}write(LKEY,null);write(QKEY,[]);learnerId=null;emit()}
 async function mySummary(){if(!enabled||!link())return null;await session();const c=await getClient();const r=await withTimeout(c.rpc('my_summary'));if(r.error)throw r.error;return r.data}

 // 사이트 안의 채점 이벤트를 받아 큐에 넣는다(연결된 경우에만)
 root.addEventListener('geometry-attempt',e=>{const d=e.detail||{};if(!ID.test(d.id||''))return;enqueue('attempt',{id:d.id,correct:!!d.correct,inputs:d.inputs||[],mode:d.meta?.mode||MODES[d.source]||'practice',duration:Number.isFinite(d.meta?.duration)?Math.round(d.meta.duration):null,limit:Number.isFinite(d.meta?.limit)?Math.round(d.meta.limit):null})});
 root.addEventListener('geometry-reason',e=>{const d=e.detail||{};if(ID.test(d.id||'')&&['concept','condition','calc','method'].includes(d.reason))enqueue('reason',{id:d.id,reason:d.reason})});
 root.addEventListener('geometry-timed',e=>{const d=e.detail||{};if(Number.isFinite(d.score))enqueue('timed',{score:d.score,ans:d.ans,write:d.write,n:d.n,inTime:d.inTime,speed:d.speed})});
 root.addEventListener('online',()=>schedule(500));
 if(enabled&&link()&&queue().length)schedule(1500);

 // 화면: 학습 기록 연결 패널
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function mount(el){
  if(!el)return;
  const draw=()=>{const s=status();
   if(!s.enabled){el.innerHTML=`<div class="db-box db-off"><h3>학습 기록 연결</h3><p class="work-help">이 사이트는 아직 학습 기록 데이터베이스에 연결되지 않았어요. 기록은 지금처럼 이 기기에만 저장돼요.</p></div>`;return}
   if(!s.linked){el.innerHTML=`<div class="db-box"><h3>학습 기록 연결</h3><p class="work-help">선생님께 받은 <b>학습 코드</b>를 넣으면 채점 기록이 학습 기록 데이터베이스에도 저장돼요. 이름이나 학번은 보내지 않고, 선생님은 학급 전체의 기록을 표시 번호로만 봐요. 연결하지 않아도 사이트는 똑같이 쓸 수 있어요.</p><form class="db-form"><label>학습 코드 <input name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12" placeholder="ABCD-2345"></label><button type="submit" class="small-button">연결하기</button></form><p class="db-status" role="status">${esc(s.lastError)}</p></div>`;
    el.querySelector('form').addEventListener('submit',async ev=>{ev.preventDefault();const b=ev.target.querySelector('button');b.disabled=true;el.querySelector('.db-status').textContent='연결하는 중…';const r=await claim(ev.target.code.value);b.disabled=false;if(!r.ok)el.querySelector('.db-status').textContent=r.error;else draw()});return}
   el.innerHTML=`<div class="db-box db-on"><h3>학습 기록 연결됨</h3><p><b>${esc(s.link.className)}</b> · 표시 번호 <b>${esc(s.link.label)}</b></p><p class="work-help">${s.pending?`보낼 기록 ${s.pending}개가 이 기기에 있어요.`:'모든 기록을 보냈어요.'}${s.lastSync?` 마지막 저장 ${new Date(s.lastSync).toLocaleString('ko-KR')}`:''}</p><p class="db-status" role="status">${esc(s.lastError)}</p><div class="db-actions"><button type="button" class="small-button" data-db="flush">지금 보내기</button><button type="button" class="small-button" data-db="summary">데이터베이스의 내 기록</button><button type="button" class="small-button" data-db="release">이 기기 연결 끊기</button></div><div class="db-summary"></div></div>`;
   el.querySelector('[data-db=flush]').addEventListener('click',()=>{el.querySelector('.db-status').textContent='보내는 중…';flush()});
   el.querySelector('[data-db=release]').addEventListener('click',()=>{if(s.pending&&!root.confirm(`보내지 않은 기록 ${s.pending}개가 있어요. 연결을 끊으면 이 기록은 데이터베이스로 보내지지 않아요(이 기기의 기록은 그대로 남아요). 끊을까요?`))return;release()});
   el.querySelector('[data-db=summary]').addEventListener('click',async()=>{const box=el.querySelector('.db-summary');box.textContent='불러오는 중…';try{const m=await mySummary();box.innerHTML=m?`<p>저장된 풀이 ${m.attempts}번 · 문항 ${m.questions}개 · 정답률 ${m.correct_rate??0}%</p><ul>${Object.entries(m.by_unit||{}).map(([u,v])=>`<li>${{conics:'이차곡선',space:'공간도형과 공간좌표',vectors:'벡터'}[u]||esc(u)}: ${v.attempts}번 중 ${v.correct}번 정답</li>`).join('')}</ul>`:'<p>아직 저장된 기록이 없어요.</p>'}catch(e){box.textContent=nice(e)}});
  };
  draw();root.addEventListener('geometry-db-status',draw);
 }
 const auto=()=>document.querySelectorAll('[data-db-link]').forEach(mount);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',auto);else auto();
 root.GeometryDB={enabled,status,enqueue,flush,claim,release,mySummary,mount,_queue:queue};
})(window);
