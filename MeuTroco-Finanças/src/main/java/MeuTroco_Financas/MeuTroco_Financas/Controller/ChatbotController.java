package MeuTroco_Financas.MeuTroco_Financas.Controller;

import MeuTroco_Financas.MeuTroco_Financas.Dto.ChatbotRequest;
import MeuTroco_Financas.MeuTroco_Financas.Dto.ChatbotResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@RestController
@RequestMapping("/api/chatbot")
public class ChatbotController {

    private final RestTemplate restTemplate;

    public ChatbotController(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    @PostMapping
    public ResponseEntity<?> conversar(
            @RequestBody ChatbotRequest request
    ) {

        String url = "http://localhost:8000/chatbot";

        return ResponseEntity.ok(
                restTemplate.postForObject(
                        url,
                        request,
                        ChatbotResponse.class
                )
        );
    }
}