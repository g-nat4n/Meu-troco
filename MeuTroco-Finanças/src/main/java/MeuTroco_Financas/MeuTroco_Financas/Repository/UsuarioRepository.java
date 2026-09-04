package MeuTroco_Financas.MeuTroco_Financas.Repository;

import MeuTroco_Financas.MeuTroco_Financas.Entity.Usuario;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByEmail(String email);

    boolean existsByEmail(@NotBlank @Email String email);

    Optional<Usuario> findByResetToken(String resetToken);
}
