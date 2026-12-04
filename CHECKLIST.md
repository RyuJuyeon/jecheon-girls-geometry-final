# 읽기 편의성 개선 체크리스트

## 글꼴 변경
- [x] Pretendard Variable 1.3.9를 로컬 제공하고 OFL 라이선스 포함. 외부 글꼴 서비스로 요청하지 않음.
- [x] 본문 17px, 문제 지문 18px, 줄 간격 1.75. 작은 화면은 16px/17px로 조정.
- [x] 제목은 같은 글꼴의 굵기·크기로 구분. KaTeX와 PDF의 글꼴·렌더링 유지.
- 교육적 목적: 한글·영문·숫자의 일관성과 긴 지문의 읽기 편의 개선.
- 기준 버전: origin/main 46d08eb. 기존 계정 개발 브랜치는 변경하지 않음.
- 공식 출처: https://github.com/orioncactus/pretendard/tree/v1.3.9
- 수정 전 화면: screenshots/before-*.png (1440 / 768 / 390px).

## 색상 변경
- [x] 배경 #F5F7F3, 카드 #FFFFFF, 본문 #26382F, 버튼 #3F745D, 헤더 #365D4E, 로즈 강조 #A14D66 적용.
- [x] 정오답 상태 및 실험실 SVG/Canvas 도형 색상은 변경하지 않음.
- 교육적 목적: 밝은 카드와 차분한 배경으로 학습 영역 구분, 고대비 텍스트와 명확한 키보드 초점 제공.

## 학습 편의성 개선
- [x] 글자 크기 기본/크게(115%)/더 크게(130%) 설정. 기기에 설정만 저장하며 저장 불가 시에도 현재 화면에서 동작.
- [x] 문제별 집중 모드: 선택한 문제·손풀이·힌트·정답·해설만 표시. 종료 버튼과 Esc, 원래 버튼으로 키보드 초점 복귀 지원.
- [x] 지문·수식·해설 여백 확대, 버튼 최소 높이 44px, 카드·컨트롤 모서리 통일.
- 교육적 목적: 시각적 주의 분산 완화, 학생이 자신의 읽기 속도와 시력에 맞게 조절, 터치 오조작 감소.
- [x] 1440/768/390/320px에서 130% 확대 가로 넘침 없음, 설정 재접속 유지, 집중 모드 종료와 30문항 복원 검증.
- [x] 수정 전후 비교 12장과 집중 모드 1장 저장: screenshots/before-*.png / after-*.png.
- [x] 대표 본문·버튼·헤더·강조 색상 대비 5.17:1 이상. 본문/배경 11.53:1 (screenshots/reading-verification.json).
- [x] 모바일 메뉴 글자가 헤더의 흰색을 상속하던 문제를 시각 검수에서 수정.
- [x] npm run build / npm run pdf 실행 완료. PDF 10종 생성; PDF 소스와 렌더링 구조 변경 없음.
- [x] npm test 전체 회귀 검증 통과: 190문항, 30개 복습 문항, 16개 실험, 손풀이·오답노트·내부 링크, PDF 10종 60쪽.
- [x] npm run test:reading 통과. GitHub CI와 Pages에도 같은 검증 단계를 추가.
- 배포 추적: PR #28과 GitHub Actions의 Validate and deploy classroom 실행 결과에서 확인. 실패한 빌드는 Pages 배포 단계로 진행하지 않음.

## 변경 파일 및 후속 작업
- scripts/reading.mjs, scripts/build.mjs: 웹 전용 스타일·설정 삽입 및 로컬 글꼴 복사.
- public/reading.css, public/reading.js: 글꼴·색상·읽기 조절·집중 모드.
- public/licenses/Pretendard-OFL.txt, package.json, package-lock.json: 글꼴 출처·의존성.
- scripts/capture-ui.mjs, scripts/verify-reading.mjs, .github/workflows/*: 비교 화면과 읽기 기능 회귀 검증.
- 기존 학생 계정 개발은 별도 feature/student-accounts 브랜치에 보존. 이번 배포에 포함하지 않음.
- 후속: 실제 학생 패드에서 펜 사용성과 선호 글자 크기 피드백을 받아 조정.

## 검증 기록 (2026-12-04)
- 글꼴: bd8180c / 색상: 591b0d2 / 학습 편의성: d8dd0e8. 기존 이력을 삭제하거나 재작성하지 않음.
- 기존 검증기의 일부 출력 문구·JSON 개수는 7종/40쪽으로 고정되어 있으나, 실제 생성 및 전체 렌더링 검증은 10종/60쪽을 대상으로 실행됨.

# 학습 기록 데이터베이스(Supabase) 연동 체크리스트 (2026-12-05, feature/supabase-db)

## 개발 목적
- 기말과제의 데이터베이스 활용 가산점: PostgreSQL 스키마·RLS·서버 함수 설계와 저장·조회 구현.
- 수업 활용: 교사가 담당 학급의 문항별 정답률·틀린 이유·학습자별 진행을 바로 확인.
- 이번 단계는 데이터베이스 연결과 저장·조회까지. AI API는 추가하지 않음.

## 분석
- [x] 저장소 구조와 localStorage 키, 채점·오답노트 흐름 분석 (docs/SUPABASE.md 2장).
- [x] Google Sheets 오답 수집: 저장소 전체(모든 브랜치·커밋)에 Sheets/Apps Script 코드 없음을 확인. 기존 요약 코드·반 결과 모아 보기·`summaryFormUrl`(구글 폼 버튼)은 변경 없이 유지.

## 데이터베이스
- [x] `supabase/migrations/20261205000000_learning_records.sql`: questions·teachers·classes·class_teachers·learners·attempts·timed_sessions·claim_failures.
- [x] 문항 ID 연결: `20261205000100_seed_questions.sql` 자동 생성(문제은행 190·실험 16·복습 30 = 236개), 사이트 문항과 일치 여부를 테스트에서 확인.
- [x] 저장 항목: 문항 ID, 단원(서버가 채움), 정오답, 시도 순번(서버가 채움), 입력한 답, 틀린 이유, 모드, 풀이 시간·제한 시간, 제출 시각.
- [x] 익명 학습 코드: 8자리, SHA-256 해시만 저장, 한 번만 원문 표시, 재발급·기기 이동, 1시간 10회 실패 제한.
- [x] RLS 전체 활성. 학생은 자기 기록만 읽기·쓰기(수정·삭제 불가), 승인된 담당 교사는 자기 학급만 조회. 교사 승인은 관리자만. 익명 JWT는 교사 불가.

## 사이트
- [x] `public/db.js`: 설정 없으면 네트워크 요청 없음. 연결 시 보낼 목록에 쌓고 전송, 실패 시 보관 후 재전송, `client_event_id`로 중복 방지.
- [x] 학생 화면: 시험 대비·오답노트의 '학습 기록 연결' 상자. 교사 화면: `teacher-db.html`.
- [x] 기존 기능(localStorage, 문제은행, 자동 채점, 오답노트, 기록 내보내기, 요약 코드) 유지. 연결 실패 중에도 채점·오답노트·시험 대비 정상 동작 확인.
- [x] 비밀키 미포함: publishable 키만 빌드 때 주입(GitHub Actions Variables), secret/service_role 키는 빌드가 거부, `.env`·`content/supabase.local.json`은 `.gitignore`.

## 검증
- [x] `npm run test:db`: PGlite에서 마이그레이션 2회(멱등), 가상 교사 3·학생 기기 4·학급 2로 RLS·함수 검증.
- [x] `npm test` 23개 통과(기존 21개 + 데이터베이스 2개), `npm run test:reading` 통과, `npm run build`/`npm run pdf` 완료.
- [x] 실제 학생 정보 없이 가상 데이터만 사용(`teacher1@example.test`, `가상 2-5반 기하`, `ABCD-2345` 등).
- [x] 실제 Supabase 프로젝트 연결 확인(2026-12-05): 서울 지역 무료 프로젝트, 마이그레이션 2개 적용(테이블 8개 RLS 활성·문항 236개), 익명 로그인·사이트 주소 설정, GitHub Actions 변수 등록 후 배포. 실제 사이트에서 교사 승인 → 시험용 학급 코드 발급 → 학생 기기 연결 → 채점 기록 저장 → 교사 보고서 반영까지 1회 시험하고 시험용 학급·익명 학생은 삭제.

## 메인 화면 정리: 차시 블록 → 문제은행 집중 복습 아카이브 (2026-12-05)
- [x] 메인에서 LESSON 01~03 블록(학습 목표·시간표·개념 카드·문제·교사용 안내)과 '오늘의 학습 경로'를 뺐다. 메인은 6개 카테고리만 순서대로 보인다.
- [x] 30문항(1-01~3-10)은 문제은행 아래 '집중 복습 아카이브'에 단원별(이차곡선 → 공간 → 벡터)로 모으고, 문항마다 페이지(review-ID.html)를 만들었다. 힌트·정답·해설·손풀이·오답노트 추가는 그대로다.
- [x] 문항 ID와 저장소를 바꾸지 않아 완료 체크(jecheon-geometry-v1), 손풀이, 오답노트, 준비도, 데이터베이스 기록이 그대로 이어진다.
- [x] 활동지 PDF는 선생님 영역의 PDF 자료에, '시험 전, 나에게 묻는' 자기 점검은 시험 대비에 남겼다.
- [x] 실험 소개의 메인 내장 탐구 2개(높이와 거리, 각과 내적)는 실험실 페이지(접하는 구, 벡터 덧셈)로 연결했다.
