# QR Generator - Technical Specification

## Source Tree Structure

(초안) 단일 React(Vite) 앱 구조를 기준으로 한다.

```
.
├─ docs/
│  ├─ prd/
│  │  └─ qr-generator-prd.md
│  └─ tech-spec/
│     └─ qr-generator-tech-spec.md
├─ public/
│  └─ _redirects                # Netlify SPA 라우팅
├─ src/
│  ├─ app/
│  │  ├─ App.tsx
│  │  ├─ router.tsx             # React Router 라우트 정의/가드
│  │  └─ providers/
│  │     ├─ SupabaseProvider.tsx
│  │     └─ I18nProvider.tsx
│  ├─ pages/
│  │  ├─ EditorPage.tsx         # QR 생성/커스터마이징
│  │  ├─ HistoryPage.tsx        # 회원 전용 히스토리
│  │  └─ Auth/
│  │     ├─ LoginPage.tsx
│  │     ├─ SignupPage.tsx
│  │     └─ ResetPasswordPage.tsx
│  ├─ components/
│  │  ├─ ui/                    # shadcn/ui 컴포넌트
│  │  ├─ Navigation/
│  │  │  ├─ ResponsiveNav.tsx    # 기기 환경별 메뉴 전환
│  │  │  └─ LanguageSelector.tsx
│  │  ├─ QREditor/
│  │  │  ├─ QrPreview.tsx
│  │  │  ├─ QrDownloadButton.tsx
│  │  │  ├─ QrTypeTabs.tsx
│  │  │  ├─ UrlTextForm.tsx
│  │  │  ├─ WifiForm.tsx
│  │  │  └─ LogoUploader.tsx
│  ├─ features/
│  │  ├─ qr/
│  │  │  ├─ qrEncode.ts          # URL/TEXT/WIFI payload 생성
│  │  │  ├─ qrRender.ts          # 라이브러리 래핑(색/로고/다운로드)
│  │  │  └─ qrTypes.ts
│  │  ├─ auth/
│  │  │  ├─ useAuth.ts
│  │  │  └─ authGuards.ts
│  │  ├─ history/
│  │  │  ├─ historyApi.ts        # Supabase 쿼리
│  │  │  └─ historyTypes.ts
│  │  └─ i18n/
│  │     ├─ i18n.ts
│  │     └─ locales/
│  │        ├─ ko.json
│  │        └─ en.json
│  ├─ lib/
│  │  ├─ supabaseClient.ts
│  │  └─ env.ts
│  ├─ styles/
│  │  └─ globals.css
│  └─ main.tsx
├─ index.html
├─ netlify.toml                  # (대안) _redirects 대신 사용 가능
├─ tailwind.config.ts
├─ postcss.config.js
├─ components.json               # shadcn/ui 설정(초안)
├─ tsconfig.json
├─ tsconfig.node.json
├─ vite.config.ts
├─ vitest.config.ts
├─ package.json
└─ pnpm-lock.yaml
```

---

## Technical Approach

- **SPA**: React Router 기반으로 라우팅을 구성하고, Netlify에서 직접 URL 접근 시에도 정상 동작하도록 SPA 리디렉션을 적용한다(`public/_redirects` 또는 `netlify.toml` 중 1개 채택).\n
- **QR 생성**: 브라우저에서 QR을 생성/렌더링한다.\n
  - URL/TEXT는 입력 값을 그대로 payload로 사용한다.\n
  - **WiFi QR**은 표준 문자열 포맷을 생성한다.\n
    - (초안) 포맷: `WIFI:T:<auth>;S:<ssid>;P:<password>;H:<hidden>;;`\n
    - `auth`: `WPA`/`WEP`/`nopass` (UI에서는 WPA/WPA2/WPA3를 단일 WPA로 매핑)\n
- **커스터마이징/다운로드**: 색상(배경/모듈), 중앙 이미지(로고)와 크기 조절을 지원한다. QR 렌더링과 다운로드(PNG 우선)는 QR 라이브러리(예: `qr-code-styling`)로 처리하고, 앱에서는 옵션/제약/미리보기 상태 관리에 집중한다.\n
- **회원/히스토리**: Supabase Auth + Postgres 테이블 + RLS로 구현한다.\n
  - 비회원은 생성/다운로드만 가능.\n
  - 회원은 히스토리 저장/조회/재생성/재다운로드 가능.\n
- **이미지 제한(무료 플랜 최적화)**: 업로드 시점에 클라이언트에서 포맷/용량/해상도를 검증하고(필요 시 리사이즈/압축), Storage에는 제한된 크기의 로고만 저장한다.\n
- **다국어(i18n)**: 언어 선택값을 로컬 저장소에 보관하고, 브라우저 언어를 기본값으로 사용한다. 번역 누락 시 기본 언어로 폴백한다.\n
- **반응형 메뉴**: 화면 크기 기준으로 내비게이션을 전환(모바일/데스크톱)하고 핵심 액션 접근성을 보장한다.\n

---

## Implementation Stack

- **Frontend**: React + Vite, **TypeScript (필수)**\n
- **Routing**: React Router\n
- **State**: React state + 최소한의 유틸(필요 시)\n
- **QR 렌더링**: (초안) `qr-code-styling` 또는 동급 라이브러리\n
- **i18n**: (초안) `i18next` + `react-i18next` 또는 경량 키-값 딕셔너리(초기에는 단순성 우선)\n
- **UI**: shadcn/ui 컴포넌트 기반(초안: Tailwind CSS + Radix UI)\n
- **Backend/BaaS**: Supabase (Auth, Postgres, Storage)\n
- **Testing**: Vitest (+ React Testing Library 권장)\n
- **Deployment**: Netlify\n
- **Package manager**: pnpm\n

---

## Technical Details

### 1) 데이터 모델(Supabase Postgres)

(초안) 테이블: `qr_history`

- `id` (uuid, pk, default gen_random_uuid())\n
- `user_id` (uuid, not null) — `auth.uid()`와 연결\n
- `qr_type` (text, not null) — `url | text | wifi`\n
- `payload` (text, not null) — URL/TEXT/WIFI 인코딩 결과 문자열\n
- `options` (jsonb, not null)\n
  - `bgColor`, `fgColor`\n
  - `logoPath` (string | null) — Storage 경로\n
  - `logoScale` (number | null)\n
  - (초안) `downloadScale` 등\n
- `created_at` (timestamptz, default now())\n

WiFi 입력값에 대한 저장 정책:\n
- **권장**: `payload`에 비밀번호가 포함될 수 있어 민감 정보가 된다. 히스토리 재사용 요구와 충돌할 수 있으므로 (초안) 다음 중 1개를 선택해 구현 시 확정한다.\n
  - A) WiFi 비밀번호는 **히스토리에 저장하지 않음**: 히스토리 재열람 시 비밀번호 재입력 요구\n
  - B) 저장 허용(옵트인): “비밀번호 포함 저장” 토글 제공 + 저장 시 경고 문구 표시\n

### 2) RLS(Row Level Security)

목표: **다른 회원의 히스토리 조회 불가(NFR002)**를 DB 레벨에서 강제한다.\n

(초안) 정책\n
- `qr_history`에 RLS 활성화\n
- SELECT/INSERT/UPDATE/DELETE 모두 `user_id = auth.uid()` 조건\n

예시(개념)\n
- SELECT: `using (user_id = auth.uid())`\n
- INSERT: `with check (user_id = auth.uid())`\n

### 3) Storage(로고 이미지)

버킷: (초안) `qr-logos` (private)\n
- 파일 경로 예: `user/{userId}/{historyId}.webp`\n
- 접근 방식: signed URL(다운로드/미리보기 시점에 발급) 또는 서버 규칙에 따른 제한적 공개\n

제한 정책(NFR001)\n
- 클라이언트 업로드 전 검증: 허용 포맷, 최대 용량, 최대 해상도\n
- (초안) 업로드 전 리사이즈/압축 후 저장(512x512 이하)\n

### 4) QR 렌더링/다운로드

- 렌더링: 캔버스 또는 SVG 기반 미리보기(라이브러리 제공 방식에 맞춤)\n
- 다운로드: PNG 우선, (초안) 1x/2x 스케일\n
- 로고 삽입: 가운데 정렬, 사용자 슬라이더로 스케일 조절\n
- 대비 경고: (초안) fg/bg 대비가 낮을 경우 경고 표시(스캔 품질 위험)\n

### 5) i18n

- 번역 키 관리: `src/features/i18n/locales/*.json`\n
- 저장: localStorage(언어 코드)\n
- 초기값: `navigator.language` 기반 매핑(예: `ko`/`en`)\n
- 폴백: 기본 언어(초안: `ko`)로 표시\n

### 6) 반응형 내비게이션

- 브레이크포인트(초안): 768px\n
  - 모바일: 햄버거/하단 탭 + 핵심 액션(다운로드/로그인) 노출\n
  - 데스크톱: 상단 또는 사이드 내비게이션\n
- 접근성: 터치 타겟(초안: 44px), 키보드 네비게이션\n

### 7) 인증/라우트 가드

- Supabase Auth 세션을 앱 전역에서 관리\n
- 보호 라우트: `/history` 등\n
  - 미인증 시 `/login`으로 이동 + 돌아가기(returnTo) 지원(초안)\n

---

## Development Setup

### 로컬 개발

(초안) 프론트엔드만 먼저 개발 후 Supabase 프로젝트 연결.\n

- **사전 요구사항(필수) 체크**\n
  - Node.js LTS 설치(초안: Node 20+)\n
  - pnpm 설치\n
  - Git 설치\n
  - Supabase 계정 및 프로젝트(Dev) 생성\n
- **개발 환경 원칙**\n
  - 본 프로젝트는 **TypeScript를 필수**로 사용하며, (초안) `tsconfig.json`에서 `strict: true`를 유지한다.\n
- (초안) Tailwind CSS 설정 후 shadcn/ui 초기화 및 필요한 컴포넌트 추가\n

필수 의존성(초안, 구현 시 `package.json`에서 확인/고정)\n
- Runtime: `react`, `react-dom`, `react-router-dom`, `@supabase/supabase-js`\n
- UI: `tailwindcss`, `postcss`, `autoprefixer`, shadcn/ui가 요구하는 유틸/의존성(예: `clsx`, `tailwind-merge`, `class-variance-authority` 등)\n
- Test: `vitest` (+ 컴포넌트 테스트를 위한 React Testing Library 권장)\n

환경 구성 절차(초안)\n
1. 레포 클론 후 의존성 설치\n
   - `pnpm install`\n
2. shadcn/ui 초기화 및 컴포넌트 추가(필요한 경우)\n
   - `pnpm dlx shadcn@latest init`\n
   - `pnpm dlx shadcn@latest add button input tabs select textarea slider sheet dropdown-menu dialog toast`\n
3. 환경 변수 설정(로컬)\n
   - 로컬 실행 시 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`를 주입한다(초안: `.env.local` 사용).\n
4. Supabase 프로젝트 설정(Dev)\n
   - Auth: 이메일/비밀번호 활성화\n
   - DB: `qr_history` 테이블 생성\n
   - RLS: `qr_history`에 RLS 활성화 및 `user_id = auth.uid()` 정책 적용\n
   - Storage: 로고 버킷(private) 생성 및 접근 정책 적용(서명 URL 등)\n
5. 개발 서버/테스트 실행\n
   - `pnpm dev`\n
   - `pnpm test` (초안: 개발 중에는 `pnpm test --watch` 권장)\n
   - `pnpm build`\n

로컬 도구 버전 확인(초안)\n
- `node -v`, `pnpm -v`, `git --version`\n

UI 초기화(초안)\n
- 위 환경 구성 절차의 2번(shadcn/ui 초기화 및 컴포넌트 추가)을 따른다.\n

### 환경 변수

Netlify/로컬에서 동일하게 사용\n

- `VITE_SUPABASE_URL`\n
- `VITE_SUPABASE_ANON_KEY`\n

### SPA Redirect

둘 중 하나를 선택\n
- `public/_redirects`: `/* /index.html 200`\n
- 또는 `netlify.toml`에 동일 규칙\n

---

## Implementation Guide

### 0) UI(shadcn/ui) 적용 원칙

- 앱의 기본 UI는 shadcn/ui 컴포넌트(버튼/인풋/탭/다이얼로그/토스트/폼 등)를 사용해 일관된 UX를 만든다.\n
- 커스텀 컴포넌트는 가능하면 shadcn/ui를 조합해 구성하고, 스타일은 Tailwind 유틸로 제한한다.\n
- 반응형 메뉴는 shadcn/ui의 `Sheet`/`DropdownMenu`/`Tabs` 등을 활용해 모바일/데스크톱을 자연스럽게 전환한다.\n
- (초안) 로그인/회원가입 폼은 shadcn/ui의 `Form` 패턴(또는 일관된 폼 컴포넌트 조합)으로 검증/오류 메시지를 표준화한다.\n

### 1) QR 에디터(MVP)

- QR 타입 탭 구성: URL / TEXT / WIFI\n
- WIFI 폼 필드: SSID, 보안 방식, 비밀번호, 숨김 SSID\n
- 입력 검증: 빈 값, 길이 제한(초안), 보안 방식에 따른 비밀번호 요구\n
- `qrEncode.ts`에서 타입별 payload 생성\n

### 2) 커스터마이징

- 색상 선택: 배경/모듈\n
- 로고 업로드: 파일 선택 → 제한 검증 → (초안) 리사이즈/압축 → 미리보기 반영\n
- 로고 크기: 슬라이더로 스케일 조절\n

### 3) 다운로드

- 현재 미리보기 상태 그대로 PNG 다운로드\n
- (초안) 1x/2x 선택 제공\n

### 4) 인증

- 회원가입/로그인/로그아웃\n
- 비밀번호 재설정 플로우\n
- (초안) 이메일 인증 안내\n

### 5) 히스토리

- 저장: `qr_history`에 insert(`user_id = auth.uid()`)\n
- 조회: 본인 데이터만 select (RLS로 보장)\n
- 재사용: 히스토리 항목을 불러와 에디터 상태 복원\n

### 6) i18n

- 공통 컴포넌트(메뉴/버튼/폼 라벨/에러 메시지)부터 키 기반으로 전환\n
- 번역 누락 테스트 케이스 추가\n

### 7) 반응형 메뉴

- `ResponsiveNav.tsx`에서 브레이크포인트에 따라 메뉴 컴포넌트 교체\n
- 모바일에서 주요 액션이 숨지지 않도록 상단/하단에 고정 영역(초안) 고려\n

---

## Testing Approach

### 단계별 테스트 작성/검사 원칙

- 기능을 “작은 단위”로 쪼개고, **각 단계마다 테스트 코드를 먼저(또는 동시에) 작성한 뒤** Vitest로 즉시 검사한다.\n
- 개발 중에는 `pnpm test --watch`(초안)로 빠르게 피드백 루프를 유지한다.\n
- 최소 단계 예시(초안)\n
  - 1) `qrEncode` WiFi 포맷 테스트 → 구현\n
  - 2) 입력 검증 유틸 테스트 → 구현\n
  - 3) 언어 전환(i18n) 폴백 테스트 → 구현\n
  - 4) 반응형 내비게이션 전환 컴포넌트 테스트 → 구현\n

### Unit 테스트(Vitest)

- `qrEncode.ts`\n
  - WiFi payload 포맷 생성(SSID/보안/숨김 여부)\n
  - URL/TEXT payload 처리\n
- 입력 검증 유틸\n
- i18n 폴백 동작(번역 키 누락 시)\n

### Component 테스트(권장)

- QR 타입 전환 시 폼/미리보기 동작\n
- 언어 변경 시 메뉴/메시지 반영\n
- 반응형 메뉴 전환(뷰포트 조건)\n
- shadcn/ui 기반 폼(로그인/회원가입)에서 검증/오류 메시지 표시(초안)\n

### 통합/보안 테스트(초안)

- Supabase RLS: 다른 `user_id`로 조회 시 데이터가 반환되지 않는지(테스트 환경에서 확인)\n

---

## Deployment Strategy

### Netlify

- Build command: `pnpm build`\n
- Publish directory: `dist`\n
- 환경 변수 설정: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`\n
- SPA Redirect 설정 반영(`_redirects` 또는 `netlify.toml`)\n

### Supabase

- Auth 활성화(이메일/비밀번호)\n
- DB 마이그레이션: `qr_history` 생성\n
- RLS 활성화 및 정책 적용\n
- Storage 버킷 생성(private) 및 정책 적용(서명 URL/권한)\n

### GitHub(main)

- `main` 브랜치 기준으로 배포 파이프라인(Netlify Git 연동 또는 수동 배포)을 구성한다.\n
