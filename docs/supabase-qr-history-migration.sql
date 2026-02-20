-- QR Generator: 히스토리 저장을 위한 테이블 및 RLS
-- Supabase Dashboard → SQL Editor에서 이 스크립트를 실행하세요.

-- 1) 테이블 생성 (Tech Spec: qr_history)
create table if not exists public.qr_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  qr_type text not null check (qr_type in ('url', 'text', 'wifi')),
  payload text not null,
  options jsonb not null default '{}',
  created_at timestamptz not null default now()
);

comment on table public.qr_history is 'QR 생성 히스토리 (회원별)';
comment on column public.qr_history.options is 'bgColor, fgColor, logoPath, logoScale, wifiPasswordRequired';

-- 2) RLS 활성화 (다른 회원 데이터 조회 불가)
alter table public.qr_history enable row level security;

-- 3) 기존 정책 제거 후 재생성 (재실행 시 오류 방지)
drop policy if exists "Users can read own qr_history" on public.qr_history;
drop policy if exists "Users can insert own qr_history" on public.qr_history;
drop policy if exists "Users can update own qr_history" on public.qr_history;
drop policy if exists "Users can delete own qr_history" on public.qr_history;

create policy "Users can read own qr_history"
  on public.qr_history for select
  using (auth.uid() = user_id);

create policy "Users can insert own qr_history"
  on public.qr_history for insert
  with check (auth.uid() = user_id);

create policy "Users can update own qr_history"
  on public.qr_history for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own qr_history"
  on public.qr_history for delete
  using (auth.uid() = user_id);

-- 7) 인덱스 (회원별 목록 조회)
create index if not exists qr_history_user_id_created_at_idx
  on public.qr_history (user_id, created_at desc);
