// 시험 대비 단원별 준비도와 준비 단계(참고용). 문제은행·실험 채점 기록과 오답노트만 사용하며, 이 브라우저 안에서 계산한다.
// 실제 시험 결과로 맞춰 본 공식이 아니므로 점수로 말하지 않고 준비도 범위와 단계로 보여 주며, 푼 문제가 적으면 보여 주지 않는다.
// 시험 범위의 단원은 화면에서 고른다(기본값은 content/exam.mjs). 고른 단원들을 같은 비중으로 반영한다.
export const EXAM_UNITS=['space','vectors'];
export const STAGE_WEIGHT={'기본':1,'적용':2,'도전':3,'실험':2};
export const STAGES=['기본 다지기','조금만 더','안정권','탄탄해요'];
export const MIN_TOTAL=15,MIN_PER_UNIT=4,PRIOR=.6,PRIOR_WEIGHT=4;
// 한 문항의 성취: 한 번에 맞힘 1, 여러 번 만에 맞힘 0.8, 오답노트 졸업 1, 남은 오답은 맞혔어도 0.5, 틀림 0. 안 푼 문항은 null.
export function credit(id,grades,mistakes){
 const g=grades[id],m=mistakes[id],tried=g&&typeof g.tries==='number'&&g.tries>0;
 if(m&&m.status==='graduated')return 1;
 if(m&&m.status==='open')return tried&&g.solved===true?.5:0;
 if(!tried)return null;
 return g.solved===true?(g.tries<=1?1:.8):0;
}
export function compute({items,grades={},mistakes={},units:U=EXAM_UNITS}){
 const scoped=items.filter(i=>U.includes(i.unit)),W=U.length?1/U.length:0;
 const units={};
 for(const u of U){
  const list=scoped.filter(i=>i.unit===u);let wAll=0,wAtt=0,earned=0,attempted=0,solved=0;
  for(const i of list){const w=STAGE_WEIGHT[i.stage]||1,c=credit(i.id,grades,mistakes);wAll+=w;if(c!==null){wAtt+=w;earned+=w*c;attempted++;if(c>=.8)solved++}}
  units[u]={total:list.length,attempted,solved,mastery:wAll?earned/wAll:0,coverage:wAll?wAtt/wAll:0,estimate:(earned+PRIOR*PRIOR_WEIGHT)/(wAtt+PRIOR_WEIGHT),weightAll:wAll,weightAttempted:wAtt};
 }
 const attempted=U.reduce((s,u)=>s+units[u].attempted,0),total=U.reduce((s,u)=>s+units[u].total,0);
 // 범위가 좁으면 필요한 문항 수도 범위 안의 문항 수를 넘지 않게 한다
 const minTotal=Math.min(MIN_TOTAL,total),minUnit=u=>Math.min(MIN_PER_UNIT,units[u].total);
 const ready=U.length>0&&total>0&&attempted>=minTotal&&U.every(u=>units[u].attempted>=minUnit(u));
 let prediction=null;
 if(ready){
  const p=U.reduce((s,u)=>s+W*units[u].estimate,0),cov=U.reduce((s,u)=>s+W*units[u].coverage,0);
  const mid=Math.round(100*p),half=Math.min(15,Math.max(4,Math.round(150*Math.sqrt(p*(1-p)/attempted)+10*(1-cov))));
  prediction={mid,low:Math.max(0,mid-half),high:Math.min(100,mid+half),coverage:cov};
 }
 const need={total:Math.max(0,minTotal-attempted),perUnit:Object.fromEntries(U.map(u=>[u,Math.max(0,minUnit(u)-units[u].attempted)])),minTotal};
 // 준비 단계(1~4). 점수 대신 단계로 보여 준다.
 const stage=prediction?(prediction.mid>=90?4:prediction.mid>=75?3:prediction.mid>=60?2:1):0;
 const level=stage?STAGES[stage-1]:null;
 return {units,attempted,total,prediction,need,stage,level};
}
