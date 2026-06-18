package com.offpay.app.presentation.ui.theme

import android.app.Activity
import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.SideEffect
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalView
import androidx.core.view.WindowCompat

private val DarkColorScheme = darkColorScheme(
    primary = OffPayLime,
    onPrimary = OffPayBlack,
    primaryContainer = OffPayLimeDark,
    onPrimaryContainer = OffPayBlack,
    secondary = OffPayLimeDark,
    onSecondary = OffPayBlack,
    background = OffPayBlack,
    onBackground = OffPayTextPrimary,
    surface = OffPaySurface,
    onSurface = OffPayTextPrimary,
    surfaceVariant = OffPaySurfaceHigh,
    onSurfaceVariant = OffPayTextSecondary,
    outline = OffPayBorder,
    error = OffPayDanger,
    onError = OffPayTextPrimary,
    tertiary = OffPaySuccess,
    onTertiary = OffPayBlack
)

private val LightColorScheme = lightColorScheme(
    primary = OffPayLimeDark,
    onPrimary = OffPayBlack,
    primaryContainer = OffPayLime,
    onPrimaryContainer = OffPayBlack,
    secondary = OffPayLime,
    onSecondary = OffPayBlack,
    background = OffPayTextPrimary,
    onBackground = OffPayBlack,
    surface = ColorWhite,
    onSurface = OffPayBlack,
    surfaceVariant = OffPayTextSecondary.copy(alpha = 0.12f),
    onSurfaceVariant = OffPayTextTertiary,
    outline = OffPayBorder,
    error = OffPayDanger,
    onError = OffPayTextPrimary,
    tertiary = OffPaySuccess,
    onTertiary = OffPayBlack
)

@Composable
fun OffPayTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    dynamicColor: Boolean = false,
    content: @Composable () -> Unit
) {
    val colorScheme = when {
        dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
            val context = LocalContext.current
            if (darkTheme) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
        }
        darkTheme -> DarkColorScheme
        else -> LightColorScheme
    }

    val view = LocalView.current
    if (!view.isInEditMode) {
        SideEffect {
            val window = (view.context as Activity).window
            window.statusBarColor = colorScheme.background.toArgb()
            WindowCompat.getInsetsController(window, view).isAppearanceLightStatusBars = !darkTheme
        }
    }

    MaterialTheme(
        colorScheme = colorScheme,
        typography = OffPayTypography,
        content = content
    )
}
