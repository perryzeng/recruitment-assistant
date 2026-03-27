# Recruitment Assistant

## Setup

1. `cp .env.example .env`
2. `npm install`
3. `npm run db:migrate`
4. `npm run db:seed`
5. `npm run dev`

本地开发默认使用 `NEXTAUTH_URL=http://127.0.0.1:3000`。

## Default account

- Email: `hr@example.com`
- Password: `password123`

## Verification

- `npm test`
- `npm run test:e2e`
- `npm run build`
