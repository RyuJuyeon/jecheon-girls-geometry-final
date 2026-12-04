'use strict';
// 교사용 학습 기록 화면: 이메일 로그인 → (관리자 승인 후) 학급 만들기 · 학습 코드 발급 · 학급 보고서 조회.
// 권한은 화면이 아니라 데이터베이스(RLS와 서버 함수)가 확인한다. 이 화면은 결과만 보여 준다.
(function(){
 const app=document.getElementById('tdb-app'),CFG=window.GEOMETRY_DB_CONFIG||{};
 const enabled=typeof CFG.url==='string'&&/^https:\/\//.test(CFG.url)&&typeof CFG.anonKey==='string'&&CFG.anonKey.length>20;
 const UNIT={conics:'이차곡선',space:'공간도형과 공간좌표',vectors:'벡터'},REASON={concept:'개념',condition:'조건',calc:'계산',method:'방법'};
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const msg=e=>{const m=String(e?.message||e||'');return /Invalid login/i.test(m)?'이메일 또는 비밀번호가 맞지 않아요.':/approved teacher only|class teacher only/.test(m)?'승인된 담당 교사만 할 수 있어요.':/fetch|network|Failed/i.test(m)?'데이터베이스에 연결하지 못했어요. 인터넷 연결을 확인해 주세요.':m.slice(0,160)};
 let c=null,state={classes:[],report:null,codes:null,me:null,cls:null};
 const set=html=>{app.innerHTML=html};
 const status=t=>{const s=app.querySelector('.tdb-status');if(s)s.textContent=t};
 if(!enabled){set(`<div class="db-box db-off"><h3>데이터베이스가 연결되지 않았어요</h3><p class="work-help">이 사이트 배포에 Supabase 설정(SUPABASE_URL, SUPABASE_ANON_KEY)이 아직 없어요. 설정 방법은 저장소의 docs/SUPABASE.md에 있어요. 그동안에도 '반 결과 모아 보기'(요약 코드)는 그대로 쓸 수 있어요.</p></div>`);window.teacherDB={enabled:false};return}
 const s=document.createElement('script');s.src=CFG.vendor||'vendor/supabase.js';
 s.onload=()=>{c=window.supabase.createClient(CFG.url,CFG.anonKey,{auth:{persistSession:true,storageKey:'geometry-db-teacher-auth'}});start()};
 s.onerror=()=>set('<p class="er-empty">연결 도구를 불러오지 못했어요. 새로고침해 주세요.</p>');document.head.appendChild(s);
 async function start(){const {data}=await c.auth.getSession();if(data?.session&&!data.session.user?.is_anonymous)return home();login()}
 function login(){
  set(`<form class="tdb-login db-box"><h3>교사 로그인</h3><p class="work-help">Supabase에 등록한 교사 이메일로 로그인해요. 처음이면 '교사 계정 만들기'를 누른 뒤 관리자 승인을 기다려 주세요.</p>
  <label>이메일 <input name="email" type="email" autocomplete="username" required></label><label>비밀번호 <input name="password" type="password" autocomplete="current-password" minlength="8" required></label>
  <div class="db-actions"><button class="button" type="submit">로그인</button><button class="small-button" type="button" data-act="signup">교사 계정 만들기</button></div><p class="tdb-status db-status" role="status"></p></form>`);
  const f=app.querySelector('form');
  f.addEventListener('submit',async e=>{e.preventDefault();status('로그인하는 중…');const r=await c.auth.signInWithPassword({email:f.email.value.trim(),password:f.password.value});if(r.error)return status(msg(r.error));home()});
  f.querySelector('[data-act=signup]').addEventListener('click',async()=>{if(!f.reportValidity())return;status('계정을 만드는 중…');const r=await c.auth.signUp({email:f.email.value.trim(),password:f.password.value,options:{emailRedirectTo:location.origin+location.pathname}});if(r.error)return status(msg(r.error));status(r.data.session?'계정을 만들었어요. 로그인되었어요.':'확인 메일을 보냈어요. 메일의 링크를 누른 뒤 로그인하세요.');if(r.data.session)home()});
 }
 async function home(){
  set('<p>불러오는 중…</p>');
  const t=await c.from('teachers').select('display_name,approved').maybeSingle();
  state.me=t.data;
  if(!t.data||!t.data.approved){
   set(`<div class="db-box"><h3>${t.data?'승인을 기다리고 있어요':'교사 등록 신청'}</h3><p class="work-help">교사 권한은 관리자가 Supabase에서 승인해야 열려요. ${t.data?`신청 이름: <b>${esc(t.data.display_name)}</b>`:''}</p>
   <form class="tdb-req"><label>표시 이름 <input name="name" maxlength="40" required placeholder="예: 기하 담당 교사" value="${esc(t.data?.display_name||'')}"></label><button class="small-button" type="submit">${t.data?'이름 고치기':'승인 신청하기'}</button></form>
   <div class="db-actions"><button class="small-button" data-act="reload">승인 다시 확인</button><button class="small-button" data-act="logout">로그아웃</button></div><p class="tdb-status db-status" role="status"></p></div>`);
   app.querySelector('.tdb-req').addEventListener('submit',async e=>{e.preventDefault();const r=await c.rpc('request_teacher_access',{p_name:e.target.name.value});if(r.error)return status(msg(r.error));home()});
   app.querySelector('[data-act=reload]').addEventListener('click',home);app.querySelector('[data-act=logout]').addEventListener('click',async()=>{await c.auth.signOut();login()});
   window.teacherDB={enabled:true,phase:'pending'};return}
  const r=await c.from('classes').select('id,name,school_year').order('created_at');state.classes=r.data||[];
  if(!state.cls&&state.classes[0])state.cls=state.classes[0].id;
  draw();if(state.cls)report(state.cls);
 }
 function draw(){
  set(`<div class="tdb-top"><p><b>${esc(state.me.display_name)}</b> 선생님 · 승인됨</p><button class="small-button" data-act="logout">로그아웃</button></div>
  <section class="db-box"><h3>학급</h3>${state.classes.length?`<label>학급 고르기 <select class="tdb-class">${state.classes.map(x=>`<option value="${x.id}"${x.id===state.cls?' selected':''}>${esc(x.name)} (${x.school_year})</option>`).join('')}</select></label>`:'<p class="work-help">아직 만든 학급이 없어요.</p>'}
   ${state.cls?`<form class="tdb-rename"><label>선택한 학급 이름 고치기 <input name="name" maxlength="40" required value="${esc(state.classes.find(x=>x.id===state.cls)?.name||'')}"></label><div class="db-actions"><button class="small-button" type="submit">이름 저장</button><button class="small-button tdb-danger" type="button" data-act="delclass">이 학급 삭제</button></div></form>`:''}
   <form class="tdb-new"><label>새 학급 이름 <input name="name" maxlength="40" required placeholder="예: 2학년 5반 기하"></label><button class="small-button" type="submit">학급 만들기</button></form></section>
  ${state.cls?`<section class="db-box"><h3>학습 코드 발급</h3><p class="work-help">학생 수만큼 코드를 만들어 한 명에게 하나씩 나눠 주세요. 코드 원문은 <b>지금 한 번만</b> 보여요(데이터베이스에는 해시만 저장). 누구에게 어떤 번호를 줬는지는 출력물로 따로 보관하고, 학생 이름은 사이트에 입력하지 마세요.</p>
   <form class="tdb-codes"><label>개수 <input name="n" type="number" min="1" max="40" value="5" required></label><button class="small-button" type="submit">코드 만들기</button></form><div class="tdb-codelist"></div></section>
   <section class="db-box tdb-report"><h3>학급 보고서</h3><div class="tdb-report-body">불러오는 중…</div></section>`:''}
  <p class="tdb-status db-status" role="status"></p>`);
  app.querySelector('[data-act=logout]').addEventListener('click',async()=>{await c.auth.signOut();state={classes:[],report:null,codes:null,me:null,cls:null};login()});
  app.querySelector('.tdb-class')?.addEventListener('change',e=>{state.cls=e.target.value;draw();report(state.cls)});
  app.querySelector('.tdb-new').addEventListener('submit',async e=>{e.preventDefault();const r=await c.rpc('create_class',{p_name:e.target.name.value});if(r.error)return status(msg(r.error));state.cls=r.data;home()});
  app.querySelector('.tdb-rename')?.addEventListener('submit',async e=>{e.preventDefault();const r=await c.rpc('rename_class',{p_class:state.cls,p_name:e.target.name.value});if(r.error)return status(msg(r.error));await home();status('학급 이름을 고쳤어요.')});
  app.querySelector('[data-act=delclass]')?.addEventListener('click',async()=>{const cls=state.classes.find(x=>x.id===state.cls);const n=state.report?.learners||0,a=state.report?.attempts||0;if(!confirm(`'${cls?.name}' 학급을 삭제할까요?\n학습 코드 ${n}개와 저장된 풀이 ${a}개가 함께 지워지고 되돌릴 수 없어요.`))return;const r=await c.rpc('delete_class',{p_class:state.cls});if(r.error)return status(msg(r.error));state.cls=null;state.codes=null;await home();status('학급을 삭제했어요.')});
  app.querySelector('.tdb-codes')?.addEventListener('submit',async e=>{e.preventDefault();status('코드를 만드는 중…');const r=await c.rpc('issue_learning_codes',{p_class:state.cls,p_count:Number(e.target.n.value)});if(r.error)return status(msg(r.error));state.codes=r.data;status('');codes();report(state.cls)});
  window.teacherDB={enabled:true,phase:'ready',classes:state.classes.length};
 }
 function codes(){const box=app.querySelector('.tdb-codelist'),cls=state.classes.find(x=>x.id===state.cls);if(!box||!state.codes)return;const ro=window.GeometryRoster?.get(state.cls,state.codes.map(x=>x.label))||null;
  box.innerHTML=`<div class="tdb-scroll"><table class="tp-limits tdb-codetable"><caption>${esc(cls?.name)} 학습 코드 (지금만 보여요)</caption><thead><tr><th scope="col">표시 번호</th>${ro?'<th scope="col">학번</th><th scope="col">이름</th>':''}<th scope="col">학습 코드</th></tr></thead><tbody>${state.codes.map(x=>`<tr><td>${esc(x.label)}</td>${ro?`<td>${esc(ro.map[x.label]?.sid||'')}</td><td>${esc(ro.map[x.label]?.name||'')}</td>`:''}<td><code>${esc(x.code)}</code></td></tr>`).join('')}</tbody></table></div><div class="db-actions"><button class="small-button" data-act="csv">CSV로 저장</button><button class="small-button" data-act="print">인쇄(잘라서 나눠 주기)</button></div>`;
  box.querySelector('[data-act=csv]').addEventListener('click',()=>{const q=v=>`"${String(v??'').replace(/"/g,'""')}"`;const csv='\uFEFF'+(ro?'표시 번호,학번,이름,학습 코드\n':'표시 번호,학습 코드\n')+state.codes.map(x=>ro?[x.label,ro.map[x.label]?.sid,ro.map[x.label]?.name,x.code].map(q).join(','):`${x.label},${x.code}`).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download=`learning-codes-${(cls?.name||'class').replace(/[^\w가-힣-]+/g,'_')}.csv`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)});
  box.querySelector('[data-act=print]').addEventListener('click',()=>window.print());
  window.teacherDB={...window.teacherDB,codes:state.codes.length};
 }
 function rosterBox(ro,d){if(!window.GeometryRoster)return '';const n=ro?Object.keys(ro.map).length:0,wait=ro?.waiting?.length||0;
  return `<div class="tdb-roster"><p class="work-help"><b>명렬표 연결 (이 기기에만 저장)</b> · 리로스쿨이나 학급 명렬표 엑셀(.xlsx)·CSV를 열면 학번 순서대로 S01부터 짝지어 학번과 이름을 보여 줘요. 파일은 이 브라우저 안에서만 읽고 <b>학번·이름은 서버로 보내지 않아요.</b> 학습 코드를 나눠 줄 때도 같은 학번 순서로 나눠 주세요. 공용 컴퓨터에서는 다 쓴 뒤 지워 주세요.</p>
  <div class="db-actions"><label class="small-button tdb-file">명렬표 파일 열기<input type="file" class="tdb-roster-file" accept=".xlsx,.csv,.txt,text/csv"></label>${ro?'<button type="button" class="small-button tdb-danger" data-act="roster-forget">이 기기에서 명렬표 지우기</button>':''}</div>
  <p class="tdb-roster-msg work-help" role="status">${ro?`${n}명 짝지음${wait?` · 코드가 ${wait}개 부족해요(코드를 더 만들면 이어서 짝지어요)`:''}${d.by_learner.length>n?` · 짝이 없는 코드 ${d.by_learner.length-n}개`:''}`:''}</p></div>`}
 async function report(id){
  const body=app.querySelector('.tdb-report-body');const r=await c.rpc('class_report',{p_class:id});
  if(r.error){body.textContent=msg(r.error);return}const d=r.data;state.report=d;const R=window.GeometryRoster,ro=R?R.get(id,d.by_learner.map(l=>l.label)):null;state.roster=ro;
  const pct=v=>v==null?'–':v+'%';
  body.innerHTML=`<div class="metric-row"><div class="metric"><span>학습 코드</span><strong>${d.learners}</strong></div><div class="metric"><span>기기 연결</span><strong>${d.linked}</strong></div><div class="metric"><span>저장된 풀이</span><strong>${d.attempts}</strong></div></div>
  <h4>단원별</h4>${d.by_unit.length?`<div class="tdb-scroll"><table class="tp-limits"><thead><tr><th scope="col">단원</th><th scope="col">풀이 수</th><th scope="col">학생 수</th><th scope="col">정답률</th></tr></thead><tbody>${d.by_unit.map(u=>`<tr><td>${UNIT[u.unit]||esc(u.unit)}</td><td>${u.attempts}</td><td>${u.learners}</td><td>${pct(u.correct_rate)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="work-help">아직 저장된 풀이가 없어요.</p>'}
  <h4>틀린 이유</h4><p>${Object.keys(d.reasons).length?Object.entries(d.reasons).map(([k,v])=>`${REASON[k]||esc(k)} ${v}`).join(' · '):'아직 없어요.'}</p>
  <h4>정답률이 낮은 문항</h4>${d.by_question.length?`<div class="tdb-scroll"><table class="tp-limits"><thead><tr><th scope="col">문항</th><th scope="col">단원·난이도</th><th scope="col">풀이 수</th><th scope="col">정답률</th><th scope="col">많은 이유</th></tr></thead><tbody>${d.by_question.slice(0,15).map(q=>`<tr><td><a href="${q.question_id.startsWith('lab-')?q.question_id+'.html':/^\d-\d\d$/.test(q.question_id)?'review-'+q.question_id+'.html':'practice-'+q.question_id+'.html'}">${esc(q.title)}</a></td><td>${UNIT[q.unit]||''} · ${esc(q.stage)}</td><td>${q.attempts}</td><td>${pct(q.correct_rate)}</td><td>${REASON[q.top_reason]||'–'}</td></tr>`).join('')}</tbody></table></div>`:''}
  <h4>학습자별 (표시 번호)</h4>${rosterBox(ro,d)}<div class="tdb-scroll"><table class="tp-limits"><thead><tr><th scope="col">번호</th>${ro?'<th scope="col">학번</th><th scope="col">이름</th>':''}<th scope="col">연결</th><th scope="col">풀이 수</th><th scope="col">정답률</th><th scope="col">실전 연습 평균</th><th scope="col">마지막 풀이</th><th scope="col">관리</th></tr></thead><tbody>${d.by_learner.map(l=>`<tr><td>${esc(l.label)}</td>${ro?`<td>${esc(ro.map[l.label]?.sid||'')}</td><td>${esc(ro.map[l.label]?.name||'')}</td>`:''}<td>${l.linked?'●':'–'}</td><td>${l.attempts}</td><td>${pct(l.correct_rate)}</td><td>${l.timed_avg==null?'–':l.timed_avg+'점'}</td><td>${l.last_at?new Date(l.last_at).toLocaleDateString('ko-KR'):'–'}</td><td><button type="button" class="small-button tdb-danger" data-del="${esc(l.label)}" data-n="${l.attempts}" data-linked="${l.linked?1:0}">코드 삭제</button></td></tr>`).join('')}</tbody></table></div><p class="work-help">잘못 발급한 학습 코드는 '코드 삭제'로 지울 수 있어요. 그 번호로 저장된 풀이 기록도 함께 지워져요.</p>`;
  body.querySelectorAll('[data-del]').forEach(btn=>btn.addEventListener('click',async()=>{const label=btn.dataset.del,n=Number(btn.dataset.n);if(!confirm(`학습 코드 ${label}을(를) 삭제할까요?`+(btn.dataset.linked==='1'?'\n이 코드는 학생 기기와 연결되어 있어요. 학생은 연결이 끊겨요.':'')+(n?`\n저장된 풀이 ${n}개도 함께 지워지고 되돌릴 수 없어요.`:'')))return;const r=await c.rpc('delete_learning_code',{p_class:id,p_label:label});if(r.error)return status(msg(r.error));window.GeometryRoster?.dropLabel(id,label);if(state.codes){state.codes=state.codes.filter(x=>x.label!==label);if(state.codes.length)codes();else app.querySelector('.tdb-codelist').innerHTML=''}status(`학습 코드 ${label}을(를) 삭제했어요.`);report(id)}));
  const file=body.querySelector('.tdb-roster-file');file?.addEventListener('change',async()=>{const f=file.files[0];if(!f)return;const out=body.querySelector('.tdb-roster-msg');out.textContent='명렬표를 읽는 중… (이 기기 안에서만 읽어요)';try{const list=await R.parseFile(f);R.attach(id,list,d.by_learner.map(l=>l.label));report(id);if(state.codes)setTimeout(codes,0);status(`명렬표 ${list.length}명을 학번 순서대로 짝지었어요.`)}catch(e){out.textContent=String(e.message||e)}finally{file.value=''}});
  body.querySelector('[data-act=roster-forget]')?.addEventListener('click',()=>{if(!confirm('이 기기에 저장된 이 학급의 명렬표(학번·이름)를 지울까요? 데이터베이스 기록은 그대로예요.'))return;R.forget(id);report(id);if(state.codes)codes();status('이 기기에서 명렬표를 지웠어요.')});
  if(state.codes)codes();
  window.teacherDB={...window.teacherDB,report:{learners:d.learners,attempts:d.attempts},roster:ro?Object.keys(ro.map).length:0};
 }
})();
