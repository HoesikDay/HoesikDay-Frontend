# 회식날 프론트엔드

회식 날짜·장소를 투표로 정하고, 확정되면 가는 길·막차·택시비를 알려 주는 모바일 웹.
Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS 4. 백엔드는 별도 저장소(Spring)의 REST API.

> Next.js 16은 학습 데이터와 API·규칙이 다르다. 코드를 쓰기 전에 `node_modules/next/dist/docs/`의 해당 문서를 먼저 본다.

## Commands

- 개발 서버: `npm run dev`
- 타입 검사: `npx tsc --noEmit`
- 린트: `npm run lint`
- 포맷 확인: `npx prettier --check --end-of-line auto <파일>`
- 빌드: `npm run build` — 개발 서버(`.next/dev`)와 따로 저장돼 켜 둔 채 돌려도 된다. `.next` 폴더를 통째로 지우지 않는다
- 테스트 코드는 없다. 아래 "완료 기준"으로 검증한다

## Domain

- 회식 종류: **공식 회식**(방장만 날짜·장소 후보를 올림, 1인 예산·"안 돼요" 익명 설정 있음) / **번개**(참여자 누구나 후보를 올림, 예산·익명 없음)
- 흐름: 회식 만들기 → 초대 링크로 참여 → 날짜·장소 투표 → 방장이 확정 → 가는 길·막차·택시비 안내
- 확정되면 투표·후보 추가·삭제가 잠긴다. 확정 취소는 방장만 하며, 그동안의 투표는 남는다
- 지난 회식(`done`)은 확정 취소·가는 길을 보여 주지 않는다
- 이동 시간은 서버가 주는 `source`로 구분한다: 카카오 길찾기(`KAKAO`) / 추정(`ESTIMATE`, 실제보다 짧을 수 있어 화면에 밝힌다)
- 막차·택시비는 "회식이 끝나는 시각"(확정 날짜 + 시작 시간 + 소요 시간) 기준이다
- 권한·가능 여부(`canAdd`, `canVote`, `canDelete` 등)는 서버 응답 값을 따른다. 프론트에서 따로 계산하지 않는다

## Architecture

- `src/app/` 라우트 · `src/components/<화면>/` 화면별 컴포넌트 · `src/components/common/` 공통 컴포넌트 · `src/hooks/` 공통 hook
- 서버 호출은 `src/lib/*Api.ts`에서만 한다 (모두 `api.ts`의 `api()`를 거친다). 회식 API는 `roomApi`(회식) · `dateApi`(날짜) · `venueApi`(장소) · `routeApi`(가는 길)로 나뉜다
- 서버 응답 → 화면 모양 변환은 mapper(`room/roomMapper.ts`, `lib/profileMapper.ts`), 화면 계산은 `room/roomLogic.ts`에 둔다
- 회식방 데이터는 `room/roomStore.ts`의 `useRoom` 하나를 여러 화면이 공유한다
- 불러오기 + "다시 시도"는 `hooks/useLoad.ts`를 쓴다
- 환경 변수는 `NEXT_PUBLIC_API_BASE_URL`(백엔드 주소), `SITE_URL`(프론트 주소, 링크 공유 카드용) 둘 (`.env.example` 참고)

## Conventions

- 공통 컴포넌트를 먼저 찾아 쓴다: `CtaButton`·`BottomCtaBar`(하단 큰 버튼), `SmallButton`(작은 연보라 버튼), `ChangeButton`("변경"), `LoadError`(불러오기 실패), `LoadingScreen`, `PageHeader`, `BottomSheet`, `Toast`
- 색·글자 크기는 `src/app/globals.css`의 토큰만 쓴다 (`text-primary`, `bg-primary-50`, `text-heading`·`text-body`·`text-sub`·`text-label`·`text-caption` 등)
- 서버 오류 문구는 `errorMessage(error)`로 받아 토스트·실패 화면에 그대로 보여 준다
- 주석과 화면 문구는 한국어로, 쉬운 말로 쓴다
- 파일이 300줄을 넘으면 안쪽 컴포넌트·hook을 같은 폴더의 파일로 나눈다
- 파일마다 줄바꿈(CRLF/LF)이 다를 수 있다. 수정할 때 원래 줄바꿈을 유지한다

## Do NOT

- 공통 컴포넌트·`useLoad`가 있는 곳에 같은 코드를 다시 복사하지 않는다
- 새 hex 색·px 글자 크기를 만들지 않는다 (필요하면 `globals.css`에 토큰을 먼저 추가한다)
- `*Api.ts` 밖에서 `fetch`를 직접 부르지 않는다
- 서버가 아는 코드 값(예: 못 먹는 음식 `DietCode`)을 프론트에서만 추가·변경하지 않는다. 백엔드 enum을 먼저 바꾼다
- 정산(N빵) 기능·문구를 넣지 않는다 (보류 중. Figma에 있어도 먼저 확인한다)
- 카카오톡 인앱 브라우저용 안내 문구를 넣지 않는다 (인앱으로 열리지 않게 처리하는 방향)

## Git

- 브랜치: `feat/#이슈`, `design/#이슈`, `refactor/#이슈`, `fix/#이슈`, `chore/#이슈` (기준 브랜치 `develop`)
- `main`은 배포용이다. `develop`에서 PR로만 머지한다 (merge commit, squash 금지)
- 커밋: `<type>: 한국어 설명` (`feat`·`design`·`refactor`·`fix`·`chore`), 기능 단위로 나눈다
- PR: `.github/pull_request_template.md` 형식, 본문 끝에 `close #이슈`

## 완료 기준

- 타입 검사·린트·Prettier가 통과한다
- 화면이 바뀌면 사람이 확인할 주소와 상황(예: 백엔드를 끄고 새로고침)을 정리한다
- Next.js API를 새로 쓰면 `node_modules/next/dist/docs/`의 해당 문서로 확인한다 (16 버전은 예전과 다르다)
