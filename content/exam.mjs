// '나의 시험 준비'의 기본 시험 범위. 매 학기 시험 범위가 바뀌면 이 파일만 고치면 됩니다.
//   name: 화면에 보이는 시험 이름 (예: '1학기 중간고사')
//   units: 범위에 넣을 단원. 값이 'all'이면 단원 전체, 배열이면 그 주제만 범위에 넣습니다.
//          주제 이름은 아래 examTopics에 있는 이름을 그대로 쓰세요.
// 학생은 화면의 '시험 범위 설정'에서 범위를 바꿀 수 있고(그 기기에만 저장), 언제든 이 기본 범위로 되돌릴 수 있습니다.
export const examScope={
 name:'2학기 기말고사',
 units:{space:'all',vectors:'all'}
};
// 단원별 주제(문제은행 유형 이름). 교과서 순서대로 적었습니다.
export const examTopics={
 conics:['포물선','타원','쌍곡선','접선'],
 space:['위치 관계','삼수선 정리','정사영','공간좌표','내분점','구의 방정식','구의 단면','구와 평면'],
 vectors:['벡터 연산','벡터의 평행','벡터의 크기','내적','벡터의 각','내적과 최솟값','직선의 방정식','평면의 방정식','직선과 평면','구의 방정식']
};
export const examUnitOrder=['conics','space','vectors'];
// 빌드 때 쓰는 정규화: { name, units: { unitId: null(전체) | [주제] } }
export function normalizeScope(s){
 const units={};
 for(const u of examUnitOrder){const v=s?.units?.[u];if(v==='all')units[u]=null;else if(Array.isArray(v)){const t=v.filter(x=>examTopics[u].includes(x));if(t.length)units[u]=t.length===examTopics[u].length?null:t}}
 return {name:String(s?.name||'시험').slice(0,30),units};
}
