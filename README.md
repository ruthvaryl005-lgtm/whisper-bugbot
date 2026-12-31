<p align="center"><img src="assets/banner.jpg" width="360" alt="Whisper BugBot"></p>

# whisper-bugbot 👑🎀

**Dangerous Bugbot** — a WhatsApp bot. *Powered by Nappier Girl.*

Group protection, stickers, fonts, converters, tools and games. Send `.menu` for the full list.

## Run it (Node 22.18+)

```bash
git clone https://github.com/ruthvaryl005-lgtm/whisper-bugbot
cd whisper-bugbot
npm install
cp .env.example .env   # put your number in PHONE_NUMBER
npm start
```

Enter the pairing code only in your own WhatsApp app: Linked devices → Link a device → Link with phone number. Never send the pairing code or the `auth/` folder to anyone.

The bot starts in **private** mode (only you). Send `.mode public` to let others use it.

Set `BOT_PREFIX` in `.env` to change the command prefix (default: `.`). On Android (Termux), do not use the Termux-reserved `PREFIX` variable; the bot intentionally uses `BOT_PREFIX`.

On Android (Termux): install a current Node.js 22.18+ release, then run `npm install` (stickers may be unavailable on some devices).

## Deploy on Render

1. Open the [Render Blueprint page](https://dashboard.render.com/blueprint/new?repo=https://github.com/ruthvaryl005-lgtm/whisper-bugbot).
2. Review the proposed Background Worker and its monthly cost before applying it.
3. During setup, enter `PHONE_NUMBER` privately in Render (country code and digits only). Do not post it in GitHub issues or chat.
4. The Blueprint mounts a 1 GB persistent disk at `/var/data`; WhatsApp credentials and bot settings are stored there.
5. After the first deploy, open the worker's Logs and use the pairing code only inside WhatsApp → Linked devices → Link a device → Link with phone number.

The bot remains in private mode by default. Keep the pairing code and the contents of `auth/` private. Do not create a second running copy with the same WhatsApp session.

## Good to know

- This uses Baileys, an unofficial library. WhatsApp can ban numbers that use it, so consider a spare number.
- Never share or upload the `auth/` folder; it gives access to your WhatsApp.
- No anti-delete and no view-once saving, by design.
