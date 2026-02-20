# Netlify 배포 절차

이 프로젝트는 GitHub 저장소를 Netlify에 연동해 자동 배포됩니다. `netlify.toml`과 `public/_redirects`가 이미 설정되어 있습니다.

---

## 1. Netlify 가입 및 로그인

1. [Netlify](https://www.netlify.com/) 접속 후 **Sign up** 또는 **Log in**
2. **Sign up with GitHub** 또는 **Log in with GitHub** 선택 (GitHub 저장소 연동에 유리)

---

## 2. 새 사이트 추가 (GitHub 연동)

1. Netlify 대시보드에서 **Add new site** → **Import an existing project**
2. **Deploy with GitHub** 선택
3. GitHub 권한 요청 시 **Authorize Netlify** 승인
4. **Connect to Git provider**에서 **bkseo1984-ctrl** (또는 사용 중인 계정) 선택
5. 저장소 목록에서 **qr-generater** 선택 후 **Import** (또는 **Next**)

---

## 3. 빌드 설정 확인

`netlify.toml`이 있으면 대부분 자동으로 채워집니다. 아래와 같은지 확인하세요.

| 항목 | 값 |
|------|-----|
| **Build command** | `pnpm build` |
| **Publish directory** | `dist` |
| **Base directory** | (비워둠) |

- Node 버전: Netlify 기본(Node 18/20)으로 동작. 필요 시 **Environment variables**에 `NODE_VERSION=20` 추가
- pnpm: 이 프로젝트에는 `pnpm-lock.yaml`이 있어 Netlify가 자동으로 pnpm을 사용하는 경우가 많습니다. 빌드 시 "pnpm not found"가 나오면 **Build command**를 `npm install -g pnpm && pnpm install && pnpm build`로 설정하세요.

---

## 4. 환경 변수 설정 (필수)

Supabase를 쓰므로 배포 환경에도 동일한 값을 넣어야 합니다.

1. **Site configuration** → **Environment variables** → **Add a variable** (또는 **Add environment variables**)
2. 아래 변수 추가 (로컬 `.env`와 동일한 값 사용)

| 이름 | 값 | 비고 |
|------|-----|------|
| `VITE_SUPABASE_URL` | `https://<프로젝트-ref>.supabase.co` | Supabase 프로젝트 URL |
| `VITE_SUPABASE_ANON_KEY` | anon key | Supabase Dashboard → Settings → API |

- **Scopes**: **All scopes** (Production, Deploy preview 등 모두 적용) 또는 **Production**만 필요하면 Production만 선택
- **Sensitive**: 체크 권장 (값이 로그에 노출되지 않음)

참고: [Supabase 설정 가이드](./supabase-auth-setup.md), [Storage 설정](./supabase-storage-setup.md)

---

## 5. 배포 실행

1. **Deploy site** (또는 **Deploy qr-generater**) 클릭
2. 빌드 로그에서 `pnpm build` 및 `vite build` 성공 여부 확인
3. **Site is live** 메시지와 배포 URL 확인 (예: `https://random-name-12345.netlify.app`)

---

## 6. SPA 라우팅 동작 확인

- `netlify.toml`의 `[[redirects]]`와 `public/_redirects`에 `/* → /index.html 200`이 설정되어 있어, 새로고침·직접 URL 접근 시에도 React Router가 정상 동작합니다.
- 로그인, 히스토리, 에디터 등 주요 경로로 이동·새로고침해 보며 확인하세요.

---

## 7. (선택) 커스텀 도메인

1. **Domain management** → **Add custom domain** 또는 **Add a domain**
2. 도메인 입력 후 Netlify 안내에 따라 DNS 설정 (A/CNAME 레코드)
3. HTTPS는 Netlify에서 자동 발급

---

## 8. 이후 배포 흐름

- **자동 배포**: `main` 브랜치에 `git push`하면 Netlify가 자동으로 빌드 후 배포
- **Deploy preview**: PR 생성 시 미리보기 URL이 생성됨 (Netlify 기본 동작)
- 수동 배포: **Deploys** 탭 → **Trigger deploy** → **Deploy site**

---

## 요약 체크리스트

- [ ] Netlify 가입 및 GitHub 로그인
- [ ] **Import**로 **qr-generater** 저장소 연결
- [ ] Build command: `pnpm build`, Publish directory: `dist` 확인
- [ ] `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` 환경 변수 설정
- [ ] 첫 배포 실행 후 사이트 URL 확인
- [ ] 로그인/히스토리/에디터 등 SPA 라우팅 동작 확인

문제가 있으면 Netlify **Deploys** 탭의 빌드 로그를 확인하세요.
