package MeuTroco_Financas.MeuTroco_Financas.Service;
import MeuTroco_Financas.MeuTroco_Financas.Dto.TransacaoRequest;
import MeuTroco_Financas.MeuTroco_Financas.Entity.Transacao;
import MeuTroco_Financas.MeuTroco_Financas.Entity.Usuario;
import MeuTroco_Financas.MeuTroco_Financas.Repository.TransacaoRepository;
import MeuTroco_Financas.MeuTroco_Financas.Repository.UsuarioRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TransacaoService {

    private final TransacaoRepository transacaoRepository;
    private final UsuarioRepository usuarioRepository;

    public TransacaoService(
            TransacaoRepository transacaoRepository,
            UsuarioRepository usuarioRepository
    ) {
        this.transacaoRepository = transacaoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    public Transacao criar(TransacaoRequest request) {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();

        Usuario usuario = usuarioRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Usuário não encontrado")
                );

        Transacao transacao = new Transacao();

        transacao.setDescricao(request.descricao());
        transacao.setValor(request.valor());
        transacao.setTipo(request.tipo());
        transacao.setCategoria(request.categoria());
        transacao.setData(request.data());

        transacao.setUsuario(usuario);

        return transacaoRepository.save(transacao);
    }

    public List<Transacao> listarMinhasTransacoes() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();

        Usuario usuario = usuarioRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Usuário não encontrado")
                );

        return transacaoRepository.findByUsuario(usuario);
    }
}