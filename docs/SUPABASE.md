# 학습 기록 데이터베이스 (Supabase) 연동

작성: 2026-12-05 · 브랜치 `feature/supabase-db`

## 1. 개발 목적

- **기말과제 데이터베이스 활용**: 문제은행·실험·집중 복습·시간 제한 연습의 채점 결과를 PostgreSQL(Supabase)에 저장하고, 권한에 따라 조회한다.
- **수업 활용**: 교사가 담당 학급의 문항별 정답률, 틀린 이유, 학습자별 진행을 바로 확인해 다음 수업의 복습 문항을 고른다.
- **개인정보 보호**: 실명·학번·이메일 같은 학생 개인정보는 저장하지 않는다. 학생은 교사가 나눠 준 **익명 학습 코드**와 Supabase **익명 로그인**으로만 연결된다.
- **기존 기능 유지**: localStorage 저장, 문제은행, 자동 채점, 오답노트, 기록 내보내기·불러오기, 요약 코드와 반 결과 모아 보기는 그대로 둔다. 데이터베이스는 그 위에 덧붙는 선택 기능이다.

## 2. 기존 구조 분석 요약

| 영역 | 파일 | 저장 위치 |
| --- | --- | --- |
| 문제은행 자동 채점 | `public/bank.js`, `public/answer.js` | `geometry-bank-grade-v1` |
| 오답노트(자동 수집·이유·졸업) | `public/mistakes.js`, `public/mistakes-page.js` | `geometry-mistakes-v1` |
| 집중 복습 자기 점검·손풀이 | `public/app.js`, `public/notebook.js` | `jecheon-geometry-v1`, 손풀이 키 |
| 변형 문제 | `public/drill/*` | `geometry-drill-v1` |
| 시간 제한 연습 | `public/timed.js` | `geometry-timed-v1` |
| 시험 범위 | `public/exam-ready.js` | `geometry-exam-scope-v2` |
| 기록 이동 | `public/backup.js` | 파일 내보내기·불러오기 |
| 반 결과 수집 | `public/summary.js`, `public/class-summary.js` | 이름 없는 요약 코드(학생이 복사해 제출) |

**Google Sheets 오답 수집 기능에 대해**: 이 저장소(모든 브랜치와 커밋 기록)에는 Google Sheets나 Apps Script 연동 코드가 없다. 가장 가까운 기능은 위 표의 '요약 코드 + 반 결과 모아 보기'와 `content/platform.mjs`의 `summaryFormUrl`(구글 폼 주소를 넣으면 학생 화면에 '제출하러 가기' 버튼이 생기는 기능, 현재 비어 있음)이다. 두 기능은 바꾸지 않고 그대로 유지했다. 구글 폼의 응답 시트로 요약 코드를 모으는 방식도 계속 쓸 수 있다.

## 3. 데이터베이스 설계

마이그레이션: `supabase/migrations/20261205000000_learning_records.sql`, 문항 목록: `20261205000100_seed_questions.sql`(자동 생성).

| 테이블 | 내용 | 개인정보 |
| --- | --- | --- |
| `questions` | 사이트 문항 236개(문제은행 190 · 실험 16 · 집중 복습 30): ID, 단원, 소단원, 난이도, 유형, 제목 | 없음 |
| `teachers` | 교사 Auth 계정, 표시 이름, `approved`(관리자만 변경) | 교사 이메일은 Supabase Auth에만 |
| `classes`, `class_teachers` | 학급과 담당 교사 | 없음 |
| `learners` | 학급, 표시 번호(S01…), 학습 코드 **해시**, 연결된 익명 사용자 | 없음(이름·코드 원문 없음) |
| `attempts` | 문항 ID, 단원, 정오답, 시도 순번, 입력한 답, 틀린 이유, 모드(연습·실전·실험·복습), 풀이 시간·제한 시간, 제출 시각 | 없음 |
| `timed_sessions` | 시간 제한 연습 점수(답·풀이), 문제 수, 시간 안에 낸 수, 속도 | 없음 |
| `claim_failures` | 학습 코드 연결 실패(무차별 대입 제한용) | 없음 |

- 단원(`unit`)과 시도 순번(`attempt_no`)은 트리거가 서버에서 채운다. 기기 시계가 크게 틀리면 서버 시각으로 바꾼다.
- 같은 기록이 두 번 저장되지 않도록 기기에서 만든 `client_event_id`에 유일 제약을 둔다.

### 권한 (Row Level Security)

모든 테이블에 RLS를 켰다. 교사 권한은 화면이 아니라 데이터베이스 함수(`is_approved_teacher`, `is_class_teacher`, `SECURITY DEFINER`)가 확인한다.

| 사용자 | 할 수 있는 일 |
| --- | --- |
| 로그인 안 함(anon) | 문항 목록 읽기만 |
| 학생(익명 로그인 + 학습 코드) | 자기 기록 저장·조회, 자기 학급 이름 보기. 수정·삭제 불가. 다른 학생 기록 불가 |
| 미승인 교사 | 승인 신청만 |
| 승인된 교사 | 담당 학급 만들기, 학습 코드 발급·재발급, 담당 학급 기록·보고서 조회. 다른 학급 불가 |
| 관리자(Supabase SQL Editor) | 교사 승인 |

- 익명 로그인 사용자는 `teachers`에 승인 행이 있어도 교사로 인정하지 않는다(JWT의 `is_anonymous` 확인).
- 학습 코드는 헷갈리는 글자(0, O, 1, I, L)를 뺀 8자리(`XXXX-XXXX`)이고, 발급할 때 한 번만 원문을 보여 준다. 데이터베이스에는 SHA-256 해시만 남는다.
- 같은 코드를 다른 기기에서 연결하면 이전 기기 연결은 끊긴다. 분실하면 교사가 같은 번호로 재발급한다.
- 한 시간에 10번 틀린 코드를 넣으면 잠시 막힌다.

### 서버 함수 (RPC)

학생: `claim_learning_code`, `release_learning_code`, `set_mistake_reason`, `my_summary`, `current_learner_id`
교사: `request_teacher_access`, `create_class`, `issue_learning_codes`, `reissue_learning_code`, `class_report`, `rename_class`(학급 이름 고치기), `delete_learning_code`(잘못 발급한 코드 삭제, 그 번호의 기록도 함께 삭제), `delete_class`(학급과 코드·기록 삭제) — 모두 담당 교사인지 서버에서 확인

## 4. 사이트 동작

- `public/db.js`: 설정이 없으면 **아무 요청도 보내지 않는다**. 설정이 있고 학생이 학습 코드를 연결하면, 채점할 때마다 기록을 기기의 보낼 목록(`geometry-sync-queue-v1`)에 넣고 보낸다. 실패하면 목록에 남겨 두고 30초 뒤, 또는 다시 온라인이 될 때 다시 보낸다. 채점·오답노트·준비도는 연결 여부와 상관없이 그대로 동작한다.
- 학생 화면: '시험 대비' 패널과 오답노트 아래 **학습 기록 연결** 상자(코드 입력, 보낼 기록 수, 지금 보내기, 데이터베이스의 내 기록, 연결 끊기).
- 교사 화면: `teacher-db.html` (메인 '선생님' 띠의 '학습 기록 데이터베이스'). 로그인 → 승인 신청 → (승인 후) 학급 만들기, 학습 코드 발급(CSV·인쇄), 학급 보고서.
- 연결 도구는 `@supabase/supabase-js` UMD를 사이트에 함께 배포한다(외부 CDN 없음).

## 5. 비밀키와 개인정보

- 사이트에는 **공개용 publishable 키**(`sb_publishable_…`, 예전 이름 anon 키)만 들어간다. 이 키는 RLS가 켜져 있을 때 브라우저에서 써도 되는 키다.
- **secret 키**(`sb_secret_…`, 예전 service_role 키)는 저장소·사이트 어디에도 넣지 않는다. 빌드가 secret/service_role 키를 감지하면 실패하도록 막아 두었다.
- 값은 GitHub 저장소의 **Actions Variables**에 넣고, 빌드할 때만 `dist/supabase-config.js`로 들어간다. 로컬에서는 git에 올리지 않는 `content/supabase.local.json`을 쓸 수 있다(`.gitignore`에 포함).
- 테스트는 실제 학생 정보 없이 가상 교사·학생·학급(`teacher1@example.test`, `가상 2-5반` 등)으로만 한다.

## 6. 직접 설정할 것 (화면 메뉴 순서)

> Supabase 화면 이름은 2026년 12월 기준이다. 메뉴 이름이 조금 바뀌어도 순서는 같다.

### 6-1. 프로젝트 만들기
1. https://supabase.com → **Start your project** → GitHub 계정 등으로 로그인
2. **New project** → Organization 선택 → Project name(예: `jecheon-geometry`) → **Database Password**는 강하게 만들고 따로 보관(사이트에는 쓰지 않음) → Region은 **Northeast Asia (Seoul)** → **Create new project**

### 6-2. 데이터베이스 만들기 (마이그레이션 실행)
3. 왼쪽 메뉴 **SQL Editor** → **New query**
4. 저장소의 `supabase/migrations/20261205000000_learning_records.sql` 내용을 모두 붙여 넣고 **Run**
5. 다시 **New query** → `supabase/migrations/20261205000100_seed_questions.sql`을 붙여 넣고 **Run** (문항 236개)
6. 다시 **New query** → `supabase/migrations/20261205000200_teacher_manage.sql`을 붙여 넣고 **Run** (학급 이름 고치기·코드 삭제·학급 삭제)
7. 왼쪽 **Table Editor**에서 `questions`, `attempts` 등이 보이는지, 각 테이블에 **RLS enabled** 표시가 있는지 확인

### 6-3. 로그인 방식 켜기
7. 왼쪽 **Authentication** → **Sign In / Providers**
   - **Allow anonymous sign-ins** 켜기 (학생용, 개인정보 없이 로그인)
   - **Email** 공급자가 켜져 있는지 확인 (교사용). **Confirm email**은 켜 두는 것을 권장
8. **Authentication** → **URL Configuration**
   - **Site URL**: `https://ryujuyeon.github.io/jecheon-girls-geometry-final/` → **Save**
   - **Redirect URLs** → **Add URL**: `https://ryujuyeon.github.io/jecheon-girls-geometry-final/teacher-db.html` (교사 확인 메일 링크가 교사 화면으로 돌아오게)
9. (선택) **Authentication** → **Rate Limits**: 학교에서는 여러 학생이 같은 인터넷 주소로 접속하므로 익명 로그인 한도를 학급 규모에 맞게 늘린다

### 6-4. 공개용 키 확인
10. 왼쪽 아래 **Project Settings**(톱니바퀴) → **API Keys**
    - **Publishable key**(`sb_publishable_…`)를 복사. 없으면 **Create new API keys**로 만든다
    - **Secret key는 복사하지 않는다**
11. **Project Settings** → **Data API**(또는 프로젝트 홈의 **Connect**)에서 **Project URL**(`https://xxxx.supabase.co`) 복사

### 6-5. GitHub에 값 넣기 (비밀키 아님)
12. GitHub 저장소 → **Settings** → **Secrets and variables** → **Actions** → **Variables** 탭 → **New repository variable**
    - `SUPABASE_URL` = 11번의 Project URL
    - `SUPABASE_PUBLISHABLE_KEY` = 10번의 publishable 키
13. 이 브랜치를 병합하거나 **Actions** → **Validate and deploy classroom** → **Run workflow**로 다시 배포. 사이트의 '시험 대비'에 **학습 기록 연결** 상자가 코드 입력 칸으로 바뀌면 연결된 것이다

### 6-6. 교사 계정 승인
14. 사이트 `teacher-db.html` → 이메일·비밀번호 입력 → **교사 계정 만들기** → 확인 메일 링크 누르기 → 로그인 → 표시 이름 쓰고 **승인 신청하기**
15. Supabase **SQL Editor**에서 승인(이메일을 바꿔서 실행):
    ```sql
    update public.teachers set approved = true
     where user_id = (select id from auth.users where email = 'teacher@school.example');
    ```
16. 사이트에서 **승인 다시 확인** → 학급 만들기 → 학생 수만큼 **코드 만들기** → **인쇄**해서 잘라 나눠 주기. 누가 어떤 번호인지는 출력물로만 보관하고 사이트에 이름을 입력하지 않는다

### 6-7. 학생 안내
17. 학생은 '시험 대비' 또는 '오답노트' 아래 **학습 기록 연결**에 코드를 넣고 **연결하기**. 이후 채점 기록이 자동으로 저장된다. 연결하지 않아도 사이트는 지금처럼 쓸 수 있다

## 7. 문항이 바뀌었을 때

문제은행·실험·복습 문항을 추가하면 `npm run db:questions`로 `20261205000100_seed_questions.sql`을 다시 만들고, 새 내용을 SQL Editor에서 실행한다(이미 있는 문항은 갱신, 새 문항은 추가). 테스트(`npm test`)가 파일과 사이트 문항이 같은지 확인한다.

## 8. 검증

- `npm run test:db`: PGlite(WebAssembly PostgreSQL)에 Supabase auth 스텁을 만들고 마이그레이션을 두 번 실행한 뒤, 가상 교사 3명·학생 기기 4대·학급 2개로 RLS를 검사한다. 학생 간 기록 분리, 다른 학급 교사 차단, 미승인 교사·익명 JWT 교사 차단, 코드 해시 저장, 재발급·기기 이동, 무차별 대입 제한, 중복 저장 방지, 수정·삭제 차단, 학급 보고서 값까지 확인한다.
- `npm test`의 데이터베이스 화면 검사: 설정이 없으면 연결 도구를 불러오지 않는지, 가짜 Supabase 클라이언트(가상 학생)로 학습 코드 연결, 채점·틀린 이유·실전 연습 저장, 연결 실패 시 기기에 보관 후 다시 보내기, 교사 승인·학급·코드 발급·보고서를 확인한다.
- 실제 Supabase 프로젝트 연결은 6장의 설정을 마친 뒤 확인한다.


## 명렬표 연결(교사 기기에만 저장)
교사 페이지에서 리로스쿨·학급 명렬표(.xlsx/CSV)를 열면 학번 순서대로 표시 번호(S01…)와 짝지어 학번·이름을 보여 준다. 파일은 브라우저 안에서만 읽고(`public/roster.js`, 외부 라이브러리 없음) 결과는 그 기기의 localStorage(`geometry-roster-v1`)에만 남는다. 데이터베이스에는 여전히 표시 번호와 코드 해시만 저장된다.
