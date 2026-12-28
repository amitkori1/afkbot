# Minecraft Java AFK bot

## Deploy to Render
1. Push this repository to GitHub.
2. In Render, choose **New > Blueprint** and select the repository. Render reads
   `render.yaml` and creates a free Web Service.
3. Add any needed variables in the service's Environment settings.
4. Check the deploy logs for "Joined the server". The service responds to HTTP on
   `/health`; no extra web server or port configuration is needed.

Render's free Web Services sleep after a period without inbound requests. The bot
will disconnect while the service sleeps and reconnect when Render wakes it; this
is suitable for free testing, but not for reliably staying online 24/7. The local
filesystem is also temporary, so Microsoft auth state won't persist across restarts.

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
  On a paid instance with persistent storage, set AUTH_CACHE to the mounted path
  so it stays signed in.
- Whitelist the bot and put it somewhere safe from mobs, or in creative/spectator.
