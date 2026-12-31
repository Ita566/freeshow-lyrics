# FreeShow Lyrics

Scrolling, Spotify-style lyrics for [FreeShow](https://freeshow.app) on Windows. It follows the live slide and shows the lyrics on screen or inside a FreeShow overlay.

*Unofficial community project. Not affiliated with FreeShow, ChurchApps or Spotify.*
![FreeShow Lyrics main view](docs\Previews\Preview.gif)

| Smooth scroll | 3D space | Zoom focus |
|:---:|:---:|:---:|
| ![Smooth scroll](docs\Previews\Smooth Scroll.gif) | ![3D space](docs\Previews\3D Tilt Scroll.gif) | ![Zoom focus](docs\Previews\Zoom Scroll.gif) |

*Shown over a sample background. In FreeShow, the lyrics sit over your own background or video.*

*Shown over a sample background. In FreeShow, the lyrics sit over your own background or video.*

## Features

- Animation styles: Smooth scroll, 3D space, Parallax, Zoom focus, Fade and rise
- Font, size, weight, tracking, alignment, spacing, colours, blur and shadow
- Translation styling, including per-slide tags in slide notes
- Presets, live preview, slide controls and a Live on/off switch
- Web page output for FreeShow overlays

## Requirements

| Item | Needed |
|---|---|
| System | Windows 10 or 11, 64-bit |
| FreeShow | A recent version with the API turned on |
| To build | [Node.js](https://nodejs.org) current LTS and an internet connection |
| Ports | 5506 (FreeShow REST API), 8765 (lyrics page, this PC only) |

## Build

1. Download this repository and extract it.
2. Double-click `build.bat`.
3. Run the `.exe` in the `dist` folder.

If the build reports **Cannot create symbolic link**, turn on Windows Developer Mode, delete `%LOCALAPPDATA%\electron-builder\Cache\winCodeSign` and build again.

## Set up

1. In FreeShow, open **Settings → Connections** and turn on the **API**.
2. Start FreeShow Lyrics. It sits in the system tray; double-click the icon for Settings.
3. In FreeShow, create an overlay with a full-screen **Website** item set to `http://127.0.0.1:8765`, then turn the overlay on.
4. In your output style, turn the **slide** layer off and keep overlays and backgrounds on.
5. Right-click the tray icon and untick **Show lyrics**, so they are not shown twice.
6. For NDI, turn on NDI for the FreeShow output. The lyrics are part of that picture.

Without an overlay, tick **Show lyrics** and choose a **Screen** from the tray menu.

## Translations

In **Settings → Translation**, choose a line pattern, or **Only slides tagged in Notes**. Type tags in the slide's notes in FreeShow's **Edit** view (not the notes panel in Show view).

| Note | Translation lines |
|---|---|
| `TR` | the default set in Settings |
| `TR: 2` | line 2 |
| `TR: 3-4` | lines 3 and 4 |
| `TR: last` | last line |

## Troubleshooting

- **No lyrics:** check the API is on and a song is live. Tray → **Copy last FreeShow reply** shows the status. Remove song lyrics from it before posting it publicly.
- **Overlay looks old after an update:** turn it off and on.
- **Stutter:** lower Blur, close Settings, and try a still background.
- **SmartScreen warning:** the app is not code-signed. See [Disclaimer](DISCLAIMER.md).

## Credits

Inspired by [propresenter-lyrics](https://github.com/JoshNassar94/propresenter-lyrics) by Josh Nassar. Built with help from Claude, by Anthropic.

## Documentation

- [Installation](docs/INSTALL.md)
- [User guide](docs/USER_GUIDE.md)
- [Translations](docs/TRANSLATIONS.md)
- [Troubleshooting](docs/TROUBLESHOOTING.md)
- [Developer guide](docs/DEVELOPMENT.md)

## Licence

Source-available under [MIT with the Commons Clause](LICENSE). You may use, change and share it free of charge, but you may not **sell** it, including paid services whose value comes mainly from this software. Churches and organisations may use it in their services and streams. This is not an OSI-approved open source licence.

See also [third-party notices](THIRD_PARTY_NOTICES.md) and the [disclaimer](DISCLAIMER.md).
