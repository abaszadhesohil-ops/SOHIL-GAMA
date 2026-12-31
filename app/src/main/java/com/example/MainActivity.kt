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
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.example.bridge.GameBridge
import com.example.data.SaveRepository
import com.example.ui.theme.StationBlue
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
    path.endsWith(".webp") -> "image/webp"
    path.endsWith(".svg") -> "image/svg+xml"
    path.endsWith(".ttf") -> "font/ttf"
    path.endsWith(".glb") -> "model/gltf-binary"
    path.endsWith(".gltf") -> "model/gltf+json"
    path.endsWith(".bin") -> "application/octet-stream"
    path.endsWith(".ogg") -> "audio/ogg"
    path.endsWith(".mp3") -> "audio/mpeg"
    path.endsWith(".wav") -> "audio/wav"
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
            setBackgroundColor(AndroidColor.parseColor("#040D14"))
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
                // Keep the privileged JavaScript bridge restricted to the bundled local game origin.
                override fun shouldOverrideUrlLoading(
                  view: WebView,
                  request: WebResourceRequest,
                ): Boolean {
                  val uri = request.url
                  val isTrustedLocalGame =
                    uri.scheme == "https" &&
                      uri.host == LOCAL_HOST &&
                      uri.path?.startsWith("/game/") == true
                  return !isTrustedLocalGame
                }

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
                      val mime = mimeForPath(assetPath)
                      val encoding = if (mime.startsWith("text/") || mime.contains("javascript") || mime.contains("json") || mime.contains("svg")) "UTF-8" else null
                      WebResourceResponse(mime, encoding, stream)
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

    // Cinematic animated native splash screen while WebGL & procedural textures initialize
    AnimatedVisibility(
      visible = !isLoaded && loadError == null,
      exit = fadeOut(animationSpec = tween(durationMillis = 520, easing = FastOutSlowInEasing)),
    ) {
      CinematicSplashScreen()
    }

    // Safe error fallback
    if (loadError != null) {
      Box(
        modifier = Modifier.fillMaxSize().background(StationMidnight).padding(32.dp),
        contentAlignment = Alignment.Center,
      ) {
        Column(
          modifier =
            Modifier.border(1.dp, StationRed, RoundedCornerShape(10.dp))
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

@Composable
private fun CinematicSplashScreen() {
  val inf = rememberInfiniteTransition(label = "splash")
  val pulseScale by inf.animateFloat(
    initialValue = 0.96f,
    targetValue = 1.06f,
    animationSpec = infiniteRepeatable(tween(1500, easing = FastOutSlowInEasing), RepeatMode.Reverse),
    label = "pulseScale",
  )
  val glowAlpha by inf.animateFloat(
    initialValue = 0.35f,
    targetValue = 0.85f,
    animationSpec = infiniteRepeatable(tween(1400, easing = FastOutSlowInEasing), RepeatMode.Reverse),
    label = "glowAlpha",
  )
  val sweep by inf.animateFloat(
    initialValue = -0.35f,
    targetValue = 1.0f,
    animationSpec = infiniteRepeatable(tween(1350, easing = LinearEasing), RepeatMode.Restart),
    label = "sweep",
  )

  Box(
    modifier =
      Modifier.fillMaxSize()
        .background(
          Brush.radialGradient(
            colors = listOf(Color(0xFF0D1B2A), Color(0xFF050B12), Color(0xFF03060A)),
          )
        ),
    contentAlignment = Alignment.Center,
  ) {
    Column(
      horizontalAlignment = Alignment.CenterHorizontally,
      verticalArrangement = Arrangement.Center,
    ) {
      Box(contentAlignment = Alignment.Center) {
        Box(
          modifier =
            Modifier.size(124.dp)
              .scale(pulseScale)
              .alpha(glowAlpha * 0.65f)
              .background(
                Brush.radialGradient(listOf(StationOrange.copy(alpha = 0.55f), Color.Transparent)),
                shape = CircleShape,
              )
        )
        Image(
          painter = painterResource(id = R.drawable.ic_last_station_fg),
          contentDescription = stringResource(R.string.app_name),
          contentScale = ContentScale.Crop,
          modifier =
            Modifier.size(98.dp)
              .clip(CircleShape)
              .border(1.5.dp, StationOrange.copy(alpha = glowAlpha), CircleShape),
        )
      }

      Spacer(modifier = Modifier.height(18.dp))

      Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(
          text = "آخرین",
          style = MaterialTheme.typography.displaySmall.copy(fontWeight = FontWeight.ExtraBold),
          color = Color(0xFFF2F6FC),
        )
        Text(
          text = "ایستگاه",
          style = MaterialTheme.typography.displaySmall.copy(fontWeight = FontWeight.ExtraBold),
          color = StationOrange,
        )
      }

      Spacer(modifier = Modifier.height(4.dp))

      Text(
        text = stringResource(R.string.splash_subtitle),
        style = MaterialTheme.typography.titleSmall.copy(letterSpacing = 5.sp),
        color = StationRed.copy(alpha = 0.9f),
      )

      Spacer(modifier = Modifier.height(26.dp))

      // Sleek custom glowing sweep loader bar
      Box(
        modifier =
          Modifier.width(260.dp)
            .height(4.dp)
            .clip(RoundedCornerShape(4.dp))
            .background(StationBlue.copy(alpha = 0.16f)),
      ) {
        Box(
          modifier =
            Modifier.fillMaxHeight()
              .fillMaxWidth(0.38f)
              .offset(x = (sweep * 260f).dp)
              .background(
                Brush.horizontalGradient(
                  listOf(Color.Transparent, StationOrange, Color(0xFFFFD07B), Color.Transparent),
                )
              )
        )
      }

      Spacer(modifier = Modifier.height(12.dp))

      Text(
        text = stringResource(R.string.splash_loading),
        style = MaterialTheme.typography.labelMedium,
        color = StationBlue.copy(alpha = 0.85f),
      )
    }
  }
}
