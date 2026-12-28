# 회식날 프론트엔드 이미지. 실행 방법은 README.md의 "Docker로 실행" 참고

# ① 설치: package.json이 그대로면 이 단계는 캐시를 쓴다
FROM node:26-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ② 빌드
FROM node:26-alpine AS builder
WORKDIR /app
# 두 주소는 빌드할 때 코드에 들어간다. 배포용은 --build-arg로 바꾼다 (안 적으면 로컬용)
# 백엔드 주소를 빈 값으로 넣으면 지금 접속한 주소의 /api/...로 요청한다
ARG NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
ARG SITE_URL=http://localhost:3000
ENV NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL
ENV SITE_URL=$SITE_URL
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ③ 실행: 빌드 결과만 담는다 (소스 코드와 개발 도구는 빠진다)
FROM node:26-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
# 컨테이너 밖에서도 접속할 수 있게 모든 주소에서 받는다
ENV HOSTNAME=0.0.0.0
# 공유 카드의 이미지 주소는 페이지를 보여 줄 때도 읽어서 실행 단계에도 넣는다
ARG SITE_URL=http://localhost:3000
ENV SITE_URL=$SITE_URL
# 최적화한 이미지를 .next/cache에 저장할 수 있게 실행 사용자(node)의 파일로 담는다
COPY --from=builder --chown=node:node /app/.next/standalone ./
# standalone에는 아래 두 폴더가 자동으로 들어가지 않는다
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
