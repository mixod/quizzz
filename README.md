# SurSathi — Nepali Music Quiz Community

A Next.js App Router project for exploring Nepali music through quizzes, profiles, and a community leaderboard.

## Stack

- Next.js App Router, React, TypeScript, Tailwind CSS
- PostgreSQL and Prisma ORM
- bcryptjs password hashing, signed HTTP-only session cookies
- Zod request validation and Lucide icons

## Local setup

1. Install Node.js 20.9 or later and PostgreSQL 14 or later.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env` and set `DATABASE_URL` to your PostgreSQL database. Replace `SESSION_SECRET` with a random secret of at least 32 characters.
4. Generate the Prisma client, apply migrations, and seed the question bank:

   ```bash
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

   Open http://localhost:3000.

Without `DATABASE_URL`, the quiz runner can be explored in local demo mode using the bundled server-side question bank. Authentication, profiles, leaderboard persistence, and administration require PostgreSQL.

## First administrator

Register a normal account, then promote that account using Prisma Studio or SQL. For example:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'your-email@example.com';
```

Never expose admin promotion in the public registration form. Admin APIs verify the signed session and `ADMIN` role on every request.

## Database and seed data

The Prisma schema is in `prisma/schema.prisma`. Migrations are kept in `prisma/migrations/`; run `npm run db:migrate` after changing the schema. `prisma/seed.ts` loads the category catalog, curated question bank, and weekly challenge. Questions include their four choices, correct answer, difficulty, and explanation; quiz APIs return choices without answer keys and calculate scores on the server.

## Verification

```bash
npm run lint
npm run typecheck
npm run build
```

## Deployment

For Vercel, provision a hosted PostgreSQL database, set `DATABASE_URL` and `SESSION_SECRET` in project environment variables, run migrations against the deployment database, and run the seed script when initializing the database. Deploy the app with the standard Next.js Vercel preset. Do not commit `.env` files.

## Included features

- Responsive dark music-themed homepage, category browsing, and featured quiz entry points
- Ten Nepali music categories and a curated bank of more than 100 questions
- Difficulty selection, shuffled questions and choices, navigation, timer, progress, server-side scoring, answer explanations, retry, and encrypted share links
- Registration/login/logout with bcrypt and HTTP-only cookies
- Quiz attempt persistence, profile history, global/weekly/monthly leaderboard
- Admin-only category and quiz creation, featured quiz management, question create/edit/delete, challenge management, user-role management, and activity statistics
- Community quiz ratings and daily/weekly quiz picks with challenge participation tracking for signed-in players
- PostgreSQL/Prisma schema, migration setup, and repeatable seed script

## Notes

- Local demo mode intentionally does not persist accounts or quiz history; configure PostgreSQL to enable those features.
- Rate limiting uses an in-process limiter for the classroom/demo deployment. For a horizontally scaled production deployment, replace it with a shared store such as Redis or a managed rate-limit provider.
- Award claims and rapidly changing catalog details should be checked against primary sources before adding more questions.
"# quizzz" 
