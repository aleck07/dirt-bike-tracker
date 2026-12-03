# Revlog

A dirt bike maintenance tracker. Log your rides, and Revlog uses engine hours to show when parts and services are due.

## Features

- **Garage** with all your bikes and what needs attention
- **Ride and service logging**, with riding conditions that add wear to the parts they affect
- **Maintenance schedules** from templates or your own parts, with hour, month and break-in limits
- **Used bikes**: record when each task was last done
- **Part life** compared against the rated interval, and what riding costs you
- **Season forecast** of what falls due and the projected spend

## Tech Stack

- [Next.js](https://nextjs.org) and React
- [Supabase](https://supabase.com) for the database and authentication
- [Material UI](https://mui.com) and MUI X Charts

## Getting Started

You need Node.js 20.9 or newer and a Supabase project.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the example environment file, then fill in your Supabase project URL and publishable key:

   ```bash
   cp .env.local.example .env.local
   ```

3. Set up the database by running the files in `supabase/migrations/` in numerical order, for example in the Supabase SQL Editor.

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) and sign in.

## Deploying to Vercel

1. Import the repository and add the two variables from `.env.local`.
2. In Supabase, under Authentication → URL Configuration, set the site URL to your Vercel address and allow `https://your-app.vercel.app/auth/confirm` as a redirect URL.
3. Apply any new migrations to the database before deploying code that needs them.

## API

All routes require a signed-in user.

| Route                                | Methods            |
| ------------------------------------ | ------------------ |
| `/api/vehicles`                      | GET, POST          |
| `/api/vehicles/[id]`                 | GET, PATCH, DELETE |
| `/api/vehicles/[id]/stats`           | GET                |
| `/api/vehicles/[id]/forecast`        | GET                |
| `/api/rides`, `/api/services`        | POST               |
| `/api/rides/[id]`, `/api/services/[id]` | PATCH, DELETE   |
| `/api/components`                    | POST               |
| `/api/components/[id]`               | PATCH, DELETE      |

`forecast` accepts `?hours=`.

## Scripts

| Command         | Description                 |
| --------------- | --------------------------- |
| `npm run dev`   | Start the development server |
| `npm run build` | Build for production        |
| `npm run start` | Run the production build    |
| `npm run lint`  | Run ESLint                  |
