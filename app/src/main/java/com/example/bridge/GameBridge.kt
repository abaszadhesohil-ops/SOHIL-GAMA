package com.example.bridge

import android.app.ActivityManager
import android.content.Context
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.webkit.JavascriptInterface
import com.example.data.SaveRepository
import org.json.JSONObject

/**
 * Narrow, safe JavaScript bridge for persistent offline saves, haptics, and device tier detection.
 */
class GameBridge(
  private val context: Context,
  private val saveRepository: SaveRepository,
  private val onExitRequested: () -> Unit,
) {

  @JavascriptInterface
  fun saveGame(json: String): Boolean {
    return saveRepository.saveRaw(json)
  }

  @JavascriptInterface
  fun loadGame(): String {
    return saveRepository.loadRaw()
  }

  @JavascriptInterface
  fun clearSave(): Boolean {
    return saveRepository.clear()
  }

  @JavascriptInterface
  fun vibrate(durationMs: Int) {
    val safeMs = durationMs.coerceIn(15, 500).toLong()
    runCatching {
      val vibrator =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
          context.getSystemService(VibratorManager::class.java)?.defaultVibrator
        } else {
          @Suppress("DEPRECATION")
          context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
        }
      if (vibrator?.hasVibrator() == true) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
          vibrator.vibrate(VibrationEffect.createOneShot(safeMs, VibrationEffect.DEFAULT_AMPLITUDE))
        } else {
          @Suppress("DEPRECATION")
          vibrator.vibrate(safeMs)
        }
      }
    }
  }

  @JavascriptInterface
  fun getPlatformInfo(): String {
    val am = context.getSystemService(Context.ACTIVITY_SERVICE) as? ActivityManager
    val memInfo = ActivityManager.MemoryInfo()
    am?.getMemoryInfo(memInfo)
    val ramGb = if (memInfo.totalMem > 0L) memInfo.totalMem.toDouble() / (1024.0 * 1024.0 * 1024.0) else 4.0
    return JSONObject()
      .put("platform", "android")
      .put("sdkInt", Build.VERSION.SDK_INT)
      .put("ramGb", Math.round(ramGb * 10.0) / 10.0)
      .toString()
  }

  @JavascriptInterface
  fun exitApp() {
    onExitRequested()
  }
}
