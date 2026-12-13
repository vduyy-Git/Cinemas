package com.cinemas.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.HttpClientErrorException;

import com.cinemas.service.AiMovieChatService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiMovieChatController {

    private final AiMovieChatService aiMovieChatService;

    @PostMapping("/recommend")
    public ResponseEntity<?> recommendMovies(@RequestBody Map<String, String> payload) {
        String userPrompt = payload.getOrDefault("message", "").trim();
        if (userPrompt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Vui lòng nhập mô tả phim."));
        }

        try {
            return ResponseEntity.ok(aiMovieChatService.recommendMovies(userPrompt));
        } catch (HttpClientErrorException e) {
            e.printStackTrace();
            return ResponseEntity.status(e.getStatusCode())
                    .body(Map.of("error", "Lỗi Groq API (" + e.getStatusCode() + "): " + e.getResponseBodyAsString()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("error", "Lỗi server: " + e.getMessage()));
        }
    }
}
