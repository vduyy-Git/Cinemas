package com.cinemas.dtoresponse;
import com.cinemas.model.VideoSource;
public record VideoSourceAdminResponse(Long id, Long episodeId, String quality, String url, String serverName, boolean active) {
    public static VideoSourceAdminResponse from(VideoSource value) { return new VideoSourceAdminResponse(value.getId(), value.getEpisode().getId(), value.getQuality().getDatabaseValue(), value.getUrl(), value.getServerName(), value.isActive()); }
}
