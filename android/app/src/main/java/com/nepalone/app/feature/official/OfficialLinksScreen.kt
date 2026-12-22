package com.nepalone.app.feature.official

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.OpenInNew
import androidx.compose.material.icons.outlined.AccountBalance
import androidx.compose.material.icons.outlined.ArrowBack
import androidx.compose.material.icons.outlined.CheckCircle
import androidx.compose.material.icons.outlined.Description
import androidx.compose.material.icons.outlined.HourglassEmpty
import androidx.compose.material.icons.outlined.Info
import androidx.compose.material.icons.outlined.MenuBook
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material.icons.outlined.VerifiedUser
import androidx.compose.material.icons.outlined.WorkOutline
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.nepalone.app.core.datastore.AppLanguage
import kotlinx.coroutines.launch

private enum class CommissionFilter(val labelEn: String, val labelNe: String) {
    ALL("All (8)", "सबै (८)"),
    FEDERAL("Federal", "संघीय"),
    PROVINCIAL("Provincial (7)", "प्रदेश (७)")
}

@Composable
fun OfficialLinksScreen(
    language: AppLanguage,
    onBack: (() -> Unit)? = null,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val snackbarHostState = remember { SnackbarHostState() }
    val isNepali = language == AppLanguage.NEPALI

    var query by remember { mutableStateOf("") }
    var filter by remember { mutableStateOf(CommissionFilter.ALL) }

    val filteredCommissions = remember(query, filter) {
        val q = query.trim().lowercase()
        OfficialLinksConfig.commissions.filter { entry ->
            val matchesScope = when (filter) {
                CommissionFilter.ALL -> true
                CommissionFilter.FEDERAL -> entry.isFederal
                CommissionFilter.PROVINCIAL -> !entry.isFederal
            }
            val matchesQuery = q.isEmpty() ||
                entry.nameEn.lowercase().contains(q) ||
                entry.nameNe.lowercase().contains(q) ||
                entry.scopeLabelEn.lowercase().contains(q) ||
                entry.locationEn.lowercase().contains(q) ||
                entry.officialWebsite.url.lowercase().contains(q)
            matchesScope && matchesQuery
        }
    }

    fun launchUrl(url: String) {
        val opened = SafeBrowserHelper.openOfficialUrl(context, url)
        if (!opened) {
            scope.launch {
                snackbarHostState.showSnackbar(
                    if (isNepali) "सुरक्षित आधिकारिक ब्राउजर खोल्न सकिएन।"
                    else "Unable to open verified official website on this device."
                )
            }
        }
    }

    Box(modifier = modifier.fillMaxSize()) {
        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            item {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    if (onBack != null) {
                        IconButton(onClick = onBack) {
                            Icon(Icons.Outlined.ArrowBack, contentDescription = "Back")
                        }
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = if (isNepali) "आधिकारिक सरकारी लिङ्क केन्द्र" else "Official Government Links Center",
                            style = MaterialTheme.typography.headlineSmall,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = if (isNepali) {
                                "संघीय र ७ प्रदेश लोक सेवा आयोगका प्रमाणित .gov.np पोर्टलहरू"
                            } else {
                                "Verified .gov.np portals for Federal & all 7 Provincial PSCs"
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }

            item {
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.45f),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier.padding(14.dp),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        verticalAlignment = Alignment.Top
                    ) {
                        Icon(
                            imageVector = Icons.Outlined.Info,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.size(18.dp)
                        )
                        Text(
                            text = if (isNepali) {
                                "नेपालवन स्वतन्त्र शैक्षिक प्लेटफर्म हो र नेपाल सरकारसँग आबद्ध छैन। लिङ्कहरू सुरक्षित Custom Tabs/ब्राउजरमा खुल्छन्। प्रमाणित नभएका उप-लिङ्कहरूमा 'Link Verification Pending' देखाइन्छ।"
                            } else {
                                "NepalOne is an independent educational platform and is not affiliated with any government body. Verified .gov.np links open safely via Android Custom Tabs. Unverified sub-pages display 'Link Verification Pending'."
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }

            item {
                OutlinedTextField(
                    value = query,
                    onValueChange = { query = it },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    shape = RoundedCornerShape(12.dp),
                    leadingIcon = { Icon(Icons.Outlined.Search, contentDescription = null) },
                    placeholder = {
                        Text(
                            if (isNepali) "आयोग वा प्रदेश खोज्नुहोस्..."
                            else "Search commission, province, or domain..."
                        )
                    }
                )
            }

            item {
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(CommissionFilter.entries, key = { it.name }) { item ->
                        FilterChip(
                            selected = filter == item,
                            onClick = { filter = item },
                            label = { Text(if (isNepali) item.labelNe else item.labelEn) }
                        )
                    }
                }
            }

            items(filteredCommissions, key = { it.id }) { commission ->
                CommissionCard(
                    entry = commission,
                    isNepali = isNepali,
                    onOpenUrl = ::launchUrl
                )
            }
        }

        SnackbarHost(
            hostState = snackbarHostState,
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .padding(16.dp)
        )
    }
}

@Composable
private fun CommissionCard(
    entry: OfficialCommissionEntry,
    isNepali: Boolean,
    onOpenUrl: (String) -> Unit
) {
    val navy = Color(0xFF071A36)
    val royalBlue = Color(0xFF1646A0)
    val gold = Color(0xFFD4AF37)

    Card(
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .size(46.dp)
                        .background(
                            color = if (entry.isFederal) navy else royalBlue,
                            shape = RoundedCornerShape(12.dp)
                        )
                ) {
                    Icon(
                        imageVector = Icons.Outlined.AccountBalance,
                        contentDescription = null,
                        tint = if (entry.isFederal) gold else Color.White,
                        modifier = Modifier.size(24.dp)
                    )
                }

                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Text(
                        text = if (isNepali) entry.nameNe else entry.nameEn,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.SemiBold,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis
                    )
                    Text(
                        text = if (isNepali) "${entry.scopeLabelNe} · ${entry.locationNe}"
                        else "${entry.scopeLabelEn} · ${entry.locationEn}",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }

            if (entry.officialWebsite.isUsableOfficialLink) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Icon(
                        imageVector = Icons.Outlined.VerifiedUser,
                        contentDescription = null,
                        tint = Color(0xFF15803D),
                        modifier = Modifier.size(16.dp)
                    )
                    Text(
                        text = entry.officialWebsite.url.removePrefix("https://"),
                        style = MaterialTheme.typography.labelMedium,
                        color = Color(0xFF15803D),
                        fontWeight = FontWeight.Medium
                    )
                }
            }

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                Button(
                    onClick = { onOpenUrl(entry.officialWebsite.url) },
                    enabled = entry.officialWebsite.isUsableOfficialLink,
                    colors = ButtonDefaults.buttonColors(containerColor = royalBlue),
                    shape = RoundedCornerShape(10.dp),
                    modifier = Modifier.weight(1f)
                ) {
                    Text(
                        text = if (entry.officialWebsite.isUsableOfficialLink) {
                            if (isNepali) "आधिकारिक वेबसाइट" else "Visit Official Site"
                        } else {
                            "Link Verification Pending"
                        },
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }

                if (entry.onlineApplication.isUsableOfficialLink) {
                    OutlinedButton(
                        onClick = { onOpenUrl(entry.onlineApplication.url) },
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Outlined.OpenInNew,
                            contentDescription = null,
                            modifier = Modifier
                                .padding(end = 4.dp)
                                .size(15.dp)
                        )
                        Text(
                            text = if (isNepali) "अनलाइन दरखास्त" else "Online Apply",
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }
            }

            if (entry.alternateWebsite.isUsableOfficialLink) {
                OutlinedButton(
                    onClick = { onOpenUrl(entry.alternateWebsite.url) },
                    shape = RoundedCornerShape(10.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = if (isNepali) {
                            "वैकल्पिक पोर्टल: ${entry.alternateWebsite.url.removePrefix("https://")}"
                        } else {
                            "Alternate Official Portal: ${entry.alternateWebsite.url.removePrefix("https://")}"
                        },
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }

            HorizontalDivider()

            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                LinkResourceRow(
                    icon = Icons.Outlined.WorkOutline,
                    label = if (isNepali) "विज्ञापन सूचनाहरू (Vacancy Notices)" else "Vacancy Notices",
                    resource = entry.vacancyNotices,
                    isNepali = isNepali,
                    onOpenUrl = onOpenUrl
                )
                LinkResourceRow(
                    icon = Icons.Outlined.MenuBook,
                    label = if (isNepali) "पाठ्यक्रम (Syllabus)" else "Syllabus",
                    resource = entry.syllabus,
                    isNepali = isNepali,
                    onOpenUrl = onOpenUrl
                )
                LinkResourceRow(
                    icon = Icons.Outlined.Description,
                    label = if (isNepali) "परीक्षा नतिजा (Exam Results)" else "Exam Results",
                    resource = entry.examResults,
                    isNepali = isNepali,
                    onOpenUrl = onOpenUrl
                )
                if (!entry.onlineApplication.isUsableOfficialLink) {
                    LinkResourceRow(
                        icon = Icons.Outlined.CheckCircle,
                        label = if (isNepali) "अनलाइन दरखास्त (Online Application)" else "Online Application",
                        resource = entry.onlineApplication,
                        isNepali = isNepali,
                        onOpenUrl = onOpenUrl
                    )
                }
            }
        }
    }
}

@Composable
private fun LinkResourceRow(
    icon: ImageVector,
    label: String,
    resource: OfficialLinkResource,
    isNepali: Boolean,
    onOpenUrl: (String) -> Unit
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.weight(1f)
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.size(16.dp)
            )
            Text(
                text = label,
                style = MaterialTheme.typography.bodySmall,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }

        if (resource.isUsableOfficialLink) {
            OutlinedButton(
                onClick = { onOpenUrl(resource.url) },
                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp)
            ) {
                Text(
                    text = if (isNepali) "खोल्नुहोस्" else "Open",
                    style = MaterialTheme.typography.labelSmall
                )
            }
        } else {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                Icon(
                    imageVector = Icons.Outlined.HourglassEmpty,
                    contentDescription = null,
                    tint = Color(0xFFB45309),
                    modifier = Modifier.size(13.dp)
                )
                Text(
                    text = "Link Verification Pending",
                    style = MaterialTheme.typography.labelSmall,
                    color = Color(0xFFB45309)
                )
            }
        }
    }
}
