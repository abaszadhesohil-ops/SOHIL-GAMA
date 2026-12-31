package com.example

import java.io.File
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Pure JVM integrity suite for THE LAST STATION offline WebGL game assets.
 * Verifies offline-only packaging, Power-Of-Two texture canvases, required
 * engine/chapter/enemy/audio symbols, and script dependency load order.
 */
class GameAssetsIntegrityTest {

  private fun gameDir(): File {
    val candidates = listOf(
      File("src/main/assets/game"),
      File("app/src/main/assets/game")
    )
    return candidates.firstOrNull { it.isDirectory }
      ?: error("Could not locate assets/game directory from ${File(".").absolutePath}")
  }

  private fun isPowerOfTwo(n: Int): Boolean = n > 0 && (n and (n - 1)) == 0

  @Test
  fun allLocalAssetReferencesExistOffline() {
    val root = gameDir()
    val indexHtml = File(root, "index.html").readText()
    val cssFile = File(root, "css/styles.css")
    val stylesCss = cssFile.readText()

    val htmlRefRegex = Regex("""(?:src|href)="([^"#?]+)"""")
    val missing = mutableListOf<String>()

    htmlRefRegex.findAll(indexHtml).forEach { match ->
      val ref = match.groupValues[1]
      if (!ref.startsWith("data:") && !File(root, ref).exists()) {
        missing.add("index.html -> $ref")
      }
    }

    val cssUrlRegex = Regex("""url\(['"]?([^'"\)]+)['"]?\)""")
    cssUrlRegex.findAll(stylesCss).forEach { match ->
      val ref = match.groupValues[1].trim()
      if (!ref.startsWith("data:") && !File(cssFile.parentFile, ref).canonicalFile.exists()) {
        missing.add("css/styles.css -> $ref")
      }
    }

    assertTrue("Missing offline assets: $missing", missing.isEmpty())
  }

  @Test
  fun zeroExternalCdnOrNetworkUrlsInGameBundle() {
    val root = gameDir()
    val files = mutableListOf(
      File(root, "index.html"),
      File(root, "css/styles.css")
    )
    File(root, "js").listFiles { f -> f.extension == "js" }?.let { files.addAll(it) }

    val externalUrlRegex = Regex("""https?://""", RegexOption.IGNORE_CASE)
    val violations = mutableListOf<String>()
    files.forEach { file ->
      file.readLines().forEachIndexed { idx, line ->
        // Ignore pure SVG XML namespace URLs if any
        if (externalUrlRegex.containsMatchIn(line) && !line.contains("www.w3.org/2000/svg")) {
          violations.add("${file.name}:${idx + 1} -> ${line.trim().take(80)}")
        }
      }
    }

    assertTrue("External URLs found in offline game bundle: $violations", violations.isEmpty())
  }

  @Test
  fun allLiteralTextureCanvasesArePowerOfTwo() {
    val texFile = File(gameDir(), "js/textures.js")
    val text = texFile.readText()
    val regex = Regex("""makeCanvas\(\s*(\d+)\s*,\s*(\d+)\s*\)""")
    val matches = regex.findAll(text).toList()
    assertTrue("Expected literal makeCanvas(w, h) definitions in textures.js", matches.isNotEmpty())

    val bad = mutableListOf<String>()
    matches.forEach { m ->
      val w = m.groupValues[1].toInt()
      val h = m.groupValues[2].toInt()
      if (!isPowerOfTwo(w) || !isPowerOfTwo(h)) {
        bad.add("${w}x$h")
      }
    }
    assertTrue("Non-POT texture canvases break WebGL1 mipmaps: $bad", bad.isEmpty())
  }

  @Test
  fun overhaulSystemsAndAllSixChaptersArePresent() {
    val root = gameDir()
    val jsDir = File(root, "js")
    val textures = File(jsDir, "textures.js").readText()
    val engine = File(jsDir, "webgl_engine.js").readText()
    val enemy = File(jsDir, "enemy.js").readText()
    val props = File(jsDir, "props.js").readText()
    val npc = File(jsDir, "npc.js").readText()
    val save = File(jsDir, "save.js").readText()
    val audio = File(jsDir, "audio.js").readText()
    val levels = File(jsDir, "levels.js").readText()
    val game = File(jsDir, "game.js").readText()

    assertTrue(File(root, "img/backpack_bg.jpg").exists())
    assertTrue(textures.contains("createMaterialLibrary"))
    assertTrue(textures.contains("disposeMaterialLibrary"))
    assertTrue(textures.contains("shadowBlob"))
    assertTrue(textures.contains("clothDark"))
    assertTrue(textures.contains("asphalt"))
    assertTrue(textures.contains("shopSign"))
    assertTrue(engine.contains("perturbNormal"))
    assertTrue(engine.contains("disposeMaterialLibrary"))
    assertTrue(engine.contains("OES_standard_derivatives"))
    assertTrue(enemy.contains("shadowBlob"))
    assertTrue(enemy.contains("nikiFace"))
    assertTrue(enemy.contains("wetHair"))
    assertTrue(enemy.contains("yellowPack"))
    assertTrue(enemy.contains("keepOutZones"))
    assertTrue(enemy.contains("playEnemyStep"))
    assertTrue(enemy.contains("AI_STATE"))
    assertTrue(textures.contains("buildRoughnessCanvas"))
    assertTrue(engine.contains("uRoughMap"))
    assertTrue(props.contains("createPickupModel"))
    assertTrue(props.contains("addAbandonedCar"))
    assertTrue(props.contains("addRailTrack"))
    assertTrue(props.contains("addWallClock"))
    assertTrue(npc.contains("createNpcModel"))
    assertTrue(npc.contains("DIALOGUES"))
    assertTrue(save.contains("collectedPickups"))
    assertTrue(save.contains("storage"))
    assertTrue(save.contains("storageCounts"))
    assertTrue(levels.contains("reflectionMesh"))
    assertTrue(save.contains("dialogFlags"))
    assertTrue(save.contains("donatedCoin"))
    assertTrue(save.contains("trustedPariya"))
    assertTrue(save.contains("toldTruth"))
    assertTrue(audio.contains("suspend()"))
    assertTrue(audio.contains("resume()"))
    assertTrue(audio.contains("reverbBusLow"))
    assertTrue(audio.contains("playDialogueBlip"))
    assertTrue(audio.contains("playExamineChime"))
    assertTrue(audio.contains("playCutsceneSting"))
    assertTrue(audio.contains("playTripleKnock"))
    assertTrue(audio.contains("playNikiHum"))
    assertTrue(audio.contains("playTrainBrake"))
    assertTrue(audio.contains("playRadioMessageCue"))
    assertTrue(game.contains("visibilitychange"))
    assertTrue(game.contains("getItemSvg"))
    assertTrue(game.contains("collectedPickups"))
    assertTrue(game.contains("startCutscene"))
    assertTrue(game.contains("showSoundCue"))
    assertTrue(game.contains("player.stamina"))
    assertTrue(game.contains("enemy.pos.x"))
    assertTrue(game.contains("chapterElapsed"))
    assertTrue(engine.contains("uBrightness"))
    assertTrue(engine.contains("setBrightness"))
    assertTrue(save.contains("comfortMode"))
    assertTrue(save.contains("leftHanded"))
    assertTrue(save.contains("invertY"))
    assertTrue(save.contains("warningSeen"))
    val html = File(root, "index.html").readText()
    val features = File(jsDir, "features.js").readText()
    val puzzles = File(jsDir, "puzzles.js").readText()
    assertTrue(html.contains("id=\"screen-warning\""))
    assertTrue(html.contains("id=\"screen-privacy\""))
    assertTrue(html.contains("id=\"hud-threat\""))
    assertTrue(html.contains("id=\"stamina-wrap\""))
    assertTrue(html.contains("id=\"screen-map\""))
    assertTrue(html.contains("id=\"end-rank\""))
    assertTrue(html.contains("id=\"btn-radio\""))
    assertTrue(html.contains("id=\"btn-camera\""))
    assertTrue(html.contains("id=\"btn-decoy\""))
    assertTrue(html.contains("id=\"fx-rain-glass\""))
    assertTrue(html.contains("id=\"fx-breath\""))
    assertTrue(engine.contains("MAX_LIGHTS = 16"))
    assertTrue(engine.contains("uSanity"))
    assertTrue(engine.contains("uFlashBurst"))
    assertTrue(audio.contains("playRadioStatic"))
    assertTrue(audio.contains("playCanClank"))
    assertTrue(audio.contains("playCameraShutter"))
    assertTrue(audio.contains("playGhostTrainPass"))
    assertTrue(features.contains("ACHIEVEMENTS"))
    assertTrue(features.contains("ANOMALIES"))
    assertTrue(features.contains("TAPES"))
    assertTrue(features.contains("PLAYER_LINES"))
    assertTrue(features.contains("computeEndingRank"))
    assertTrue(features.contains("renderMapSvg"))
    assertTrue(puzzles.contains("openTapeOrderPuzzle"))
    assertTrue(puzzles.contains("openChoiceModal"))
    assertTrue(game.contains("getGamepads"))
    assertTrue(game.contains("throwDecoy"))
    assertTrue(game.contains("snapCamera"))
    assertTrue(levels.contains("ghostTrain"))
    assertTrue(props.contains("addSadaghehBox"))
    assertTrue(textures.contains("sadaghehTop"))
    assertTrue(levels.contains("addSadaghehBox"))
    assertTrue(audio.contains("playMonsterVoice"))
    assertTrue(enemy.contains("STARE"))
    assertTrue(features.contains("MONSTER_DIALOGUES"))
    assertTrue(features.contains("pickMonsterLine"))
    assertTrue(html.contains("id=\"monster-sub-box\""))
    assertTrue(html.contains("class=\"inv-primary-bar\""))
    assertTrue(game.contains("triggerMonsterDialogue"))

    // Verify all 6 chapter builders and both endings are intact
    listOf(
      "buildChapter1",
      "buildChapter2",
      "buildChapter3",
      "buildChapter4",
      "buildChapter5",
      "buildChapter6",
      "buildEndingAScene",
      "buildEndingBScene",
      "addShadowBlob",
      "Props3D",
      "NPCSystem"
    ).forEach { sym ->
      assertTrue("Missing levels.js symbol: $sym", levels.contains(sym))
    }
  }

  @Test
  fun hudIdsAreUniqueAndPrimaryControlsRemainAvailable() {
    val html = File(gameDir(), "index.html").readText()
    val ids = Regex("""\bid="([^"]+)"""").findAll(html).map { it.groupValues[1] }.toList()
    val duplicates = ids.groupingBy { it }.eachCount().filterValues { it > 1 }.keys
    assertTrue("Duplicate HTML ids: $duplicates", duplicates.isEmpty())

    listOf(
      "hud", "btn-pause", "btn-inv", "btn-flash", "btn-map", "btn-beam",
      "btn-radio", "btn-decoy", "btn-camera", "btn-crouch", "btn-sprint", "btn-use"
    ).forEach { id ->
      assertTrue("Missing required HUD control: $id", ids.contains(id))
    }
  }

  @Test
  fun scriptLoadOrderRespectsDependencies() {
    val html = File(gameDir(), "index.html").readText()
    val expectedOrder = listOf(
      "js/math3d.js",
      "js/textures.js",
      "js/webgl_engine.js",
      "js/audio.js",
      "js/save.js",
      "js/enemy.js",
      "js/props.js",
      "js/npc.js",
      "js/features.js",
      "js/levels.js",
      "js/puzzles.js",
      "js/game.js"
    )
    val indices = expectedOrder.map { script ->
      val idx = html.indexOf("""src="$script"""")
      assertTrue("Missing script tag for $script", idx >= 0)
      idx
    }
    assertEquals("Scripts must load in dependency order", indices.sorted(), indices)
    val menuStart = html.indexOf("id=\"screen-menu\"")
    val menuEnd = html.indexOf("</section>", menuStart)
    assertTrue("Expected #screen-menu section in index.html", menuStart >= 0 && menuEnd > menuStart)
    val menuSection = html.substring(menuStart, menuEnd)
    assertFalse("Menu should not contain deprecated offline badge", menuSection.contains("آفلاین"))
  }
}
