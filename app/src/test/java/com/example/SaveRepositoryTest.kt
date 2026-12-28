package com.example

import com.example.data.SaveRepository
import java.io.File
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

@RunWith(RobolectricTestRunner::class)
class SaveRepositoryTest {

  @get:Rule val tempFolder = TemporaryFolder()

  @Test
  fun saveAndLoadValidState() {
    val file = File(tempFolder.root, SaveRepository.SAVE_FILENAME)
    val repo = SaveRepository(file)
    val payload = """{"version":1,"chapter":3,"battery":72,"inventory":["flashlight","alpha_card"]}"""

    assertTrue(repo.saveRaw(payload))
    assertEquals(payload, repo.loadRaw())
  }

  @Test
  fun rejectsCorruptOrOutOfBoundsJson() {
    val file = File(tempFolder.root, SaveRepository.SAVE_FILENAME)
    val repo = SaveRepository(file)

    assertFalse(repo.saveRaw("{not valid json"))
    assertFalse(repo.saveRaw("""{"chapter":99}"""))
    assertFalse(repo.saveRaw(""))
    assertEquals("", repo.loadRaw())
  }

  @Test
  fun returnsEmptyWhenExistingFileIsCorrupted() {
    val file = File(tempFolder.root, SaveRepository.SAVE_FILENAME)
    file.writeText("CORRUPTED_BYTES")
    val repo = SaveRepository(file)

    assertEquals("", repo.loadRaw())
  }

  @Test
  fun clearRemovesSavedFile() {
    val file = File(tempFolder.root, SaveRepository.SAVE_FILENAME)
    val repo = SaveRepository(file)
    val payload = """{"version":1,"chapter":2}"""

    assertTrue(repo.saveRaw(payload))
    assertTrue(file.exists())
    assertTrue(repo.clear())
    assertFalse(file.exists())
    assertEquals("", repo.loadRaw())
  }
}
