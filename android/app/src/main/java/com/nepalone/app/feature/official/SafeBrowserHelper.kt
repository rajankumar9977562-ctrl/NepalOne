package com.nepalone.app.feature.official

import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import androidx.browser.customtabs.CustomTabColorSchemeParams
import androidx.browser.customtabs.CustomTabsIntent

/**
 * Safely launches verified HTTPS .gov.np websites using Android Custom Tabs,
 * with automatic fallback to the system browser when Custom Tabs is unavailable.
 */
object SafeBrowserHelper {
    fun openOfficialUrl(context: Context, rawUrl: String): Boolean {
        if (!OfficialLinksConfig.isSafeOfficialGovUrl(rawUrl)) return false
        val uri = Uri.parse(rawUrl.trim())

        val launchedCustomTab = runCatching {
            val colors = CustomTabColorSchemeParams.Builder()
                .setToolbarColor(Color.parseColor("#071A36"))
                .setSecondaryToolbarColor(Color.parseColor("#1646A0"))
                .build()
            val customTabsIntent = CustomTabsIntent.Builder()
                .setDefaultColorSchemeParams(colors)
                .setShowTitle(true)
                .setShareState(CustomTabsIntent.SHARE_STATE_ON)
                .build()
            customTabsIntent.launchUrl(context, uri)
            true
        }.getOrDefault(false)

        if (launchedCustomTab) return true

        return runCatching {
            val intent = Intent(Intent.ACTION_VIEW, uri).apply {
                addCategory(Intent.CATEGORY_BROWSABLE)
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
            true
        }.getOrDefault(false)
    }
}
