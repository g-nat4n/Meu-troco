package MeuTroco_Financas.MeuTroco_Financas.Service;

import MeuTroco_Financas.MeuTroco_Financas.Entity.Usuario;
import MeuTroco_Financas.MeuTroco_Financas.Repository.UsuarioRepository;
import MeuTroco_Financas.MeuTroco_Financas.Security.JwtService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

@Service
public class UsuarioAtualService {

    private final UsuarioRepository usuarioRepository;
    private final JwtService jwtService;

    public UsuarioAtualService(
            UsuarioRepository usuarioRepository,
            JwtService jwtService
    ) {
        this.usuarioRepository = usuarioRepository;
        this.jwtService = jwtService;
    }

    public Usuario obter() {
        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication != null
                && authentication.isAuthenticated()
                && authentication.getName() != null
                && !"anonymousUser".equals(authentication.getName())) {

            return usuarioRepository.findByEmail(authentication.getName())
                    .orElseThrow(() ->
                            new RuntimeException("Usuário autenticado não encontrado")
                    );
        }

        String email = emailDoToken();

        if (email == null) {
            throw new RuntimeException("Usuário autenticado não encontrado");
        }

        return usuarioRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Usuário autenticado não encontrado")
                );
    }

    private String emailDoToken() {
        ServletRequestAttributes atributos =
                (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();

        if (atributos == null) {
            return null;
        }

        HttpServletRequest request = atributos.getRequest();
        String header = request.getHeader("Authorization");

        if (header == null || !header.startsWith("Bearer ")) {
            return null;
        }

        String token = header.substring(7);

        if (!jwtService.validarToken(token)) {
            return null;
        }

        return jwtService.extrairEmail(token);
    }
}
