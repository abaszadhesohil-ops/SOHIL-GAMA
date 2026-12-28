package com.example.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable

private val StationDarkColorScheme =
  darkColorScheme(
    primary = StationOrange,
    secondary = StationBlue,
    error = StationRed,
    background = StationMidnight,
    surface = StationSurface,
    onPrimary = StationWhite,
    onSecondary = StationMidnight,
    onBackground = StationWhite,
    onSurface = StationWhite,
    onSurfaceVariant = StationMuted,
    outline = StationBorder,
  )

@Composable
fun TheLastStationTheme(content: @Composable () -> Unit) {
  MaterialTheme(colorScheme = StationDarkColorScheme, typography = AppTypography, content = content)
}
