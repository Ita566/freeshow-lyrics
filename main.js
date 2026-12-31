const { app, BrowserWindow, Tray, Menu, screen, ipcMain, clipboard } = require('electron')
const fs = require('fs'), path = require('path')
const ICON = require('path').join(__dirname, 'icon.ico')
let sent = '', win, tray, cfg, cfgFile, lastReply = '', status = 'Starting', shows = {}

// Local web feed, so FreeShow can show the lyrics inside an overlay
const clients = new Set(), latest = {}
const line = (type, data) => `event: ${type}\ndata: ${JSON.stringify(data)}\n\n`
function send(type, data) {
  latest[type] = data
  win.webContents.send(type, data)
  if (type === 'state') panel?.webContents.send(type, data)
  for (const res of clients) res.write(line(type, data))
}
function serve() {
  require('http').createServer((req, res) => {
    if (req.url === '/events') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' })
      clients.add(res); req.on('close', () => clients.delete(res))
      for (const type of ['style', 'state']) if (latest[type]) res.write(line(type, latest[type]))
    } else {
      res.writeHead(200, { 'Cache-Control': 'no-store', 'Content-Type': 'text/html; charset=utf-8' })
      res.end(fs.readFileSync(path.join(__dirname, 'lyrics.html')))
    }
  }).on('error', e => require('electron').dialog.showErrorBox('FreeShow Lyrics', 'Web feed could not start: ' + e.message))
    .listen(8765, '127.0.0.1')
}
const defaults = { url: 'http://localhost:5506', display: -1, fontSize: 6, font: 'Segoe UI', color: '#ffffff', visible: true, live: true, held: null,
  weight: 700, italic: false, caps: false, tracking: 0, lineHeight: 1.25, gap: 0.7, duration: 0.4,
  upcoming: 0.6, fadeStep: 0.15, position: 40, activeColor: '#ffffff',
  align: 'center', animStyle: 'smooth', easing: 'gentle', depth: 120, tilt: 25, perspective: 1200,
  lag: 0.25, spread: 20, drift: 0, activeScale: 1.1, otherScale: 0.85, rise: 6, trMode: 'none', trKey: 'TR', trLines: '2', mainLines: 2, blur: 1, shadow: 1, tSize: 70, tWeight: 400, tItalic: false, tGap: 0.15, tActiveColor: '#ffd25a', tColor: '#cccccc', presets: {}, preset: '' }
const look = o => Object.fromEntries(Object.entries(o).filter(([k]) => !['url', 'display', 'visible', 'live', 'held', 'presets', 'preset'].includes(k)))
const push = () => send('style', { ...cfg, ...(cfg.live ? {} : cfg.held) })
const apply = change => { Object.assign(cfg, change); save(); push(); return cfg }
let panel
function openSettings() {
  if (panel) return panel.focus()
  panel = new BrowserWindow({ icon: ICON, width: 1120, height: 740, minWidth: 860, backgroundColor: '#14131f', autoHideMenuBar: true, webPreferences: { nodeIntegration: true, contextIsolation: false } })
  panel.loadFile('settings.html').then(() => panel?.webContents.executeJavaScript('loadFonts()', true))
  panel.on('closed', () => panel = null)
}
const migrate = o => o && !o.trMode && (o.alternate || o.mainLines > 0) ? { ...o, trMode: o.alternate ? '1' : 'first' } : o
const load = () => { try { return { ...defaults, ...migrate(JSON.parse(fs.readFileSync(cfgFile, 'utf8'))) } } catch { return { ...defaults } } }
let saving
const write = () => { clearTimeout(saving); saving = null; fs.writeFileSync(cfgFile, JSON.stringify(cfg, null, 2)) }
const save = () => { clearTimeout(saving); saving = setTimeout(write, 300) }

async function api(action, data = {}) {
  const res = await fetch(cfg.url, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, ...data }), signal: AbortSignal.timeout(2000) })
  let out = await res.text()
  lastReply = action + ': ' + out.slice(0, 4000)
  try { out = JSON.parse(out) } catch { return null }
  if (typeof out === 'string') try { out = JSON.parse(out) } catch {}
  return out && out.data !== undefined ? out.data : out
}

// Finds the live slide reference wherever it sits in the reply
function findSlide(o, depth = 0) {
  if (!o || typeof o !== 'object' || depth > 5) return null
  if (o.id && typeof o.index === 'number') return o
  if ('slide' in o) return findSlide(o.slide, depth + 1)
  for (const v of Object.values(o)) { const f = findSlide(v, depth + 1); if (f) return f }
  return null
}

const textOf = slide => (slide?.items || []).flatMap(i => i.lines || [])
  .map(l => (l.text || []).map(t => t.value || '').join('').trim()).filter(Boolean).join('\n')

// Same order FreeShow uses: each parent slide, then its children
function flatten(show, layoutId) {
  const layout = show.layouts?.[layoutId || show.settings?.activeLayout]
  const out = []
  for (const ref of layout?.slides || []) {
    const parent = show.slides?.[ref?.id]
    if (!parent) continue
    const hide = /^(title|blank)$/i.test((parent.group || '').trim())
    out.push({ text: hide || ref.disabled ? '' : textOf(parent), note: parent.notes || '' })
    for (const id of parent.children || []) {
      if (!show.slides[id]) continue
      const off = ref.children?.[id]?.disabled
      out.push({ text: hide || off ? '' : textOf(show.slides[id]), note: show.slides[id].notes || '' })
    }
  }
  return out
}

let state_live = false
async function tick() {
  try {
    const ref = findSlide(await api('get_output'))
    let state = { lines: [], index: -1 }
    if (ref) {
      let c = shows[ref.id]
      if (!c) c = shows[ref.id] = { show: await api('get_show', { id: ref.id }), time: Date.now() }
      else if (Date.now() - c.time > 3000) {
        c.time = Date.now()
        api('get_show', { id: ref.id }).then(show => { if (show?.slides) c.show = show }).catch(() => {})
      }
      if (c.show?.slides) state = { key: ref.id + ref.layout, lines: (c.from === c.show && c.layout === ref.layout) ? c.lines : (c.from = c.show, c.layout = ref.layout, c.lines = flatten(c.show, ref.layout)), index: ref.index }
    }
    state_live = !!state.lines.length
    status = state.lines.length ? 'Following FreeShow' : 'Connected, no live song'
    const next = JSON.stringify(state)
    if (next !== sent) { sent = next; send('state', state) }
  } catch {
    status = 'Cannot reach FreeShow. Turn on its API.'
  }
  if (status !== tray.shown) tray.setToolTip('FreeShow Lyrics: ' + (tray.shown = status))
  setTimeout(tick, status.startsWith('Cannot') ? 1000 : state_live ? 40 : 120)
}

function place() {
  const all = screen.getAllDisplays()
  const d = all.find(x => x.id === cfg.display) || all.find(x => x.id !== screen.getPrimaryDisplay().id) || all[0]
  win.setBounds(d.bounds)
  cfg.visible ? win.showInactive() : win.hide()
  push()
  menu()
}

function menu() {
  const set = change => () => { Object.assign(cfg, change); save(); place() }
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Show lyrics', type: 'checkbox', checked: cfg.visible, click: set({ visible: !cfg.visible }) },
    { label: 'Screen', submenu: screen.getAllDisplays().map((d, i) => ({ label: `Screen ${i + 1} (${d.size.width}×${d.size.height})`, click: set({ display: d.id }) })) },
    { label: 'Settings…', click: openSettings },
    { label: 'Copy last FreeShow reply', click: () => clipboard.writeText(status + '\n' + lastReply) },
    { label: 'Quit', click: () => app.quit() }
  ]))
}

app.setAppUserModelId('local.freeshow.lyrics')
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion')
app.commandLine.appendSwitch('disable-renderer-backgrounding')
if (!app.requestSingleInstanceLock()) app.quit()
else app.whenReady().then(() => {
  app.on('second-instance', openSettings)
  app.on('before-quit', () => saving && write())
  app.on('window-all-closed', () => {})
  ipcMain.handle('get', () => cfg)
  ipcMain.handle('live', (e, on) => apply({ live: on, held: on ? null : look(cfg) }))
  ipcMain.handle('nav', async (e, action) => {
    try { await api(action === 'next' ? 'next_slide' : 'previous_slide'); return true } catch { return false }
  })
  ipcMain.handle('state', () => latest.state)
  ipcMain.handle('reset', () => { return apply({ ...look(defaults), preset: '' }) })
  ipcMain.handle('savePreset', (e, name) => apply({ presets: { ...cfg.presets, [name]: look(cfg) }, preset: name }))
  ipcMain.handle('loadPreset', (e, name) => apply({ ...look(defaults), ...migrate(cfg.presets[name]), preset: name }))
  ipcMain.handle('deletePreset', () => { const presets = { ...cfg.presets }; delete presets[cfg.preset]; return apply({ presets, preset: '' }) })
  ipcMain.on('set', (e, change) => apply(change))
  cfgFile = path.join(app.getPath('userData'), 'settings.json'); cfg = load()
  win = new BrowserWindow({ frame: false, transparent: true, focusable: false, skipTaskbar: true, resizable: false, show: false,
    webPreferences: { nodeIntegration: true, contextIsolation: false, backgroundThrottling: false } })
  win.setIgnoreMouseEvents(true)
  win.setAlwaysOnTop(true, 'screen-saver')
  tray = new Tray(ICON)
  tray.on('double-click', openSettings)
  serve()
  win.loadFile('lyrics.html').then(() => { place(); tick() })
  setInterval(() => cfg.visible && win.moveTop(), 10000)
  screen.on('display-added', place); screen.on('display-removed', place)
})
