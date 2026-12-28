# THE LAST STATION — Asset Integration and Full Game Upgrade Brief

You are working inside the existing GitHub repository `abaszadhesohil-ops/SOHIL-GAMA`. Do NOT create a separate demo or replace the project with a new template. First inspect the entire repository and understand the current Android/WebView + custom WebGL game architecture before editing anything.

## 1. Mandatory repository and asset audit
1. Inspect the complete project structure, Gradle configuration, Android WebView bridge, game entry point, all JavaScript modules, shaders, level definitions, save system, UI, audio, and existing GitHub Actions workflows.
2. Read every relevant source file before changing it. Trace how scenes, player controls, collision, interactables, inventory, enemy AI, loading, saving, and asset loading currently work.
3. Inspect all three supplied GLB files in `app/src/main/assets/game/models/`:
   - `abandoned_shop.glb` — intended abandoned shop/environment asset.
   - `horror_monster.glb` — intended creature/enemy asset. Verify the actual model, skeleton, animation clips, materials, scale, and orientation before using it. The original source filename was `bruh_im_dead_fr_fr.glb`.
   - `old_rusty_key.glb` — intended collectible key.
4. Verify that every GLB parses correctly as glTF 2.0, that embedded textures resolve, and that model bounds, pivots, units, normals, UVs, material assignments, and animation data are usable. Do not silently assume the monster asset is suitable: if it is not a monster, report the mismatch and do not use it as an enemy.
5. Produce a clear asset audit: file size, mesh count, material/texture count, animation count, license/attribution, problems found, and proposed in-game use.
6. Keep the original source and CC-BY-4.0 attribution metadata. Add a visible project credits file containing each asset title, creator, source URL, and license. Do not remove attribution.

## 2. Integrate the models into the existing engine
1. Add a robust GLB/glTF 2.0 loader compatible with the project's current WebGL implementation. Prefer a small, well-supported loader/library only if it can be bundled locally and works offline inside Android WebView. Do not rely on a remote CDN or network connection at runtime.
2. If the current engine cannot load GLB, implement a minimal reliable integration layer or adapt the renderer. Do not pretend that merely copying a GLB file into the repository makes it appear in-game.
3. Place the models in the correct scenes:
   - The abandoned shop model belongs in a shop/interior area that connects logically to the existing level layout.
   - The rusty key must be a real world collectible, with interaction prompt, pickup animation/sound, inventory icon, saved ownership state, and a real door/object that it unlocks.
   - The monster model may be used only after confirming its identity and rig. If it has a valid animation, connect the animation to enemy states such as idle, patrol, alert, chase, and attack. If it has no suitable animation, create safe procedural movement that respects its skeleton and does not distort the mesh.
4. Ensure correct scale, floor alignment, collision bounds, shadows, lighting, texture filtering, and material appearance. Avoid floating, clipping, oversized, invisible, or incorrectly rotated objects.
5. Add fallback behavior and clear console diagnostics if a model fails to load. A missing model must never cause a black screen or crash the game.
6. Keep assets local and ensure Android packaging includes them in the final APK.

## 3. Upgrade visual quality — eliminate the primitive/blocky look
Perform a full visual-quality pass over the existing game, not just the three new models:
- Replace obvious cube-like placeholder props and repetitive geometry with believable, varied, proportionally correct environment assets or carefully modeled procedural geometry.
- Improve materials with detailed albedo, normal, roughness, and metallic maps where supported. Use correct color space, UVs, texture compression, mipmaps, and sensible texture resolution.
- Improve subway platforms, tunnels, tracks, walls, floors, doors, signs, cables, lights, debris, furniture, shop shelves, counters, and interactable objects.
- Improve lighting, flashlight response, fog, ambient occlusion where feasible, shadows, reflections, particles, decals, and post-processing without making the Android version unstable.
- Add environmental storytelling through readable signs, abandoned objects, believable room layouts, and clues. Avoid random decoration that has no gameplay purpose.
- Create cohesive art direction: grounded survival-horror atmosphere, restrained color palette, readable silhouettes, deliberate contrast, and clear visual hierarchy. Do not copy any copyrighted game's exact assets, UI, maps, or branding.

## 4. Enemy quality and behavior
- If the supplied creature passes the audit, turn it into a memorable, tall, imposing enemy with long arms, a distinctive silhouette, and controlled red eye glow only if compatible with its actual model/materials.
- Improve enemy perception and AI: patrol, investigate sound, notice the flashlight/player when appropriate, search last known location, pursue, attack, lose sight, and return to patrol.
- Use clear telegraphs and fair reaction windows. Avoid unavoidable attacks or cheap jumpscares.
- Make enemy behavior consistent with the story and level design. Do not add graphic gore.

## 5. Expand the actual campaign to at least 45 minutes
The goal is at least 45 minutes of meaningful first-playthrough gameplay, not artificial padding. First measure the current campaign and report the existing estimated playtime. Then design and implement a connected campaign with:
- Multiple distinct subway areas, a station exit, a believable street/road section, and an abandoned shop.
- NPC encounters that add information, choices, or mission context. Keep dialogue concise and make NPCs interactable.
- Story cutscenes using the existing engine's capabilities, with skippable dialogue/camera sequences and proper transitions.
- Multiple missions and puzzles with clear objectives, clues, dependencies, and rewards.
- A strong progression structure with exploration, tension, quiet moments, discoveries, and occasional enemy encounters.
- A coherent ending and checkpoints. Preserve player progress across app restarts and updates.
Do not claim 45 minutes unless the implemented content reasonably supports it. Provide a chapter-by-chapter estimated playtime and explain the gameplay that fills it.

## 6. Persistent inventory system
Create a polished survival-horror inventory inspired by broad genre conventions, but with original layout and artwork:
- A persistent inventory/bag screen with item slots, readable icons, item names, descriptions, and useful categories.
- Items picked up in the world must actually be stored and remain stored after closing/reopening the inventory, changing scenes, and restarting the app.
- Support selecting, inspecting, rotating/zooming 3D items where practical, and drag-and-drop between slots.
- Support key-item use on matching doors/objects with clear feedback.
- Prevent duplicate pickups, lost items, and inconsistent state between UI and game world.
- Save inventory and mission flags using the existing save architecture, with versioned migration and backward compatibility.
- Make the UI touch-friendly on Android and also usable with mouse/keyboard on desktop.

## 7. Audio, controls, and accessibility
- Improve ambient audio, spatial cues, footsteps, interaction sounds, monster cues, and music transitions.
- Avoid excessive volume spikes. Add master/music/effects/ambience controls and mute.
- Preserve and improve current mobile touch controls. Ensure buttons do not cover essential gameplay areas.
- Keep keyboard/mouse support where it already exists.
- Add readable subtitles for important dialogue and story audio.

## 8. Android performance and reliability
Target the existing Android app and test on modest hardware:
- Keep a scalable quality setting (Low / Medium / High) and automatic safe defaults.
- Use lazy loading, asset caching, frustum culling, sensible draw-call limits, compressed textures when supported, and reduced shadow/particle settings on low-end devices.
- Avoid loading all large assets at startup. Load per scene and release unused resources.
- Keep frame pacing stable and prevent memory leaks, long freezes, overheating, and WebView crashes.
- Make sure the game still works offline after installation.
- Never delete or reset player saves during updates. Use safe schema migrations.

## 9. QA — required before declaring completion
1. Run all existing unit tests and add tests for GLB loading, asset paths, inventory persistence, key-door interactions, scene transitions, save migration, and missing-asset fallback.
2. Run Android debug and release builds using the existing project workflows. Fix build errors rather than hiding or skipping them.
3. Check logs for missing assets, shader errors, WebGL errors, JavaScript exceptions, and Android WebView failures.
4. Verify every new model is actually visible and interactive in its intended scene. A successful compile alone is not proof of correct in-game integration.
5. If device/browser visual testing is unavailable, state that explicitly and provide exact manual test steps. Never claim an in-game test that was not performed.
6. Preserve existing working features and save compatibility. Do not delete existing content just to make the build pass.
7. Update documentation with asset paths, controls, known limitations, and build instructions.

## 10. Required delivery
Work incrementally and safely:
1. Start with an audit report and implementation plan based on the real repository.
2. Create a dedicated branch named `feature/glb-assets-and-horror-upgrade`.
3. Implement the integration in small commits. Keep source changes separate from large asset additions when practical.
4. Update GitHub Actions so debug and release APKs can be built reproducibly. Do not put signing secrets or keystore data into source control.
5. Report exact changed files, test commands and results, APK artifact links, and remaining limitations.
6. Do not stop after writing a plan: after the audit, implement the feasible changes. If a requested change is blocked by the engine or missing asset, explain the blocker and provide a technically correct alternative.

Important: the repository's current code is the source of truth. Do not invent file paths, APIs, engine features, or completed tests. Inspect first, preserve working functionality, and make changes only when supported by the actual codebase.
