package com.nepalone.app.domain.model

/**
 * Pure domain model representing a study track in NepalOne.
 */
data class LearningTrack(
    val id: String,
    val titleEn: String,
    val titleNe: String,
    val descriptionEn: String,
    val descriptionNe: String,
    val isDemo: Boolean
)
