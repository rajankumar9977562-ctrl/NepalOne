package com.nepalone.app.feature.library

import android.content.Context
import android.content.Intent
import android.graphics.pdf.PdfRenderer
import android.net.Uri
import android.provider.OpenableColumns

/**
 * Android Storage Access Framework (SAF) helper for user-permitted PDF files.
 * Never claims unavailable copyrighted PDFs exist.
 */
object PdfDocumentHelper {

    fun persistReadPermission(context: Context, uri: Uri) {
        runCatching {
            val flags = Intent.FLAG_GRANT_READ_URI_PERMISSION
            context.contentResolver.takePersistableUriPermission(uri, flags)
        }
    }

    fun resolveDisplayName(context: Context, uri: Uri): String {
        return runCatching {
            context.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)
                ?.use { cursor ->
                    val index = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME)
                    if (cursor.moveToFirst() && index >= 0) cursor.getString(index) else null
                }
        }.getOrNull() ?: "Local Document.pdf"
    }

    fun readPageCount(context: Context, uri: Uri): Int? {
        return runCatching {
            context.contentResolver.openFileDescriptor(uri, "r")?.use { pfd ->
                PdfRenderer(pfd).use { renderer ->
                    renderer.pageCount.takeIf { it > 0 }
                }
            }
        }.getOrNull()
    }
}
