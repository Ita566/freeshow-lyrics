# Troubleshooting
| Problem | Try |
|---|---|
| Build: cannot create symbolic link | Turn on Developer Mode, delete `%LOCALAPPDATA%\electron-builder\Cache\winCodeSign`, rebuild |
| "Cannot reach FreeShow" | Turn on the API; check port 5506 |
| Connected but no lyrics | Put a text slide live; check the layout is not disabled |
| "Web feed could not start" | Another program, or a second copy, is using port 8765 |
| Overlay shows old design | Turn the overlay off and on |
| Lyrics appear twice | Untick **Show lyrics**; turn off the slide layer |
| Changes not on the output | Turn **Live** on |
| Note tags ignored | Tag in Edit view and choose "Only slides tagged in Notes" |
| Stutter | Lower Blur, close Settings, use a still background |
| Windows warns about the app | It is unsigned; build it yourself or check the source |

To report a problem, include your Windows, FreeShow and app versions, and the text from **Copy last FreeShow reply** (remove any lyrics).
