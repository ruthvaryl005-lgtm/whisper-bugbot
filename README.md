<p align="center"><img src="assets/banner.jpg" width="360" alt="Whisper BugBot"></p>

# Whisper BugBot

A private, single-owner WhatsApp bot dashboard with a separate WhatsApp session, settings file, and optional local message archive.

## Included

- Supabase email/password sign-in.
- Server-side owner-email allowlist: only the configured `OWNER_EMAIL` can use dashboard APIs or connect a WhatsApp session.
- A private dashboard to pair, inspect connection status, and disconnect your own WhatsApp account.
- Isolated WhatsApp credentials and settings on a persistent disk.
- Reconnect handling with duplicate-launch protection and graceful shutdown.
- Existing bot commands, group moderation tools, and media conversion commands.
- Optional private text archive and separate opt-in media archive, deletion alerts for previously archived messages, archive search, media listing/retrieval, and clear controls.

## Archive privacy and limitations

The archive is OFF by default. Enable it from your own WhatsApp chat with `.archive on`. Use `.archive status`, `.archive search <word>`, `.archive off`, and `.archive clear confirm` to manage it.

Only new eligible direct-message text is stored, with a 500-entry limit. Media archiving is a separate opt-in setting and stores only supported image/video/audio/PDF attachments up to 5 MB each, with a 50 MB total cap. Group messages, your own outgoing messages, view-once messages, and disappearing/ephemeral messages are excluded. Media is not automatically enabled. Use `.archive media list` and `.archive media get <n>` to inspect and retrieve saved attachments. Deletion alerts can only identify messages that were archived before a supported revoke event arrived. This is not a way to recover messages deleted before the bot received them. Archive data is stored locally on the persistent disk and is retained when you disconnect; use `.archive clear confirm` to erase it. Do not use this feature to monitor anyone without their knowledge or authorization.

## WhatsApp notice

This project uses Baileys, an unofficial WhatsApp Web integration. It is not endorsed by WhatsApp. WhatsApp may restrict accounts using unofficial clients. Pair only your own account from your own WhatsApp app. Never share pairing codes or session folders.

## Local setup

Requirements: Node.js 22.18 or newer.

```bash
git clone https://github.com/ruthvaryl005-lgtm/whisper-bugbot
cd whisper-bugbot
npm install
cp .env.example .env
```

Set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `OWNER_EMAIL` in `.env`. The owner email must match the email of the Supabase Auth account you will use. Keep the service-role secret private; never place it in browser code, GitHub, or chat.

Then run `npm start` and open http://localhost:3000.

## Supabase

Apply `supabase/migrations/20261231000000_create_whatsapp_connections.sql`. Enable the Email provider and configure the Site URL and redirect URLs for your dashboard domain. Create your own Auth account and set the same email as `OWNER_EMAIL`.

## Render

The root `render.yaml` defines one Node web service with a persistent disk. One instance is intentional because WhatsApp session files are stored on that disk. Review Render's current service and disk charges before deploying.

Set these environment variables in Render:
- `OWNER_EMAIL`: your own Supabase Auth email address.
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

The Supabase URL and storage paths are supplied by the Blueprint. Check `/healthz` after deployment.

## Security notes

- API access is denied until `OWNER_EMAIL` is configured.
- Every protected API request validates its Supabase token and matches the account email against the server-side owner allowlist.
- Supabase RLS limits connection metadata reads to the authenticated user.
- WhatsApp credentials and archive files remain on the private persistent disk; they are never returned by the API.
- Do not log pairing codes, auth state, or message contents.
