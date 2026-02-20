# Supabase MCP로 qr_history 생성

Supabase MCP가 연결된 상태에서 아래처럼 요청하면 테이블과 RLS를 생성할 수 있습니다.

## 1. MCP 연결 확인

- **Cursor** → Settings → **Tools & MCP** 에서 `supabase` 서버가 추가되어 있는지 확인
- URL: `https://mcp.supabase.com/mcp?project_ref=bgghtfnwkqozuhrnmcyb`
- 연결 후 Cursor에서 로그인/권한 허용이 필요할 수 있음

## 2. MCP로 실행할 SQL (한 번에 실행)

채팅에서 다음과 같이 요청하세요:

```
Supabase MCP execute_sql 로 아래 SQL 실행해줘:

-- 테이블 생성
create table if not exists public.qr_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  qr_type text not null check (qr_type in ('url', 'text', 'wifi')),
  payload text not null,
  options jsonb not null default '{}',
  created_at timestamptz not null default now()
);

comment on table public.qr_history is 'QR 생성 히스토리 (회원별)';
alter table public.qr_history enable row level security;

-- 기존 정책 제거
drop policy if exists "Users can read own qr_history" on public.qr_history;
drop policy if exists "Users can insert own qr_history" on public.qr_history;
drop policy if exists "Users can update own qr_history" on public.qr_history;
drop policy if exists "Users can delete own qr_history" on public.qr_history;

-- RLS 정책 생성
create policy "Users can read own qr_history" on public.qr_history for select using (auth.uid() = user_id);
create policy "Users can insert own qr_history" on public.qr_history for insert with check (auth.uid() = user_id);
create policy "Users can update own qr_history" on public.qr_history for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can delete own qr_history" on public.qr_history for delete using (auth.uid() = user_id);

-- 인덱스
create index if not exists qr_history_user_id_created_at_idx on public.qr_history (user_id, created_at desc);
```

또는 **"Supabase MCP로 docs/supabase-qr-history-migration.sql 내용 실행해서 qr_history 테이블 생성해줘"** 라고만 해도 됩니다.

## 3. MCP 없이 실행하려면

Supabase Dashboard → **SQL Editor** → [docs/supabase-qr-history-migration.sql](./supabase-qr-history-migration.sql) 파일 내용 붙여넣기 → **Run**
