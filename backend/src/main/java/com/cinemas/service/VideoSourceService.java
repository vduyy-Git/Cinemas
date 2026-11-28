package com.cinemas.service;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.cinemas.dtorequest.VideoSourceRequest;
import com.cinemas.dtoresponse.VideoSourceAdminResponse;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.VideoSource;
import com.cinemas.repository.EpisodeRepository;
import com.cinemas.repository.VideoSourceRepository;

@Service
@Transactional(readOnly = true)
public class VideoSourceService {
    private final VideoSourceRepository sources; private final EpisodeRepository episodes;
    public VideoSourceService(VideoSourceRepository sources, EpisodeRepository episodes) { this.sources=sources; this.episodes=episodes; }
    public List<VideoSourceAdminResponse> byEpisode(Long episodeId) {
        if (!episodes.existsById(episodeId)) throw new NotFoundException("Episode not found");
        return sources.findByEpisode_IdAndActiveTrue(episodeId).stream().map(VideoSourceAdminResponse::from).toList();
    }
    @Transactional public VideoSourceAdminResponse create(Long episodeId, VideoSourceRequest request) {
        var episode=episodes.findById(episodeId).orElseThrow(() -> new NotFoundException("Episode not found"));
        var value=new VideoSource(); value.setEpisode(episode); value.setCreatedAt(OffsetDateTime.now(ZoneOffset.UTC));
        return VideoSourceAdminResponse.from(sources.save(apply(value,request)));
    }
    @Transactional public VideoSourceAdminResponse update(Long id, VideoSourceRequest request) {
        var value=sources.findById(id).orElseThrow(() -> new NotFoundException("Video source not found"));
        return VideoSourceAdminResponse.from(sources.save(apply(value,request)));
    }
    @Transactional public void delete(Long id) { if (!sources.existsById(id)) throw new NotFoundException("Video source not found"); sources.deleteById(id); }
    private VideoSource apply(VideoSource value, VideoSourceRequest request) { value.setQuality(request.quality()); value.setUrl(request.url().trim()); value.setServerName(request.serverName()==null?"Server 1":request.serverName().trim()); value.setActive(request.active()==null||request.active()); return value; }
}
