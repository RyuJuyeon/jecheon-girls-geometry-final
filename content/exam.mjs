// '나의 시험 준비'의 기본 시험 범위. 매 학기 시험 범위가 바뀌면 이 파일의 examScope만 고치면 됩니다.
//   name: 화면에 보이는 시험 이름 (예: '1학기 중간고사')
//   units: 범위에 넣을 단원. 값이 'all'이면 단원 전체, 배열이면 그 소단원만 범위에 넣습니다.
//          소단원은 아래 examSubunits의 id(예: 'parabola')나 제목(예: '포물선')으로 적으세요.
//   예) units:{conics:'all', space:['position','three-perp','projection']}
// 학생은 화면의 '시험 범위 설정'에서 범위를 바꿀 수 있고(그 기기에만 저장), 언제든 이 기본 범위로 되돌릴 수 있습니다.
export const examScope={
 name:'2학기 기말고사',
 units:{space:'all',vectors:'all'}
};
export const examUnitOrder=['conics','space','vectors'];
// 교과서 소단원(2022 개정 기하). topics: 이 소단원에 속하는 문제은행 유형, ids: 유형과 상관없이 이 소단원에 넣을 문항
export const examSubunits={
 conics:[
  {id:'parabola',title:'포물선',topics:['포물선']},
  {id:'ellipse',title:'타원',topics:['타원']},
  {id:'hyperbola',title:'쌍곡선',topics:['쌍곡선']},
  {id:'conic-tangent',title:'이차곡선의 접선의 방정식',topics:['접선']}
 ],
 space:[
  {id:'position',title:'직선과 평면의 위치 관계',topics:['위치 관계']},
  {id:'three-perp',title:'삼수선 정리',topics:['삼수선 정리']},
  {id:'projection',title:'정사영',topics:['정사영']},
  {id:'coord',title:'공간에서 점의 좌표',topics:['공간좌표']},
  {id:'divide',title:'좌표공간에서 선분의 내분점',topics:['내분점']},
  {id:'sphere',title:'구의 방정식',topics:['구의 방정식','구의 단면','구와 평면']}
 ],
 vectors:[
  {id:'vec-add',title:'벡터의 뜻과 덧셈, 뺄셈',topics:['벡터 연산']},
  {id:'vec-scalar',title:'벡터의 실수배',topics:['벡터의 평행'],ids:['b-v30','b-v31','b-v45','b-v50','b-v36','b-v49']},
  {id:'vec-position',title:'위치벡터',topics:[],ids:['b-v46','b-v23','b-v35','b-v34','b-v52','b-v65','b-v27','b-v41','b-v64']},
  {id:'vec-comp',title:'벡터의 성분',topics:['벡터의 크기'],ids:['b-v01','b-v10']},
  {id:'vec-dot',title:'벡터의 내적',topics:['내적','벡터의 각','내적과 최솟값']},
  {id:'vec-line',title:'직선의 방정식',topics:['직선의 방정식']},
  {id:'vec-plane',title:'평면의 방정식과 구의 방정식',topics:['평면의 방정식','직선과 평면','구의 방정식']}
 ]
};
// 문항 → 소단원 id (ids가 유형보다 먼저)
export function subunitOf(q){const list=examSubunits[q.unit]||[];return (list.find(s=>s.ids?.includes(q.id))||list.find(s=>s.topics.includes(q.topic)))?.id||null}
// 빌드 때 쓰는 정규화: { name, units: { unitId: null(전체) | [소단원 id] } }
export function normalizeScope(s){
 const units={};
 for(const u of examUnitOrder){const v=s?.units?.[u],list=examSubunits[u];if(v==='all')units[u]=null;else if(Array.isArray(v)){const ids=list.filter(x=>v.includes(x.id)||v.includes(x.title)).map(x=>x.id);if(ids.length)units[u]=ids.length===list.length?null:ids}}
 return {name:String(s?.name||'시험').slice(0,30),units};
}
