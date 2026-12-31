package com.example.data

import android.util.AtomicFile
import java.io.File
import java.io.FileOutputStream
import org.json.JSONObject

/**
 * Offline-first JSON persistence with crash-safe replacement.
 * AtomicFile preserves the last complete save if a write is interrupted.
 */
class SaveRepository(private val saveFile: File) {

  private val atomicFile = AtomicFile(saveFile)

  @Synchronized
  fun loadRaw(): String {
    return runCatching {
      val content = atomicFile.openRead().bufferedReader(Charsets.UTF_8).use { it.readText() }
      if (isValidSaveJson(content)) content else ""
    }.getOrDefault("")
  }

  @Synchronized
  fun saveRaw(json: String): Boolean {
    if (!isValidSaveJson(json)) return false
    var stream: FileOutputStream? = null
    return try {
      saveFile.parentFile?.mkdirs()
      stream = atomicFile.startWrite()
      stream.write(json.toByteArray(Charsets.UTF_8))
      atomicFile.finishWrite(stream)
      stream = null
      true
    } catch (_: Exception) {
      stream?.let { runCatching { atomicFile.failWrite(it) } }
      false
    }
  }

  @Synchronized
  fun clear(): Boolean {
    return runCatching {
      atomicFile.delete()
      true
    }.getOrDefault(false)
  }

  companion object {
    const val SAVE_FILENAME = "the_last_station_save_v1.json"

    fun isValidSaveJson(json: String): Boolean {
      if (json.isBlank() || json.length > 262_144) return false
      return runCatching {
        val obj = JSONObject(json)
        val ch = obj.optInt("chapter", 1)
        ch in 1..6
      }.getOrDefault(false)
    }
  }
}
