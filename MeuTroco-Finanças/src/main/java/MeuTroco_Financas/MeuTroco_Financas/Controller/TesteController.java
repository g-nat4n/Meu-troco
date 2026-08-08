package MeuTroco_Financas.MeuTroco_Financas.Controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/teste")
public class TesteController {

    @GetMapping
    public ResponseEntity<String> teste() {

        return ResponseEntity.ok(
                "Você está autenticado!"
        );
    }
}