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
| Start | A 32-second film loops until someone touches the screen, then visitors pick a language. If the film cannot play, a live 3D warehouse takes its place. |
| Projects | Map of the Kingdom and the four projects. |
| Sudair Industrial Park | One unbroken flight from the map to the site, the street, and through the loading door. Touch to take over. |
| Spark Ready Factories | Built to scale from the concept masterplan. Five stops: arrival, scale, location, unit types, street level. |
| Inside | Walk around the warehouse: drag to look, tap the floor to walk, five points to discover. Illustrative interior. |
| How it is built | Drag up to pull the warehouse apart into six layers, tap a layer to read about it. |

- The app returns to the idle screen after 60 seconds without touch.
- Staff settings (picture quality): tap the PKL logo five times quickly.

## Files

| Path | Contents |
| --- | --- |
| `index.html` | Page markup and all styles |
| `js/data.js` | Project facts and all English and Arabic text |
| `js/app.js` | Screens, camera, touch, reset |
| `js/models.js` | 3D warehouse, Sudair site, Kingdom map |
| `js/spark.js` | Spark site, buildings, planting, traffic |
| `img/film.mp4`, `tools/film.js` | Start film and its shot list |
| `js/hall.js` | Warehouse interior, people, forklift, walking routes |
| `js/kit.js` | Materials, trucks, trees, lighting |
| `js/assets.js` | Embedded logo and Kingdom outline |
| `js/three.bundle.js` | three.js 0.170, bundled from `tools/three-entry.js` |
| `fonts/`, `img/` | Local fonts and project photos |

## Status

- Done: start film, projects map, Sudair, Spark, warehouse.
- Next: 3D for Uhud and Airport Road.
- 3D models are illustrative.
