package MeuTroco_Financas.MeuTroco_Financas.Controller;

import MeuTroco_Financas.MeuTroco_Financas.Dto.CadastroRequest;
import MeuTroco_Financas.MeuTroco_Financas.Dto.LoginRequest;
import MeuTroco_Financas.MeuTroco_Financas.Dto.LoginResponse;
import MeuTroco_Financas.MeuTroco_Financas.Service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/registro")
    public ResponseEntity<Void> registrar(
            @Valid @RequestBody CadastroRequest request
    ) {

        authService.cadastrar(request);

        return ResponseEntity.ok().build();
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request
    ) {

        return ResponseEntity.ok(
                authService.login(request)
        );
    }


}