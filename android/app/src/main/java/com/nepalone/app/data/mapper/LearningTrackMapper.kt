package com.nepalone.app.data.mapper

import com.nepalone.app.core.database.entity.LearningTrackEntity
import com.nepalone.app.domain.model.LearningTrack

fun LearningTrackEntity.toDomain(): LearningTrack = LearningTrack(
    id = id,
    titleEn = titleEn,
    titleNe = titleNe,
    descriptionEn = descriptionEn,
    descriptionNe = descriptionNe,
    isDemo = isDemo
)

fun LearningTrack.toEntity(sortOrder: Int = 0): LearningTrackEntity = LearningTrackEntity(
    id = id,
    titleEn = titleEn,
    titleNe = titleNe,
    descriptionEn = descriptionEn,
    descriptionNe = descriptionNe,
    isDemo = isDemo,
    sortOrder = sortOrder
)
