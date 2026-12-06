# CHECKLIST

- 앱 이름: 공간을 읽는 기하 2.0
- 배포 주소: https://ryujuyeon.github.io/jecheon-girls-geometry-final/
- 누구를 위한 앱: 고등학교 2학년 기하를 배우는 학생과 담당 교사
- 만든 사람: 2026336001 류주연 (Codex로 시작, Claude로 이어서 개발)

| 축 | 항목 | AI가 처음 준 것 | 내가 바꾼 것 | 바꾼 이유 |
|---|---|---|---|---|
| 디자인 | 첫 화면 | 가운데 큰 제목 + '1차시 시작하기' ([599f87f](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/tree/599f87f)) | 왼쪽 제목 + 6개 카테고리 안내 | 차시 자료가 아니라 전 범위를 스스로 찾아 공부하는 사이트라서 |
| 디자인 | 메뉴 | 1차시·2차시·시험 전 점검 ([599f87f](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/tree/599f87f)) | 페이지 순서와 같은 6개 메뉴 | 메뉴를 누르면 그 자리로 바로 가야 함 |
| 디자인 | 색 | 남색 한 가지 ([5f7a50b](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/tree/5f7a50b)) | 세이지 초록 + 분홍 | 오래 봐도 눈이 편하고 여고 분위기에 맞게 |
| 디자인 | 메인 구성 | 메인 가운데 'LESSON 01~03' 차시 블록 ([a9a596c](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/tree/a9a596c)) | 문제은행 아래 '집중 복습 아카이브'로 이동 | 문제은행과 겹치고 메인 흐름을 끊음 |
| 디자인 | 출력 | 차시별 PDF 10종 카드 ([6a3c4a6](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/tree/6a3c4a6)) | 내 오답 출력 + 새 숫자 동형 학습지 | 틀린 유형을 종이에 다시 푸는 것이 시험에 도움 |
| 디자인 | 시험 범위 | '기말고사 범위' 고정 ([e05806c](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/tree/e05806c)) | 소단원 체크로 범위 직접 설정 | 학기마다 시험 범위가 달라짐 |
| 디자인 | 버튼 | 흰 바탕에 흰 글씨 버튼 ([15c2e35](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/tree/15c2e35)) | 초록 바탕 흰 글씨 | 학생이 버튼을 찾지 못함 |
| 디자인 | 글꼴 | 2MB 글꼴 파일 한 개 | 화면에 쓰인 글자만 받는 분할 글꼴 | 휴대폰 첫 화면이 늦게 뜸 |
| 디자인 | 모바일 | 넓은 화면 기준 배치 | 320px 폭까지 가로 넘침 없음 | 학생 대부분이 휴대폰으로 봄 |
| 디자인 | 화면 밀림 | 화면이 뜬 뒤 메뉴·글자 크기 막대가 끼어들어 내용이 아래로 밀림 | 자리를 미리 잡아 밀림 없이 표시 | 누르려던 곳이 움직이면 잘못 누름 |
| 디자인 | 빈 화면 | 오답이 없으면 빈 칸 | '아직 오답노트가 비어 있어요' + 할 일 안내 | 처음 쓰는 학생이 다음에 할 일을 알아야 함 |
| 디자인 | 처음 방문 | 어디서 시작할지 안내 없음 | '처음이라면' 세 걸음 안내 | 기능이 많아 길을 잃기 쉬움 |
| 디자인 | 오류 | 없는 주소는 GitHub 기본 404 | 사이트 안 404 안내 + 바로가기 | 예전 링크로 들어온 학생도 돌아오게 |
| 디자인 | 인터넷 끊김 | 아무 표시 없음 | 끊기면 계속 되는 기능과 기록 재전송 안내 | 교실 와이파이가 자주 끊김 |
| DB(선택) | 풀이 기록 | 기기(localStorage)에만 저장 ([62afa9d](https://github.com/RyuJuyeon/jecheon-girls-geometry-final/tree/62afa9d)) | Supabase에 익명 학습 코드로 저장 | 기기를 바꿔도 기록이 남아야 함 |
| DB(선택) | 교사 보고서 | 교사가 반 전체를 볼 방법 없음 | 담당 학급만 보는 학급 보고서(RLS) | 반 전체가 어디서 틀리는지 보되 실명은 서버에 두지 않기 |

## 확인 방법 (배포 화면에서)

- 첫 화면·메뉴·색: 배포 주소 첫 화면
- 메인 구성: 문제은행(bank.html) 아래 '집중 복습 아카이브'
- 출력: 첫 화면 '출력' 칸 → 학습지 만들기
- 시험 범위: '시험 대비' → '시험 범위 설정'
- 모바일·빈 화면·처음 방문: 휴대폰 시크릿 창으로 첫 화면과 오답노트 열기
- 오류: 배포 주소 뒤에 /abc 붙여 열기
- 인터넷 끊김: 사이트를 연 뒤 비행기 모드
- 측정: Chrome Lighthouse(휴대폰) 첫 화면·문제은행·오답노트·교사 화면 접근성 100, 성능 90 이상 (12/6 측정)
- DB: '시험 대비' → '학습 기록 연결'에 학습 코드 입력 → 문제 채점 → '데이터베이스의 내 기록'

## 제출물

- 과정 영상: video/out/making-of.mp4 · 트레일러: video/out/trailer.mp4 (코드 video/src, Remotion)
- 개발 중 기능별 자세한 기록: docs/DEV-CHECKLIST.md
