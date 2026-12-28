# THE LAST STATION — Technical Audit & Build Guide

## 1. Initial Repository Audit Findings
- Base template was an empty Android Kotlin + Jetpack Compose starter (`com.example`, AGP 9.1.1, Kotlin 2.4.21, Compose BOM 2026.06.01, `minSdk 24`, `targetSdk 37`, `compileSdk 37`).
- No existing 3D engine, game assets, audio, save storage, or CI workflows were present.
- `app_name`, `rootProject.name`, `metadata.json`, and launcher icon used default Android placeholders.
- **No external GitHub remote / Node.js / Capacitor project existed in this workspace**, so rather than introducing broken external network dependencies or fake wrappers, the game was built as a **100% offline-first WebGL 3D engine bundled natively inside Android `app/src/main/assets/game/`**, hosted by a hardened Kotlin + Jetpack Compose shell with landscape lock, immersive sticky fullscreen, atomic native file persistence, haptic feedback, and Android hardware back-button routing.

## 2. Implemented Architecture
- **Native Android Shell (`app/src/main/java/com/example/`)**
  - `MainActivity.kt` — `sensorLandscape`, sticky immersive edge-to-edge fullscreen, `FLAG_KEEP_SCREEN_ON`, local asset interception via `https://appassets.androidplatform.net/`, native loading splash, error recovery, and back-button delegation.
  - `bridge/GameBridge.kt` — narrow `@JavascriptInterface` providing atomic save/load, haptics (`VIBRATE`), and RAM/SDK device detection for default graphics preset selection.
  - `data/SaveRepository.kt` — atomic temp-file + rename JSON persistence with schema bounds validation.
  - `ui/theme/` — dark industrial M3 theme using bundled local fonts (`Rajdhani`, `JetBrains Mono`).
- **Offline 3D Game Engine (`app/src/main/assets/game/`)**
  - `js/math3d.js` — Mat4/Vec3, perspective/lookAt, sliding circle-vs-AABB collision, slab raycast line-of-sight.
  - `js/textures.js` — 20 procedural Canvas2D PBR-style textures matching all reference panels.
  - `js/webgl_engine.js` — custom GLSL renderer (12 dynamic point lights, flashlight spotlight with falloff, wet-floor Blinn-Phong specular highlights, exponential fog, floating dust/ember particles, 5 graphics presets).
  - `js/audio.js` — procedural Web Audio API sound engine (per-chapter ambience, surface footsteps, flashlight clicks, door sounds, puzzle feedback, proximity heartbeat, alert stingers, Ending A & Ending B soundtracks).
  - `js/enemy.js` — articulated 3D Mysterious Entity + 8-state AI FSM (`IDLE`, `PATROL`, `INVESTIGATE`, `HEAR_SOUND`, `SEARCH`, `CHASE`, `LOSE_TARGET`, `RETURN_TO_PATROL`).
  - `js/levels.js` — 5 complete navigable chapters + live animated Main Menu station + 2 distinct 3D ending scenes.
  - `js/puzzles.js` — Circuit Breaker routing puzzle, Tunnel 13 keypad (`413`), Signal Synchronization oscilloscope puzzle.
  - `js/save.js` — versioned save/load synced with Android native storage + `localStorage` fallback.
  - `js/game.js` — first-person controller, multi-touch virtual joystick & camera look, keyboard/mouse fallback, inventory Use/Combine (`Fuse Core + Relay Coil -> Charged Power Cell`), settings, checkpoint recovery.

## 3. Building APKs Locally or via GitHub Actions
### Debug APK
```bash
./gradlew :app:assembleDebug
```
Output: `app/build/outputs/apk/debug/app-debug.apk`

### Unit Tests
```bash
./gradlew :app:testDebugUnitTest
```

### GitHub Actions (`.github/workflows/android-apk.yml`)
- Runs unit tests and builds **`THE_LAST_STATION_DEBUG.apk`** automatically on every push/PR/dispatch.
- Builds and uploads signed **`THE_LAST_STATION_RELEASE.apk`** only when all four repository secrets are configured:
  - `KEYSTORE_BASE64`
  - `KEYSTORE_PASSWORD`
  - `KEY_ALIAS`
  - `KEY_PASSWORD`
