package MeuTroco_Financas.MeuTroco_Financas.Service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Base64;
import java.util.Set;
import java.util.UUID;

@Service
public class ArquivoStorageService {

    private static final Set<String> EXTENSOES = Set.of(
            ".jpg", ".jpeg", ".png", ".webp", ".gif"
    );

    private final Path pasta;

    public ArquivoStorageService(
            @Value("${app.upload-dir:uploads}") String diretorio
    ) {
        this.pasta = Path.of(diretorio).toAbsolutePath().normalize();

        try {
            Files.createDirectories(this.pasta);
        } catch (IOException exception) {
            throw new RuntimeException("Não foi possível preparar a pasta de uploads.");
        }
    }

    public String salvar(MultipartFile arquivo, String prefixo) {
        if (arquivo == null || arquivo.isEmpty()) {
            throw new RuntimeException("Selecione um arquivo de imagem.");
        }

        String original = arquivo.getOriginalFilename() == null
                ? ""
                : arquivo.getOriginalFilename();

        String extensao = extensao(original);

        if (!EXTENSOES.contains(extensao)) {
            throw new RuntimeException("Envie uma imagem JPG, PNG, WEBP ou GIF.");
        }

        String nome = prefixo + "-" + UUID.randomUUID() + extensao;
        Path destino = pasta.resolve(nome).normalize();

        if (!destino.startsWith(pasta)) {
            throw new RuntimeException("Nome de arquivo inválido.");
        }

        try {
            arquivo.transferTo(destino);
        } catch (IOException exception) {
            throw new RuntimeException("Não foi possível salvar o arquivo.");
        }

        return nome;
    }

    public void excluir(String nome) {
        if (nome == null || nome.isBlank()) {
            return;
        }

        Path arquivo = pasta.resolve(nome).normalize();

        if (!arquivo.startsWith(pasta)) {
            return;
        }

        try {
            Files.deleteIfExists(arquivo);
        } catch (IOException ignored) {
        }
    }

    public Resource carregar(String nome) {
        try {
            Path arquivo = pasta.resolve(nome).normalize();

            if (!arquivo.startsWith(pasta) || !Files.exists(arquivo)) {
                throw new RuntimeException("Arquivo não encontrado.");
            }

            return new UrlResource(arquivo.toUri());
        } catch (Exception exception) {
            throw new RuntimeException("Arquivo não encontrado.");
        }
    }

    public String comoDataUrl(String nome) {
        if (nome == null || nome.isBlank()) {
            return null;
        }

        try {
            Path arquivo = pasta.resolve(nome).normalize();

            if (!arquivo.startsWith(pasta) || !Files.exists(arquivo)) {
                return null;
            }

            String extensao = extensao(nome);
            String mime = switch (extensao) {
                case ".png" -> "image/png";
                case ".gif" -> "image/gif";
                case ".webp" -> "image/webp";
                default -> "image/jpeg";
            };

            String base64 = Base64.getEncoder().encodeToString(Files.readAllBytes(arquivo));
            return "data:" + mime + ";base64," + base64;
        } catch (Exception exception) {
            return null;
        }
    }

    private String extensao(String nome) {
        int indice = nome.lastIndexOf('.');

        if (indice < 0) {
            return "";
        }

        return nome.substring(indice).toLowerCase();
    }
}
