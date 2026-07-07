package dev.capa.grindfuel.ai;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Component
public class GeminiClient {

    private static final Logger log = LoggerFactory.getLogger(GeminiClient.class);

    private final RestClient restClient;
    private final String apiKey;
    private final String model;
    private final ObjectMapper objectMapper;

    public GeminiClient(GeminiProperties properties, ObjectMapper objectMapper) {
        this.apiKey = properties.apiKey();
        this.model = properties.model();
        this.objectMapper = objectMapper;
        this.restClient = RestClient.builder()
                .baseUrl(properties.baseUrl())
                .build();
    }

    public String generate(String prompt) {
        try {
            Map<String, Object> requestBody = Map.of(
                    "contents", List.of(Map.of(
                            "parts", List.of(Map.of("text", prompt))
                    )),
                    "generationConfig", Map.of(
                            "temperature", 0.3,
                            "maxOutputTokens", 2048,
                            "responseMimeType", "application/json"
                    )
            );

            GeminiResponse response = restClient.post()
                    .uri("/models/{model}:generateContent?key={key}", model, apiKey)
                    .header("Content-Type", "application/json")
                    .body(requestBody)
                    .retrieve()
                    .body(GeminiResponse.class);

            if (response == null || response.candidates() == null || response.candidates().isEmpty()) {
                log.warn("Empty response from Gemini");
                return null;
            }

            return response.candidates().get(0).content().parts().get(0).text();
        } catch (Exception e) {
            log.error("Gemini API call failed: {}", e.getMessage());
            throw new GeminiException("Gemini API call failed", e);
        }
    }

    public <T> T generateAndParse(String prompt, Class<T> responseType) {
        String rawResponse = generate(prompt);
        if (rawResponse == null) {
            return null;
        }
        try {
            return objectMapper.readValue(rawResponse, responseType);
        } catch (Exception e) {
            log.warn("Failed to parse Gemini response as {}: {}", responseType.getSimpleName(), e.getMessage());
            throw new GeminiException("Failed to parse Gemini response", e);
        }
    }

    // --- Response DTOs ---

    @JsonIgnoreProperties(ignoreUnknown = true)
    record GeminiResponse(List<Candidate> candidates) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    record Candidate(Content content) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    record Content(List<Part> parts) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    record Part(String text) {}
}
