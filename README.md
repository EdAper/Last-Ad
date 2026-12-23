# Last Ad • v10

Open the extracted Last-Ad folder containing package.json in VS Code. The game runs in a browser using JavaScript, Canvas 2D and Web Audio. All gameplay and assets are local. The snapshot matches release 10, including gate timing, glass breaks and pickup chimes.

## Play or edit

- For a quick play, open **dist/index.html** in your browser after extracting the ZIP.
- For development, install Node.js with npm (tested on Node 24). Open Terminal → New Terminal in VS Code. Run **npm start** and open **http://127.0.0.1:4173/**. No npm install is needed. Save an edit and refresh the browser. Press Ctrl+C to stop. On Windows, if PowerShell blocks npm, use **node dev.mjs**.
- Use the arrow keys, click a lane, or drag. The browser's responsive device mode works well for testing portrait views.
- Local saves live in browser storage for that address. Your phone's progress stays separate. To test the later sectors, open **http://127.0.0.1:4173/?return=8** in a private window. This unlocks through Sector 8 in that browser session and credits the earlier cases.
- **npm test** runs the regression tests. **npm run build** regenerates dist/index.html. Open **http://127.0.0.1:4173/index.html** to check the bundled version. Neither command publishes anything.

## First edit

Open dist/engine.js and search for **count=7+** near the top. Change the 7 to 12, save, refresh the development page and start Sector 1. You should start with five extra soldiers. Undo the change to restore balance. Some tests expect the original starting count.

## Source map

| File | What to edit |
| --- | --- |
| dist/engine.js | Run constructor, starting squad, Titan HP, enemy spawning, gate math, power-ups, collisions and difficulty |
| dist/game.js | Controls, drawing, HUD, gate effects, animation loop and synthesized audio. Search for catchLine, arrivalFx, pickupChime or shatterSound. |
| dist/menu.js | Sector selection, progress, help, pause and results |
| dist/skins.js | Rarity weights, suits, Kukri Cases, saved inventory and equipment |
| dist/coast.js | Canvas scaling, road perspective, island scenery and lane coordinates |
| shell.html | HTML, CSS and order of scripts loaded in development |
| dist/*.webp | Runtime sprite sheets and previews |
| dist/icon.png, dist/bold.ttf, dist/OFL.txt | App icon, typeface and font license |
| build.mjs, test.cjs | Bundle generator and automated tests |
| dev.mjs, package.json | Local development server and shortcuts included with this export |

**Keep the dist folder.** The five JS files there are editable source. Only dist/index.html is generated and overwritten by the build. Keep a backup or commit your extracted folder to Git before experimenting.

## Optional artwork workflow

You can edit the WebP sheets directly and rebuild. Preserve frame sizes, order and transparency. No 3D tools are needed to change gameplay. Sounds are synthesized in game.js.

The original transparent frames are in art/render (soldier, enemy, Titan and archer) and art/looks (skins and case). To edit individual PNGs and regenerate all WebP sheets, run the following from the project root with Python and Pillow installed. Back up any direct WebP edits first.

    python -m pip install Pillow
    python art/pack.py
    npm run build

The optional Blender scripts construct models procedurally. They clear scene objects, so use a fresh background process as shown. These commands overwrite the corresponding PNGs. Blender 4.3.2 was used. The output paths have been adjusted to stay inside this folder.

    blender -b --factory-startup -P art/cast.py
    blender -b --factory-startup -P art/arch.py
    blender -b --factory-startup -P art/skins.py

Run the packing and build commands afterward. The original Bash/ImageMagick alternative for the skin sheets alone is art/pack.sh. Different encoders may produce slightly different pixels. The shipped sheets and game bundle are the original v10 files.
