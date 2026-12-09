-- 로그인한 사용자가 "내 글에 저장"으로 남긴 변환 결과의 스냅숏.
-- 원본 주소마다 사용자당 하나만 두고, 다시 저장하면 내용과 저장 시각을 최신으로 바꾼다.
create table public.saved_articles (
  id uuid not null primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  url text not null,
  title text not null,
  site text not null,
  favicon text not null,
  author text not null,
  published text not null,
  markdown text not null,
  word_count integer not null,
  saved_at timestamptz not null default now(),
  unique (user_id, url)
);

-- 목록은 사용자별로 최근에 저장한 순서로 읽는다
create index saved_articles_user_saved_at_idx on public.saved_articles (user_id, saved_at desc);

-- 노출 스키마(public)의 테이블이므로 RLS를 켠다
alter table public.saved_articles enable row level security;

create policy "saved_articles_select_own"
on public.saved_articles for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "saved_articles_insert_own"
on public.saved_articles for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "saved_articles_update_own"
on public.saved_articles for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "saved_articles_delete_own"
on public.saved_articles for delete
to authenticated
using ((select auth.uid()) = user_id);

-- 로그아웃 사용자(anon)는 접근하지 못하고, 로그인 사용자는 본인 행만 다룬다(RLS)
revoke all on table public.saved_articles from anon, authenticated;
grant select, insert, update, delete on table public.saved_articles to authenticated;
