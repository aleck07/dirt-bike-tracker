# Revlog

A dirt bike maintenance tracker. Log your rides, and Revlog uses engine hours to show when parts and services are due.

## Features

- **Garage** with all your bikes and what needs attention
- **Ride and service logging**
- **Maintenance schedules** and part tracking
- **Stats** on part life
- **Season forecast** for upcoming maintenance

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

## Scripts

| Command         | Description                 |
| --------------- | --------------------------- |
| `npm run dev`   | Start the development server |
| `npm run build` | Build for production        |
| `npm run start` | Run the production build    |
| `npm run lint`  | Run ESLint                  |
