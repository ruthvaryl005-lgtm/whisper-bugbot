<p align="center"><img src="assets/banner.jpg" width="360" alt="Whisper BugBot"></p>

# whisper-bugbot 👑🎀

**Dangerous Bugbot** — a WhatsApp bot. *Powered by Nappier Girl.*

Group protection, stickers, fonts, converters, tools and games. Send `.menu` for the full list.

## Run it (Node 20+)

```bash
git clone https://github.com/ruthvaryl005-lgtm/whisper-bugbot
cd whisper-bugbot
npm install
cp .env.example .env   # put your number in PHONE_NUMBER
npm start
```

Enter the pairing code in WhatsApp → Linked devices → Link with phone number.

The bot starts in **private** mode (only you). Send `.mode public` to let others use it.

On Android (Termux): `pkg install nodejs git`, then `npm install --omit=optional` (stickers are off there).

## Good to know

- This uses Baileys, an unofficial library. WhatsApp can ban numbers that use it, so consider a spare number.
- Never share or upload the `auth/` folder; it gives access to your WhatsApp.
- No anti-delete and no view-once saving, by design.
