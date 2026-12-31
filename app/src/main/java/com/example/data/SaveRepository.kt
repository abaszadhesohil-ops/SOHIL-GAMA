package com.example.data

import java.io.File
import org.json.JSONObject

/**
 * Atomic offline-first JSON persistence repository for THE LAST STATION.
 * Uses write-to-temp + rename to guarantee save integrity against crashes or power loss.
 */
class SaveRepository(private val saveFile: File) {

  @Synchronized
  fun loadRaw(): String {
    if (!saveFile.exists() || !saveFile.isFile) return ""
    return runCatching {
      val content = saveFile.readText(Charsets.UTF_8)
      // Validate JSON structure before returning to WebGL engine
      if (isValidSaveJson(content)) content else ""
    }.getOrDefault("")
  }

  @Synchronized
  fun saveRaw(json: String): Boolean {
    if (!isValidSaveJson(json)) return false
    return runCatching {
      saveFile.parentFile?.mkdirs()
      val tmpFile = File(saveFile.parentFile, "${saveFile.name}.tmp")
      tmpFile.writeText(json, Charsets.UTF_8)
      if (!tmpFile.renameTo(saveFile)) {
        saveFile.writeText(json, Charsets.UTF_8)
        tmpFile.delete()
      }
      true
    }.getOrDefault(false)
  }

  @Synchronized
  fun clear(): Boolean {
    return runCatching {
      if (saveFile.exists()) saveFile.delete() else true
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
