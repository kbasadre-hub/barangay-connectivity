# Barangay Connectivity: Resident-to-Barangay Portal

A Nuxt and Supabase portal for barangay announcements, document requests, and resident concerns.

## Run locally

1. Copy `backend/.env.example` to `backend/.env` and fill in the Supabase backend values.
2. Copy `frontend/.env.example` to `frontend/.env` and fill in the Supabase publishable values.
3. In `backend/`, run `pnpm install` and `pnpm db:push`.
4. In `frontend/`, run `pnpm install` and `pnpm dev`.
