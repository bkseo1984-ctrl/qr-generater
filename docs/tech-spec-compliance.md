# Tech Spec 준수 현황

`docs/tech-spec/qr-generator-tech-spec.md` 기준으로 소스 구조·스택 준수 여부를 정리한 문서입니다.

## 1. Source Tree 구조 비교

### 일치하는 항목

| Tech Spec 경로 | 실제 |
|---------------|------|
| `src/app/App.tsx` | 있음 |
| `src/app/router.tsx` | 있음 |
| `src/app/providers/SupabaseProvider.tsx` | 있음 |
| `src/app/providers/I18nProvider.tsx` | 있음 |
| `src/pages/EditorPage.tsx` | 있음 |
| `src/pages/HistoryPage.tsx` | 있음 |
| `src/pages/Auth/LoginPage.tsx` | 있음 |
| `src/pages/Auth/SignupPage.tsx` | 있음 |
| `src/pages/Auth/ResetPasswordPage.tsx` | 있음 |
| `src/components/ui/` (shadcn) | 있음 |
| `src/components/Navigation/ResponsiveNav.tsx` | 있음 |
| `src/components/Navigation/LanguageSelector.tsx` | 있음 |
| `src/components/QREditor/*` (QrPreview, QrDownloadButton, QrTypeTabs, UrlTextForm, WifiForm, LogoUploader) | 있음 |
| `src/features/qr/qrEncode.ts`, `qrRender.ts`, `qrTypes.ts` | 있음 |
| `src/features/auth/useAuth.ts`, `authGuards.ts` | 있음 |
| `src/features/history/historyApi.ts`, `historyTypes.ts` | 있음 |
| `src/features/i18n/i18n.ts`, `locales/ko.json`, `en.json` | 있음 |
| `src/lib/supabaseClient.ts`, `env.ts` | 있음 |
| `src/styles/globals.css` | 있음 |
| `public/_redirects` | 있음 |
| `tailwind.config.ts` | 있음 |
| `components.json` | 있음 |
| `vite.config.ts`, `vitest.config.ts`, `tsconfig*.json`, `package.json`, `pnpm-lock.yaml` | 있음 |

### Tech Spec에 없으나 구현상 추가된 항목

| 경로 | 설명 |
|------|------|
| `src/pages/Auth/AuthConfirmPage.tsx` | 이메일 인증 링크 리다이렉트 처리 (Supabase 인증 플로우) |
| `src/components/QREditor/logoUtils.ts` | 로고 파일 검증·리사이즈 (NFR001) |
| `src/lib/utils.ts` | shadcn/ui용 `cn()` 유틸 (shadcn 초기화 시 생성) |

### Tech Spec에는 있으나 프로젝트에서 생략·대체한 항목

| Tech Spec | 실제 | 비고 |
|-----------|------|------|
| `postcss.config.js` | **추가함** | Spec 트리 준수용 (plugins 빈 객체, Tailwind v4는 Vite 플러그인 사용) |
| `netlify.toml` | **추가함** | SPA 리다이렉트·빌드 설정 |

---

## 2. Implementation Stack 비교

| 항목 | Tech Spec | 실제 |
|------|-----------|------|
| QR 렌더링 | (초안) `qr-code-styling` 또는 동급 | **`qr-code-styling`** 사용 | Spec대로 라이브러리로 색/로고/다운로드 처리 |
| UI | shadcn/ui (Tailwind + Radix) | shadcn/ui 사용 | 일치 |
| i18n | i18next + react-i18next 또는 경량 | i18next + react-i18next | 일치 |
| 테스트 | Vitest + React Testing Library 권장 | Vitest + RTL 사용 | 일치 |
| 패키지 매니저 | pnpm | pnpm | 일치 |

---

## 3. 적용한 조치 (Tech Spec 정합 구현)

- **netlify.toml**  
  - SPA 빌드/리다이렉트 설정 추가.
- **postcss.config.js**  
  - Spec Source Tree 준수용 추가 (plugins: {}).
- **QR 라이브러리**  
  - `qrcode` 제거, **qr-code-styling**으로 교체. `qrRender.ts`/`QrPreview.tsx`에서 라이브러리 옵션으로 색상·로고·다운로드 처리.
- **다운로드 1x/2x**  
  - `QrDownloadButton`에 해상도(1×/2×) 선택 추가, `downloadQrPng(payload, options, scale)` 지원.
- **fg/bg 대비 경고**  
  - `src/lib/contrast.ts` 추가, 에디터에서 대비비 3 미만 시 경고 문구 표시.
- **반응형 메뉴**  
  - 모바일(768px 미만)에서 shadcn **Sheet** 사용 (`ResponsiveNav.tsx`), 데스크톱은 기존 상단 내비 유지.

---

## 4. 선택적 보완

- **다운로드 해상도**: 1×/2× 제공 완료. 추가로 해상도 픽셀 수 노출 등은 필요 시 확장.
- **반응형**: Sheet 적용 완료. 데스크톱에서 DropdownMenu 사용은 현재 버튼 그룹으로 대체 가능.

이 문서는 구현이 Tech Spec과 어디까지 맞는지 추적하기 위한 요약입니다.
