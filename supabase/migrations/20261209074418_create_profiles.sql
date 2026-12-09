-- 로그인한 사용자마다 하나씩 생기는 프로필.
-- Supabase 공식 User Management 패턴: auth.users와 1:1, 사용자를 지우면 프로필도 함께 지워진다.
create table public.profiles (
  id uuid not null primary key references auth.users (id) on delete cascade,
  -- 가입할 때 Auth 사용자의 이메일을 한 번만 복사한다. 이메일 변경 경로가 없으므로 이후 동기화하지 않는다.
  email text not null,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 노출 스키마(public)의 테이블이므로 RLS를 켠다
alter table public.profiles enable row level security;

-- 본인 프로필만 읽을 수 있다
create policy "profiles_select_own"
on public.profiles for select
to authenticated
using ((select auth.uid()) = id);

-- 본인 프로필만 고칠 수 있고, id를 다른 사용자로 바꿀 수 없다
create policy "profiles_update_own"
on public.profiles for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

-- Data API 권한은 필요한 만큼만 준다.
-- 로그아웃 사용자(anon)는 접근하지 못하고, 로그인 사용자는 읽기와 display_name 수정만 할 수 있다.
-- 행 생성은 아래 트리거가, 삭제는 auth.users의 cascade가 맡는다.
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (display_name) on table public.profiles to authenticated;

-- 새 Auth 사용자가 생기면 프로필을 만든다.
-- RLS를 넘어 insert해야 하므로 security definer로 두고, search_path를 비워 이름 가로채기를 막는다.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

-- 트리거 전용 함수이므로 누구도 직접 호출하지 못하게 한다
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- 프로필을 고칠 때마다 DB가 updated_at을 앞으로 옮기고, created_at은 처음 값으로 고정한다
create function public.handle_profile_updated()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  new.created_at := old.created_at;
  return new;
end;
$$;

revoke execute on function public.handle_profile_updated() from public, anon, authenticated;

create trigger on_profile_updated
before update on public.profiles
for each row execute function public.handle_profile_updated();
