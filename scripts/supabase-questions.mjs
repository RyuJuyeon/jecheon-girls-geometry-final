// 사이트의 문항 목록(문제은행·실험·집중 복습)으로 Supabase questions 테이블을 채우는 SQL을 만든다.
// 문항이 바뀌면 `npm run db:questions`로 다시 만들고, 새 마이그레이션 파일로 Supabase에 적용한다.
import fs from 'node:fs/promises';
import {bankQuestions} from '../content/bank.mjs';
import {labs} from '../content/labs.mjs';
import {questions as review} from '../content/course.mjs';
import {units} from '../content/platform.mjs';
import {subunitOf} from '../content/exam.mjs';
const q=s=>s==null?'null':`'${String(s).replace(/'/g,"''")}'`;
const reviewUnit=Object.fromEntries(units.flatMap(u=>u.questionIds.map(id=>[id,u.id])));
export function questionRows(){
 return [
  ...bankQuestions.map(b=>({id:b.id,unit:b.unit,subunit:subunitOf(b),stage:b.stage,topic:b.topic,title:b.title,source:'bank'})),
  ...labs.map(l=>({id:'lab-'+l.id,unit:l.unit,subunit:null,stage:'실험',topic:l.tag,title:l.title,source:'lab'})),
  ...review.map(r=>({id:r.id,unit:reviewUnit[r.id],subunit:null,stage:r.stage,topic:null,title:r.title,source:'review'}))
 ];
}
export function questionsSql(){
 const rows=questionRows();
 return `-- 자동 생성: scripts/supabase-questions.mjs (npm run db:questions). 직접 고치지 마세요.
-- 사이트 문항 ${rows.length}개 (문제은행 ${bankQuestions.length} · 실험 ${labs.length} · 집중 복습 ${review.length})
insert into public.questions (id, unit, subunit, stage, topic, title, source) values
${rows.map(r=>`  (${[r.id,r.unit,r.subunit,r.stage,r.topic,r.title,r.source].map(q).join(', ')})`).join(',\n')}
on conflict (id) do update set unit = excluded.unit, subunit = excluded.subunit, stage = excluded.stage,
  topic = excluded.topic, title = excluded.title, source = excluded.source;
`;
}
export const QUESTIONS_FILE='supabase/migrations/20261205000100_seed_questions.sql';
if(import.meta.url===`file://${process.argv[1]}`){await fs.writeFile(QUESTIONS_FILE,questionsSql());console.log('작성:',QUESTIONS_FILE)}
