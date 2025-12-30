# Vana Workout App

A private workout coaching app MVP with an Admin Centre for managing programs and a client-facing PWA for completing workouts.

## Tech Stack

- **Framework**: Next.js 14 (App Router) with TypeScript
- **UI**: TailwindCSS + shadcn/ui components
- **Database**: Supabase (PostgreSQL) with Prisma ORM
- **Authentication**: Supabase Auth
- **Validation**: Zod
- **Forms**: react-hook-form
- **Hosting**: Vercel (web) + Supabase (database)

## Prerequisites

- Node.js 18+ and npm
- Supabase account (free tier works)
- Figma account (for design sync, optional)

## Setup Instructions

### 1. Clone and Install

```bash
cd "Vana Workout App"
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Project Settings > API
3. Copy your:
   - Project URL
   - `anon` public key
   - Service role key (keep this secret!)

### 3. Configure Environment Variables

Create a `.env.local` file in the root:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Database (from Supabase Settings > Database > Connection string)
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres

# Figma (optional, for design sync)
FIGMA_FILE_KEY=your_figma_file_key
FIGMA_ACCESS_TOKEN=your_figma_access_token
FIGMA_NODE_IDS=node1,node2,node3
```

### 4. Set Up Database

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# (Optional) Open Prisma Studio to view data
npm run db:studio
```

### 5. Set Up Authentication

1. In Supabase Dashboard, go to Authentication > Users
2. Create test users:
   - **Admin**: `admin@example.com` (set password)
   - **Client**: `client1@example.com` (set password)

3. After creating users, update their `supabaseId` in the database:
   - Go to Authentication > Users
   - Copy the User UID for each user
   - In Prisma Studio or via SQL, update the `users` table:
     ```sql
     UPDATE users SET "supabaseId" = 'user-uid-from-supabase' WHERE email = 'admin@example.com';
     UPDATE users SET "supabaseId" = 'user-uid-from-supabase' WHERE email = 'client1@example.com';
     ```

### 6. Seed Development Data (Optional)

```bash
npm run seed
```

This creates:
- Admin and client users
- A sample 4-week strength program
- Program assignments
- Workout sessions

### 7. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Figma Design Integration

To implement your Figma designs:

### Quick Start

1. Get your Figma credentials:
   - **File Key**: From the Figma file URL (`https://www.figma.com/file/[FILE_KEY]/...`)
   - **Access Token**: [Figma Settings > Personal Access Tokens](https://www.figma.com/settings)

2. Add to `.env.local`:
   ```env
   FIGMA_FILE_KEY=your_file_key
   FIGMA_ACCESS_TOKEN=your_access_token
   ```

3. Sync design tokens:
   ```bash
   npm run figma:sync
   ```

4. Apply tokens to Tailwind:
   ```bash
   npm run figma:apply
   ```

### Documentation

- **[Quick Start Guide](docs/FIGMA_QUICKSTART.md)** - Get started in 5 minutes
- **[Integration Guide](docs/FIGMA_INTEGRATION.md)** - Complete documentation
- **[Workflow Guide](docs/FIGMA_WORKFLOW.md)** - Step-by-step implementation

### What Gets Extracted

- ✅ Colors (including gradients and variables)
- ✅ Typography (font sizes, weights, line heights)
- ✅ Spacing (padding, margins, gaps)
- ✅ Border radius
- ✅ Shadows and effects
- ✅ Component mappings

### Output Files

- `styles/design-tokens.ts` - All extracted design tokens
- `docs/figma-components.md` - Component name mappings

## Project Structure

```
/
├── app/
│   ├── (auth)/          # Public auth routes
│   ├── (client)/        # Client-facing routes
│   ├── (admin)/         # Admin routes
│   └── api/             # API routes
├── components/
│   ├── ui/              # shadcn/ui components
│   └── app/             # Domain components
├── lib/
│   ├── db.ts            # Prisma client
│   ├── auth.ts          # Auth helpers
│   ├── validations/     # Zod schemas
│   └── supabase/        # Supabase clients
├── prisma/
│   └── schema.prisma    # Database schema
├── scripts/
│   ├── figma-sync.ts    # Figma design sync
│   └── seed.ts          # Seed script
└── public/
    ├── manifest.json     # PWA manifest
    └── sw.js            # Service worker
```

## Key Features

### Admin Centre
- **Dashboard**: Overview of clients, programs, and sessions
- **Program Builder**: Create and edit programs with workouts and exercises
- **Client Management**: View clients, assign programs, track progress
- **Program Management**: CRUD operations for programs

### Client App (PWA)
- **Dashboard**: Today's workout, next workout, recent progress
- **Program View**: View assigned program structure
- **Workout Session**: Log sets, reps, weight, complete workouts
- **Progress**: View completed workouts

## PWA Setup

The app is configured as a PWA:
- Installable from browser (mobile and desktop)
- Works offline (basic caching)
- App-like experience

Icons are placeholders - replace `/public/icons/icon-192x192.png` and `/public/icons/icon-512x512.png` with your app icons.

## Deployment

### Vercel

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Database Migrations

For production, use Prisma migrations:

```bash
npm run db:migrate
```

## Security Notes

- Row-level security (RLS) should be configured in Supabase for production
- Service role key should never be exposed to client
- All API routes validate user authentication and authorization
- Clients can only access their own data

## Development

- **Type checking**: `npm run build` (includes type checking)
- **Linting**: `npm run lint`
- **Database**: `npm run db:studio` (Prisma Studio GUI)

## Next Steps

1. Add Row Level Security policies in Supabase
2. Implement proper error boundaries
3. Add loading states and skeletons
4. Enhance PWA with better offline support
5. Add push notifications (optional)
6. Implement check-ins feature
7. Add analytics and reporting

## Support

For issues or questions, check the codebase or create an issue.

