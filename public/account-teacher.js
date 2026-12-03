'use strict';
window.GeometryTeacherWorksheet=async({A,root,el,button,records})=>{
 el('p','담당 학생의 기록을 확인하고 점검표를 인쇄할 수 있습니다. 계정 발급·중지·비밀번호 재발급은 관리자가 처리합니다. 학생 풀이를 변경하는 기능은 제공하지 않습니다.',root);
 const region=el('section',undefined,root);region.className='teacher-worksheet';el('h2','학생 학습 점검표',region);el('p','최근 저장은 서버에 마지막으로 저장한 학습 상태입니다. 현재 접속 여부나 학교 시험 성적을 뜻하지 않습니다.',region);
 const controls=el('div',undefined,region);controls.className='worksheet-controls';const label=el('label','학습 ID 검색',controls),search=el('input',undefined,label);search.type='search';search.placeholder='s-…';
 const checked=el('p','조회 전 · 점검표 불러오기를 누르세요.',region);checked.setAttribute('role','status');
 const wrap=el('div',undefined,region);wrap.className='worksheet-scroll';wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','학생별 점검표 가로 스크롤');const table=el('table',undefined,wrap);el('caption','담당 학생 학습 현황',table);const head=el('thead',undefined,table),tr=el('tr',undefined,head);
 for(const title of ['학습 ID','계정','복습 완료','채점 문제','맞힌 기록','최근 학습 상태 저장','교사 점검','상세']){const th=el('th',title,tr);th.scope='col'}const body=el('tbody',undefined,table),detail=el('section',undefined,root);detail.id='student-detail';
 function filter(){for(const row of body.rows)row.hidden=!row.dataset.id.includes(search.value.trim().toLowerCase())}search.addEventListener('input',filter);
 async function load(){
  body.replaceChildren();checked.textContent='담당 학생 목록 확인 중…';const {students}=await A.api('/students');let done=0,failed=0;
  for(const s of students){const row=el('tr',undefined,body);row.dataset.id=s.loginId;el('th',s.loginId,row).scope='row';el('td',s.disabled?'중지':'사용',row);const cells=Array.from({length:4},()=>el('td','조회 중',row));const checkCell=el('td',undefined,row),checkLabel=el('label','확인',checkCell),box=el('input',undefined,checkLabel);box.type='checkbox';box.setAttribute('aria-label',s.loginId+' 교사 점검 완료');const action=el('td',undefined,row);button('학습 기록 보기',async()=>{await records(s.uid,detail);detail.scrollIntoView({behavior:'smooth'});},action);
   try{const saved=await A.api('/students/'+s.uid+'/records/state'),state=saved.data||{},grades=Object.values(state['geometry-bank-grade-v1']||{}).filter(g=>g&&typeof g.tries==='number');cells[0].textContent=String(Object.entries(state['jecheon-geometry-v1']||{}).filter(([k,v])=>k.startsWith('q-')&&v===true).length);cells[1].textContent=String(grades.length);cells[2].textContent=String(grades.filter(g=>g.solved===true).length);cells[3].textContent=saved.updatedAt?new Date(saved.updatedAt).toLocaleString('ko-KR'):'학습 기록 없음'}catch{failed++;for(const c of cells)c.textContent='조회 실패'}done++;checked.textContent=`${done}/${students.length}명 조회 · 실패 ${failed}명`;filter();
  }if(!students.length)checked.textContent='배정된 학생이 없습니다. 관리자에게 계정 발급·배정을 요청하세요.';
 }
 button('점검표 불러오기 / 새로 고침',load,controls);button('점검표 인쇄 / PDF',async()=>window.print(),controls);el('p','교사 점검 체크는 이번 화면에서만 유지되며 새로 고치면 초기화됩니다. 필요한 경우 인쇄해 보관하세요. 이름·학번은 입력하지 않습니다.',region);
 // Roster and records are requested only when the teacher explicitly refreshes.
};
