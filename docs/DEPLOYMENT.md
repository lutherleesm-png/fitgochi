# 🚀 FitGotchi 배포 가이드

## 1. Supabase 설정

### 1.1 프로젝트 생성

1. [Supabase](https://supabase.com)에 로그인
2. "New Project" 클릭
3. 프로젝트 이름, 비밀번호, 리전 설정
4. 프로젝트 생성 (약 2분 소요)

### 1.2 데이터베이스 스키마 적용

1. Supabase Dashboard → **SQL Editor**
2. `supabase/migrations/001_initial_schema.sql` 내용 복사
3. 붙여넣기 후 **Run** 클릭

### 1.3 Storage 버킷 생성

1. Supabase Dashboard → **Storage**
2. "New Bucket" 클릭
3. 이름: `character-images`
4. Public: **OFF** (RLS로 보호)
5. "Create Bucket" 클릭

### 1.4 Auth 설정 (Google OAuth)

1. Supabase Dashboard → **Authentication** → **Providers**
2. Google 활성화
3. [Google Cloud Console](https://console.cloud.google.com)에서:
   - OAuth 2.0 클라이언트 ID 생성
   - Authorized redirect URI: `https://your-project.supabase.co/auth/v1/callback`
4. Client ID와 Secret을 Supabase에 입력

### 1.5 환경변수 복사

Supabase Dashboard → **Settings** → **API**에서:
- `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
- `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## 2. Vercel 배포

### 2.1 GitHub 연결

1. 코드를 GitHub에 푸시
2. [Vercel](https://vercel.com)에 로그인
3. "Add New Project" → GitHub 레포 선택

### 2.2 환경변수 설정

Vercel 프로젝트 설정에서 환경변수 추가:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
GEMINI_API_KEY=your-gemini-api-key
```

### 2.3 배포

"Deploy" 클릭 → 자동 배포 완료!

---

## 3. 배포 후 설정

### 3.1 Supabase Auth Redirect URL 업데이트

1. Supabase Dashboard → **Authentication** → **URL Configuration**
2. Site URL: `https://your-app.vercel.app`
3. Redirect URLs에 추가:
   - `https://your-app.vercel.app/auth/callback`

### 3.2 Google OAuth Redirect URI 업데이트

Google Cloud Console에서 Authorized redirect URI 추가:
- `https://your-app.vercel.app/auth/callback`

---

## 4. 로컬 개발

```bash
# 환경변수 설정
cp .env.example .env.local
# .env.local 파일 편집하여 값 입력

# 개발 서버 실행
npm run dev
```

---

## 5. 트러블슈팅

### Auth 콜백 에러
- Redirect URL이 정확히 일치하는지 확인
- Supabase와 Vercel 모두에서 URL 설정 확인

### 이미지 업로드 실패
- Storage 버킷이 생성되었는지 확인
- RLS 정책이 올바르게 적용되었는지 확인

### Google 로그인 실패
- OAuth 클라이언트 설정 확인
- 리다이렉트 URI 일치 여부 확인

---

## 6. 비용

### Supabase (무료 티어)
- Database: 500MB
- Storage: 1GB
- Auth: 50,000 MAU
- Edge Functions: 500K 호출

### Vercel (무료 티어)
- Bandwidth: 100GB
- Serverless Functions: 100GB-hrs

### Gemini API
- $0.039 / 이미지
- 유저당 평생 최대 5회 호출 = $0.195
