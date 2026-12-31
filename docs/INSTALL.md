# Installation
## 1. Requirements
- Windows 10 or 11, 64-bit
- FreeShow with the API available
- To build: Node.js (current LTS), internet access

## 2. Get the app
**From a release:** if the repository offers an `.exe` under Releases, download and run it. It is portable and needs no installer.

**Build it yourself:**
1. Download the repository (**Code → Download ZIP**) and extract it.
2. Double-click `build.bat`. The first build downloads several packages.
3. Open the `.exe` in `dist`.

Warnings about deprecated packages come from the build tools and do not stop the build. Do not run `npm audit fix --force`.

## 3. Set up FreeShow
1. **Settings → Connections:** turn on the API. The app uses `http://localhost:5506`.
2. Start FreeShow Lyrics and put a song live.
3. Check `http://127.0.0.1:8765` in a browser: the lyrics should appear (white text on a white page can be hard to see).
4. Choose one display method below.

### A. FreeShow overlay (recommended)
1. Create an overlay and add a **Website** item: `http://127.0.0.1:8765`.
2. Stretch it over the whole slide and turn the overlay on.
3. In the output style keep **overlays** and **backgrounds** on, **slide** off.
4. In the tray menu untick **Show lyrics**.
5. Optional: turn on NDI for that output to send lyrics and background to other software.

### B. Directly on a screen
Tick **Show lyrics** and pick a **Screen** in the tray menu. This layer is not part of FreeShow's NDI, stream or recording.

Menu names in FreeShow can differ between versions.

## Updating
Quit from the tray, build the new version in a new folder, open it, then turn the overlay off and on. Settings and presets are kept.

## Uninstalling
Delete the `.exe`. To remove settings too, delete the app's folder (`freeshow-lyrics` or `FreeShow Lyrics`) in `%APPDATA%`.
