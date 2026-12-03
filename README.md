# IsraDev Portfolio

Portfolio website and project dashboard built with React, Vite, Supabase, and
an Express server.

## Local setup

1. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in the
   frontend environment.
   Never use a Supabase secret/service-role key or database password in a
   `VITE_` variable.
2. Run the Supabase migrations in order in the SQL editor:
   `20261203162000_projects_and_storage.sql`, then
   `20261203180000_skills_and_technologies.sql`. The second migration seeds the
   existing portfolio skill groups and technologies. Create the single
   administrator in Supabase Auth, then add that user's UUID to
   `public.project_admin` as described at the end of the first migration.
   Disable public sign-ups in Supabase Auth settings.
3. Configure `server/.env` using `server/.env.example`. Keep the EmailJS
   private key there only. Enable non-browser API requests in EmailJS account
   security settings. For reverse-proxy deployments, set `TRUST_PROXY_HOPS` to
   the number of trusted proxies; leave it at `0` for direct local development.
   Then run `npm run dev`.

The portfolio reads published projects and skills from Supabase. `/admin` uses
Supabase Auth and RLS-protected project, image, and skills operations.
Historical project records could not be migrated because administrative access
to the old database was unavailable; recreate any missing projects after
applying the Supabase migration. Contact submissions are protected by a hidden
honeypot, server-side validation, and a five-per-IP/ten-minute limit before
EmailJS sends them. The rate-limit store is per server process.

## Commands

- `npm run dev` - start the Express/Vite development server.
- `npm run build` - build the production frontend.
- `npm run lint` - run Oxlint.
