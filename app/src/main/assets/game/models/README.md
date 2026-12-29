# GLB model assets for THE LAST STATION

## Imported monster model

- `horror_monster.glb` — imported into this folder and packaged into the Android build.
- Source: **Bruh im Dead FR FR**, creator **Lagst**.
- Source page: https://sketchfab.com/3d-models/bruh-im-dead-fr-fr-1f3a0f238d954062af2855e4db116466
- License declared in the GLB metadata: **CC BY 4.0**.

The source file contains 3 skinned meshes, a 115-joint skeleton and one source animation clip with a single sampled frame. The in-game runtime therefore adds procedural skeletal idle, walk and alert motion instead of relying on that static source clip.

The Android game loads the GLB locally with the bundled Three.js r128 runtime and GLTFLoader. No runtime network download is required for the model or loader.

## Other planned model assets

These two binary files have not yet been imported:

- `abandoned_shop.glb` — abandoned shop environment (source file previously supplied: 88,924 bytes).
- `old_rusty_key.glb` — rusty key collectible (source file previously supplied: 2,767,216 bytes).

## Attribution

- Abandoned Shop — creator: shloutto. https://sketchfab.com/3d-models/abandoned-shop-18e9d9b226994bbca9d53fd69f1937d4
- Bruh im Dead FR FR — creator: Lagst. https://sketchfab.com/3d-models/bruh-im-dead-fr-fr-1f3a0f238d954062af2855e4db116466
- Old Rusty Key — creator: Alex Krush. https://sketchfab.com/3d-models/old-rusty-key-cc138b2c60834be9a1e7b6f146543f69

Preserve creator names, source links and CC BY 4.0 attribution in the game's credits.
