# GLB model assets for THE LAST STATION

Place the three supplied GLB files in this directory:

- `abandoned_shop.glb` — abandoned shop environment.
- `horror_monster.glb` — candidate creature model. Inspect the actual geometry and rig before using it as an enemy.
- `old_rusty_key.glb` — rusty key collectible.

The files were validated as GLB / glTF 2.0 containers before packaging. Validation of the container does not prove that the models render correctly in the game. The game must load and render each model in its intended scene.

## Original file details

| In-game filename | Original uploaded filename | Size |
|---|---|---:|
| abandoned_shop.glb | abandoned_shop.glb | 88,924 bytes |
| horror_monster.glb | bruh_im_dead_fr_fr.glb | 14,937,696 bytes |
| old_rusty_key.glb | old_rusty_key.glb | 2,767,216 bytes |

## Attribution (CC BY 4.0)

- **Abandoned Shop** — creator: shloutto. Source: https://sketchfab.com/3d-models/abandoned-shop-18e9d9b226994bbca9d53fd69f1937d4
- **Bruh im Dead FR FR** — creator: Lagst. Source: https://sketchfab.com/3d-models/bruh-im-dead-fr-fr-1f3a0f238d954062af2855e4db116466
- **Old Rusty Key** — creator: Alex Krush. Source: https://sketchfab.com/3d-models/old-rusty-key-cc138b2c60834be9a1e7b6f146543f69

All three source files declare the Creative Commons Attribution 4.0 International (CC BY 4.0) license in their GLB metadata. Preserve this attribution in the game's credits and documentation.

## Integration reminder

Copy the actual `.glb` files into this folder. Do not commit only a ZIP archive and assume the game can load files from inside it. Update the game's loader and scene code to reference these exact paths, and verify that the assets appear in-game.
