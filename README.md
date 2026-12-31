<p align="center"><img src="assets/banner.jpg" width="360" alt="Whisper BugBot"></p>

# Whisper BugBot

A multi-user WhatsApp bot dashboard with account authentication and isolated WhatsApp sessions.

## What is included

- Email/password account registration and sign-in with Supabase Auth.
- A private dashboard for each signed-in user.
- A separate Baileys session directory and bot settings file per Supabase user ID.
- Pairing codes are generated only after the signed-in user requests a connection, returned only to that authenticated user, and never written to logs.
- Per-user connection status, reconnect handling, disconnect, and session cleanup.
- Supabase Row Level Security on connection metadata. Browser users can read only their own connection row; privileged writes happen server-side.
- The existing command modules run with per-user settings using AsyncLocalStorage.

## Important WhatsApp notice

This project uses Baileys, an unofficial WhatsApp Web integration. It is not endorsed by WhatsApp. WhatsApp may restrict or ban accounts using unofficial clients. Each person must pair only their own account (or an account they are explicitly authorized to manage) from their own WhatsApp app. Never share pairing codes or session folders.

## Local setup

Requirements: Node.js 22.18 or newer.

```bash
git clone https://github.com/ruthvaryl005-lgtm/whisper-bugbot
cd whisper-bugbot
npm install
cp .env.example .env
```

Fill in the three Supabase variables in `.env` from the project's API settings:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY` (the publishable key / legacy anon key)
- `SUPABASE_SERVICE_ROLE_KEY` (secret; server only, never put this in browser code or GitHub)

Then run:

```bash
npm start
```

Open http://localhost:3000. Create an account, verify your email if email confirmation is enabled, and sign in.

For the older single-device terminal runner only, use `npm run start:single`. Do not run it at the same time as the dashboard using the same WhatsApp auth folder.

## Supabase

Project: `WHISPER-BUGBOT`.

The migration `create_whatsapp_connections` creates the metadata table with RLS enabled. Do not store WhatsApp auth files or pairing codes in this table. The server uses the Supabase service-role secret only to update connection metadata and must keep it private.

In Supabase Authentication settings:
- Enable Email provider.
- Configure the Site URL and redirect URLs for the deployed dashboard domain.
- Configure email confirmation and SMTP according to your preferred signup policy.

## Render deployment

The root `render.yaml` defines one Node web service with a persistent disk. One instance is intentional: Baileys session files are stored on that disk and should not be shared by multiple app instances.

Before applying the Blueprint, review Render's current service and disk charges. The web service plan and persistent disk may incur monthly costs. Set the two manual secrets in the Render Environment page:
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

Do not paste the service-role secret into chat, GitHub, or the browser. After deploy, open the service URL and check `/healthz`.

## Security notes

- HTTPS is provided by Render for the deployed dashboard.
- Supabase Auth JWTs are validated server-side on every API request.
- Session directories are named using a one-way hash of the Supabase user ID and created with restrictive file permissions.
- Session credentials stay on the private persistent disk; they are never returned by the API.
- Disconnect removes the local session directory and requests logout from WhatsApp.
- Do not add logging for pairing codes, auth state, or message contents.

## Existing bot

The original command set remains in `src/commands`. Each tenant gets its own settings file. The legacy single-session entry point remains available via `npm run start:single`.
