package com.cinemas.dtoresponse;
import com.cinemas.model.Subtitle;
public record SubtitleResponse(Long id, Long episodeId, String languageCode, String label, String url, boolean defaultSubtitle) {
    public static SubtitleResponse from(Subtitle value) { return new SubtitleResponse(value.getId(), value.getEpisode().getId(), value.getLanguageCode(), value.getLabel(), value.getUrl(), value.isDefaultSubtitle()); }
}
