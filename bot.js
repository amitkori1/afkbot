const mineflayer = require('mineflayer')
const http = require('node:http')

const env = process.env
const config = {
  host: env.MC_HOST || '3bgm.aternos.me',
  port: Number(env.MC_PORT || 21844),
  username: env.BOT_USERNAME || 'AFKBot',
  auth: env.AUTH || 'offline',          // 'offline' or 'microsoft'
  version: env.MC_VERSION || false,     // false = auto-detect
  password: env.BOT_PASSWORD || '',     // only for AuthMe-style /login plugins
  interval: Math.max(5, Number(env.MOVE_INTERVAL || 20)) * 1000
}


const log = (msg) => console.log(`[${new Date().toISOString()}] ${msg}`)
let retryDelay = 10000
let connectionStatus = 'starting'

const healthServer = http.createServer((req, res) => {
  if ((req.method !== 'GET' && req.method !== 'HEAD') ||
      (req.url !== '/' && req.url !== '/health')) {
    res.writeHead(404)
    res.end()
    return
  }

  const body = JSON.stringify({ status: 'ok', bot: connectionStatus })
  res.writeHead(200, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(body)
  })
  res.end(req.method === 'HEAD' ? undefined : body)
})

healthServer.on('error', (err) => {
  log(`HTTP server error: ${err.message}`)
  process.exit(1)
})
healthServer.listen(Number(env.PORT) || 10000, '0.0.0.0', () => {
  log(`HTTP health server listening on port ${healthServer.address().port}`)
})

function start () {
  connectionStatus = 'connecting'
  log(`Connecting to ${config.host}:${config.port} as ${config.username}`)
  let moveTimer = null
  let spawned = false
  let stableTimer = null
  const pending = new Set()

  const later = (fn, ms) => {
    const t = setTimeout(() => { pending.delete(t); fn() }, ms)
    pending.add(t)
  }

  const bot = mineflayer.createBot({
    host: config.host,
    port: config.port,
    username: config.username,
    auth: config.auth,
    version: config.version,
    viewDistance: 'tiny',               // keeps memory use low
    profilesFolder: env.AUTH_CACHE || './auth-cache'
  })

  // Small random actions, so the bot stays roughly where it is
  function act () {
    const actions = ['forward', 'back', 'left', 'right', 'jump', 'sneak']
    const action = actions[Math.floor(Math.random() * actions.length)]
    bot.setControlState(action, true)
    later(() => bot.setControlState(action, false), 400)
    bot.look(Math.random() * Math.PI * 2, 0).catch(() => {})
    bot.swingArm()
  }

  // 'spawn' also fires after respawns and world changes, so set up only once
  bot.on('spawn', () => {
    if (spawned) return
    spawned = true
    connectionStatus = 'connected'
    log('Joined the server')
    if (config.password) {
      later(() => bot.chat(`/register ${config.password} ${config.password}`), 2000)
      later(() => bot.chat(`/login ${config.password}`), 4000)
    }
    moveTimer = setInterval(act, config.interval)
    stableTimer = setTimeout(() => { retryDelay = 10000 }, 60000)
  })

  bot.on('death', () => log('Bot died, respawning'))
  bot.on('kicked', (reason) => log(`Kicked: ${JSON.stringify(reason)}`))
  // A failed version check never fires 'end', so errors before joining retry too
  let done = false
  function reconnect (reason) {
    if (done) return
    done = true
    clearInterval(moveTimer)
    clearTimeout(stableTimer)
    pending.forEach(clearTimeout)
    connectionStatus = 'reconnecting'
    log(`Disconnected (${reason}). Reconnecting in ${retryDelay / 1000}s`)
    setTimeout(start, retryDelay)
    retryDelay = Math.min(retryDelay * 2, 300000)
    bot._client.end()
  }

  bot.on('error', (err) => {
    log(`Error: ${err.message}`)
    if (!spawned) reconnect('could not join, is the server online?')
  })
  bot.once('end', reconnect)
}

process.on('SIGTERM', () => process.exit(0))
start()
