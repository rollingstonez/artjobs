-- 기관 직접 공고 조회수. view_count 칸(0004)은 있었지만 올리는 곳이 없어 늘 0 이었다.
-- 비로그인 방문도 세야 하므로 함수로 올린다(+1 만 한다). 올린 기관 본인과 운영자의 방문은 세지 않는다.
-- 숫자는 올린 기관(내 공고)과 운영자 관리자에서 보인다. 공개 공고 화면에는 없다. src/components/ViewCounter.tsx 가 부른다.
create or replace function bump_posting_view(p_id uuid) returns void
language sql security definer set search_path = public as $$
  update org_postings set view_count = view_count + 1
   where id = p_id and status = 'open' and deleted_at is null
     and org_user_id is distinct from auth.uid()
     and not is_admin()
$$;
revoke all on function bump_posting_view(uuid) from public;
grant execute on function bump_posting_view(uuid) to anon, authenticated;
