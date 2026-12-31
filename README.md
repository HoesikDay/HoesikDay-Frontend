## 회식날 (HoesikDay) Frontend

회식 날짜와 장소를 투표로 정하고, 확정되면 가는 길/막차/택시비까지 알려 주는 모바일 웹 "회식날"의 프론트엔드

### 주요 기능

- **회식 만들기·초대**: 로그인 없이 회식을 만들고, 초대 링크로 참여
- **날짜/장소 투표**: 후보를 올리고 투표하면 다른 멤버 화면에도 바로 반영
- **동네 추천**: 회사 위치와 멤버들의 귀가 시간을 함께 따져 동네 추천
- **가는 길**: 회사 → 식당, 식당 → 집 대중교통 경로 안내
- **막차/택시비**: 회식이 끝나는 시각을 기준으로 안내
- **알림**: 회식 소식을 웹 푸시로 알림

### 기술 스택

| 구분        | 사용 기술                         |
| ----------- | --------------------------------- |
| 프레임워크  | Next.js 16 (App Router), React 19 |
| 언어        | TypeScript 5                      |
| 스타일      | Tailwind CSS 4, Pretendard        |
| 실시간·알림 | SSE, Web Push (서비스 워커)       |
| 코드 품질   | ESLint, Prettier                  |

### 시작하기

Node.js 20.9 이상 필요합니다.

**1. 저장소를 받고 패키지를 설치합니다.**

```bash
git clone https://github.com/HoesikDay/HoesikDay-Frontend.git
cd HoesikDay-Frontend
npm ci
```

**2. `.env.example`을 복사해 `.env.local`을 만듭니다.**

```bash
cp .env.example .env.local
```

**3. 개발 서버를 실행하고 http://localhost:3000 을 엽니다.**

```bash
npm run dev
```

### 환경 변수

| 변수                       | 설명                                                                              |
| -------------------------- | --------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_BASE_URL` | 백엔드 주소 (기본값 `http://localhost:8080`)                                      |
| `SITE_URL`                 | 프론트 주소. 링크 공유 카드의 이미지 주소에 사용 (기본값 `http://localhost:3000`) |

빌드할 때 코드에 들어가는 값이라 배포 주소를 바꾸면 다시 빌드해야 합니다. 프론트 주소는 백엔드의 `FRONTEND_ORIGIN`에도 넣어야 합니다.

### Docker로 실행

배포할 때와 같은 방식으로 빌드하고 실행합니다. 빌드한 결과를 확인할 때도 `npm run start` 대신 이 방법을 씁니다.

```bash
docker build -t hoesikday-frontend:local .
docker run --rm -p 3000:3000 hoesikday-frontend:local
```

### CI

`develop`이나 `main`으로 PR을 올리면 GitHub Actions가 타입 검사, 린트, 포맷, 빌드를 확인합니다. 하나라도 실패하면 PR에 실패로 표시됩니다. ([ci.yml](.github/workflows/ci.yml))

포맷 때문에 실패하면 `npm run format`을 실행하고 다시 커밋합니다.

### 배포

1. `develop` → `main` PR을 **Create a merge commit**으로 머지합니다. GitHub Actions의 "배포"가 서버에 맞는 ARM 이미지를 만들어 `ghcr.io/hoesikday/frontend:<커밋 번호 7자리>`로 올립니다. ([image.yml](.github/workflows/image.yml))
2. Actions 탭에서 실행 중인 "배포"를 열고 **Review deployments > production > Approve and deploy**를 누릅니다. 승인하기 전에는 서버가 바뀌지 않습니다.

승인하면 AWS SSM으로 서버에서 백엔드 저장소의 `scripts/deploy.sh`를 실행합니다. 새 버전이 정상으로 켜지지 않으면 이전 버전으로 되돌리고 실패로 표시합니다. 서버와 AWS 설정, 직접 되돌리는 방법은 백엔드 저장소의 [배포 문서](https://github.com/HoesikDay/HoesikDay-Backend/blob/main/docs/deployment.md)를 봅니다.

배포 주소는 저장소의 **Settings > Secrets and variables > Actions > Variables**에 등록한 `NEXT_PUBLIC_API_BASE_URL`, `SITE_URL`을 사용합니다. 주소를 바꾸면 Actions 탭에서 다시 실행해 이미지를 새로 만듭니다.

### 명령어

| 명령어             | 설명                           |
| ------------------ | ------------------------------ |
| `npm run dev`      | 개발 서버 실행                 |
| `npm run build`    | 배포용 빌드                    |
| `npm run lint`     | 린트 검사                      |
| `npm run format`   | Prettier로 전체 파일 포맷 맞춤 |
| `npx tsc --noEmit` | 타입 검사                      |

### 화면

| 주소                      | 화면                            |
| ------------------------- | ------------------------------- |
| `/`                       | 홈 (내 회식 목록)               |
| `/onboarding`             | 서비스 소개                     |
| `/me`                     | 내 정보 수정                    |
| `/meetings/new`           | 회식 만들기                     |
| `/meetings/[id]`          | 회식방 (멤버·날짜·장소·확정 탭) |
| `/meetings/[id]/area`     | 추천 동네의 가게 보기           |
| `/meetings/[id]/route`    | 가는 길                         |
| `/meetings/[id]/settings` | 회식 설정 (방장)                |
| `/invite/[code]`          | 초대 미리보기                   |
| `/invite/[code]/join`     | 참여 정보 입력                  |

### 폴더 구조

```
public/            서비스 워커(sw.js), 앱 아이콘
src/
├─ app/            라우트, 전역 스타일(globals.css), 웹 앱 manifest
├─ assets/         이미지
├─ components/
│  ├─ common/      공통 컴포넌트 (버튼, 시트, 토스트 등)
│  └─ <화면>/      화면별 컴포넌트와 로직
├─ hooks/          공통 hook (불러오기, 검색 등)
├─ lib/            서버 API 호출, 토큰, 실시간 연결, 푸시
└─ types/          공통 타입
```

## 구현 포인트

- **실시간 반영**: 기본 `EventSource`는 인증 헤더를 보낼 수 없어 `fetch`로 SSE 스트림을 직접 읽습니다. 바뀐 부분만 다시 불러오고 연결이 끊기면 간격을 늘려 가며 다시 연결합니다. ([roomEvents.ts](src/lib/roomEvents.ts), [roomSync.ts](src/components/room/roomSync.ts))
- **API 호출 한곳에서 처리**: 모든 REST 요청이 `api()`를 거치며 토큰, 시간 제한(10초), 오류 문구를 똑같이 처리합니다. ([api.ts](src/lib/api.ts))
- **초성 검색 강조**: 역 이름을 "ㄱㄴ"처럼 초성으로 찾아도 결과에서 맞는 글자를 강조합니다. ([hangulSearch.ts](src/lib/hangulSearch.ts))
- **카카오톡 링크 대응**: 카카오톡에서 링크를 열면 화면이 그려지기 전에 Safari(아이폰)나 Chrome(안드로이드)으로 넘깁니다. ([KakaoInAppEscape.tsx](src/components/common/KakaoInAppEscape.tsx))
