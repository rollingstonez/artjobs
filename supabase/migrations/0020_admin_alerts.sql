-- 운영자 즉시 알림(사이트 안 🔔). 기관이 인증 서류를 내거나 공고를 게시하면 운영자 계정 모두에게 알림을 남긴다.
-- 메일은 앱에서 따로 보낸다(src/lib/email/adminAlert.ts). DB 에서 남기므로 메일 설정이 없어도 알림은 남는다.
--
-- 실행: Supabase SQL Editor 에서 이 파일 전체를 Run. 여러 번 실행해도 안전.

create or replace function notify_admins(p_title text, p_body text, p_link text, p_actor uuid) returns void
language sql security definer set search_path = public as $$
  insert into notifications (user_id, kind, title, body, link_url)
    select id, 'admin', p_title, p_body, p_link from profiles
     where is_admin and status = 'active' and id is distinct from p_actor
$$;
-- 트리거에서만 부른다. 누구나 운영자에게 알림을 꽂지 못하게 막는다.
revoke all on function notify_admins(text, text, text, uuid) from public, anon, authenticated;

-- 인증 서류를 처음 냈거나, 다시 냈을 때
create or replace function on_org_verification_submitted() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'submitted' and (tg_op = 'INSERT' or old.status is distinct from 'submitted' or old.doc_path is distinct from new.doc_path) then
    perform notify_admins(
      '기관 인증 요청',
      coalesce((select org_name from org_profiles where user_id = new.user_id), '기관') || ' 이(가) 인증 서류를 냈습니다.',
      '/admin/orgs?show=pending', new.user_id);
  end if;
  return new;
end $$;
drop trigger if exists trg_admin_alert_verification on org_verifications;
create trigger trg_admin_alert_verification after insert or update on org_verifications
  for each row execute function on_org_verification_submitted();

-- 공고를 게시했을 때(임시저장에서 게시로 바꾼 경우 포함)
create or replace function on_org_posting_published() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'open' and new.deleted_at is null and (tg_op = 'INSERT' or old.status = 'draft') then
    perform notify_admins(
      '새 기관 공고',
      coalesce(new.organization, '기관') || ' · ' || new.title,
      '/admin/postings', new.org_user_id);
  end if;
  return new;
end $$;
drop trigger if exists trg_admin_alert_posting on org_postings;
create trigger trg_admin_alert_posting after insert or update on org_postings
  for each row execute function on_org_posting_published();
