# 학생별 저장 연결 안내

> **2026-12-01 운영 방침 변경: 무료 운영만 진행합니다.** Spark 요금제를 유지하고 결제 계정 연결·Blaze 업그레이드·Cloud Functions 배포를 진행하지 않습니다. 아래의 Functions 배포 절차는 기존 구현 설명으로만 보존하며, 현재 실행할 절차가 아닙니다. 무료 저장 방식으로 수정하고 권한 검증을 완료하기 전까지 `account-config.js`의 `enabled: false`를 유지합니다.

## 실제 설정 진행 상황 (2026-12-01)

- Firebase 프로젝트 `jecheon-geometry-learning` 생성 확인.
- 웹 앱 `공간을 읽는 기하 2.0` 등록 완료. 기존 GitHub Pages 유지, Firebase Hosting 추가하지 않음.
- 콘솔에서 Spark 무료 요금제 확인. 결제 계정 연결이나 유료 요금제 변경을 수행하지 않음.
- Authentication 초기화 및 이메일/비밀번호 설정 화면 준비. 로그인 사용 설정 스위치는 아직 비활성 상태이며 저장하지 않음.
- Firestore 생성, 서버 배포, 실제 교사·학생 계정 발급, 사이트 온라인 연결은 미완료.
- Firebase 콘솔 변경 자체는 Git 커밋 대상 파일이 아니므로 이 문서에 진행 상황을 기록함. 로그인 비밀번호·토큰·서비스 계정 키는 커밋하지 않음.

## 무료 운영으로 전환할 때 남은 개발

현재 구현은 Cloud Functions API를 사용하므로 Spark에서 그대로 배포할 수 없습니다. Firebase Authentication과 Firestore의 무료 할당량 안에서 운영하도록 클라이언트 저장 계층과 Firestore 보안 규칙을 다시 설계해야 합니다. 학생 본인 및 담당 교사 읽기 권한, 교사의 학생 기록 수정 금지, 관리자만 가능한 계정 발급을 실제 규칙 테스트로 검증해야 합니다. 현재의 전체 거부 규칙을 검증 없이 완화하지 않습니다.

무료 방식의 계정 발급·비밀번호 재발급은 관리자 작업으로 분리하는 방안을 검토합니다. 아직 구현하지 않았으므로 기존 교사 화면의 계정 관리 기능이 무료 서버에서 작동한다고 표시하지 않습니다. 무료 할당량을 넘으면 서비스 이용이 제한될 수 있으므로 무제한 저장을 보장하지 않습니다.

요금 근거: [Firebase 공식 요금제 안내](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans). Spark는 결제 정보 없이 사용할 수 있고, 현재 API에서 사용하는 Cloud Functions는 Blaze가 필요합니다.

---

## 기존 Functions 구현 참고 — 아래 배포 절차 실행 보류

현재 `feature/student-accounts`에는 연결용 코드가 있으며, 온라인 저장은 아직 비활성화되어 있습니다. 기존 GitHub Pages 주소와 PDF 배포 방식은 유지합니다. Firebase 프로젝트 생성만으로 온라인 저장이 켜지지는 않습니다.

## 1. 프로젝트 준비 — 관리자

1. https://console.firebase.google.com/ 에서 **프로젝트 만들기**를 선택합니다. 학교에서 관리할 Google 계정을 사용하세요. Google Analytics는 이 기능에 필요하지 않습니다.
2. 프로젝트 ID를 기록합니다. 이 ID는 공유해도 됩니다. 비밀번호·서비스 계정 JSON·로그인 토큰은 공유하지 마세요.
3. Authentication → 로그인 방법에서 **이메일/비밀번호**를 활성화합니다. 실제 학생 이메일은 수집하지 않습니다. 시스템이 무작위 학습 ID에 대응하는 내부 식별용 이메일을 만듭니다.
4. Firestore Database의 기본 데이터베이스를 **프로덕션 모드**로 만들고 위치는 서울 `asia-northeast3`를 선택합니다. 테스트 모드의 전체 공개 규칙을 사용하지 마세요.
5. 프로젝트 설정 → 앱 추가 → 웹 앱을 등록합니다. 공개 설정의 `apiKey`, `projectId`를 기록합니다. Firebase Hosting은 사용하지 않아도 됩니다.
6. 이 구현의 Cloud Functions 배포에는 **Blaze 요금제와 결제 계정 연결**이 필요합니다. 무료 사용량 초과 시 비용이 발생할 수 있습니다. 결제 담당자가 확인하고 예산 알림을 설정한 뒤 진행하세요. 예산 알림은 비용 상한이 아닙니다.

공식 문서: https://firebase.google.com/docs/functions/get-started · https://firebase.google.com/docs/projects/billing/firebase-pricing-plans

## 2. 서버 배포 — 개발 담당자

Node 22 환경에서 저장소 루트 기준으로 실행합니다. `PROJECT_ID`는 실제 ID로 바꿉니다.

```powershell
npm ci --prefix functions
npx firebase-tools login
npx firebase-tools deploy --project PROJECT_ID --only firestore:rules,functions:learningApi
```

초기 API 활성화와 Cloud Functions 실행 권한은 Firebase CLI 안내에 따라 설정합니다. 웹 브라우저가 호출할 수 있는 HTTP 함수여야 하며, 실제 학생 접근은 매 요청의 Firebase ID 토큰과 서버 프로필로 검사합니다. 배포 후 출력되는 `learningApi` URL을 기록하세요. 허용 사이트는 기본값 `https://ryujuyeon.github.io`입니다. 다른 출처를 사용할 경우 `functions/.env.PROJECT_ID`의 `ALLOWED_ORIGINS`에 쉼표로 구분해 설정하고 다시 배포합니다. 경로(`/jecheon-...`)는 Origin에 포함하지 않습니다.

교사 계정은 관리자 환경에서만 만듭니다. Google Cloud CLI를 설치한 관리자가 Application Default Credentials를 설정한 뒤 실행합니다.

```powershell
gcloud auth application-default login
gcloud auth application-default set-quota-project PROJECT_ID
node functions/provision-teacher.mjs PROJECT_ID
```

출력된 교사 학습 ID와 임시 비밀번호는 개인적으로 보관하고 첫 로그인 후 변경하세요. 출력 화면·비밀번호를 저장소나 채팅에 올리지 마세요. 교사 계정 생성에는 Firebase Auth 및 Firestore 관리 권한이 필요합니다. 학생 계정은 교사 화면의 **학생 학습 ID 발급**으로 생성합니다.

## 3. 사이트 연결과 실제 검증

`public/account-config.js`에 웹 앱의 공개 `apiKey`, `projectId`, 배포된 함수 URL인 `apiBase`를 넣고 `enabled: true`로 변경합니다. 이 파일에 관리자 키를 넣으면 안 됩니다.

```powershell
npm run build
npm run pdf
npm test
```

실제 서버 연결은 아직 검증하지 않았습니다. main 병합 전에 시험용 교사 2명·학생 2명으로 다음 항목을 확인하세요.

- 학생 A가 풀이하고 로그아웃한 뒤 다른 브라우저에서 다시 로그인해 기록과 손풀이를 불러올 수 있음.
- 학생 B는 학생 A의 기록 URL을 요청해도 403, 다른 담당 교사도 403.
- 담당 교사는 학생 기록을 읽을 수 있지만 PUT 수정은 403.
- 학생 계정을 중지하면 기존 로그인 토큰으로도 API가 거부됨.
- 인터넷 연결 중단 시 기기 기록을 보존하고 연결 복구 시 동기화함.
- 동시 수정 시 충돌 안내가 표시되고 선택 전에 어느 기록도 덮어쓰지 않음.
- Firestore 직접 클라이언트 읽기·쓰기는 전부 거부됨.

검증 후 PR 검토·main 병합·기존 GitHub Actions 배포 순서로 반영합니다. 현재 개발 브랜치는 main에 병합하지 않았습니다.

## 학생 이용과 관리

- 학생은 개인 패드에서 같은 사이트에 접속하고 교사가 발급한 학습 ID로 로그인합니다. 비밀번호는 저장하지 않으며 로그인 세션은 탭의 sessionStorage에 보관합니다. 탭 종료 후 다시 로그인할 수 있습니다.
- 학습 ID별 기기 저장을 분리합니다. 로그인 전 기록은 자동으로 계정에 합치지 않습니다. 새 계정에서 본인 확인 후 가져오기를 선택할 수 있습니다.
- 체크·채점·오답·변형 연습·실험 탐구 기록과 문제별 손풀이를 누적 저장합니다. 필기 자동 판독이나 서술 풀이 채점은 추가하지 않았습니다.
- 한 번 이상 맞힌 문제 수는 표시하지만, 기존 데이터에는 매 시도 정오답 이력이 없으므로 전체 시도 정답률로 표시하지 않습니다. 브라우저 채점은 학습용이며 공인 시험 성적이 아닙니다.
- 다른 기기로 옮겼을 때 먼저 **나의 학습**을 열어 동기화하세요. 기록 충돌 시 양쪽 JSON을 다운로드한 뒤 사용할 기록을 고르세요. JSON 자동 복원 기능은 아직 없습니다.
- 교사는 학생 ID 발급·비밀번호 재발급·사용 중지와 기록 열람을 할 수 있습니다. 교사당 학생 최대 200명을 지원합니다. 담당 교사 변경 및 전체 일괄 관리 기능은 아직 없습니다.
- 무작위 ID라도 개인에게 연결되는 학습 기록이므로 익명 정보라고 단정할 수 없습니다. 운영자가 보유 기간과 삭제 기준을 정하고 학생에게 안내하세요. 실명 대응표는 앱 밖에서 관리합니다. 교사 및 Firebase 프로젝트 관리자에게 접근 권한이 있습니다.
- 계정 중지는 삭제가 아닙니다. 삭제가 필요하면 관리자가 Firestore `profiles/{uid}/records` 하위 문서 전체와 프로필, Authentication 사용자, 해당 패드의 사이트 데이터를 함께 삭제해야 합니다. 프로필 문서 삭제만으로 하위 기록은 삭제되지 않습니다. 자동 삭제/보관기간 정책은 미구현입니다.
- 원문 교과서·문제은행 파일, 실제 학교 시험, 학생 명단, 비밀번호는 공개 Git 저장소에 올리지 않습니다.
