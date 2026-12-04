-- 교사 관리 기능 (2026-12-05 사용자 요청): 학급 이름 고치기, 잘못 발급한 학습 코드 삭제, 잘못 만든 학급 삭제
-- 모두 SECURITY DEFINER 함수로, 그 학급의 담당 교사(승인됨)인지 데이터베이스가 직접 확인한다.

-- [교사] 학급 이름 고치기
create or replace function public.rename_class(p_class uuid, p_name text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_class_teacher(p_class) then raise exception 'class teacher only' using errcode = '42501'; end if;
  if char_length(trim(coalesce(p_name, ''))) = 0 then raise exception 'name required'; end if;
  update public.classes set name = left(trim(p_name), 40) where id = p_class;
end $$;

-- [교사] 학습 코드(표시 번호) 삭제: 그 번호로 저장된 풀이 기록도 함께 지워진다(on delete cascade).
-- 다음 발급은 남은 번호 중 가장 큰 번호 다음부터 매긴다(기록이 함께 지워지므로 번호가 다시 쓰여도 섞이지 않는다).
create or replace function public.delete_learning_code(p_class uuid, p_label text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_class_teacher(p_class) then raise exception 'class teacher only' using errcode = '42501'; end if;
  delete from public.learners where class_id = p_class and label = p_label;
  if not found then raise exception 'no such learner'; end if;
end $$;

-- [교사] 학급 삭제: 학급의 학습 코드와 풀이 기록이 모두 지워진다. 담당 교사만 할 수 있다.
create or replace function public.delete_class(p_class uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_class_teacher(p_class) then raise exception 'class teacher only' using errcode = '42501'; end if;
  delete from public.classes where id = p_class;
end $$;

revoke execute on function public.rename_class(uuid, text), public.delete_learning_code(uuid, text), public.delete_class(uuid) from public, anon;
grant execute on function public.rename_class(uuid, text), public.delete_learning_code(uuid, text), public.delete_class(uuid) to authenticated;
