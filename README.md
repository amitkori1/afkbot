# Minecraft Java AFK bot

## Deploy to Render
1. Push this repository to GitHub.
2. In Render, choose **New > Blueprint** and select the repository. Render reads
   `render.yaml` and creates an always-on background worker.
3. Add any needed variables in the worker's Environment settings.
4. Check the deploy logs for "Joined the server". No public domain or web port is needed.

This bot must run as a Render **Background Worker**, not a Web Service. Background
Workers require a paid Render instance; free web services are not suitable for this
always-on process.

## Variables (all optional)
The default server is `3bgm.aternos.me:21844`.

| Name | Value |
|---|---|
| MC_HOST | Minecraft Java server hostname |
| MC_PORT | Minecraft Java server port |
| BOT_USERNAME | default AFKBot |
| AUTH | offline (default) or microsoft |
| MC_VERSION | optional, e.g. 1.21.11; blank = auto-detect |
| BOT_PASSWORD | only if your server uses /register and /login |
| MOVE_INTERVAL | seconds between movements, default 20 |

## Server setup
- AUTH=offline needs online-mode=false. This lets anyone join with any name,
  so turn on a whitelist and a login plugin such as AuthMe.
- To keep online mode on, use AUTH=microsoft with a second Minecraft account.
  Set BOT_USERNAME to its email and follow the sign-in code in the logs.
  Configure persistent storage and set AUTH_CACHE to its path so it stays signed in.
- Whitelist the bot and put it somewhere safe from mobs, or in creative/spectator.
