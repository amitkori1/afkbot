# Minecraft Java AFK bot for Railway

## Deploy
1. Create a private GitHub repo and upload these files (bot.js must be at the top level).
2. In Railway: New Project > Deploy from GitHub repo > pick the repo.
3. Open the service > Variables, add the settings below, then deploy.
4. Check the deploy logs for "Joined the server". No domain or port is needed.

## Variables (all optional)
Server is hardcoded to 3bgm.aternos.me:21844. If the port changes, edit `port` in bot.js.

| Name | Value |
|---|---|
| BOT_USERNAME | default AFKBot |
| AUTH | offline (default) or microsoft |
| MC_VERSION | optional, e.g. 1.21.11; blank = auto |
| BOT_PASSWORD | only if your server uses /register and /login |
| MOVE_INTERVAL | seconds between movements, default 20 |

## Server setup
- AUTH=offline needs online-mode=false. This lets anyone join with any name,
  so turn on a whitelist and a login plugin such as AuthMe.
- To keep online mode on, use AUTH=microsoft with a second Minecraft account.
  Set BOT_USERNAME to its email and follow the sign-in code in the logs.
  Add a Railway volume at /data and set AUTH_CACHE=/data/auth so it stays signed in.
- Whitelist the bot and put it somewhere safe from mobs, or in creative/spectator.
