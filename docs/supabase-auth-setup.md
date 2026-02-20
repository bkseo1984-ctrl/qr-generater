# Supabase 인증 메일 설정 가이드

회원가입 후 **이메일 인증**이 동작하려면 Supabase 대시보드에서 아래 설정이 필요합니다.

## 1. 이메일 인증(Confirm email) 켜기

1. [Supabase Dashboard](https://supabase.com/dashboard) → 프로젝트 선택
2. **Authentication** → **Providers** → **Email**
3. **Confirm email** 옵션을 **ON**으로 설정  
   - OFF면 가입 시 바로 로그인되고 인증 메일이 발송되지 않습니다.

## 2. URL 설정 (리다이렉트)

1. **Authentication** → **URL Configuration**
2. **Site URL**
   - 로컬 개발: `http://localhost:5173`
   - 배포: `https://your-domain.com`
3. **Redirect URLs**에 다음 주소를 **추가**
   - 로컬: `http://localhost:5173/auth/confirm`
   - 배포: `https://your-domain.com/auth/confirm`  
   - 인증 메일 링크 클릭 후 이동할 URL이므로 반드시 등록해야 합니다.

## 3. 인증 메일이 안 올 때

- **스팸/프로모션** 메일함 확인
- Supabase 기본 메일 발송은 **제한적**이라, 테스트용 이메일이나 일부 메일에서는 지연/미수신될 수 있음
- **Authentication** → **Logs**에서 해당 가입 시도에 에러가 있는지 확인
- 운영 환경에서는 **Custom SMTP**(Authentication → Email Templates / SMTP 설정) 사용을 권장

## 4. 요약 체크리스트

- [ ] **Confirm email** ON (Authentication → Providers → Email)
- [ ] **Site URL** 설정 (URL Configuration)
- [ ] **Redirect URLs**에 `.../auth/confirm` 추가
- [ ] `.env.local`에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` 또는 `VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY` 설정
