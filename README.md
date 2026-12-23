# PKL Expo Experience

Interactive 3D app for PKL Logistics, made for a vertical (9:16) standing touchscreen at an expo. Arabic and English. Runs fully offline.

## Run it

Open `index.html` in Chrome or Edge. There is nothing to install or build, and no internet is needed.

For the expo screen, start Chrome in kiosk mode:

```
chrome --kiosk --incognito "file:///C:/pkl-expo/index.html"
```

## What is inside

| Screen | What it does |
| --- | --- |
| Idle | The warehouse pulls apart and rebuilds, day to night. Visitors pick a language. |
| Projects | Map of the Kingdom and the four projects. |
| Sudair Industrial Park | Guided 3D flight in four stops: arrival, scale, location, inside. Touch to take over. |
| Warehouse | Drag up to pull it apart into six layers, tap a layer to read about it. |

- The app returns to the idle screen after 60 seconds without touch.
- Staff settings (picture quality): tap the PKL logo five times quickly.

## Files

| Path | Contents |
| --- | --- |
| `index.html` | Page markup and all styles |
| `js/data.js` | Project facts and all English and Arabic text |
| `js/app.js` | Screens, camera, touch, reset |
| `js/models.js` | 3D warehouse, Sudair site, Kingdom map |
| `js/kit.js` | Materials, trucks, trees, lighting |
| `js/assets.js` | Embedded logo and Kingdom outline |
| `js/three.bundle.js` | three.js 0.170, bundled from `tools/three-entry.js` |
| `fonts/`, `img/` | Local fonts and project photos |

## Status

- Done: idle, projects map, Sudair, warehouse.
- Next: 3D for Spark, Uhud and Airport Road.
- 3D models are illustrative.
