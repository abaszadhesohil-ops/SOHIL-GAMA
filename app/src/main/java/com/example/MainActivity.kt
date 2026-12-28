package com.example

import android.annotation.SuppressLint
import android.graphics.Color as AndroidColor
import android.os.Bundle
import android.view.ViewGroup
import android.view.WindowManager
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.example.bridge.GameBridge
import com.example.data.SaveRepository
import com.example.ui.theme.StationBlue
import com.example.ui.theme.StationBorder
import com.example.ui.theme.StationMidnight
import com.example.ui.theme.StationOrange
import com.example.ui.theme.StationRed
import com.example.ui.theme.TheLastStationTheme
import java.io.File
import java.io.InputStream

class MainActivity : ComponentActivity() {

  private var webViewRef: WebView? = null
  private lateinit var saveRepository: SaveRepository

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    enableEdgeToEdge()
    window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
    applyImmersiveMode()

    saveRepository = SaveRepository(File(filesDir, SaveRepository.SAVE_FILENAME))

    setContent {
      TheLastStationTheme {
        GameHostScreen(
          saveRepository = saveRepository,
          onWebViewReady = { webViewRef = it },
          onExit = { finish() },
        )
      }
    }
  }

  override fun onWindowFocusChanged(hasFocus: Boolean) {
    super.onWindowFocusChanged(hasFocus)
    if (hasFocus) applyImmersiveMode()
  }

  override fun onResume() {
    super.onResume()
    webViewRef?.onResume()
    webViewRef?.resumeTimers()
  }

  override fun onPause() {
    webViewRef?.onPause()
    webViewRef?.pauseTimers()
    super.onPause()
  }

  override fun onDestroy() {
    webViewRef?.destroy()
    webViewRef = null
    super.onDestroy()
  }

  private fun applyImmersiveMode() {
    WindowCompat.setDecorFitsSystemWindows(window, false)
    val controller = WindowInsetsControllerCompat(window, window.decorView)
    controller.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
    controller.hide(WindowInsetsCompat.Type.systemBars())
  }
}

private const val LOCAL_HOST = "appassets.androidplatform.net"
private const val ENTRY_URL = "https://$LOCAL_HOST/game/index.html"

private fun mimeForPath(path: String): String =
  when {
    path.endsWith(".html") -> "text/html"
    path.endsWith(".css") -> "text/css"
    path.endsWith(".js") -> "application/javascript"
    path.endsWith(".json") -> "application/json"
    path.endsWith(".png") -> "image/png"
    path.endsWith(".jpg") || path.endsWith(".jpeg") -> "image/jpeg"
    path.endsWith(".svg") -> "image/svg+xml"
    path.endsWith(".ttf") -> "font/ttf"
    else -> "application/octet-stream"
  }

@SuppressLint("SetJavaScriptEnabled")
@Composable
private fun GameHostScreen(
  saveRepository: SaveRepository,
  onWebViewReady: (WebView) -> Unit,
  onExit: () -> Unit,
) {
  var isLoaded by remember { mutableStateOf(false) }
  var loadError by remember { mutableStateOf<String?>(null) }
  var webView by remember { mutableStateOf<WebView?>(null) }

  // Forward Android hardware/gesture Back to the in-game modal/pause stack
  BackHandler {
    val wv = webView
    if (wv != null && isLoaded) {
      wv.evaluateJavascript("(window.onAndroidBack && window.onAndroidBack()) ? '1' : '0'") { res ->
        if (res != "\"1\"" && res != "1") onExit()
      }
    } else {
      onExit()
    }
  }

  Box(modifier = Modifier.fillMaxSize().background(StationMidnight)) {
    if (loadError == null) {
      AndroidView(
        modifier = Modifier.fillMaxSize().testTag("game_webview"),
        factory = { context ->
          WebView(context).apply {
            layoutParams =
              ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT,
              )
            setBackgroundColor(AndroidColor.parseColor("#06090F"))
            isVerticalScrollBarEnabled = false
            isHorizontalScrollBarEnabled = false
            overScrollMode = WebView.OVER_SCROLL_NEVER

            settings.apply {
              javaScriptEnabled = true
              domStorageEnabled = true
              mediaPlaybackRequiresUserGesture = false
              allowFileAccess = false
              allowContentAccess = false
              cacheMode = WebSettings.LOAD_DEFAULT
              setSupportZoom(false)
              builtInZoomControls = false
              displayZoomControls = false
            }

            addJavascriptInterface(
              GameBridge(context, saveRepository) {
                post { onExit() }
              },
              "AndroidBridge",
            )

            webViewClient =
              object : WebViewClient() {
                override fun shouldInterceptRequest(
                  view: WebView,
                  request: WebResourceRequest,
                ): WebResourceResponse? {
                  val uri = request.url
                  if (uri.scheme == "https" && uri.host == LOCAL_HOST) {
                    val assetPath = uri.path?.trimStart('/') ?: return null
                    if (assetPath.contains("..")) return null
                    return try {
                      val stream: InputStream = context.assets.open(assetPath)
                      WebResourceResponse(mimeForPath(assetPath), "UTF-8", stream)
                    } catch (_: Exception) {
                      WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", emptyMap(), "".byteInputStream())
                    }
                  }
                  return super.shouldInterceptRequest(view, request)
                }

                override fun onPageFinished(view: WebView, url: String) {
                  isLoaded = true
                }

                override fun onReceivedError(
                  view: WebView,
                  request: WebResourceRequest,
                  error: android.webkit.WebResourceError,
                ) {
                  if (request.isForMainFrame) {
                    loadError = error.description?.toString() ?: "Failed to load local game assets."
                  }
                }
              }

            loadUrl(ENTRY_URL)
            webView = this
            onWebViewReady(this)
          }
        },
      )
    }

    // Native atmospheric loading splash while WebGL shaders compile
    AnimatedVisibility(visible = !isLoaded && loadError == null, exit = fadeOut()) {
      Box(
        modifier =
          Modifier.fillMaxSize()
            .background(
              Brush.radialGradient(
                colors = listOf(StationBorder.copy(alpha = 0.25f), StationMidnight)
              )
            ),
        contentAlignment = Alignment.Center,
      ) {
        Column(
          horizontalAlignment = Alignment.CenterHorizontally,
          verticalArrangement = Arrangement.Center,
        ) {
          Text(
            text = stringResource(R.string.splash_title),
            style = MaterialTheme.typography.displaySmall,
            color = MaterialTheme.colorScheme.onBackground,
          )
          Spacer(modifier = Modifier.height(6.dp))
          Text(
            text = stringResource(R.string.splash_subtitle),
            style = MaterialTheme.typography.titleMedium,
            color = StationRed,
          )
          Spacer(modifier = Modifier.height(22.dp))
          LinearProgressIndicator(
            modifier = Modifier.width(220.dp),
            color = StationOrange,
            trackColor = StationBlue.copy(alpha = 0.2f),
          )
          Spacer(modifier = Modifier.height(10.dp))
          Text(
            text = stringResource(R.string.splash_loading),
            style = MaterialTheme.typography.labelSmall,
            color = StationBlue,
          )
        }
      }
    }

    // Safe error fallback
    if (loadError != null) {
      Box(
        modifier = Modifier.fillMaxSize().background(StationMidnight).padding(32.dp),
        contentAlignment = Alignment.Center,
      ) {
        Column(
          modifier =
            Modifier.border(1.dp, StationRed, RoundedCornerShape(8.dp))
              .padding(24.dp),
          horizontalAlignment = Alignment.CenterHorizontally,
        ) {
          Text(
            text = stringResource(R.string.error_title),
            style = MaterialTheme.typography.titleMedium,
            color = StationRed,
          )
          Spacer(modifier = Modifier.height(8.dp))
          Text(
            text = loadError.orEmpty(),
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
          )
          Spacer(modifier = Modifier.height(16.dp))
          Button(
            onClick = {
              loadError = null
              isLoaded = false
            },
            modifier = Modifier.testTag("retry_button"),
          ) {
            Text(stringResource(R.string.error_retry))
          }
        }
      }
    }
  }
}
