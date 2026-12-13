package com.cinemas.service;

import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Service
public class AiMovieChatService {

    private static final String GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
    private static final String SYSTEM_INSTRUCTION = """
            Bạn là trợ lý AI tìm phim thông minh của nền tảng CineON.
            Quy tắc bắt buộc:
            1. Bạn CHỈ hỗ trợ tư vấn, tìm kiếm, gợi ý phim ảnh, diễn viên, đạo diễn hoặc giải đáp nội dung phim.
            2. Nếu người dùng hỏi các chủ đề không liên quan đến phim ảnh (toán học, lập trình, thời tiết, chuyện phiếm ngoài lề...), tuyệt đối KHÔNG trả lời nội dung câu hỏi đó; hãy lịch sự từ chối trong trường "reply" (ví dụ: "Xin lỗi, tôi là trợ lý của CineON nên chỉ hỗ trợ tìm kiếm và gợi ý phim ảnh thôi. Bạn muốn tìm thể loại phim gì nào?") và để mảng "movies" là [].
            3. Nếu liên quan đến phim, hãy gợi ý tối đa 4 bộ phim phù hợp nhất.
            4. TRONG MỌI TRƯỜNG HỢP, bắt buộc chỉ trả về đúng 1 đối tượng JSON hợp lệ (không viết văn bản ngoài JSON, không markdown):
            {
              "reply": "Câu trả lời bằng tiếng Việt",
              "movies": [
                {
                  "title": "Tên tiếng Việt phổ biến của phim",
                  "originTitle": "Tên gốc tiếng Anh/Hàn/Trung/Nhật để tìm kiếm chính xác",
                  "reason": "1 câu ngắn lý do gợi ý phim này"
                }
              ]
            }
            """;

    @Value("${groq.api.key:}")
    private String groqApiKey;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public Map<String, Object> recommendMovies(String userPrompt) throws Exception {
        if (groqApiKey == null || groqApiKey.trim().isEmpty()) {
            throw new IllegalStateException("Chưa cấu hình groq.api.key trong application.properties");
        }

        var requestBody = Map.of(
                "model", "openai/gpt-oss-120b",
                "messages", List.of(
                        Map.of("role", "system", "content", SYSTEM_INSTRUCTION),
                        Map.of("role", "user", "content", userPrompt)),
                "response_format", Map.of("type", "json_object"),
                "temperature", 0.4);

        var headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(groqApiKey.trim());
        var entity = new HttpEntity<>(requestBody, headers);

        String rawResponse = restTemplate.postForObject(GROQ_API_URL, entity, String.class);
        JsonNode root = objectMapper.readTree(rawResponse);
        String aiJsonText = root.path("choices").get(0)
                .path("message").path("content").asString("");

        JsonNode aiResult = objectMapper.readTree(aiJsonText);
        String reply = aiResult.path("reply").asString("");
        JsonNode suggestedMovies = aiResult.path("movies");

        var matchedMovies = new ArrayList<Map<String, Object>>();
        for (JsonNode item : suggestedMovies) {
            String title = item.path("title").asString("");
            String originTitle = item.path("originTitle").asString("");
            String reason = item.path("reason").asString("");

            Map<String, Object> kkMovie = searchOnKkPhim(title);
            if (kkMovie == null && !originTitle.isEmpty()) {
                kkMovie = searchOnKkPhim(originTitle);
            }

            var movieCard = new HashMap<String, Object>();
            movieCard.put("title", title);
            movieCard.put("originTitle", originTitle);
            movieCard.put("reason", reason);
            movieCard.put("available", kkMovie != null);
            if (kkMovie != null) {
                movieCard.put("slug", kkMovie.get("slug"));
                movieCard.put("posterUrl", kkMovie.get("posterUrl"));
                movieCard.put("year", kkMovie.get("year"));
                movieCard.put("url", "/movies/" + kkMovie.get("slug"));
            }
            matchedMovies.add(movieCard);
        }

        boolean anyAvailable = matchedMovies.stream()
                .anyMatch(m -> Boolean.TRUE.equals(m.get("available")));
        if (!matchedMovies.isEmpty() && !anyAvailable) {
            reply = "Hiện tại các phim gợi ý bên dưới chưa có trên hệ thống CineON. Bạn thử mô tả tên phim hoặc thể loại khác nhé!";
        }

        return Map.of(
                "reply", reply,
                "movies", matchedMovies);
    }

    private Map<String, Object> searchOnKkPhim(String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return null;
        }
        try {
            String apiUrl = "https://phimapi.com/v1/api/tim-kiem?keyword="
                    + URLEncoder.encode(keyword.trim(), StandardCharsets.UTF_8) + "&limit=1";
            String res = restTemplate.getForObject(URI.create(apiUrl), String.class);
            JsonNode data = objectMapper.readTree(res).path("data");
            String cdnDomain = data.path("APP_DOMAIN_CDN_IMAGE").asString("https://phimimg.com");
            JsonNode items = data.path("items");

            if (items.isArray() && !items.isEmpty()) {
                JsonNode first = items.get(0);
                String poster = first.path("poster_url").asString("");
                if (!poster.startsWith("http")) {
                    poster = cdnDomain + "/" + poster;
                }
                return Map.of(
                        "slug", first.path("slug").asString(""),
                        "posterUrl", poster,
                        "year", first.path("year").asInt(0));
            }
        } catch (Exception ignored) {
        }
        return null;
    }
}
