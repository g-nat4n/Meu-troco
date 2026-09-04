package MeuTroco_Financas.MeuTroco_Financas.Repository;

import MeuTroco_Financas.MeuTroco_Financas.Entity.Transacao;
import MeuTroco_Financas.MeuTroco_Financas.Entity.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TransacaoRepository extends JpaRepository<Transacao, Long> {

    List<Transacao> findByUsuario(Usuario usuario);

    Optional<Transacao> findByIdAndUsuario(Long id, Usuario usuario);
}