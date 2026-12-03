# 무료 학생별 저장 연결 안내

## 1. 현재 상태 — 2026-12-03

- Firebase 프로젝트: jecheon-geometry-learning. Spark 무료 요금제를 유지합니다.
- 웹 앱 등록 및 이메일/비밀번호 로그인 활성화를 콘솔에서 확인했습니다.
- 서울 asia-northeast3의 기본 Standard Firestore를 프로덕션 모드로 생성했습니다. 결제·유료 백업은 연결하지 않았습니다.
- 2026-12-03 사용자 승인 후 역할별 접근 규칙을 Firebase 콘솔에 게시했고 성공 메시지를 확인했습니다. 학생 본인 읽기·쓰기와 담당 교사 읽기만 허용하며 그 외 접근은 차단합니다.
- 사이트의 온라인 로그인은 아직 비활성입니다. 실제 계정 발급과 실서비스 권한 검증을 마친 뒤 켭니다.
- GitHub Pages와 기존 PDF 배포를 유지합니다. 결제 계정 연결, Blaze 업그레이드, Cloud Functions 배포는 하지 않습니다.

## 2. 구현된 무료 구조

브라우저가 Firebase Auth로 로그인하고 Firestore REST API에 사용자 ID 토큰을 전달합니다. Firestore 보안 규칙이 학생 본인 및 담당 교사 읽기 권한을 검사합니다. 학생만 자신의 기록을 쓰며, 교사는 학생 기록을 수정할 수 없습니다. 역할과 교사 배정 정보는 관리 도구로만 변경합니다.

계정별 기기 저장과 서버 기록을 분리합니다. 오프라인·무료 할당량 초과 시 기기 기록을 유지합니다. 수정 후 10초간 입력이 없을 때 동기화하며, 화면 이동 후에도 대기 기록을 다시 전송합니다. 서버 버전 및 updateTime 조건으로 충돌 시 덮어쓰기를 막습니다. 이 방식도 무료 한도가 있으므로 무제한 저장·항상 이용 가능함을 보장하지 않습니다.

Firestore에는 중첩 좌표 배열을 JSON 문자열로 저장합니다. 규칙은 소유권·필드·용량·문서 ID·버전을 검사하며 JSON 안의 수학 내용이나 채점 결과의 진위를 보증하지 않습니다. 읽기 클라이언트가 데이터 형식을 검사하고 풀이 텍스트를 HTML로 실행하지 않습니다. 학생 기록은 학습 참고 자료입니다.

## 3. 관리자 연결 절차

1. 콘솔에서 기본 Firestore 데이터베이스를 Standard / 프로덕션 모드 / 서울 asia-northeast3로 생성합니다. 테스트 모드로 공개하지 않습니다.
2. 관리자 계정으로 Firebase CLI에 로그인합니다. 비밀키·토큰을 공개 저장소나 채팅에 보내지 않습니다.
3. 저장소 루트에서 다음을 실행합니다. firebase.json에는 Functions 배포 대상을 제거했습니다.

```powershell
npm ci
npx firebase login
npx firebase deploy --project jecheon-geometry-learning --only firestore:rules,firestore:indexes
```

4. 관리자 전용 PC에서 Google Cloud ADC를 설정하고 계정을 발급합니다. 서비스 계정 JSON 다운로드 대신 관리자 로그인 방식으로 처리하세요.

```powershell
npm ci --prefix functions
gcloud auth application-default login
gcloud auth application-default set-quota-project jecheon-geometry-learning
node functions/provision-teacher.mjs jecheon-geometry-learning
node functions/manage-student.mjs jecheon-geometry-learning create TEACHER_UID
```

교사의 UID는 Firestore 프로필 문서 ID 또는 Firebase Authentication 사용자 UID입니다. 계정 발급 결과는 학생 본인에게만 전달합니다. 콘솔에서 계정만 만들면 프로필·담당 교사 배정이 없으므로 로그인 후 기록에 접근할 수 없습니다.

학생 중지·재개·비밀번호 재발급은 manage-student.mjs의 disable / enable / reset-password 명령을 사용합니다. 재발급은 계정을 중지한 채 새 비밀번호를 출력합니다. 기존 ID 토큰의 유효기간이 끝나도록 최소 1시간 후 사용을 재개합니다. 관리자 권한이 있는 로컬 환경에서만 실행하세요. 공개 홈페이지에는 계정 생성·권한 변경 버튼이 없습니다.

## 4. 실제 연결 검증 후 활성화

시험용 교사 2명·학생 2명으로 로그인, 본인 저장·재접속, 다른 학생/다른 담당 교사 거부, 교사 쓰기 거부, 계정 중지, 동시 수정 충돌을 확인합니다. 다른 개인 패드에서도 기록을 불러오는지 확인합니다. 검증 후 public/account-config.js의 enabled를 true로 바꾸고 빌드·PDF·전체 테스트·PR 검토·배포 순서로 진행합니다.

로컬 검증 명령:

```powershell
npm run build
npm run pdf
npm test
npm run test:rules
```

규칙 테스트에는 Java 21과 Firebase CLI가 필요합니다. demo-geometry-rules 로컬 에뮬레이터를 사용하며 실제 학생 데이터를 변경하지 않습니다.

## 5. 화면 이용 순서

학생: 로그인 → 개념 학습 → 기하 실험실 → 문제 풀기 → 오답 복습 → 학습 현황.

교사: 교사 로그인 → 점검표 불러오기 → 학생별 완료·채점·맞힌 기록·최근 저장 확인 → 개별 손풀이 열람 → 인쇄/PDF.

교사 점검 체크는 이번 화면에서만 유지됩니다. 새로 고치면 초기화되며, 보관하려면 인쇄해야 합니다. 최근 저장 시각은 학생의 현재 접속 상태가 아닙니다. 실명·학번은 수집하지 않으며 교사는 무작위 ID 대응표를 별도로 안전하게 관리합니다.

## 6. 운영 제한

- 미로그인 기록은 기기에만 보존합니다. 로그인 전 기록 가져오기는 기록이 없는 계정에서 본인 확인 후 명시적으로 실행합니다.
- 누적 상태와 마지막 입력을 저장하며 모든 시도의 정오답 이력을 보존하는 방식은 아닙니다. 따라서 맞힌 기록 수를 전체 시도 정답률로 표시하지 않습니다.
- 교사당 학생 200명까지 관리합니다. 인쇄는 현재 조회·검색된 점검표를 사용합니다.
- 계정 중지는 삭제가 아닙니다. 삭제 시 관리자가 profiles/{uid}/records 하위 문서 전체, 프로필, Authentication 사용자 및 패드의 사이트 데이터를 처리해야 합니다. 프로필만 삭제해도 하위 문서는 남습니다.
- 자동 보관기간/삭제, 교사 배정 변경 UI, 필기 인식 채점, 점검 체크의 서버 저장은 아직 없습니다.
- 프로젝트 관리자도 데이터를 관리할 수 있습니다. 무작위 ID로 연결된 학습 기록을 완전 익명이라고 부르지 않습니다.

공식 근거: [요금제](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans), [Firestore REST 인증](https://firebase.google.com/docs/firestore/use-rest-api), [규칙 에뮬레이터 테스트](https://firebase.google.com/docs/firestore/security/test-rules-emulator).
