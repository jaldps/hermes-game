# Brawl Girls Modeling: credits

- **Models, outfits, bows:** Bowbrawl's own (`../archer/characters/`), whose bodies are baked from the **MakeHuman** base mesh (CC0 1.0). Some hairstyles come from Ridgeline's `strands.js`. This game imports them; it keeps no copies.
- **Realistic women:** faces, skins, hair and their material come from Brawl Girls Fashion Life (`../fashionlife/real.js`, `fit.js`, `film.js`, `real/`); sources and licences in `../fashionlife/CREDITS.md`.
- **Audience:** twelve women (`guests.*`, see the end of this page) and 16 people (`people.*`) baked by `dev/bake_people.html` from Ridgeline's **MakeHuman** bodies, skin and hair photographs (CC0 1.0). They are not pictures of real, identifiable people.
- **Poses, fabrics, runway, studio, furniture:** original code (`poses.js`, `poses_more.js`, `book.js`, `girl.js`, `fabric.js`, `stage.js`, `props.js`), except the poses below.
- **258 photo poses (`poses_fc.js`):** Assets from FigureCue (https://figurecue.com), licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Changed: from the mannequin pictures of the Open Pose Pack v2026.12.09 we worked out joint positions, adapted them to our models, furniture and high heels, corrected many by hand and renamed some. The pictures themselves are not in the game.
- **342 more poses (`poses_ref.js`, `poses_ref2.js`, `poses_ref3.js`):** postures worked out by hand from pictures of the WaveSpeed AI Pose Gallery (https://wavespeed.ai/free-tools/ai-pose-gallery) supplied by the project owner. The pictures themselves are not in the game.
- **Recorded dances (`dance_data.js`, `dances.js`):** motion read with `tools/body/scan/dance.html` from animation files supplied by the project owner, then fitted to our figures, heels and pole. Arms hip hop, Belly dance, Booty hip hop, Rumba, Snake hip hop: Mixamo clips. Twerk and Pole dance: clips inside two downloaded models; their authors and licences are not recorded in the files (to be confirmed). No model, picture or original animation file is in the game.
- **Music and sounds:** synthesized with the Web Audio API (`audio.js`).
- **Type:** `web/shared/fonts.css`. **three.js** (MIT License), vendored in `web/lib/`.

## Where the poses come from
Written from posing guides (ideas only, no images used):
- Standing: S-curve, hand on hip, weight on the back foot, crossed legs, body at three quarters. Adorama "Female model poses", Skylum, Shotkit, Backstage.
- Seated: edge of the seat, legs crossed, elbows on knees, leaning back. Adorama "Sitting poses", Skylum, Format, Picsart. The three wide-stance ones have no source of their own.
- Floor: side-lying, sitting with one arm back, kneeling. Expert Photography, Shotkit "Fashion poses".
- Back: turned 45 degrees away, looking over the shoulder. Digital Photography School, Wedio, Backstage.
- Groups: different heights, triangle, the middle one nearer the camera. SLR Lounge.
- Runway: narrow line of steps, level gaze, pose at the end for a few seconds, half turn. Backstage "How to walk like a model", Groupon, John Casablancas.

## Dresses and walks from finished models
Laced Midnight Dress, Slanted Black Dress, Net over Red Lace, Stage Nurse Dress, and the walks other than Catwalk: sources and permission in `../fashionlife/CREDITS.md`.

## Recorded movements from open libraries
- **Modern dance, Pirouette, Whirl, Lambada, Charleston, Temple dance, Lotus dance, Yoga, Salsa for two:** the data used in this project was obtained from [mocap.cs.cmu.edu](http://mocap.cs.cmu.edu). The database was created with funding from NSF EIA-0196217. Recordings 05_07, 49_18, 55_01, 55_02, 93_03, 94_09, 94_12, 111_39 and 60_15 with 61_15; cut, turned to face the camera and fitted to our figures and heels. "Pole sway", "Pole snake" and "Pole, low" put a pole into the hand of Lambada, Snake hip hop and Twerk.
- **Walks Head high, Foot over foot, All hips, Good news, Swagger (`walks_more.js`):** [100STYLE dataset](https://www.ianxmason.com/100style/) by Ian Mason, Sebastian Starke and Taku Komura, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), modified: one double step each, on the spot.
- **Twelve women of the audience (`guests.*`):** sources in `../fashionlife/CREDITS.md`, among them [JAV 03](https://sketchfab.com/3d-models/jav-03-0f21e495a7124dc589c824baedce5927) by DENNISS75 (CC-BY 4.0, modified).
- **The woman sitting on the runway (`sitter.bin`):** [Ooh I](https://sketchfab.com/3d-models/ooh-i-dc17762fcbc34228b3e003e78b170a83) by [DENNISS75](https://sketchfab.com/DENNISS75), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), modified: fewer triangles, other colours, bones and five movements.
