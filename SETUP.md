# Quick Setup Guide

## 1. Install Dependencies

```bash
npm install
```

## 2. Set Up Supabase

1. Create account at [supabase.com](https://supabase.com)
2. Create new project
3. Copy credentials from Project Settings > API
4. Copy database connection string from Settings > Database

## 3. Configure Environment

Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```bash
cp .env.example .env.local
```

## 4. Set Up Database

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push
```

## 5. Create Test Users in Supabase Auth

1. Go to Authentication > Users in Supabase Dashboard
2. Create users:
   - `admin@example.com` (password: your-password)
   - `client1@example.com` (password: your-password)

3. After creating, copy the User UID for each user
4. Update database (via Prisma Studio or SQL):

```sql
-- Replace 'user-uid-here' with actual UID from Supabase
UPDATE users SET "supabaseId" = 'user-uid-here' WHERE email = 'admin@example.com';
UPDATE users SET "supabaseId" = 'user-uid-here' WHERE email = 'client1@example.com';
```

Or use Prisma Studio:
```bash
npm run db:studio
```

## 6. Seed Data (Optional)

```bash
npm run seed
```

## 7. Run Development Server

```bash
npm run dev
```

Visit http://localhost:3000 and log in with your test users!

## Troubleshooting

### "Unauthorized" errors
- Make sure you've set `supabaseId` in the database for your test users
- Check that your Supabase credentials are correct in `.env.local`

### Database connection errors
- Verify your `DATABASE_URL` is correct
- Check that your Supabase project is active
- Ensure the password in the connection string is URL-encoded if it contains special characters

### Prisma errors
- Run `npm run db:generate` after schema changes
- Make sure `DATABASE_URL` is set correctly


