# Supabase Storage 설정 (로고·QR 이미지)

회원이 **히스토리에 저장**할 때 **로고 이미지**와 **QR 코드 이미지**가 Supabase Storage에 저장됩니다. 아래 설정을 완료해야 저장이 동작합니다.

## 1. 버킷 생성

Supabase Dashboard → **Storage** → **New bucket** 에서 버킷을 두 개 만듭니다.

| 버킷 이름    | 용도           | Public |
|-------------|----------------|--------|
| `qr-logos`  | 로고 이미지    | **OFF** (private) |
| `qr-images` | 생성된 QR PNG  | **OFF** (private) |

- 각 버킷 생성 시 **Public bucket** 은 끄고 생성합니다 (비공개로 두고 signed URL로만 접근).

## 2. Storage RLS 정책

Storage는 **Row Level Security(RLS)** 로 접근을 제한합니다. 각 버킷에 아래 정책을 추가합니다.

**Storage** → 해당 버킷 선택 → **Policies** → **New Policy**

### 2.1 `qr-logos` 버킷

**정책 1: 업로드 (INSERT)**  
- Policy name: `Users can upload own logos`  
- Allowed operation: **INSERT**  
- Target roles: `authenticated`  
- USING expression: (비워두거나 `true`)  
- WITH CHECK expression:
  ```sql
  (storage.foldername(name))[1] = 'user' AND (storage.foldername(name))[2] = auth.uid()::text
  ```

**정책 2: 조회 (SELECT)**  
- Policy name: `Users can read own logos`  
- Allowed operation: **SELECT**  
- Target roles: `authenticated`  
- USING expression:
  ```sql
  (storage.foldername(name))[1] = 'user' AND (storage.foldername(name))[2] = auth.uid()::text
  ```

### 2.2 `qr-images` 버킷

**정책 1: 업로드 (INSERT)**  
- Policy name: `Users can upload own qr images`  
- Allowed operation: **INSERT**  
- Target roles: `authenticated`  
- WITH CHECK expression:
  ```sql
  (storage.foldername(name))[1] = 'user' AND (storage.foldername(name))[2] = auth.uid()::text
  ```

**정책 2: 조회 (SELECT)**  
- Policy name: `Users can read own qr images`  
- Allowed operation: **SELECT**  
- Target roles: `authenticated`  
- USING expression:
  ```sql
  (storage.foldername(name))[1] = 'user' AND (storage.foldername(name))[2] = auth.uid()::text
  ```

즉, 경로가 `user/{본인 user_id}/...` 인 파일만 업로드·조회할 수 있게 합니다.

## 3. SQL로 정책 추가 (대안)

Storage 정책을 SQL로 넣고 싶다면 **SQL Editor**에서 아래를 실행할 수 있습니다.

```sql
-- qr-logos: 본인 경로만 업로드/조회
create policy "Users can upload own logos"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'qr-logos'
  and (storage.foldername(name))[1] = 'user'
  and (storage.foldername(name))[2] = auth.uid()::text
);

create policy "Users can read own logos"
on storage.objects for select to authenticated
using (
  bucket_id = 'qr-logos'
  and (storage.foldername(name))[1] = 'user'
  and (storage.foldername(name))[2] = auth.uid()::text
);

-- qr-images: 본인 경로만 업로드/조회
create policy "Users can upload own qr images"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'qr-images'
  and (storage.foldername(name))[1] = 'user'
  and (storage.foldername(name))[2] = auth.uid()::text
);

create policy "Users can read own qr images"
on storage.objects for select to authenticated
using (
  bucket_id = 'qr-images'
  and (storage.foldername(name))[1] = 'user'
  and (storage.foldername(name))[2] = auth.uid()::text
);
```

> 참고: 버킷을 먼저 Dashboard에서 만든 뒤 위 정책을 적용해야 합니다. `storage.objects` 는 모든 버킷의 객체가 있는 테이블입니다.

## 4. 저장 경로 규칙

- **로고**: `qr-logos` / `user/{userId}/{historyId}_logo.webp`  
- **QR 이미지**: `qr-images` / `user/{userId}/{historyId}.png`  

앱은 저장 시 위 경로로 업로드하고, `qr_history.options` 에 `logoPath`, `qrImagePath` 를 넣습니다. 목록/미리보기 시에는 signed URL을 발급해 사용합니다.

## 5. 체크리스트

- [ ] 버킷 `qr-logos` 생성 (Private)
- [ ] 버킷 `qr-images` 생성 (Private)
- [ ] `qr-logos` 에 INSERT/SELECT RLS 정책 (경로 `user/{auth.uid()}/...`)
- [ ] `qr-images` 에 INSERT/SELECT RLS 정책 (경로 `user/{auth.uid()}/...`)
