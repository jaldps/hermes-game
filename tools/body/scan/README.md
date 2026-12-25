# Bring the face, skin and hair of a GLB woman into Brawl Girls Fashion Life

1. Copy this folder to `web/games/fashionlife/dev/_tmp/` and put the model there as `w.glb` (do not commit it).
2. Run `java Drop.java <folder for the results>`: a receiver on 127.0.0.1:8099.
3. Open `dev/_tmp/reg.html`. In the page, `import('./fit.js')` lays our head over hers, `bake.js` moves her
   colours to our texture layout, `out.js` adds the face to `real.bin`, `hair.js` cuts out her hair.
4. Copy the results to `real/` and add the entries in `real.json`, `skins.json`, `head.json` and `real.js`.

The landmarks in `fit.js` and the hairline in `hair.js` were set by hand for "Woman Base Mesh": another
model needs its own. All sliders and clothes keep working because the body is still ours.

## Character Creator models (CC3+, CC4)
They all share one mesh and one texture layout, so nothing is set by hand:

1. In `dev/_tmp/`: the model as `<m>.fbx`, its pictures as `t/<m>_head.jpg`, `_haira.jpg` (opacity), `_hairc.jpg` or `_hairb.jpg` (strands).
2. `view.html?m=<m>`, then `import('./pull.js')`: writes `<m>_raw.bin` (head, eyes, lashes, hair). Copy it back to `dev/_tmp/`.
3. `cc.html?m=<m>`, then `ccfit.js` (finds the landmarks on both heads and fits), `ccbake.js` (skin, and both heads side by side to compare), `ccout.js` (face, skin, hair).
4. `java Append.java real.bin face_<name>.bin` adds the face and prints the offset for `real.json`; then as in step 4 above.

`run.js` does steps 2 and 3 for the other models too (`any.html?m=<m>`); `trim.js` drops the hair that lies inside the head.

## Clothes of a finished model
`Bind.java` (in `tools/body/`) lays a garment made for another body on the MakeHuman base and writes a `.mhclo`; `bind.txt` holds the landmarks, `BindTex.java` its pictures, `dress-ts.txt` the options for `Dress.java`.

## A walk
`gait.html?f=<name>` reads a Mixamo skeleton with one walk; `bake()` in the page returns the data of `web/games/runway/walk_*.js`.
