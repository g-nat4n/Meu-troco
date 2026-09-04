package MeuTroco_Financas.MeuTroco_Financas.Service;

import MeuTroco_Financas.MeuTroco_Financas.Dto.CadastroRequest;
import MeuTroco_Financas.MeuTroco_Financas.Dto.LoginRequest;
import MeuTroco_Financas.MeuTroco_Financas.Dto.LoginResponse;
import MeuTroco_Financas.MeuTroco_Financas.Dto.RecuperarSenhaRequest;
import MeuTroco_Financas.MeuTroco_Financas.Dto.RedefinirSenhaRequest;
import MeuTroco_Financas.MeuTroco_Financas.Entity.Usuario;
import MeuTroco_Financas.MeuTroco_Financas.Repository.UsuarioRepository;
import MeuTroco_Financas.MeuTroco_Financas.Security.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EmailService emailService;
    private final PerfilService perfilService;
    private final String frontendUrl;

    public AuthService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            EmailService emailService,
            PerfilService perfilService,
            @Value("${app.frontend-url:http://localhost:5174}") String frontendUrl
    ) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.emailService = emailService;
        this.perfilService = perfilService;
        this.frontendUrl = frontendUrl;
    }

    public void cadastrar(CadastroRequest request) {

        if (usuarioRepository.existsByEmail(request.email())) {
            throw new RuntimeException("E-mail já cadastrado");
        }

        Usuario usuario = new Usuario();
        usuario.setNome(request.nome());
        usuario.setEmail(request.email());
        usuario.setSenha(passwordEncoder.encode(request.senha()));
        usuario.setDataCriacao(LocalDateTime.now());

        usuarioRepository.save(usuario);
    }

    public LoginResponse login(LoginRequest request) {

        Usuario usuario = usuarioRepository
                .findByEmail(request.email())
                .orElseThrow(() ->
                        new RuntimeException("E-mail ou senha inválidos")
                );

        if (!passwordEncoder.matches(
                request.senha(),
                usuario.getSenha()
        )) {
            throw new RuntimeException("E-mail ou senha inválidos");
        }

        String token = jwtService.gerarToken(usuario.getEmail());

        return new LoginResponse(token, perfilService.montar(usuario, token));
    }

    public void solicitarRecuperacao(RecuperarSenhaRequest request) {
        Usuario usuario = usuarioRepository
                .findByEmail(request.email())
                .orElseThrow(() ->
                        new RuntimeException("E-mail não cadastrado")
                );

        String token = UUID.randomUUID().toString();

        usuario.setResetToken(token);
        usuario.setResetTokenExpiraEm(LocalDateTime.now().plusHours(1));
        usuarioRepository.save(usuario);

        String link = frontendUrl + "/redefinir-senha?token=" + token;
        emailService.enviarRecuperacaoSenha(usuario.getEmail(), link);
    }

    public void redefinirSenha(RedefinirSenhaRequest request) {
        Usuario usuario = usuarioRepository
                .findByResetToken(request.token())
                .orElseThrow(() ->
                        new RuntimeException("Link de recuperação inválido.")
                );

        if (usuario.getResetTokenExpiraEm() == null
                || usuario.getResetTokenExpiraEm().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Link de recuperação expirado. Solicite um novo.");
        }

        usuario.setSenha(passwordEncoder.encode(request.senha()));
        usuario.setResetToken(null);
        usuario.setResetTokenExpiraEm(null);
        usuarioRepository.save(usuario);
    }
}