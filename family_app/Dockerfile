# ── Stage 1: Build ────────────────────────────────────────────────────────────
FROM node:20-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci --frozen-lockfile

COPY . .

# Vite bakes env vars into the JS bundle at build time.
# Pass them as Docker build args so the production build has the right values.
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
ARG VITE_FIREBASE_API_KEY
ARG VITE_FIREBASE_PROJECT_ID
ARG VITE_FIREBASE_MESSAGING_SENDER_ID
ARG VITE_FIREBASE_APP_ID
ARG VITE_FIREBASE_VAPID_KEY

# Write a temporary .env so Vite picks them up
RUN printf "VITE_SUPABASE_URL=%s\n\
VITE_SUPABASE_ANON_KEY=%s\n\
VITE_FIREBASE_API_KEY=%s\n\
VITE_FIREBASE_PROJECT_ID=%s\n\
VITE_FIREBASE_MESSAGING_SENDER_ID=%s\n\
VITE_FIREBASE_APP_ID=%s\n\
VITE_FIREBASE_VAPID_KEY=%s\n" \
  "$VITE_SUPABASE_URL" \
  "$VITE_SUPABASE_ANON_KEY" \
  "$VITE_FIREBASE_API_KEY" \
  "$VITE_FIREBASE_PROJECT_ID" \
  "$VITE_FIREBASE_MESSAGING_SENDER_ID" \
  "$VITE_FIREBASE_APP_ID" \
  "$VITE_FIREBASE_VAPID_KEY" > .env

RUN npm run build

# ── Stage 2: Serve ────────────────────────────────────────────────────────────
FROM nginx:1.27-alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 3000
CMD ["nginx", "-g", "daemon off;"]
