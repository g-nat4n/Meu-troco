package MeuTroco_Financas.MeuTroco_Financas.Service;

import MeuTroco_Financas.MeuTroco_Financas.Dto.AtualizarPerfilRequest;
import MeuTroco_Financas.MeuTroco_Financas.Dto.PerfilResponse;
import MeuTroco_Financas.MeuTroco_Financas.Entity.Usuario;
import MeuTroco_Financas.MeuTroco_Financas.Repository.UsuarioRepository;
import MeuTroco_Financas.MeuTroco_Financas.Security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class PerfilService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final ArquivoStorageService arquivoStorageService;
    private final UsuarioAtualService usuarioAtualService;

    public PerfilService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            ArquivoStorageService arquivoStorageService,
            UsuarioAtualService usuarioAtualService
    ) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.arquivoStorageService = arquivoStorageService;
        this.usuarioAtualService = usuarioAtualService;
    }

    public PerfilResponse buscar() {
        return montar(usuarioAtualService.obter(), null);
    }

    public PerfilResponse montar(Usuario usuario, String token) {
        return new PerfilResponse(
                usuario.getNome(),
                usuario.getEmail(),
                usuario.getFotoPerfil(),
                usuario.getWallpaper(),
                arquivoStorageService.comoDataUrl(usuario.getFotoPerfil()),
                arquivoStorageService.comoDataUrl(usuario.getWallpaper()),
                token
        );
    }

    public PerfilResponse atualizar(AtualizarPerfilRequest request) {
        Usuario usuario = usuarioAtualService.obter();
        boolean emailAlterado = !usuario.getEmail().equalsIgnoreCase(request.email());

        if (emailAlterado && usuarioRepository.existsByEmail(request.email())) {
            throw new RuntimeException("E-mail já cadastrado");
        }

        if (request.novaSenha() != null && !request.novaSenha().isBlank()) {
            if (request.senhaAtual() == null || request.senhaAtual().isBlank()) {
                throw new RuntimeException("Informe a senha atual para definir uma nova senha.");
            }

            if (!passwordEncoder.matches(request.senhaAtual(), usuario.getSenha())) {
                throw new RuntimeException("Senha atual incorreta.");
            }

            if (request.novaSenha().length() < 6) {
                throw new RuntimeException("A senha deve ter no mínimo 6 caracteres");
            }

            usuario.setSenha(passwordEncoder.encode(request.novaSenha()));
        }

        usuario.setNome(request.nome().trim());
        usuario.setEmail(request.email().trim());
        usuarioRepository.save(usuario);

        String token = emailAlterado
                ? jwtService.gerarToken(usuario.getEmail())
                : null;

        return montar(usuario, token);
    }

    public PerfilResponse atualizarFoto(MultipartFile arquivo) {
        Usuario usuario = usuarioAtualService.obter();
        arquivoStorageService.excluir(usuario.getFotoPerfil());
        usuario.setFotoPerfil(arquivoStorageService.salvar(arquivo, "foto"));
        usuarioRepository.save(usuario);
        return montar(usuario, null);
    }

    public PerfilResponse atualizarWallpaper(MultipartFile arquivo) {
        Usuario usuario = usuarioAtualService.obter();
        arquivoStorageService.excluir(usuario.getWallpaper());
        usuario.setWallpaper(arquivoStorageService.salvar(arquivo, "wallpaper"));
        usuarioRepository.save(usuario);
        return montar(usuario, null);
    }

    public PerfilResponse removerWallpaper() {
        Usuario usuario = usuarioAtualService.obter();
        arquivoStorageService.excluir(usuario.getWallpaper());
        usuario.setWallpaper(null);
        usuarioRepository.save(usuario);
        return montar(usuario, null);
    }
}
