# CHECKLIST

- 앱 이름: 공간을 읽는 기하 2.0
- 배포 주소: https://ryujuyeon.github.io/jecheon-girls-geometry-final/

| 축 | 항목 | AI가 처음 준 것 | 내가 바꾼 것 | 바꾼 이유 |
|---|---|---|---|---|
| 디자인 | 색 | 남색 한 가지 | 세이지 초록 + 분홍 | 오래 봐도 눈이 편해야 함 |
| 디자인 | 첫 화면 | 가운데 제목 + 1차시 시작하기 | 왼쪽 제목 + 6개 카테고리 | 전 범위에서 골라 공부함 |
| 디자인 | 메뉴 | 1차시·2차시 메뉴 | 페이지 순서대로 6개 메뉴 | 누르면 그 자리로 가야 함 |
| 디자인 | 메인 구성 | 가운데 차시 블록 3개 | 문제은행 아래 복습 아카이브 | 문제은행과 겹침 |
| 디자인 | 시험 범위 | 기말고사 범위 고정 | 소단원 체크로 직접 설정 | 학기마다 범위가 다름 |
| 디자인 | 출력 | 차시별 PDF 카드 10개 | 내 오답·동형 학습지 출력 | 틀린 유형을 종이로 다시 풂 |
| 디자인 | 버튼 | 흰 바탕에 흰 글씨 | 초록 바탕에 흰 글씨 | 버튼이 보이지 않음 |
| 디자인 | 글꼴 | 2MB 글꼴 한 번에 받기 | 쓰인 글자만 나눠 받기 | 휴대폰 첫 화면이 늦게 뜸 |
| 디자인 | 모바일 | 넓은 화면 기준 배치 | 320px 폭까지 넘침 없음 | 학생이 휴대폰으로 봄 |
| 디자인 | 화면 밀림 | 뜬 뒤 메뉴가 끼어들어 밀림 | 자리를 미리 잡아 고정 | 누르려던 곳이 움직임 |
| 디자인 | 처음 방문 | 시작 안내 없음 | '처음이라면' 3단계 안내 | 기능이 많아 길을 잃음 |
| 디자인 | 빈 화면 | 빈 오답노트에 표시 없음 | 안내 문구 + 할 일 | 다음에 할 일을 알려 줘야 함 |
| 디자인 | 오류 | GitHub 기본 404 화면 | 사이트 안내 404 + 바로가기 | 예전 링크로 와도 돌아와야 함 |
| 디자인 | 인터넷 끊김 | 아무 표시 없음 | 끊김 안내 + 기록 다시 보내기 | 교실 와이파이가 자주 끊김 |
| DB(선택) | 풀이 기록 | 이 기기에만 저장 | Supabase에 익명 코드로 저장 | 다른 기기에서도 이어서 봐야 함 |
| DB(선택) | 교사 보고서 | 반 기록을 볼 방법 없음 | 담당 학급만 보는 보고서 | 반 전체 오답을 봐야 함 |

## 확인 방법 (배포 화면에서)

- 색·첫 화면·메뉴·버튼: 배포 주소 첫 화면
- 메인 구성: 문제은행 아래 '집중 복습 아카이브'
- 시험 범위: '시험 대비' → '시험 범위 설정'
- 출력: 첫 화면 '출력' 칸 → 학습지 만들기
- 모바일·화면 밀림·처음 방문·빈 화면: 휴대폰 시크릿 창으로 첫 화면과 오답노트 열기
- 오류: 배포 주소 뒤에 /abc 붙여 열기
- 인터넷 끊김: 사이트를 연 뒤 비행기 모드
- DB: '시험 대비' → '학습 기록 연결'에 학습 코드 입력 → 문제 채점 → '데이터베이스의 내 기록'
- AI가 처음 준 화면(커밋): 첫 화면·메뉴 [599f87f](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/tree/599f87f) · 색 [5f7a50b](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/tree/5f7a50b) · 메인 구성 [a9a596c](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/tree/a9a596c) · 출력 [6a3c4a6](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/tree/6a3c4a6) · 시험 범위 [e05806c](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/tree/e05806c) · 버튼 [15c2e35](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/tree/15c2e35) · DB [62afa9d](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/tree/62afa9d)
