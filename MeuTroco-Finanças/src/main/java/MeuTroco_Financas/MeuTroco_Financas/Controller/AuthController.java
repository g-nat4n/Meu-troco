package MeuTroco_Financas.MeuTroco_Financas.Controller;

import MeuTroco_Financas.MeuTroco_Financas.Dto.AtualizarPerfilRequest;
import MeuTroco_Financas.MeuTroco_Financas.Dto.CadastroRequest;
import MeuTroco_Financas.MeuTroco_Financas.Dto.LoginRequest;
import MeuTroco_Financas.MeuTroco_Financas.Dto.LoginResponse;
import MeuTroco_Financas.MeuTroco_Financas.Dto.PerfilResponse;
import MeuTroco_Financas.MeuTroco_Financas.Dto.RecuperarSenhaRequest;
import MeuTroco_Financas.MeuTroco_Financas.Dto.RedefinirSenhaRequest;
import MeuTroco_Financas.MeuTroco_Financas.Service.AuthService;
import MeuTroco_Financas.MeuTroco_Financas.Service.PerfilService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final PerfilService perfilService;

    public AuthController(AuthService authService, PerfilService perfilService) {
        this.authService = authService;
        this.perfilService = perfilService;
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

    @PostMapping("/recuperar-senha")
    public ResponseEntity<Void> recuperarSenha(
            @Valid @RequestBody RecuperarSenhaRequest request
    ) {
        authService.solicitarRecuperacao(request);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/redefinir-senha")
    public ResponseEntity<Void> redefinirSenha(
            @Valid @RequestBody RedefinirSenhaRequest request
    ) {
        authService.redefinirSenha(request);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/me")
    public ResponseEntity<PerfilResponse> meuPerfil() {
        return ResponseEntity.ok(perfilService.buscar());
    }

    @PutMapping("/perfil")
    public ResponseEntity<PerfilResponse> atualizarPerfil(
            @Valid @RequestBody AtualizarPerfilRequest request
    ) {
        return ResponseEntity.ok(perfilService.atualizar(request));
    }

    @PostMapping(value = "/foto", consumes = "multipart/form-data")
    public ResponseEntity<PerfilResponse> atualizarFoto(
            @RequestParam("arquivo") MultipartFile arquivo
    ) {
        return ResponseEntity.ok(perfilService.atualizarFoto(arquivo));
    }

    @PostMapping(value = "/wallpaper", consumes = "multipart/form-data")
    public ResponseEntity<PerfilResponse> atualizarWallpaper(
            @RequestParam("arquivo") MultipartFile arquivo
    ) {
        return ResponseEntity.ok(perfilService.atualizarWallpaper(arquivo));
    }

    @DeleteMapping("/wallpaper")
    public ResponseEntity<PerfilResponse> removerWallpaper() {
        return ResponseEntity.ok(perfilService.removerWallpaper());
    }

}