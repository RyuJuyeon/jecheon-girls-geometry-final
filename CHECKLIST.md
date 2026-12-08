# CHECKLIST

- 앱 이름: 공간을 읽는 기하 2.0
- 배포 주소: https://ryujuyeon.github.io/jecheon-girls-geometry-final/

AI가 처음 준 화면은 [`599f87f`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/tree/599f87f)이다. 아래 표는 그 뒤 다섯 차례 수정한 결과를 모은 것이고, 차수별 실제 요청과 커밋은 그 아래 '수정 기록'에 적었다.

| 축 | 항목 | AI가 처음 준 것 | 내가 바꾼 것 | 바꾼 이유 |
|---|---|---|---|---|
| 디자인 | 모바일 | 넓은 화면 기준 배치 | 320px 폭까지 넘침 없음 | 학생이 휴대폰으로 봄 |
| 디자인 | 문제 풀이 | 문제와 해설만 나열 | 문제마다 손풀이 노트 | 풀이 과정을 직접 써 봐야 익힘 |
| 디자인 | 문제 연습 | 차시 예제 20문항 | 단원별 문제은행 + 자동 채점 | 바로 맞고 틀림을 알아야 함 |
| 디자인 | 빈 화면 | 빈 오답노트에 표시 없음 | 안내 문구 + 할 일 | 다음에 할 일을 알려 줘야 함 |
| 디자인 | 첫 화면 | 가운데 제목 + 1차시 시작하기 | 왼쪽 제목 + 6개 카테고리 | 전 범위에서 골라 공부함 |
| 디자인 | 카테고리 순서 | 1차시·2차시·시험 전 점검·PDF | 개념·실험 → 놀이터 → 문제 연습 → 오답노트 → 시험 대비 | 배우고 풀고 다시 풀고 시험 보는 학습 순서 |
| 디자인 | 시험 범위 | 기말고사 범위 고정 | 소단원 체크로 직접 설정 | 학기마다 범위가 다름 |
| 디자인 | 색 | 남색 한 가지 | 세이지 초록 + 분홍 강조 | 눈이 편하면서 단조롭지 않게 |
| 디자인 | 글자 크기 | 글자 크기 고정 | 기본·크게·더 크게 3단계 선택 | 교실 TV와 작은 휴대폰에서도 읽혀야 함 |
| 디자인 | 메인 구성 | 가운데 차시 블록 3개 | 문제은행 아래 복습 아카이브 | 문제은행과 겹침 |
| 디자인 | 출력 | 차시별 PDF 카드 10개 | 내 오답·동형 학습지 출력 | 틀린 유형을 종이로 다시 풂 |
| 디자인 | 버튼 | 흰 바탕에 흰 글씨 | 초록 바탕에 흰 글씨 | 버튼이 보이지 않음 |
| 디자인 | 오류 | GitHub 기본 404 화면 | 사이트 안내 404 + 바로가기 | 예전 링크로 와도 돌아와야 함 |
| 디자인 | 인터넷 끊김 | 아무 표시 없음 | 끊김 안내 + 기록 다시 보내기 | 교실 와이파이가 자주 끊김 |
| 디자인 | 처음 방문 | 시작 안내 없음 | '처음이라면' 3단계 안내 | 기능이 많아 길을 잃음 |
| 디자인 | 글꼴 | 2MB 글꼴 한 번에 받기 | 쓰인 글자만 나눠 받기 | 휴대폰 첫 화면이 늦게 뜸 |
| 디자인 | 화면 밀림 | 뜬 뒤 메뉴가 끼어들어 밀림 | 자리를 미리 잡아 고정 | 누르려던 곳이 움직임 |
| DB(선택) | 풀이 기록 | 학생 기기에만 저장 | Supabase에 익명 코드로 저장 | 교사가 학생별 학습 정도를 파악해 완전학습을 도우려고 |
| DB(선택) | 교사 보고서 | 반 기록을 볼 방법 없음 | 담당 학급만 보는 학급 보고서 | 반에서 덜 익힌 개념을 찾아 다시 가르치려고 |

## 수정 기록

1~3차는 Codex와 이전 대화에서 진행해 요청 원문이 남아 있지 않아 요지로 적었다. 4~5차는 실제로 한 말을 그대로 옮겼다. 커밋은 그 수정을 병합한 기록이다.

### 1차 수정 · 2026-11-22

비교 기준은 AI가 처음 준 화면 [`599f87f`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/tree/599f87f)이다.

| 축 | 항목 | 수정 전 | 내가 바꾼 것 | 바꾼 이유와 요청 | 커밋 |
|---|---|---|---|---|---|
| 디자인 | 화면 틀 | 한 페이지짜리 차시 자료 | 메뉴로 나뉜 학습 플랫폼 | 요지: 기존 수업 흐름은 지키면서 기하 학습 사이트로 넓히기 | [`13953d2`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/13953d2) |
| 디자인 | 모바일 | 넓은 화면 기준 배치 | 320px 폭까지 넘침 없음 | 학생 대부분이 휴대폰으로 봄 | [`13953d2`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/13953d2) |
| 디자인 | 문제 풀이 | 문제와 해설만 나열 | 20문항 모두에 손풀이 노트 | 풀이 과정을 직접 써 봐야 익힘 | [`c0c5b49`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/c0c5b49) |

### 2차 수정 · 2026-11-27

비교 기준은 1차 수정 완료본 [`c0c5b49`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/tree/c0c5b49)이다.

| 축 | 항목 | 수정 전 | 내가 바꾼 것 | 바꾼 이유와 요청 | 커밋 |
|---|---|---|---|---|---|
| 디자인 | 문제 연습 | 차시 예제 20문항 | 단원별 창작 문제은행 + 자동 채점 | 요지: 학생들이 풀 수 있는 문제은행을 풍성하게 | [`d3ef233`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/d3ef233) |
| 디자인 | 실험 | 실험 없음 | 공간도형·벡터 실험 8개 | 요지: 기말 범위인 공간도형·벡터 실험을 먼저, 교과서 활동 반영 | [`9436ddf`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/9436ddf) |
| 디자인 | 오답 관리 | 틀려도 기록 없음 | 오답노트에 자동으로 모음 | 틀린 문제를 다른 날 다시 맞혀야 함 | [`5a04665`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/5a04665) |
| 디자인 | 빈 화면 | 빈 오답노트에 표시 없음 | 안내 문구 + 할 일 | 처음 쓰는 학생도 다음에 할 일을 알아야 함 | [`5a04665`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/5a04665) |

### 3차 수정 · 2026-12-03 ~ 12-04

비교 기준은 2차 수정 완료본 [`177183f`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/tree/177183f)이다. 사이트의 목적을 '2차시 기말 대비'에서 '전 범위 학습 + 시험 범위 설정'으로 바꾼 차수다.

| 축 | 항목 | 수정 전 | 내가 바꾼 것 | 바꾼 이유와 요청 | 커밋 |
|---|---|---|---|---|---|
| 디자인 | 첫 화면 | 가운데 제목 + 1차시 시작하기 | 왼쪽 제목 + 6개 카테고리 | 요지: 가독성 좋은 홈페이지, 학생의 기하 흥미를 높이는 구성 | [`2ce71ca`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/2ce71ca) |
| 디자인 | 카테고리 순서 | 1차시·2차시·시험 전 점검·PDF | 개념·실험 → 놀이터 → 문제 연습 → 오답노트 → 시험 대비 | 요지: 카테고리를 학습 순서대로 | [`d577ca0`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/d577ca0) |
| 디자인 | 시험 범위 | 기말고사 범위 고정 | 소단원 체크로 직접 설정 | 요지: 2차시 기말 범위만이 아니라 전 범위에서 교사나 학생이 시험 범위를 정하고 그 안에서 문제은행을 풀도록 | [`3ea73ce`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/3ea73ce) |
| 디자인 | 색 | 남색 한 가지 | 세이지 초록 | 오래 봐도 눈이 편해야 함 | [`46d08eb`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/46d08eb) |
| 디자인 | 글자 크기 | 글자 크기 고정 | 기본·크게·더 크게 3단계 선택 | 교실 TV와 작은 휴대폰에서도 읽혀야 함 | [`48ebef4`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/48ebef4) |

### 4차 수정 · 2026-12-05

비교 기준은 3차 수정 완료본 [`62afa9d`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/tree/62afa9d)이다. 교사가 학생의 학습 정도를 볼 수 있게 DB를 붙이고, 직접 써 보며 불편한 곳을 고친 차수다.

| 축 | 항목 | 수정 전 | 내가 바꾼 것 | 바꾼 이유와 실제 요청 | 커밋 |
|---|---|---|---|---|---|
| DB(선택) | 풀이 기록 | 학생 기기에만 저장 | Supabase에 익명 학습 코드로 저장 | 교사가 학생별 학습 정도를 파악해 완전학습을 돕기 위해. "학생의 실명이나 개인정보 대신 익명 학습 코드를 사용해 줘." | [`86ad9a3`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/86ad9a3) |
| DB(선택) | 교사 보고서 | 반 기록을 볼 방법 없음 | 담당 학급만 보는 학급 보고서 | 반에서 덜 익힌 개념을 찾아 다시 가르치기 위해. "학생은 자신의 기록만, 인증된 교사는 담당 학급의 기록만 조회할 수 있도록 설계해 줘." | [`86ad9a3`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/86ad9a3) |
| DB(선택) | 학급 관리 | 학급 이름·코드를 고칠 수 없음 | 학급 이름 수정, 코드·학급 삭제 | "학급을 잘못 작성할 수 있으니까 수정가능하도록 만들어주고 학습 코드도 잘못 발급 받았을 때 삭제하기 버튼이 있음 해" | [`15c2e35`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/15c2e35) |
| 디자인 | 메인 구성 | 가운데 차시 블록 3개 | 문제은행 아래 복습 아카이브 | "이부분은 문제 은행에서 접할 수 있는거니까 굳이 안 넣어도 될 것 같아" | [`6895725`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/6895725) |
| 디자인 | 버튼 | 흰 바탕에 흰 글씨 | 초록 바탕에 흰 글씨 | "여기 글씨가 잘 안보여" | [`6a3c4a6`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/6a3c4a6) |
| 디자인 | 출력 | 차시별 PDF 카드 10개 | 내 오답·동형 학습지 출력 | "틀린 문제를 출력하게 하거나 아니면 무작위로 동형 문제 출력 가능하게 하는게 더 나을거 같은데?" | [`d289aef`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/d289aef) |
| 디자인 | 명렬표 연결 | 학생이 S01 번호로만 보임 | 명렬표 파일로 학번·이름 표시(교사 기기에만 저장) | "리로스쿨이나 학급 명렬표를 넣으면 학생의 학번과 이름이 들어갔으면 좋겠어" | [`d289aef`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/d289aef) |
| 디자인 | 색 균형 | 초록 한 가지 | 초록 + 분홍 강조 | "색깔 조합이 초록과 분홍이 조화로웠음 해. 너무 초록색만 있어." | [`1d493a6`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/1d493a6) |
| 디자인 | 오류·인터넷 끊김 | GitHub 기본 404, 끊겨도 표시 없음 | 사이트 안내 404, 끊김 안내 + 기록 다시 보내기 | 영상이 아니라 사이트 자체를 보완하자는 요청. "이거말고 사이트에서!" | [`91691ec`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/91691ec) |
| 디자인 | 휴대폰 음악 | 휴대폰에서 배경 음악이 안 켜짐 | 첫 터치로 소리 켜기 | "그리고 폰모드에서는 노래가 안켜지던데?" | [`29c919d`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/29c919d) |

### 5차 수정 · 2026-12-06

비교 기준은 4차 수정 완료본 [`29c919d`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/tree/29c919d)이다. 교수님 입장에서 받을 피드백을 먼저 듣고, 처음 쓰는 학생과 휴대폰 사용을 다듬은 차수다.

| 축 | 항목 | 수정 전 | 내가 바꾼 것 | 바꾼 이유와 실제 요청 | 커밋 |
|---|---|---|---|---|---|
| 디자인 | 처음 방문 | 시작 안내 없음 | '처음이라면' 3단계 안내 | 기능이 많아 길을 잃기 쉬움. "그러면 이점 보완해서 너가 사이트에 반영해줄 수 있어?" | [`27d5847`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/27d5847) |
| 디자인 | 글꼴 | 2MB 글꼴 한 번에 받기 | 쓰인 글자만 나눠 받기 | 휴대폰 첫 화면이 늦게 뜸 | [`27d5847`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/27d5847) |
| 디자인 | 화면 밀림 | 뜬 뒤 메뉴가 끼어들어 밀림 | 자리를 미리 잡아 고정 | 누르려던 곳이 움직임. "너가 보기에는 좀 더 보완할 점이 있을까?" → "이를 지금 반영해서 진행해줘." | [`bf32bb0`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/bf32bb0) |
| 디자인 | 휴대폰 메뉴 | 교사·실전 연습 화면에서 메뉴 버튼이 안 눌림 | 모든 페이지에서 메뉴 버튼 작동 | 측정하며 찾은 오류 | [`bf32bb0`](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/commit/bf32bb0) |

## 확인 방법 (배포 화면에서)

- 첫 화면·카테고리 순서·색·버튼·글자 크기: 배포 주소 첫 화면, 맨 위 '글자 크기'
- 문제 연습·손풀이 노트·메인 구성: '문제 연습'(문제은행)과 그 아래 '집중 복습 아카이브'
- 실험: '개념·실험'
- 시험 범위: '시험 대비' → '시험 범위 설정'
- 출력: 첫 화면 '출력' 칸 → 학습지 만들기
- 모바일·화면 밀림·처음 방문·빈 화면: 휴대폰 시크릿 창으로 첫 화면과 오답노트 열기
- 오류: 배포 주소 뒤에 /abc 붙여 열기
- 인터넷 끊김: 사이트를 연 뒤 비행기 모드
- DB: '시험 대비' → '학습 기록 연결'에 학습 코드 입력 → 문제 채점 → '데이터베이스의 내 기록'. 교사 화면(학습 기록 데이터베이스)은 승인된 교사 계정으로 로그인
