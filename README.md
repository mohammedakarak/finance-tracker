# FinTrack — Finance Tracker

A full-stack personal finance tracker built with Next.js 16, PostgreSQL, and Prisma.

## Features

- ✅ Email + Google OAuth authentication
- ✅ Income & expense tracking
- ✅ Budget management per category
- ✅ Savings goals with progress tracking
- ✅ 4 financial models: 50/30/20, Pay Yourself First, Zero-Based, Envelope
- ✅ Interactive dashboard with charts
- ✅ Switch financial models anytime (with history log)

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16 + Tailwind CSS |
| Backend | Next.js API Routes |
| Database | PostgreSQL + Prisma ORM |
| Auth | NextAuth.js |
| Charts | Recharts |
| Deployment | Vercel + Supabase |

## Setup

### 1. Clone & Install

```bash
git clone <your-repo>
cd finance-tracker
npm install
```

### 2. Environment Variables

Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

- **DATABASE_URL** — Get from [Supabase](https://supabase.com) → Settings → Database → Connection String
- **NEXTAUTH_SECRET** — Run: `openssl rand -base64 32`
- **GOOGLE_CLIENT_ID / SECRET** — Get from [Google Cloud Console](https://console.cloud.google.com) → APIs & Services → Credentials

### 3. Database Setup

```bash
npm run db:generate   # Generate Prisma client
npm run db:push       # Push schema to database
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deployment (Vercel)

1. Push to GitHub
2. Import repo in [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy!

## Project Structure

```
app/
├── (auth)/         # Login & Register pages
├── (dashboard)/    # Protected dashboard pages
├── api/            # API routes
├── onboarding/     # Model selection after signup
components/
├── dashboard/      # Charts & summary cards
├── layout/         # Sidebar & Header
├── transactions/   # Transaction form & list
lib/
├── prisma.ts       # Prisma client singleton
├── auth.ts         # NextAuth config
├── utils.ts        # Helpers & constants
prisma/
└── schema.prisma   # Database schema
```
