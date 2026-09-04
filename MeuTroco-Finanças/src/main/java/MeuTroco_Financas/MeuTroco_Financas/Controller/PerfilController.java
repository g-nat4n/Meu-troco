package MeuTroco_Financas.MeuTroco_Financas.Controller;

import MeuTroco_Financas.MeuTroco_Financas.Dto.AtualizarPerfilRequest;
import MeuTroco_Financas.MeuTroco_Financas.Dto.PerfilResponse;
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
@RequestMapping("/api/usuario")
public class PerfilController {

    private final PerfilService perfilService;

    public PerfilController(PerfilService perfilService) {
        this.perfilService = perfilService;
    }

    @GetMapping("/me")
    public ResponseEntity<PerfilResponse> buscar() {
        return ResponseEntity.ok(perfilService.buscar());
    }

    @PutMapping
    public ResponseEntity<PerfilResponse> atualizar(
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
