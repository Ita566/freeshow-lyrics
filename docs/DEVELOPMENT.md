# Developer guide
## Run and build
`npm install`, `npm start`, `npm run dist`.

## Files
| File | Role |
|---|---|
| `main.js` | Tray, overlay window, FreeShow polling, presets, web feed |
| `lyrics.html` | Renderer for the screen layer, overlay web page and preview |
| `settings.html` | Settings window |
| `icon.ico` | App icon |

## Data flow
`main.js` asks FreeShow (`get_output`, `get_show`) by HTTP POST to port 5506, then sends `state` and `style` events to the screen window (IPC) and to web pages (server-sent events on `127.0.0.1:8765/events`). Settings drives its preview (`?preview`) with `postMessage`. Slide buttons call `next_slide` and `previous_slide`.

Settings are saved as `settings.json` in the app's `%APPDATA%` folder. Change `url` there if FreeShow's API is elsewhere. The web feed port is set in `main.js`.

## Releasing
1. Update the version in `package.json` and `CHANGELOG.md`.
2. Build and test with FreeShow.
3. Run the **Build Windows app** workflow, or push a `v*` tag.
4. Attach the `.exe` to a GitHub Release.
