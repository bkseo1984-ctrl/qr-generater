# 회원가입·로그인 절차

이 문서는 앱에서의 **회원가입**과 **로그인** 절차 및 Supabase·MCP 설정을 정리한 것입니다.

## 1. 환경 변수 (.env.local)

프로젝트 루트에 `.env.local`을 만들고 아래 중 하나 형태로 설정합니다.

```env
VITE_SUPABASE_URL=https://bgghtfnwkqozuhrnmcyb.supabase.co
# anon key — 아래 둘 중 하나만 사용
VITE_SUPABASE_ANON_KEY=eyJ...
# 또는 Publishable key (Supabase 대시보드 발급)
VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY=sb_publishable_...
```

- `VITE_SUPABASE_ANON_KEY`와 `VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY` 둘 다 있으면 `VITE_SUPABASE_ANON_KEY`를 사용합니다.
- 예시는 [.env.example](../.env.example)을 참고하세요.

## 2. 회원가입 절차

1. **회원가입 페이지**: 네비게이션에서 **회원가입** 클릭 → `/signup` 이동  
2. **입력**: 이메일, 비밀번호 입력 후 **제출**  
3. **결과**
   - **이미 가입된 이메일**: 로그인 페이지(`/login`)로 이동, "이미 가입된 이메일입니다" 안내  
   - **신규 가입 + 이메일 인증 사용 시**: "이메일 인증 후 로그인해주세요" 메시지 + 로그인 링크  
   - **신규 가입 + 인증 미사용 시**: 바로 로그인된 상태로 홈(`/`) 이동  
4. **이메일 인증 사용 시**: 받은 메일의 **인증 링크** 클릭 → `/auth/confirm`으로 이동 → 세션 복원 후 홈 또는 로그인 페이지로 리다이렉트  
5. 인증 메일이 오지 않을 때는 [Supabase 인증 설정 가이드](./supabase-auth-setup.md)를 참고하세요.

## 3. 로그인 절차

1. **로그인 페이지**: 네비게이션에서 **로그인** 클릭 또는 `/login` 직접 이동  
2. **입력**: 이메일, 비밀번호 입력 후 **제출**  
3. **성공 시**: `returnTo` 쿼리가 있으면 해당 경로로, 없으면 홈(`/`)으로 이동  
4. **실패 시**: "로그인 실패" 등 에러 메시지 표시 (Supabase 에러 메시지 반영)  
5. **보호된 페이지**: 비로그인 상태에서 `/history` 접근 시 `/login?returnTo=/history`로 리다이렉트되며, 로그인 성공 후 `/history`로 돌아갑니다.

## 4. 비밀번호 재설정

- **경로**: `/reset-password`  
- 이메일 입력 후 제출하면 Supabase에서 비밀번호 재설정 메일을 보냅니다.  
- 메일 안의 링크로 이동해 새 비밀번호를 설정한 뒤 로그인하면 됩니다.

## 5. 히스토리 저장 (회원 전용)

로그인한 회원이 QR을 생성한 뒤 **히스토리에 저장** 버튼을 누르면 Supabase `qr_history` 테이블에 저장됩니다.

- **Supabase에 테이블이 없는 경우**: 저장이 실패합니다. [supabase-qr-history-migration.sql](./supabase-qr-history-migration.sql)을 Supabase Dashboard → **SQL Editor**에서 실행해 `qr_history` 테이블과 RLS 정책을 생성하세요.
- **QR 이미지·로고 저장**: 히스토리 저장 시 QR PNG와 로고가 Storage에 올라갑니다. 버킷 `qr-logos`, `qr-images` 생성 및 RLS 설정이 필요합니다. → [Supabase Storage 설정 가이드](./supabase-storage-setup.md)
- 저장 성공 시 "히스토리에 저장되었습니다." 메시지가 표시됩니다. **히스토리** 메뉴에서 저장된 항목(썸네일 포함)을 조회·재사용할 수 있습니다.

## 6. Supabase MCP (Cursor 연동)

[Supabase MCP 문서](https://supabase.com/docs/guides/getting-started/mcp)에 따라 Cursor에서 Supabase 프로젝트에 연결할 수 있습니다.

### 6.1 MCP 서버 URL (프로젝트 고정)

이 프로젝트용 Supabase MCP URL은 아래와 같습니다.

```
https://mcp.supabase.com/mcp?project_ref=bgghtfnwkqozuhrnmcyb
```

### 6.2 Cursor 설정

1. **설정 열기**: Cursor → **Settings** → **Cursor Settings** → **Tools & MCP**  
2. **MCP 설정**: `.cursor/mcp.json`에 다음이 있으면 됩니다.

```json
{
  "mcpServers": {
    "supabase": {
      "url": "https://mcp.supabase.com/mcp?project_ref=bgghtfnwkqozuhrnmcyb"
    }
  }
}
```

3. **연결·로그인**: MCP를 추가/저장하면 Cursor가 Supabase 로그인을 요청할 수 있습니다. 브라우저에서 로그인해 조직/프로젝트 접근을 허용합니다.  
4. **확인**: 연결 후 "What tables are there in the database? Use MCP tools."처럼 질의해 DB/테이블 조회가 되는지 확인할 수 있습니다.

### 6.3 MCP로 할 수 있는 것 (요약)

- **Database**: 테이블 목록, SQL 실행, 마이그레이션 등  
- **Development**: 프로젝트 URL, publishable key 조회, TypeScript 타입 생성  
- **Docs**: Supabase 문서 검색  

프로젝트 범위(`project_ref`)를 지정했기 때문에, 해당 Supabase 프로젝트 리소스만 MCP로 접근됩니다.
