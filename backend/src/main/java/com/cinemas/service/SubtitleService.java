package com.cinemas.service;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.cinemas.dtorequest.SubtitleRequest;
import com.cinemas.dtoresponse.SubtitleResponse;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.Subtitle;
import com.cinemas.repository.EpisodeRepository;
import com.cinemas.repository.SubtitleRepository;

@Service
@Transactional(readOnly = true)
public class SubtitleService {
    private final SubtitleRepository subtitles; private final EpisodeRepository episodes;
    public SubtitleService(SubtitleRepository subtitles, EpisodeRepository episodes) { this.subtitles=subtitles; this.episodes=episodes; }
    public List<SubtitleResponse> byEpisode(Long episodeId) {
        if (!episodes.existsById(episodeId)) throw new NotFoundException("Episode not found");
        return subtitles.findByEpisode_Id(episodeId).stream().map(SubtitleResponse::from).toList();
    }
    @Transactional public SubtitleResponse create(Long episodeId, SubtitleRequest request) {
        var episode=episodes.findById(episodeId).orElseThrow(() -> new NotFoundException("Episode not found"));
        var value=new Subtitle(); value.setEpisode(episode); return SubtitleResponse.from(subtitles.save(apply(value,request)));
    }
    @Transactional public SubtitleResponse update(Long id, SubtitleRequest request) {
        var value=subtitles.findById(id).orElseThrow(() -> new NotFoundException("Subtitle not found"));
        return SubtitleResponse.from(subtitles.save(apply(value,request)));
    }
    @Transactional public void delete(Long id) { if (!subtitles.existsById(id)) throw new NotFoundException("Subtitle not found"); subtitles.deleteById(id); }
    private Subtitle apply(Subtitle value, SubtitleRequest request) { value.setLanguageCode(request.languageCode().trim()); value.setLabel(request.label().trim()); value.setUrl(request.url().trim()); value.setDefaultSubtitle(request.defaultSubtitle()!=null&&request.defaultSubtitle()); return value; }
}
