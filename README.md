# Accsol Timesheet Platform

Dynamic timesheet webform collection platform for Accsol. Clients submit timesheets via shareable links; Accsol views submissions, corrections, and exports to Excel.

## Setup

```bash
npm install
cp .env.example .env.local
```

Ensure MongoDB is running, then seed the database:

```bash
npm run seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Set `NEXT_PUBLIC_USE_MOCK=true` only for limited local dev — **public form links require MongoDB** (`NEXT_PUBLIC_USE_MOCK=false`).

Configure Mailpit/SMTP in `.env.local` and add notification emails under **Profile** to receive alerts when clients submit timesheets.

## Useful Commands

```bash
npm run dev
npm run build
npm run seed
npm run lint
```

## Admin Credentials (after seed)

- Email: `admin@accsol.com`
- Password: `admin123`

## Features

- Dynamic form templates (monthly attendance, hours/overtime, project hours, timesheet v2)
- Public client links (`/f/{slug}`)
- Correction notes
- Submission filters and Excel export
- MongoDB persistence via Next.js Route Handlers
- Email notifications on client submission (configure recipients in Profile)
