# 학생별 누적 저장 개발 결과

## 2026-12-03 추가 구현 및 검증

- 무료 Spark용 Firestore REST 저장 계층과 접근 규칙 구현. Functions 배포 설정 제거. 관리자 전용 학생 발급·중지·비밀번호 재발급 스크립트 추가.
- 메인 학생/교사 로그인 진입점과 6단계 카테고리: 로그인 → 개념 → 실험 → 문제 → 오답 → 학습 현황. 공통 메뉴·메인 카드 순서 일치, 개별 페이지에 전체 순서/다음 단계 링크 추가.
- 교사 점검표: 담당 학생별 완료 체크·채점 문제·맞힌 기록·최근 저장, ID 검색, 개별 손풀이 열람, 인쇄/PDF. 교사 확인 체크는 현재 화면에서만 유지한다고 표시.
- `npm run build`, `npm run pdf`(7종·40쪽), `npm test` 전체 통과. 최신 검증 결과는 로컬 output/qa/verification.json.
- Firestore 로컬 에뮬레이터 권한 테스트 5개 통과: 본인/담당 교사 읽기, 교사 쓰기 거부, 역할 승격·재배정 거부, 담당 학생 목록 쿼리 제한, 기록 크기/버전 검증. 실제 Firebase 계정 통합 검증은 아직 남음.
- `npm audit --omit=dev`: 공개 사이트 실행 의존성 취약점 0건. Firebase CLI 등 개발 도구 설치 시 보고된 개발 의존성 경고는 실행 의존성 점검과 별개이며 제거됐다고 주장하지 않음.
- Firebase 이메일/비밀번호 로그인 활성화 확인. 무료 Standard Firestore 서울 리전 생성 완료. 2026-12-03 사용자 승인 후 역할별 규칙 게시 성공 확인. 실제 학생/교사 계정 발급 및 사이트 온라인 활성화·main 병합은 미실시.
- 변경 파일: public/account-firestore.js, public/account-teacher.js, functions/manage-student.mjs, firestore.rules/indexes.json, firebase.json, 계정 UI·저장 모듈, content/platform.mjs, scripts/platform.mjs/accounts.mjs/verify-accounts.mjs, 플랫폼·계정 CSS, 테스트/CI/패키지 잠금/연결 문서.

## 이전 구현 기록 — 2026-11-30

> 2026-12-01 후속 결정: 사용자 요청에 따라 **무료 운영만 허용**합니다. Firebase 프로젝트 및 웹 앱 등록은 완료했으나, 기존 Functions 서버는 배포하지 않습니다. Spark에서 작동하는 저장·권한 구조로 수정하는 작업은 아직 남아 있습니다. 아래는 2026-11-30 구현 및 검증 당시의 기록이며 최신 연결 상태는 `FIREBASE_SETUP.md`를 참고하세요.

개발 브랜치: `feature/student-accounts`. 기존 main `177183f`를 기준으로 기능을 확장했습니다. Firebase 프로젝트가 아직 없어 온라인 설정은 `enabled: false`입니다. 실제 서버 배포·학교 계정 발급·main 병합은 하지 않았습니다.

## 구현

- 개인 패드의 무작위 학습 ID 로그인, 학생별 localStorage/IndexedDB 분리, 로그인 전 기록의 명시적 가져오기.
- 본인 및 담당 교사에게만 API 접근 허용. 교사는 학생 기록 읽기, 계정 발급·중지·비밀번호 재발급 가능. 학생 풀이 변경은 거부.
- 기존 완료 체크, 채점 결과, 오답, 변형 연습, 실험 탐구 및 손풀이를 서버에 누적 저장할 수 있는 어댑터.
- 기기 저장/서버 저장/실패 상태 표시, 연결 복구 재시도, 서버 버전 충돌 시 덮어쓰기 방지 및 양쪽 기록 다운로드·선택.
- 나의 학습 및 교사 관리 반응형 페이지. 담당 학생의 문제별 결과와 캔버스·텍스트 풀이 열람.
- Firestore 직접 읽기·쓰기는 거부하고 Functions가 검증된 토큰과 서버 프로필을 확인. 필기의 중첩 좌표 배열은 JSON 문자열로 보관하여 Firestore 중첩 배열 제약을 피함.
- 공개 웹 설정에 관리자 비밀키를 포함하지 않음. 수학 콘텐츠, 기존 20문항·문제은행 60문항·실험 8종·PDF 7종 보존.

## 변경 파일

- `functions/api.mjs`, `functions/index.mjs`, `functions/provision-teacher.mjs`, 패키지·잠금 파일: 서버 권한, 검증, 버전 트랜잭션, 교사 계정 생성.
- `firebase.json`, `firestore.rules`, `.gitignore`: 별도 서버 배포와 접근 차단, 자격 증명 제외.
- `public/account-config.js`, `account-store.js`, `account-page.js`, `account.css`: 연결 설정, 저장 계층, 학생·교사 UI.
- `public/app.js`, `bank.js`, `mistakes.js`, `exam-ready.js`, `drill/drill.js`, `labs/cube-section.js`, `notebook.js`: 기존 기능의 계정별 저장 연결.
- `scripts/accounts.mjs`, `build.mjs`, `platform.mjs`: 페이지 생성, 공통 진입 링크, 저장 안내.
- `tests/account-api.test.mjs`, `scripts/verify-accounts.mjs`, `verify.mjs`, `package.json`: 권한 및 브라우저 회귀 검사.
- `docs/FIREBASE_SETUP.md`, 본 문서: 연결 절차·운영 제한·검증 결과.

## 검증 결과

- `npm run build`: 통과.
- `npm run pdf`: 7종, 40쪽 생성 통과. 재생성으로 달라진 PDF 메타데이터는 소스 변경에 포함하지 않음.
- `npm test`: 통과. API 5개 테스트, 기존 수학 독립 검산(변형 8,400개 포함), 반응형·메뉴·하위 경로 링크·필기·오답·실험·문제은행·PDF 렌더링 회귀 검사.
- `npm test --prefix functions`: 통과. 무인증·비활성 계정 차단, 다른 학생·다른 교사 접근 차단, 담당 교사 쓰기 거부, 버전 충돌 및 데이터 형식 검증.
- 추가 Playwright 검사: 미연결 상태의 로그인 비활성·외부 요청 없음, 계정 저장 분리, 오프라인 보존, 충돌 해결, 다른 브라우저의 저장 기록 복원, 교사 손풀이 조회와 HTML 문자열의 안전한 텍스트 출력 통과.
- 초기 실행에서 OS의 localhost 접근 제한 및 일시적 브라우저 네트워크 중단이 발생했으며, 허용된 실행 환경에서 재실행해 전체 통과.

온라인 브라우저 검증은 모의 API를 사용했고 서버 권한 검사는 메모리 저장소를 사용했습니다. 실제 Firebase Auth·Firestore·Functions 배포 통합 검증, 실제 iPad/Android 펜 검증은 아직 수행하지 않았습니다.

## 다음 단계

프로젝트 생성 → Auth/Firestore 설정 → 서버 배포 → 교사 및 시험용 학생 계정 발급 → 실제 권한·저장 복원 검증 → PR 검토 및 공개 사이트 배포 순서입니다. 자세한 절차는 `FIREBASE_SETUP.md`를 따릅니다. 관리자·결제 계정 설정은 학교 담당자가 진행합니다.

필기 인식 채점, 전체 시도별 정답률, 자동 보관 기간·삭제, 학생 일괄 발급·담당 교사 이전 기능은 미구현입니다. 현재 채점 데이터는 학습용이며 시험 성적을 보증하지 않습니다. 재접속 시 나의 학습에서 서버 기록을 불러오며, 동시 편집은 자동 병합 대신 충돌 선택을 제공합니다.
