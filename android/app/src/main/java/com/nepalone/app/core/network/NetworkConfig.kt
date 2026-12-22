package com.nepalone.app.core.network

/**
 * Safe API configuration placeholder. Production URLs and secrets must be supplied
 * via backend proxy or local.properties — never hardcoded in source control.
 */
object NetworkConfig {
    const val CONNECT_TIMEOUT_SECONDS = 20L
    const val READ_TIMEOUT_SECONDS = 30L
    const val WRITE_TIMEOUT_SECONDS = 30L
}
