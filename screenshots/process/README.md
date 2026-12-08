# 차수별 고치기 전/후 화면

파일 이름은 `차수-구분-내용.jpg`이다.

- `before`: 그 수정 직전 커밋을 그대로 빌드해서 찍은 화면
- `after`: 그 수정 직후 커밋을 빌드해서 찍은 화면
- `now`: 12/5~12/6에 그때의 최신 사이트에서 찍은 화면(지금 배포 화면과 같은 기능)

과정 영상(`video/out/making-of.mp4`)의 고치기 전/후 비교에도 같은 화면을 썼다. 원본은 `video/public/shots`에 있다.

| 차수 | 고치기 전 | 고친 뒤 | 무엇이 바뀌었나 |
|---|---|---|---|
| 1차 | [1-before-first-home](1-before-first-home.jpg), [1-before-first-mobile](1-before-first-mobile.jpg) (`599f87f`) | [1-after-platform-home](1-after-platform-home.jpg) | 한 페이지 차시 자료 → 메뉴로 나뉜 학습 플랫폼 |
| 2차 | 문제은행·실험 없음 (`c0c5b49`) | [2-now-question-bank](2-now-question-bank.jpg), [2-now-handwriting-practice](2-now-handwriting-practice.jpg), [2-now-labs](2-now-labs.jpg) | 단원별 문제은행 + 자동 채점, 손풀이, 공간도형·벡터 실험 |
| 3차 | [3-before-home-navy](3-before-home-navy.jpg), [3-before-exam-fixed-scope](3-before-exam-fixed-scope.jpg) | [3-after-home-green](3-after-home-green.jpg), [3-now-exam-scope](3-now-exam-scope.jpg) | 남색 → 세이지 초록, 기말 범위 고정 → 시험 범위 직접 설정 |
| 4차 | [4-before-lesson-blocks](4-before-lesson-blocks.jpg) | [4-now-review-archive](4-now-review-archive.jpg) | 메인 차시 블록 → 문제은행 아래 복습 아카이브 |
| 4차 | [4-before-pdf-list](4-before-pdf-list.jpg) | [4-now-print](4-now-print.jpg) | 차시별 PDF 목록 → 내 오답·동형 학습지 출력 |
| 4차 | [4-before-db-local-only](4-before-db-local-only.jpg) | [4-now-db-teacher-report](4-now-db-teacher-report.jpg) | 기기에만 저장 → Supabase 익명 코드 + 교사 학급 보고서 |
| 4차 | [4-before-green-only](4-before-green-only.jpg) | [4-now-green-rose](4-now-green-rose.jpg) | 초록 한 가지 → 초록 + 분홍 강조 |
| 4차 | 기본 404, 끊김 표시 없음 | [4-now-404](4-now-404.jpg), [4-now-offline](4-now-offline.jpg) | 사이트 안내 404, 인터넷 끊김 안내 |
| 5차 | 시작 안내 없음 | [5-now-start-guide](5-now-start-guide.jpg), [5-now-mobile](5-now-mobile.jpg) | '처음이라면' 3단계 안내, 휴대폰 화면 |

3차 글꼴·색·읽기 설정 개선(PR #28)의 전후 화면은 한 단계 위 `screenshots/` 폴더의 `before-*.png`, `after-*.png`에 있다.
