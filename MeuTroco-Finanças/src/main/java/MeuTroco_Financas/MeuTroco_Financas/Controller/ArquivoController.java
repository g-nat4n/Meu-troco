package MeuTroco_Financas.MeuTroco_Financas.Controller;

import MeuTroco_Financas.MeuTroco_Financas.Service.ArquivoStorageService;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/arquivos")
public class ArquivoController {

    private final ArquivoStorageService arquivoStorageService;

    public ArquivoController(ArquivoStorageService arquivoStorageService) {
        this.arquivoStorageService = arquivoStorageService;
    }

    @GetMapping("/{nomeArquivo}")
    public ResponseEntity<Resource> buscar(@PathVariable String nomeArquivo) {
        Resource resource = arquivoStorageService.carregar(nomeArquivo);

        return ResponseEntity.ok()
                .header(HttpHeaders.CACHE_CONTROL, "max-age=86400")
                .contentType(tipoImagem(nomeArquivo))
                .body(resource);
    }

    private MediaType tipoImagem(String nomeArquivo) {
        String nome = nomeArquivo.toLowerCase();

        if (nome.endsWith(".png")) {
            return MediaType.IMAGE_PNG;
        }

        if (nome.endsWith(".jpg") || nome.endsWith(".jpeg")) {
            return MediaType.IMAGE_JPEG;
        }

        if (nome.endsWith(".gif")) {
            return MediaType.IMAGE_GIF;
        }

        if (nome.endsWith(".webp")) {
            return MediaType.parseMediaType("image/webp");
        }

        return MediaType.APPLICATION_OCTET_STREAM;
    }
}
