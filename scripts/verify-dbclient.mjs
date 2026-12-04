// 데이터베이스 연동 화면 검증. 실제 Supabase 대신 같은 모양의 가짜 클라이언트(가상 학생·교사 데이터)를 쓴다.
// 1) 설정이 없을 때: 네트워크 요청 없이 기존 기능 그대로  2) 연결: 학습 코드 → 채점 기록 저장 → 틀린 이유 → 실전 연습
// 3) 연결 실패: 채점·오답노트는 그대로, 기록은 기기에 남았다가 다시 보냄  4) 교사 화면: 승인·학급·코드 발급·보고서
import assert from 'node:assert/strict';import zlib from 'node:zlib';
// 가상 명렬표(.xlsx): 실제 학생이 아닌 가상 이름. 최소 zip(+deflate)을 직접 만든다.
export function fakeXlsx(rows){const enc=s=>Buffer.from(s,'utf8');const ss=[...new Set(rows.flat().map(String))];const col=i=>String.fromCharCode(65+i);
 const files={'[Content_Types].xml':'<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>','xl/workbook.xml':'<?xml version="1.0"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="명렬표" sheetId="1" r:id="rId1"/></sheets></workbook>','xl/_rels/workbook.xml.rels':'<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="worksheet" Target="worksheets/sheet1.xml"/></Relationships>','xl/sharedStrings.xml':'<?xml version="1.0"?><sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'+ss.map(t=>`<si><t>${t}</t></si>`).join('')+'</sst>','xl/worksheets/sheet1.xml':'<?xml version="1.0"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'+rows.map((r,i)=>`<row r="${i+1}">`+r.map((v,j)=>typeof v==='number'?`<c r="${col(j)}${i+1}"><v>${v}</v></c>`:`<c r="${col(j)}${i+1}" t="s"><v>${ss.indexOf(String(v))}</v></c>`).join('')+'</row>').join('')+'</sheetData></worksheet>'};
 const locals=[],central=[];let off=0;for(const [name,text] of Object.entries(files)){const n=enc(name),raw=enc(text),data=zlib.deflateRawSync(raw);const crc=zlib.crc32?zlib.crc32(raw):0;const h=Buffer.alloc(30);h.writeUInt32LE(0x04034b50,0);h.writeUInt16LE(20,4);h.writeUInt16LE(8,8);h.writeUInt32LE(crc,14);h.writeUInt32LE(data.length,18);h.writeUInt32LE(raw.length,22);h.writeUInt16LE(n.length,26);locals.push(h,n,data);
  const c=Buffer.alloc(46);c.writeUInt32LE(0x02014b50,0);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(8,10);c.writeUInt32LE(crc,16);c.writeUInt32LE(data.length,20);c.writeUInt32LE(raw.length,24);c.writeUInt16LE(n.length,28);c.writeUInt32LE(off,42);central.push(c,n);off+=30+n.length+data.length}
 const cd=Buffer.concat(central),e=Buffer.alloc(22);e.writeUInt32LE(0x06054b50,0);e.writeUInt16LE(Object.keys(files).length,8);e.writeUInt16LE(Object.keys(files).length,10);e.writeUInt32LE(cd.length,12);e.writeUInt32LE(off,16);return Buffer.concat([...locals,cd,e])}
const base='http://127.0.0.1:4175/dist/';
export const FAKE=String.raw`(function(){
 const K='fake-supabase';
 const load=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch{return {}}};
 const st=Object.assign({codes:{ABCD2345:{label:'S07',class_name:'가상 2-5반 기하'}},attempts:[],timed:[],reasons:[],fail:false,anon:false,teacher:null,classes:[],issued:0,calls:[]},load());
 const save=()=>localStorage.setItem(K,JSON.stringify(st));save();
 const net=()=>{const s=load();Object.assign(st,s);if(st.fail)return Promise.reject(new TypeError('Failed to fetch'));return null};
 const ok=data=>Promise.resolve({data,error:null});
 const auth={
  getSession(){return net()||ok({session:st.session||null})},
  signInAnonymously(){return net()||(st.session={user:{id:'anon-1',is_anonymous:true}},st.anon=true,save(),ok({session:st.session}))},
  signInWithPassword({email,password}){return net()||(password==='wrong-password'?Promise.resolve({data:{},error:{message:'Invalid login credentials'}}):(st.session={user:{id:'t-1',email,is_anonymous:false}},save(),ok({session:st.session})))},
  signUp(){return ok({session:null})},
  signOut(){st.session=null;save();return ok({})}
 };
 function rpc(name,args){const f=net();if(f)return f;st.calls.push(name);save();
  switch(name){
   case 'current_learner_id':return ok(st.linked?'learner-fake-7':null);
   case 'claim_learning_code':{const c=st.codes[args.p_code];if(!c)return ok({ok:false,error:'invalid_code'});st.linked=true;save();return ok({ok:true,...c})}
   case 'release_learning_code':st.linked=false;save();return ok(null);
   case 'set_mistake_reason':st.reasons.push(args);save();return ok(true);
   case 'my_summary':return ok({label:'S07',class_name:'가상 2-5반 기하',attempts:st.attempts.length,questions:new Set(st.attempts.map(a=>a.question_id)).size,correct_rate:50,by_unit:{space:{attempts:st.attempts.length,correct:1}}});
   case 'request_teacher_access':st.teacher={display_name:args.p_name,approved:false};save();return ok(st.teacher);
   case 'create_class':{if(!st.teacher?.approved)return Promise.resolve({data:null,error:{message:'approved teacher only'}});const id='class-'+(st.classes.length+1);st.classes.push({id,name:args.p_name,school_year:2026});save();return ok(id)}
   case 'issue_learning_codes':{const out=[];for(let i=0;i<args.p_count;i++){st.issued++;out.push({label:'S'+String(st.issued).padStart(2,'0'),code:'TEST-'+String(1000+st.issued).slice(-4).replace(/[01]/g,'Q')})}save();return ok(out)}
   case 'class_report':return ok({class:{id:args.p_class,name:'가상 2-5반 기하',school_year:2026},learners:st.issued,linked:1,attempts:3,by_unit:[{unit:'space',attempts:3,learners:2,correct_rate:33}],by_question:[{question_id:'b-c03',title:'가상 문항',unit:'space',stage:'기본',attempts:3,learners:2,correct_rate:33,top_reason:'calc'}],reasons:{calc:2},by_learner:Array.from({length:st.issued},(_,i)=>'S'+String(i+1).padStart(2,'0')).filter(l=>!(st.deleted||[]).includes(l)).map(label=>label==='S01'?{label,linked:true,attempts:3,correct_rate:33,timed_avg:70,last_at:'2026-12-04T10:00:00Z'}:{label,linked:false,attempts:0,correct_rate:null,timed_avg:null,last_at:null})});
   case 'rename_class':{const k=st.classes.find(x=>x.id===args.p_class);k.name=args.p_name.trim();save();return ok(null)}
   case 'delete_learning_code':st.deleted=[...(st.deleted||[]),args.p_label];save();return ok(null);
   case 'delete_class':st.classes=st.classes.filter(x=>x.id!==args.p_class);save();return ok(null);
  }
  return Promise.resolve({data:null,error:{message:'unknown rpc '+name}});
 }
 function from(table){
  const q={_t:table,select(){return q},order(){return q},
   maybeSingle(){return net()||ok(table==='teachers'?st.teacher:null)},
   then(res,rej){const f=net();if(f)return f.then(res,rej);return ok(table==='classes'?st.classes:[]).then(res,rej)},
   upsert(rows){const f=net();if(f)return f;const key=table==='attempts'?'attempts':'timed';const seen=new Set(st[key].map(r=>r.client_event_id));for(const r of rows)if(!seen.has(r.client_event_id))st[key].push(r);save();return ok(null)}};
  return q;
 }
 window.supabase={createClient(url,key,opts){window.__fakeClient={url,key,opts};return {auth,rpc,from}}};
})();`;
const fake=()=>JSON.parse(globalThis.__lastFake||'{}');
export async function verifyDbClient(b){
 // ── 1. 설정 없음: 연결 도구를 불러오지 않고 기존 기능 그대로 ──
 {const ctx=await b.newContext({viewport:{width:1280,height:900}});const tab=await ctx.newPage();const errors=[],vendor=[];tab.on('pageerror',e=>errors.push(e.message));tab.on('request',r=>{if(/vendor\/supabase|supabase\.co/.test(r.url()))vendor.push(r.url())});
  // 배포 빌드에 실제 연결 설정이 들어 있어도 '설정 없음' 상태를 따로 검증한다
  await ctx.route('**/supabase-config.js',r=>r.fulfill({contentType:'application/javascript',body:'window.GEOMETRY_DB_CONFIG=null;'}));
  await tab.goto(base+'index.html#review');await tab.waitForFunction(()=>window.examReady&&window.GeometryDB);
  assert.equal(await tab.evaluate(()=>window.GeometryDB.enabled),false);assert.equal(await tab.locator('.db-box.db-off').count(),1);
  await tab.goto(base+'practice-b-c03.html');const f=tab.locator('form.autocheck');await f.locator('input[type=text]').first().fill('999');await f.locator('button[type=submit]').click();
  await tab.waitForFunction(()=>JSON.parse(localStorage.getItem('geometry-bank-grade-v1')||'{}')['b-c03']);
  assert.equal(await tab.evaluate(()=>JSON.parse(localStorage.getItem('geometry-mistakes-v1'))['b-c03'].status),'open','오답노트는 그대로');
  assert.equal(await tab.evaluate(()=>localStorage.getItem('geometry-sync-queue-v1')),null,'연결 안 하면 큐도 없음');
  await tab.goto(base+'teacher-db.html');await tab.waitForFunction(()=>window.teacherDB);assert.match(await tab.locator('#tdb-app').textContent(),/연결되지 않았어요/);
  assert.deepEqual(vendor,[],'설정이 없으면 네트워크 요청 없음');assert.deepEqual(errors,[]);await ctx.close()}

 // ── 2~4. 가짜 Supabase로 연결 ──
 const ctx=await b.newContext({viewport:{width:1280,height:900}});const tab=await ctx.newPage();const errors=[];tab.on('pageerror',e=>errors.push(e.message));
 await ctx.route('**/supabase-config.js',r=>r.fulfill({contentType:'application/javascript',body:`window.GEOMETRY_DB_CONFIG={url:'https://virtual-test.supabase.co',anonKey:'${'x'.repeat(40)}'}`}));
 await ctx.route('**/vendor/supabase.js',r=>r.fulfill({contentType:'application/javascript',body:FAKE}));
 const F=async()=>JSON.parse(await tab.evaluate(()=>localStorage.getItem('fake-supabase')||'{}'));
 const setFail=v=>tab.evaluate(v=>{const s=JSON.parse(localStorage.getItem('fake-supabase'));s.fail=v;localStorage.setItem('fake-supabase',JSON.stringify(s))},v);
 const pending=()=>tab.evaluate(()=>window.GeometryDB.status().pending);
 await tab.goto(base+'index.html#review');await tab.waitForFunction(()=>window.GeometryDB?.enabled===true);
 const panel=tab.locator('[data-db-link]').first();
 await panel.locator('input[name=code]').fill('ZZZZ-9999');await panel.getByRole('button',{name:'연결하기'}).click();await tab.waitForFunction(()=>/다시 확인/.test(document.querySelector('.db-status')?.textContent||''));
 await panel.locator('input[name=code]').fill('abcd-2345');await panel.getByRole('button',{name:'연결하기'}).click();
 await tab.waitForFunction(()=>window.GeometryDB.status().linked);assert.match(await panel.textContent(),/가상 2-5반 기하.*S07/s);
 let s=await F();assert.equal(s.anon,true,'익명 로그인 사용');
 // 채점 → 데이터베이스로 저장
 await tab.goto(base+'practice-b-c03.html');let f=tab.locator('form.autocheck');await f.locator('input[type=text]').first().fill('999');await f.locator('button[type=submit]').click();
 await tab.waitForFunction(()=>JSON.parse(localStorage.getItem('fake-supabase')).attempts.length===1);
 s=await F();assert.deepEqual({q:s.attempts[0].question_id,ok:s.attempts[0].is_correct,mode:s.attempts[0].mode,l:s.attempts[0].learner_id},{q:'b-c03',ok:false,mode:'practice',l:'learner-fake-7'});
 assert.ok(/^[0-9a-f-]{36}$/.test(s.attempts[0].client_event_id)&&s.attempts[0].answer_inputs[0]==='999');assert.equal(await pending(),0);
 assert.ok(!JSON.stringify(s.attempts).match(/이름|name|email/),'개인정보 없음');
 // 틀린 이유 → 데이터베이스
 await tab.goto(base+'mistakes.html');await tab.waitForSelector('[data-id="b-c03"]');const card=tab.locator('[data-id="b-c03"]');await card.locator('input[value=calc]').check();
 await tab.waitForFunction(()=>JSON.parse(localStorage.getItem('fake-supabase')).reasons.length===1);assert.deepEqual((await F()).reasons[0],{p_question:'b-c03',p_reason:'calc'});
 // 연결 실패: 채점은 그대로, 기록은 기기에 남는다
 await setFail(true);await tab.goto(base+'practice-b-s02.html');f=tab.locator('form.autocheck');await f.locator('input[type=text]').first().fill('1');await f.locator('button[type=submit]').click();
 await tab.waitForFunction(()=>JSON.parse(localStorage.getItem('geometry-bank-grade-v1')||'{}')['b-s02']);await tab.waitForFunction(()=>window.GeometryDB.status().lastError);
 assert.equal(await pending(),1);assert.match(await tab.evaluate(()=>window.GeometryDB.status().lastError),/인터넷 연결/);assert.ok(await tab.locator('.check-result').textContent());
 await tab.goto(base+'index.html#review');await tab.waitForFunction(()=>window.examReady&&window.GeometryDB);assert.ok(await tab.locator('.er-gauge').count()>0,'시험 대비 화면 정상');
 assert.match(await panel.textContent(),/보낼 기록 1개/);
 await setFail(false);await panel.getByRole('button',{name:'지금 보내기'}).click();await tab.waitForFunction(()=>window.GeometryDB.status().pending===0);
 s=await F();assert.equal(s.attempts.length,2);assert.equal(s.attempts[1].question_id,'b-s02');
 // 같은 기록을 두 번 보내도 한 번만 저장(client_event_id)
 await tab.evaluate(()=>{const q=[{kind:'attempt',ev:JSON.parse(localStorage.getItem('fake-supabase')).attempts[1].client_event_id,at:new Date().toISOString(),payload:{id:'b-s02',correct:false,inputs:[],mode:'practice'}}];localStorage.setItem('geometry-sync-queue-v1',JSON.stringify(q))});
 await tab.evaluate(()=>window.GeometryDB.flush());assert.equal((await F()).attempts.length,2);
 // 내 기록 요약
 await panel.getByRole('button',{name:'데이터베이스의 내 기록'}).click();await tab.waitForFunction(()=>/저장된 풀이 2번/.test(document.querySelector('.db-summary')?.textContent||''));
 // 시간 제한 연습 → 풀이 시간과 연습 점수까지 저장
 await tab.goto(base+'timed.html');await tab.waitForFunction(()=>window.timedState?.phase==='setup');await tab.locator('input[name=n][value="5"]').check();await tab.locator('#tp-start').click();
 await tab.locator('#tf0').fill('1').catch(()=>tab.locator('input[name=tf0]').first().check());await tab.locator('#tp-work').fill('가상 풀이');await tab.locator('#tp-quit').click();
 await tab.waitForFunction(()=>window.timedState.phase==='review');await tab.locator('#tp-score').click();await tab.waitForFunction(()=>JSON.parse(localStorage.getItem('fake-supabase')).timed.length===1);
 s=await F();const ta=s.attempts.find(a=>a.mode==='timed');assert.ok(ta&&Number.isInteger(ta.duration_sec)&&ta.time_limit_sec>0,'실전 연습 풀이 시간');assert.equal(s.timed[0].question_count,5);
 // 연결 끊기
 await tab.goto(base+'mistakes.html');await tab.waitForFunction(()=>window.GeometryDB);const mp=tab.locator('[data-db-link]');await mp.getByRole('button',{name:'이 기기 연결 끊기'}).click();
 await tab.waitForFunction(()=>!window.GeometryDB.status().linked);assert.equal((await F()).linked,false);
 // 끊은 뒤 채점은 보내지 않는다
 await tab.goto(base+'practice-b-s03.html');f=tab.locator('form.autocheck');await f.locator('input[type=text]').first().fill('1');await f.locator('button[type=submit]').click();await tab.waitForTimeout(400);assert.equal((await F()).attempts.length,s.attempts.length);

 // ── 교사 화면 ──
 await tab.goto(base+'teacher-db.html');await tab.waitForSelector('.tdb-login');
 await tab.locator('input[name=email]').fill('virtual.teacher@example.test');await tab.locator('input[name=password]').fill('wrong-password');await tab.getByRole('button',{name:'로그인'}).click();await tab.waitForFunction(()=>/맞지 않아요/.test(document.querySelector('.tdb-status')?.textContent||''));
 await tab.locator('input[name=password]').fill('virtual-pass-1234');await tab.getByRole('button',{name:'로그인'}).click();await tab.waitForSelector('.tdb-req');
 await tab.locator('.tdb-req input[name=name]').fill('가상 교사');await tab.locator('.tdb-req button').click();await tab.waitForFunction(()=>window.teacherDB?.phase==='pending'&&/승인을 기다리고/.test(document.body.textContent));
 // 관리자 승인(가상) 후
 await tab.evaluate(()=>{const s=JSON.parse(localStorage.getItem('fake-supabase'));s.teacher.approved=true;localStorage.setItem('fake-supabase',JSON.stringify(s))});await tab.getByRole('button',{name:'승인 다시 확인'}).click();
 await tab.waitForFunction(()=>window.teacherDB?.phase==='ready');await tab.locator('.tdb-new input').fill('가상 2-5반 기하');await tab.locator('.tdb-new button').click();
 await tab.waitForFunction(()=>window.teacherDB?.classes===1&&window.teacherDB?.report);await tab.locator('.tdb-codes input').fill('3');await tab.locator('.tdb-codes button').click();
 await tab.waitForFunction(()=>window.teacherDB?.codes===3);assert.equal(await tab.locator('.tdb-codetable tbody tr').count(),3);
 assert.match(await tab.locator('.tdb-report').textContent(),/정답률이 낮은 문항.*가상 문항.*S01/s);
 // 학급 이름 고치기 · 잘못 발급한 코드 삭제 · 학급 삭제 (확인 창은 수락)
 await tab.locator('.tdb-rename input').fill('가상 2-7반 기하');await tab.locator('.tdb-rename button[type=submit]').click();
 await tab.waitForFunction(()=>/2-7반/.test(document.querySelector('.tdb-class')?.selectedOptions[0]?.textContent||''));assert.equal((await F()).classes[0].name,'가상 2-7반 기하');
 assert.equal(await tab.locator('.tdb-report [data-del]').count(),3);tab.once('dialog',d=>{assert.match(d.message(),/S03/);d.accept()});await tab.locator('.tdb-report [data-del="S03"]').click();
 await tab.waitForFunction(()=>document.querySelectorAll('.tdb-report [data-del]').length===2);assert.equal(await tab.locator('.tdb-codetable tbody tr').count(),2,'발급 목록에서도 빠짐');assert.deepEqual((await F()).deleted,['S03']);
 tab.once('dialog',d=>{assert.match(d.message(),/저장된 풀이 3개/);d.dismiss()});await tab.locator('.tdb-report [data-del="S01"]').click();assert.equal(await tab.locator('.tdb-report [data-del]').count(),2,'취소하면 그대로');
 // 명렬표(가상 학생) 연결: 엑셀을 열면 학번 순서대로 S01부터 짝짓고, 이름은 서버로 보내지 않는다
 const xlsx=fakeXlsx([['2학년 5반 명렬표'],['학년','반','번호','성명'],[2,5,2,'가상학생나'],[2,5,1,'가상학생가'],[2,5,3,'가상학생다']]);
 await tab.locator('.tdb-roster-file').setInputFiles({name:'명렬표.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:xlsx});
 await tab.waitForFunction(()=>window.teacherDB?.roster===2);const rows=await tab.locator('.tdb-report table').last().locator('tbody tr').allTextContents();
 assert.match(rows[0],/S01.*20501.*가상학생가/);assert.match(rows[1],/S02.*20502.*가상학생나/);assert.match(await tab.locator('.tdb-roster-msg').textContent(),/코드가 1개 부족/);
 assert.match(await tab.locator('.tdb-codetable').textContent(),/20501.*가상학생가/s,'발급한 코드 표에도 학번·이름');
 assert.ok(!JSON.stringify(await F()).includes('가상학생'),'명렬표 이름은 데이터베이스로 보내지 않음');
 // CSV(EUC-KR이 아닌 UTF-8)도 읽고, 이름 열이 없으면 안내
 assert.deepEqual(await tab.evaluate(()=>window.GeometryRoster._pick(window.GeometryRoster._csv('학번,이름\n20502,가상2\n20501,가상1\n'))),[{sid:'20501',name:'가상1'},{sid:'20502',name:'가상2'}]);
 assert.match(await tab.evaluate(()=>{try{window.GeometryRoster._pick([['a','b'],['1','2']]);return ''}catch(e){return e.message}}),/이름/);
 tab.once('dialog',d=>d.accept());await tab.locator('[data-act=roster-forget]').click();await tab.waitForFunction(()=>window.teacherDB?.roster===0);assert.equal(await tab.evaluate(()=>localStorage.getItem('geometry-roster-v1')),'{}');
 for(const w of [390,320]){await tab.setViewportSize({width:w,height:800});assert.ok(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'teacher-db '+w)}
 await tab.setViewportSize({width:1280,height:900});tab.once('dialog',d=>{assert.match(d.message(),/되돌릴 수 없어요/);d.accept()});await tab.locator('[data-act=delclass]').click();
 await tab.waitForFunction(()=>window.teacherDB?.classes===0);assert.match(await tab.locator('#tdb-app').textContent(),/아직 만든 학급이 없어요/);
 assert.deepEqual(errors,[]);await ctx.close();
}
