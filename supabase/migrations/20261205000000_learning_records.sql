-- 공간을 읽는 기하 2.0 · 학습 기록 데이터베이스 (Supabase PostgreSQL)
-- 목적: 문제은행·실험·집중 복습의 채점 결과를 익명 학습 코드 단위로 저장하고,
--       학생은 자기 기록만, 승인된 교사는 담당 학급 기록만 조회한다.
-- 원칙: 실명·학번·이메일 같은 학생 개인정보는 저장하지 않는다. 학생은 Supabase 익명 로그인과
--       교사가 발급한 학습 코드(해시로만 저장)로 연결한다. 교사 권한은 클라이언트가 아니라
--       데이터베이스(RLS + SECURITY DEFINER 함수)에서 검증한다.

-- ───────────────────────── 1. 테이블 ─────────────────────────

-- 문항 목록: 사이트의 문제은행·실험·집중 복습 문항 ID와 같다(별도 마이그레이션에서 채운다).
create table if not exists public.questions (
  id        text primary key check (id ~ '^[A-Za-z0-9_-]{1,60}$'),
  unit      text not null check (unit in ('conics','space','vectors')),
  subunit   text,
  stage     text not null,
  topic     text,
  title     text not null,
  source    text not null default 'bank' check (source in ('bank','lab','review'))
);

-- 교사: Supabase Auth(이메일) 계정. approved=true는 관리자만 바꿀 수 있다(SQL Editor/서비스 역할).
create table if not exists public.teachers (
  user_id      uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  approved     boolean not null default false,
  created_at   timestamptz not null default now()
);

-- 학급: 예) '2학년 5반 기하'
create table if not exists public.classes (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 40),
  school_year int  not null default extract(year from now())::int,
  created_by  uuid not null references public.teachers(user_id),
  created_at  timestamptz not null default now()
);

-- 학급 담당 교사 (한 학급에 여러 교사 가능)
create table if not exists public.class_teachers (
  class_id   uuid not null references public.classes(id) on delete cascade,
  teacher_id uuid not null references public.teachers(user_id) on delete cascade,
  primary key (class_id, teacher_id)
);

-- 학습자: 이름 대신 학급 안의 표시 번호(label, 예: S07)와 학습 코드 해시만 가진다.
-- 학습 코드 원문은 저장하지 않는다. auth_uid는 학생 기기의 Supabase 익명 로그인 사용자다.
create table if not exists public.learners (
  id         uuid primary key default gen_random_uuid(),
  class_id   uuid not null references public.classes(id) on delete cascade,
  label      text not null check (label ~ '^S[0-9]{2,3}$'),
  code_hash  text not null unique check (code_hash ~ '^[0-9a-f]{64}$'),
  auth_uid   uuid unique references auth.users(id) on delete set null,
  claimed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (class_id, label)
);

-- 풀이 시도: 문항 ID와 연결된 채점 결과 한 건
create table if not exists public.attempts (
  id              bigint generated always as identity primary key,
  learner_id      uuid not null references public.learners(id) on delete cascade,
  question_id     text not null references public.questions(id),
  unit            text not null,                    -- 트리거가 questions에서 채운다
  is_correct      boolean not null,
  attempt_no      int not null default 0,           -- 트리거가 학습자·문항별 순번을 매긴다
  answer_inputs   text[] not null default '{}' check (cardinality(answer_inputs) <= 8),
  mistake_reason  text check (mistake_reason in ('concept','condition','calc','method')),
  mode            text not null default 'practice' check (mode in ('practice','timed','lab','review')),
  duration_sec    int check (duration_sec between 0 and 7200),
  time_limit_sec  int check (time_limit_sec between 0 and 7200),
  client_event_id uuid not null,                    -- 같은 기록이 두 번 저장되지 않게 하는 키
  submitted_at    timestamptz not null default now(),
  received_at     timestamptz not null default now(),
  unique (learner_id, client_event_id)
);
create index if not exists attempts_learner_idx  on public.attempts (learner_id, submitted_at desc);
create index if not exists attempts_question_idx on public.attempts (question_id);

-- 시간 제한 실전 연습 결과
create table if not exists public.timed_sessions (
  id              bigint generated always as identity primary key,
  learner_id      uuid not null references public.learners(id) on delete cascade,
  score           int not null check (score between 0 and 100),
  answer_score    int not null check (answer_score between 0 and 100),
  write_score     int not null check (write_score between 0 and 100),
  question_count  int not null check (question_count between 1 and 30),
  in_time_count   int not null check (in_time_count between 0 and 30),
  speed           text not null check (speed in ('relaxed','real','fast')),
  client_event_id uuid not null,
  submitted_at    timestamptz not null default now(),
  unique (learner_id, client_event_id)
);

-- 학습 코드 연결 실패 기록(무차별 대입 제한용). 클라이언트는 읽거나 쓸 수 없다.
create table if not exists public.claim_failures (
  auth_uid uuid not null,
  at       timestamptz not null default now()
);
create index if not exists claim_failures_idx on public.claim_failures (auth_uid, at desc);

-- ───────────────────────── 2. 권한 확인 함수 (서버 검증) ─────────────────────────

-- 익명 로그인 사용자인지: Supabase JWT의 is_anonymous 클레임
create or replace function public.is_anonymous_user() returns boolean
language sql stable set search_path = '' as $$
  select coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false)
$$;

-- 승인된 교사인지: 익명 사용자는 교사가 될 수 없다
create or replace function public.is_approved_teacher() returns boolean
language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null
     and not public.is_anonymous_user()
     and exists (select 1 from public.teachers t where t.user_id = auth.uid() and t.approved)
$$;

-- 이 학급의 담당 교사인지
create or replace function public.is_class_teacher(p_class uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.is_approved_teacher()
     and exists (select 1 from public.class_teachers ct where ct.class_id = p_class and ct.teacher_id = auth.uid())
$$;

-- 지금 로그인한 기기에 연결된 학습자
create or replace function public.current_learner_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select l.id from public.learners l where l.auth_uid = auth.uid() and auth.uid() is not null
$$;

create or replace function public.learner_class(p_learner uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select l.class_id from public.learners l where l.id = p_learner
$$;

-- ───────────────────────── 3. 트리거 ─────────────────────────

create or replace function public.attempts_before_insert() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  select q.unit into new.unit from public.questions q where q.id = new.question_id;
  if new.unit is null then raise exception 'unknown question %', new.question_id; end if;
  -- 학습자·문항별 시도 순번
  perform pg_advisory_xact_lock(hashtext(new.learner_id::text || new.question_id));
  select coalesce(max(a.attempt_no), 0) + 1 into new.attempt_no
    from public.attempts a where a.learner_id = new.learner_id and a.question_id = new.question_id;
  -- 기기 시계가 크게 틀린 경우 서버 시각으로 바꾼다
  if new.submitted_at > now() + interval '5 minutes' or new.submitted_at < now() - interval '30 days' then
    new.submitted_at := now();
  end if;
  new.received_at := now();
  new.answer_inputs := (select coalesce(array_agg(left(x, 60)), '{}') from unnest(new.answer_inputs) x);
  return new;
end $$;
drop trigger if exists attempts_bi on public.attempts;
create trigger attempts_bi before insert on public.attempts for each row execute function public.attempts_before_insert();

create or replace function public.timed_before_insert() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.in_time_count > new.question_count then raise exception 'in_time_count > question_count'; end if;
  if new.submitted_at > now() + interval '5 minutes' or new.submitted_at < now() - interval '30 days' then
    new.submitted_at := now();
  end if;
  return new;
end $$;
drop trigger if exists timed_bi on public.timed_sessions;
create trigger timed_bi before insert on public.timed_sessions for each row execute function public.timed_before_insert();

-- ───────────────────────── 4. Row Level Security ─────────────────────────

alter table public.questions      enable row level security;
alter table public.teachers       enable row level security;
alter table public.classes        enable row level security;
alter table public.class_teachers enable row level security;
alter table public.learners       enable row level security;
alter table public.attempts       enable row level security;
alter table public.timed_sessions enable row level security;
alter table public.claim_failures enable row level security;

-- 기본적으로 모든 권한을 막고 필요한 것만 연다
revoke all on public.questions, public.teachers, public.classes, public.class_teachers,
              public.learners, public.attempts, public.timed_sessions, public.claim_failures
  from anon, authenticated;

grant select on public.questions to anon, authenticated;
grant select on public.teachers, public.classes, public.class_teachers, public.learners to authenticated;
grant select, insert on public.attempts, public.timed_sessions to authenticated;

-- 문항 목록: 누구나 읽기
drop policy if exists questions_read on public.questions;
create policy questions_read on public.questions for select to anon, authenticated using (true);

-- 교사: 자기 행만
drop policy if exists teachers_self on public.teachers;
create policy teachers_self on public.teachers for select to authenticated using (user_id = auth.uid());

-- 학급: 담당 교사, 또는 그 학급에 연결된 학습자
drop policy if exists classes_read on public.classes;
create policy classes_read on public.classes for select to authenticated
  using (public.is_class_teacher(id) or id = public.learner_class(public.current_learner_id()));

drop policy if exists class_teachers_read on public.class_teachers;
create policy class_teachers_read on public.class_teachers for select to authenticated
  using (teacher_id = auth.uid() and public.is_approved_teacher());

-- 학습자: 자기 행, 또는 담당 교사
drop policy if exists learners_read on public.learners;
create policy learners_read on public.learners for select to authenticated
  using (auth_uid = auth.uid() or public.is_class_teacher(class_id));

-- 풀이 시도: 학생은 자기 기록만 읽고 쓰며, 담당 교사는 학급 기록을 읽는다. 수정·삭제는 막는다.
drop policy if exists attempts_read on public.attempts;
create policy attempts_read on public.attempts for select to authenticated
  using (learner_id = public.current_learner_id() or public.is_class_teacher(public.learner_class(learner_id)));
drop policy if exists attempts_insert_own on public.attempts;
create policy attempts_insert_own on public.attempts for insert to authenticated
  with check (learner_id = public.current_learner_id());

drop policy if exists timed_read on public.timed_sessions;
create policy timed_read on public.timed_sessions for select to authenticated
  using (learner_id = public.current_learner_id() or public.is_class_teacher(public.learner_class(learner_id)));
drop policy if exists timed_insert_own on public.timed_sessions;
create policy timed_insert_own on public.timed_sessions for insert to authenticated
  with check (learner_id = public.current_learner_id());
-- claim_failures: 정책 없음 = 클라이언트 접근 불가

-- ───────────────────────── 5. 서버 함수 (RPC) ─────────────────────────

-- 학습 코드 정규화: 대문자, 영문·숫자만
create or replace function public.normalize_code(p_code text) returns text
language sql immutable set search_path = '' as $$
  select upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'))
$$;

create or replace function public.hash_code(p_code text) returns text
language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to(public.normalize_code(p_code), 'UTF8')), 'hex')
$$;

-- [학생] 학습 코드로 이 기기를 학습자에 연결한다. 다른 기기에 연결돼 있었다면 이 기기로 옮긴다.
-- 반환: {ok:true,label,class_name} 또는 {ok:false,error:'invalid_code'}. 한 시간에 10번 틀리면 예외(too many attempts).
create or replace function public.claim_learning_code(p_code text) returns json
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_learner public.learners; v_class text; v_fail int;
begin
  if v_uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if public.is_approved_teacher() then raise exception 'teacher accounts cannot claim learning codes'; end if;
  select count(*) into v_fail from public.claim_failures f where f.auth_uid = v_uid and f.at > now() - interval '1 hour';
  if v_fail >= 10 then raise exception 'too many attempts, try again later' using errcode = '54000'; end if;
  -- 틀린 코드는 예외 대신 ok=false로 돌려준다(예외를 던지면 실패 기록까지 되돌려져 횟수 제한이 동작하지 않는다)
  if char_length(public.normalize_code(p_code)) <> 8 then
    insert into public.claim_failures(auth_uid) values (v_uid);
    return json_build_object('ok', false, 'error', 'invalid_code');
  end if;
  select * into v_learner from public.learners l where l.code_hash = public.hash_code(p_code) for update;
  if not found then
    insert into public.claim_failures(auth_uid) values (v_uid);
    return json_build_object('ok', false, 'error', 'invalid_code');
  end if;
  update public.learners set auth_uid = null where auth_uid = v_uid and id <> v_learner.id;
  update public.learners set auth_uid = v_uid, claimed_at = now() where id = v_learner.id;
  select c.name into v_class from public.classes c where c.id = v_learner.class_id;
  return json_build_object('ok', true, 'label', v_learner.label, 'class_name', v_class);
end $$;

-- [학생] 이 기기의 학습 코드 연결 해제
create or replace function public.release_learning_code() returns void
language sql security definer set search_path = '' as $$
  update public.learners set auth_uid = null where auth_uid = auth.uid() and auth.uid() is not null
$$;

-- [학생] 가장 최근의 틀린 시도에 틀린 이유를 적는다
create or replace function public.set_mistake_reason(p_question text, p_reason text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_learner uuid := public.current_learner_id(); v_id bigint;
begin
  if v_learner is null then return false; end if;
  if p_reason not in ('concept','condition','calc','method') then raise exception 'invalid reason'; end if;
  select a.id into v_id from public.attempts a
   where a.learner_id = v_learner and a.question_id = p_question and not a.is_correct
   order by a.submitted_at desc, a.id desc limit 1;
  if v_id is null then return false; end if;
  update public.attempts set mistake_reason = p_reason where id = v_id;
  return true;
end $$;

-- [학생] 내 기록 요약
create or replace function public.my_summary() returns json
language sql stable security definer set search_path = '' as $$
  with me as (select l.id, l.label, c.name as class_name from public.learners l join public.classes c on c.id = l.class_id where l.id = public.current_learner_id()),
       a as (select * from public.attempts where learner_id = (select id from me))
  select case when not exists (select 1 from me) then null else json_build_object(
    'label', (select label from me), 'class_name', (select class_name from me),
    'attempts', (select count(*) from a),
    'questions', (select count(distinct question_id) from a),
    'correct_rate', (select round(100.0 * avg(case when is_correct then 1 else 0 end)) from a),
    'by_unit', (select coalesce(json_object_agg(unit, json_build_object('attempts', n, 'correct', c)), '{}') from (select unit, count(*) n, count(*) filter (where is_correct) c from a group by unit) u),
    'last_at', (select max(submitted_at) from a)) end
$$;

-- [교사] 교사 등록 요청 (승인은 관리자가 한다)
create or replace function public.request_teacher_access(p_name text) returns json
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or public.is_anonymous_user() then raise exception 'email sign-in required' using errcode = '28000'; end if;
  insert into public.teachers(user_id, display_name) values (auth.uid(), left(trim(p_name), 40))
  on conflict (user_id) do update set display_name = excluded.display_name;
  return (select json_build_object('approved', t.approved, 'display_name', t.display_name) from public.teachers t where t.user_id = auth.uid());
end $$;

-- [교사] 학급 만들기
create or replace function public.create_class(p_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if not public.is_approved_teacher() then raise exception 'approved teacher only' using errcode = '42501'; end if;
  insert into public.classes(name, created_by) values (left(trim(p_name), 40), auth.uid()) returning id into v_id;
  insert into public.class_teachers(class_id, teacher_id) values (v_id, auth.uid());
  return v_id;
end $$;

-- [교사] 학습 코드 발급: 원문은 이 응답에서 한 번만 돌려주고, 데이터베이스에는 해시만 남긴다.
-- 코드 형식: 헷갈리는 글자(0,O,1,I,L)를 뺀 8자리. 화면에는 XXXX-XXXX로 보여 준다.
create or replace function public.issue_learning_codes(p_class uuid, p_count int)
returns table(label text, code text)
language plpgsql security definer set search_path = '' as $$
declare v_alpha text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; v_next int; v_code text; v_bytes bytea; i int; j int;
begin
  if not public.is_class_teacher(p_class) then raise exception 'class teacher only' using errcode = '42501'; end if;
  if p_count < 1 or p_count > 40 then raise exception 'count must be 1..40'; end if;
  select coalesce(max(substring(l.label from 2)::int), 0) into v_next from public.learners l where l.class_id = p_class;
  if v_next + p_count > 999 then raise exception 'too many learners in class'; end if;
  for i in 1..p_count loop
    loop
      v_bytes := uuid_send(gen_random_uuid()) || uuid_send(gen_random_uuid());
      v_code := '';
      for j in 0..7 loop
        v_code := v_code || substr(v_alpha, (get_byte(v_bytes, j) % length(v_alpha)) + 1, 1);
      end loop;
      exit when not exists (select 1 from public.learners x where x.code_hash = public.hash_code(v_code));
    end loop;
    v_next := v_next + 1;
    label := 'S' || lpad(v_next::text, 2, '0');
    insert into public.learners(class_id, label, code_hash) values (p_class, label, public.hash_code(v_code));
    code := substr(v_code, 1, 4) || '-' || substr(v_code, 5, 4);
    return next;
  end loop;
end $$;

-- [교사] 학습 코드 다시 발급(분실 시): 같은 표시 번호의 코드를 새로 바꾸고 기존 기기 연결을 끊는다
create or replace function public.reissue_learning_code(p_class uuid, p_label text) returns text
language plpgsql security definer set search_path = '' as $$
declare v_alpha text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; v_code text; v_bytes bytea; j int;
begin
  if not public.is_class_teacher(p_class) then raise exception 'class teacher only' using errcode = '42501'; end if;
  loop
    v_bytes := uuid_send(gen_random_uuid());
    v_code := '';
    for j in 0..7 loop v_code := v_code || substr(v_alpha, (get_byte(v_bytes, j) % length(v_alpha)) + 1, 1); end loop;
    exit when not exists (select 1 from public.learners x where x.code_hash = public.hash_code(v_code));
  end loop;
  update public.learners set code_hash = public.hash_code(v_code), auth_uid = null, claimed_at = null
   where class_id = p_class and label = p_label;
  if not found then raise exception 'no such learner'; end if;
  return substr(v_code, 1, 4) || '-' || substr(v_code, 5, 4);
end $$;

-- [교사] 학급 보고서: 단원별·문항별 정답률, 틀린 이유, 학습자별 요약(표시 번호만)
create or replace function public.class_report(p_class uuid) returns json
language plpgsql stable security definer set search_path = '' as $$
declare v json;
begin
  if not public.is_class_teacher(p_class) then raise exception 'class teacher only' using errcode = '42501'; end if;
  with l as (select * from public.learners where class_id = p_class),
       a as (select a.*, l.label from public.attempts a join l on l.id = a.learner_id),
       t as (select s.*, l.label from public.timed_sessions s join l on l.id = s.learner_id)
  select json_build_object(
    'class', (select json_build_object('id', c.id, 'name', c.name, 'school_year', c.school_year) from public.classes c where c.id = p_class),
    'learners', (select count(*) from l), 'linked', (select count(*) from l where auth_uid is not null),
    'attempts', (select count(*) from a),
    'by_unit', (select coalesce(json_agg(x order by x.unit), '[]') from (
        select unit, count(*) attempts, count(distinct learner_id) learners,
               round(100.0 * avg(case when is_correct then 1 else 0 end)) correct_rate
          from a group by unit) x),
    'by_question', (select coalesce(json_agg(x order by x.correct_rate, x.attempts desc), '[]') from (
        select a.question_id, q.title, q.unit, q.stage, count(*) attempts, count(distinct a.learner_id) learners,
               round(100.0 * avg(case when a.is_correct then 1 else 0 end)) correct_rate,
               mode() within group (order by a.mistake_reason) filter (where a.mistake_reason is not null) top_reason
          from a join public.questions q on q.id = a.question_id group by a.question_id, q.title, q.unit, q.stage) x),
    'reasons', (select coalesce(json_object_agg(mistake_reason, n), '{}') from (
        select mistake_reason, count(*) n from a where mistake_reason is not null group by mistake_reason) x),
    'by_learner', (select coalesce(json_agg(x order by x.label), '[]') from (
        select l.label, l.auth_uid is not null as linked, count(a.id) attempts,
               round(100.0 * avg(case when a.is_correct then 1 else 0 end)) correct_rate,
               count(a.id) filter (where not a.is_correct) wrong, max(a.submitted_at) last_at,
               (select round(avg(t.score)) from t where t.learner_id = l.id) timed_avg
          from l left join public.attempts a on a.learner_id = l.id group by l.id, l.label, l.auth_uid) x)
  ) into v;
  return v;
end $$;

-- 함수 실행 권한: 기본(public)을 막고 필요한 역할에만 연다
revoke execute on all functions in schema public from public, anon;
grant execute on function public.claim_learning_code(text), public.release_learning_code(),
  public.set_mistake_reason(text, text), public.my_summary(), public.request_teacher_access(text),
  public.create_class(text), public.issue_learning_codes(uuid, int), public.reissue_learning_code(uuid, text),
  public.class_report(uuid), public.current_learner_id(), public.is_approved_teacher(), public.is_class_teacher(uuid),
  public.learner_class(uuid), public.is_anonymous_user(), public.normalize_code(text), public.hash_code(text)
  to authenticated;
