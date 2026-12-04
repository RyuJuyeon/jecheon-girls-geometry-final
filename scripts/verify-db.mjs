// Supabase 마이그레이션과 Row Level Security를 실제 PostgreSQL(PGlite, WebAssembly)에서 가상 학생 데이터로 검증한다.
// Supabase의 auth 스키마(auth.users, auth.uid(), auth.jwt())와 anon/authenticated 역할은 같은 이름의 최소 스텁으로 흉내 낸다.
// 실제 학생 정보는 쓰지 않는다: 교사·학생·학급은 모두 '가상' 데이터이고 UUID는 테스트 안에서 고정값으로 만든다.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {questionsSql,QUESTIONS_FILE,questionRows} from './supabase-questions.mjs';

const STUB=`
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema auth;
create table auth.users (id uuid primary key, is_anonymous boolean not null default false, email text);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
grant usage on schema auth to anon, authenticated, service_role; grant usage on schema public to anon, authenticated, service_role;
grant execute on function auth.uid(), auth.jwt() to anon, authenticated, service_role;`;

// 가상 사용자 (실제 사람 아님)
const U={
 t1:'00000000-0000-4000-8000-0000000000a1', // 가상 교사 1 (승인)
 t2:'00000000-0000-4000-8000-0000000000a2', // 가상 교사 2 (승인, 다른 학급)
 t3:'00000000-0000-4000-8000-0000000000a3', // 가상 교사 3 (미승인)
 s1:'00000000-0000-4000-8000-0000000000b1', // 가상 학생 기기 1 (익명 로그인)
 s2:'00000000-0000-4000-8000-0000000000b2',
 s3:'00000000-0000-4000-8000-0000000000b3',
 s1b:'00000000-0000-4000-8000-0000000000b4' // 가상 학생 1의 두 번째 기기
};
export async function verifyDatabase(){
 // 생성된 문항 SQL이 사이트 문항과 같은지
 assert.equal(await fs.readFile(QUESTIONS_FILE,'utf8'),questionsSql(),'npm run db:questions로 문항 SQL을 다시 만드세요');
 const db=new PGlite();
 await db.exec(STUB);
 for(const f of (await fs.readdir('supabase/migrations')).filter(f=>f.endsWith('.sql')).sort())await db.exec(await fs.readFile('supabase/migrations/'+f,'utf8'));
 // 마이그레이션은 다시 실행해도 된다(멱등)
 for(const f of (await fs.readdir('supabase/migrations')).filter(f=>f.endsWith('.sql')).sort())await db.exec(await fs.readFile('supabase/migrations/'+f,'utf8'));
 assert.equal((await db.query('select count(*)::int n from public.questions')).rows[0].n,questionRows().length);
 // 모든 테이블에 RLS가 켜져 있다
 const rls=(await db.query(`select relname, relrowsecurity from pg_class where relnamespace='public'::regnamespace and relkind='r'`)).rows;
 assert.ok(rls.length>=8&&rls.every(r=>r.relrowsecurity),'RLS off: '+rls.filter(r=>!r.relrowsecurity).map(r=>r.relname));

 // 관리자(서비스 역할) 작업: 가상 사용자 만들기, 교사 승인
 await db.exec(`insert into auth.users(id,is_anonymous,email) values
  ('${U.t1}',false,'teacher1@example.test'),('${U.t2}',false,'teacher2@example.test'),('${U.t3}',false,'teacher3@example.test'),
  ('${U.s1}',true,null),('${U.s2}',true,null),('${U.s3}',true,null),('${U.s1b}',true,null);`);

 // 역할 전환 도우미
 const as=async(uid,fn,{anon=false,role='authenticated'}={})=>{
  await db.exec(`reset role; select set_config('request.jwt.claim.sub','${uid||''}',false), set_config('request.jwt.claims','${JSON.stringify({sub:uid,is_anonymous:anon,role})}',false); set role ${role};`);
  try{return await fn()}finally{await db.exec('reset role')}};
 const q=async(sql,p=[])=>(await db.query(sql,p)).rows;
 const fails=async(p,re,msg)=>{await assert.rejects(p,re,msg)};
 const teacher=(uid,f)=>as(uid,f),student=(uid,f)=>as(uid,f,{anon:true});

 // 1. 교사 등록과 승인: 신청은 본인이, 승인은 관리자만
 for(const [u,n] of [[U.t1,'가상 교사 1'],[U.t2,'가상 교사 2'],[U.t3,'가상 교사 3']])await teacher(u,()=>q('select public.request_teacher_access($1)',[n]));
 await fails(student(U.s1,()=>q(`select public.request_teacher_access('학생')`)),/email sign-in required/,'익명 사용자는 교사 신청 불가');
 await fails(teacher(U.t1,()=>q(`update public.teachers set approved=true where user_id='${U.t1}'`)),/permission denied/,'교사가 스스로 승인 불가');
 await fails(teacher(U.t1,()=>q('select public.create_class($1)',['가상 2-5반'])),/approved teacher only/,'미승인 교사는 학급 생성 불가');
 await db.exec(`update public.teachers set approved=true where user_id in ('${U.t1}','${U.t2}')`); // 관리자 승인
 await fails(teacher(U.t3,()=>q('select public.create_class($1)',['가상 반'])),/approved teacher only/);
 // 익명 로그인 사용자는 teachers에 승인 행이 있어도 교사로 인정하지 않는다
 await db.exec(`insert into public.teachers(user_id,display_name,approved) values ('${U.s3}','익명 위장',true)`);
 await fails(student(U.s3,()=>q('select public.create_class($1)',['위장 반'])),/approved teacher only/,'익명 JWT는 교사 아님');
 await db.exec(`delete from public.teachers where user_id='${U.s3}'`);

 // 2. 학급 만들기, 학습 코드 발급(원문은 한 번만, DB에는 해시만)
 const c1=(await teacher(U.t1,()=>q('select public.create_class($1) id',['가상 2-5반 기하'])))[0].id;
 const c2=(await teacher(U.t2,()=>q('select public.create_class($1) id',['가상 2-7반 기하'])))[0].id;
 const codes1=await teacher(U.t1,()=>q('select * from public.issue_learning_codes($1,$2)',[c1,4]));
 const codes2=await teacher(U.t2,()=>q('select * from public.issue_learning_codes($1,$2)',[c2,2]));
 assert.deepEqual(codes1.map(r=>r.label),['S01','S02','S03','S04']);
 assert.ok(codes1.every(r=>/^[A-HJ-KM-NP-Z2-9]{4}-[A-HJ-KM-NP-Z2-9]{4}$/.test(r.code)),'코드 형식');
 const stored=await q('select code_hash from public.learners');
 assert.ok(stored.every(r=>/^[0-9a-f]{64}$/.test(r.code_hash))&&!stored.some(r=>codes1.some(c=>r.code_hash.includes(c.code.replace('-','')))),'원문 미저장');
 await fails(teacher(U.t2,()=>q('select * from public.issue_learning_codes($1,1)',[c1])),/class teacher only/,'다른 학급 코드 발급 불가');
 await fails(student(U.s1,()=>q('select * from public.issue_learning_codes($1,1)',[c1])),/class teacher only/);

 // 3. 학생 기기 연결(익명 로그인 + 학습 코드)
 const link=await student(U.s1,()=>q('select public.claim_learning_code($1) r',[codes1[0].code.toLowerCase()]));
 assert.deepEqual(link[0].r,{ok:true,label:'S01',class_name:'가상 2-5반 기하'},'소문자·하이픈 섞여도 연결');
 await student(U.s2,()=>q('select public.claim_learning_code($1)',[codes1[1].code]));
 await student(U.s3,()=>q('select public.claim_learning_code($1)',[codes2[0].code]));
 const bad=async(uid,code)=>assert.deepEqual((await student(uid,()=>q('select public.claim_learning_code($1) r',[code])))[0].r,{ok:false,error:'invalid_code'});
 await bad(U.s1,'ZZZZ-ZZZZ');await bad(U.s1,'123');
 await fails(teacher(U.t1,()=>q('select public.claim_learning_code($1)',[codes1[2].code])),/teacher accounts cannot/,'교사 계정은 학습 코드 연결 불가');

 // 4. 기록 저장: 자기 기록만 쓸 수 있다
 const me=async uid=>(await student(uid,()=>q('select public.current_learner_id() id')))[0].id;
 const L1=await me(U.s1),L2=await me(U.s2),L3=await me(U.s3);assert.ok(L1&&L2&&L3&&L1!==L2);
 const ins=(uid,learner,qid,ok,extra={})=>student(uid,()=>q(`insert into public.attempts(learner_id,question_id,unit,is_correct,answer_inputs,mode,duration_sec,time_limit_sec,client_event_id,submitted_at)
   values($1,$2,'x',$3,$4,$5,$6,$7,$8,$9) returning attempt_no, unit`,[learner,qid,ok,extra.inputs||['1'],extra.mode||'practice',extra.dur??null,extra.limit??null,extra.ev||crypto.randomUUID(),extra.at||new Date().toISOString()]));
 let r=await ins(U.s1,L1,'b-s01',false,{inputs:['3','4']});assert.deepEqual(r[0],{attempt_no:1,unit:'space'},'단원은 문항에서 채움');
 r=await ins(U.s1,L1,'b-s01',true);assert.equal(r[0].attempt_no,2,'시도 순번');
 await ins(U.s1,L1,'b-v01',false,{mode:'timed',dur:95,limit:180});await ins(U.s1,L1,'lab-shadow',true,{mode:'lab'});await ins(U.s1,L1,'3-01',false,{mode:'review'});
 await ins(U.s2,L2,'b-s01',false);await ins(U.s2,L2,'b-c01',true);await ins(U.s3,L3,'b-v02',false);
 await fails(ins(U.s1,L2,'b-s02',true),/row-level security/,'다른 학생 이름으로 저장 불가');
 await fails(ins(U.s1,L1,'no-such-q',true),/unknown question/);
 const ev=crypto.randomUUID();await ins(U.s1,L1,'b-s03',true,{ev});await fails(ins(U.s1,L1,'b-s03',true,{ev}),/duplicate key/,'같은 기록 두 번 저장 안 됨');
 r=await ins(U.s1,L1,'b-s04',true,{at:'2001-01-01T00:00:00Z'});const at=(await q(`select submitted_at from public.attempts where question_id='b-s04'`))[0].submitted_at;assert.ok(new Date(at)>new Date('2026-01-01'),'기기 시계 오류 보정');
 await fails(student(U.s1,()=>q(`update public.attempts set is_correct=true where learner_id=$1`,[L1])),/permission denied/,'기록 수정 불가');
 await fails(student(U.s1,()=>q(`delete from public.attempts where learner_id=$1`,[L1])),/permission denied/,'기록 삭제 불가');
 await fails(as(null,()=>q(`insert into public.attempts(learner_id,question_id,unit,is_correct,client_event_id) values($1,'b-s01','x',true,$2)`,[L1,crypto.randomUUID()]),{role:'anon'}),/permission denied/,'로그인 없이 저장 불가');
 assert.ok((await as(null,()=>q('select count(*)::int n from public.questions'),{role:'anon'}))[0].n>200,'문항 목록은 공개');
 await student(U.s1,()=>q(`insert into public.timed_sessions(learner_id,score,answer_score,write_score,question_count,in_time_count,speed,client_event_id) values($1,72,45,27,8,7,'real',$2)`,[L1,crypto.randomUUID()]));
 await fails(student(U.s1,()=>q(`insert into public.timed_sessions(learner_id,score,answer_score,write_score,question_count,in_time_count,speed,client_event_id) values($1,72,45,27,8,9,'real',$2)`,[L1,crypto.randomUUID()])),/in_time_count/);

 // 5. 틀린 이유: 가장 최근 틀린 시도에 기록
 assert.equal((await student(U.s1,()=>q(`select public.set_mistake_reason('b-v01','calc') ok`)))[0].ok,true);
 assert.equal((await q(`select mistake_reason from public.attempts where question_id='b-v01'`))[0].mistake_reason,'calc');
 assert.equal((await student(U.s2,()=>q(`select public.set_mistake_reason('b-v01','calc') ok`)))[0].ok,false,'내가 틀린 적 없는 문항');

 // 6. 조회 범위: 학생은 자기 것만
 const seen=async uid=>(await student(uid,()=>q('select distinct learner_id from public.attempts'))).map(r=>r.learner_id);
 assert.deepEqual(await seen(U.s1),[L1]);assert.deepEqual(await seen(U.s2),[L2]);
 assert.equal((await student(U.s1,()=>q('select * from public.learners'))).length,1,'다른 학습자 목록 안 보임');
 assert.equal((await student(U.s1,()=>q('select * from public.timed_sessions'))).length,1);
 assert.equal((await student(U.s2,()=>q('select * from public.timed_sessions'))).length,0);
 assert.deepEqual((await student(U.s1,()=>q('select name from public.classes'))).map(r=>r.name),['가상 2-5반 기하'],'자기 학급 이름만');
 await fails(student(U.s1,()=>q('select * from public.claim_failures')),/permission denied/);
 const sum=(await student(U.s1,()=>q('select public.my_summary() s')))[0].s;
 assert.equal(sum.label,'S01');assert.equal(sum.attempts,7);assert.equal(sum.by_unit.space.attempts,5);
 await fails(student(U.s1,()=>q('select public.class_report($1)',[c1])),/class teacher only/,'학생은 학급 보고서 불가');

 // 7. 교사: 담당 학급만
 const t1rows=await teacher(U.t1,()=>q('select distinct learner_id from public.attempts order by 1'));
 assert.deepEqual(t1rows.map(r=>r.learner_id).sort(),[L1,L2].sort(),'교사 1은 자기 학급 학생 기록만');
 assert.deepEqual((await teacher(U.t2,()=>q('select distinct learner_id from public.attempts'))).map(r=>r.learner_id),[L3]);
 assert.equal((await teacher(U.t3,()=>q('select * from public.attempts'))).length,0,'미승인 교사는 아무것도 못 봄');
 await fails(teacher(U.t2,()=>q('select public.class_report($1)',[c1])),/class teacher only/,'다른 학급 보고서 불가');
 const rep=(await teacher(U.t1,()=>q('select public.class_report($1) r',[c1])))[0].r;
 assert.equal(rep.class.name,'가상 2-5반 기하');assert.equal(rep.learners,4);assert.equal(rep.linked,2);assert.equal(rep.attempts,9);
 const s01=rep.by_question.find(x=>x.question_id==='b-s01');assert.equal(s01.attempts,3);assert.equal(s01.learners,2);assert.equal(s01.correct_rate,33);
 assert.deepEqual(rep.reasons,{calc:1});assert.equal(rep.by_learner.find(x=>x.label==='S01').timed_avg,72);
 assert.ok(!JSON.stringify(rep).includes('auth_uid')&&!JSON.stringify(rep).includes('code_hash'),'보고서에 기기·코드 정보 없음');

 // 8. 다른 기기로 옮기기: 같은 코드를 새 기기에서 연결하면 이전 기기 연결이 끊긴다
 await student(U.s1b,()=>q('select public.claim_learning_code($1)',[codes1[0].code]));
 assert.equal(await me(U.s1),null);assert.equal(await me(U.s1b),L1);
 assert.equal((await student(U.s1b,()=>q('select count(*)::int n from public.attempts')))[0].n,7,'새 기기에서 이전 기록 조회');
 // 코드 재발급: 이전 코드는 더 이상 쓸 수 없다
 const newCode=(await teacher(U.t1,()=>q(`select public.reissue_learning_code($1,'S01') c`,[c1])))[0].c;
 assert.equal(await me(U.s1b),null,'재발급하면 기존 연결 해제');
 await bad(U.s1b,codes1[0].code);
 await student(U.s1b,()=>q('select public.claim_learning_code($1)',[newCode]));assert.equal(await me(U.s1b),L1);
 await student(U.s1b,()=>q('select public.release_learning_code()'));assert.equal(await me(U.s1b),null,'연결 해제');

 // 9. 무차별 대입 제한: 한 시간에 10번 틀리면 잠시 막힌다
 for(let i=0;i<10;i++)await bad(U.s2,'AAAA-AAAA');
 await fails(student(U.s2,()=>q('select public.claim_learning_code($1)',[codes1[1].code])),/too many attempts/);
 // 10. 교사 관리: 학급 이름 고치기·학습 코드 삭제·학급 삭제는 담당 교사만
 await teacher(U.t1,()=>q('select public.rename_class($1,$2)',[c1,'  가상 2-5반 기하(수정)  ']));
 assert.equal((await q('select name from public.classes where id=$1',[c1]))[0].name,'가상 2-5반 기하(수정)');
 await fails(teacher(U.t2,()=>q('select public.rename_class($1,$2)',[c1,'남의 반'])),/class teacher only/,'다른 교사는 이름 못 고침');
 await fails(student(U.s2,()=>q('select public.rename_class($1,$2)',[c1,'학생'])),/class teacher only/);
 await fails(teacher(U.t1,()=>q('select public.rename_class($1,$2)',[c1,'   '])),/name required/);
 const before=(await q(`select count(*)::int n from public.attempts a join public.learners l on l.id=a.learner_id where l.class_id=$1 and l.label='S02'`,[c1]))[0].n;assert.ok(before>0);
 await fails(teacher(U.t2,()=>q(`select public.delete_learning_code($1,'S02')`,[c1])),/class teacher only/,'다른 교사는 코드 삭제 불가');
 await fails(student(U.s2,()=>q(`select public.delete_learning_code($1,'S02')`,[c1])),/class teacher only/);
 await teacher(U.t1,()=>q(`select public.delete_learning_code($1,'S02')`,[c1]));
 assert.equal((await q(`select count(*)::int n from public.learners where class_id=$1 and label='S02'`,[c1]))[0].n,0);
 assert.equal((await q(`select count(*)::int n from public.attempts where learner_id=$1`,[L2]))[0].n,0,'삭제한 코드의 기록도 지워짐');
 assert.equal(await me(U.s2),null,'삭제한 코드의 학생 기기는 연결이 끊김');
 await fails(teacher(U.t1,()=>q(`select public.delete_learning_code($1,'S99')`,[c1])),/no such learner/);
 await fails(teacher(U.t2,()=>q('select public.delete_class($1)',[c1])),/class teacher only/,'다른 교사는 학급 삭제 불가');
 await teacher(U.t2,()=>q('select public.delete_class($1)',[c2]));
 assert.equal((await q('select count(*)::int n from public.classes where id=$1',[c2]))[0].n,0);
 assert.equal((await q('select count(*)::int n from public.learners where class_id=$1',[c2]))[0].n,0,'학급 삭제 시 코드도 삭제');
 assert.equal((await q('select count(*)::int n from public.classes where id=$1',[c1]))[0].n,1,'다른 학급은 그대로');
 await db.close();
}
if(import.meta.url===`file://${process.argv[1]}`){await verifyDatabase();console.log('database ok')}
