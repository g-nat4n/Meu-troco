package MeuTroco_Financas.MeuTroco_Financas.Service;

import MeuTroco_Financas.MeuTroco_Financas.Dto.GraficoMensalDTO;
import MeuTroco_Financas.MeuTroco_Financas.Dto.TransacaoRequest;
import MeuTroco_Financas.MeuTroco_Financas.Entity.TipoTransacao;
import MeuTroco_Financas.MeuTroco_Financas.Entity.Transacao;
import MeuTroco_Financas.MeuTroco_Financas.Entity.Usuario;
import MeuTroco_Financas.MeuTroco_Financas.Repository.TransacaoRepository;
import MeuTroco_Financas.MeuTroco_Financas.Repository.UsuarioRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.Map;
import java.util.Optional;

import java.util.List;
import java.util.stream.Collectors;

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


    private Usuario getUsuarioAutenticado() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();

        return usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
    }

    public Transacao criar(TransacaoRequest request) {
        Usuario usuario = getUsuarioAutenticado();

        Transacao transacao = new Transacao();
        transacao.setDescricao(request.descricao());
        transacao.setValor(request.valor());
        transacao.setTipo(request.tipo());
        transacao.setCategoria(request.categoria());
        transacao.setData(request.data());
        transacao.setPaga(request.paga() != null ? request.paga() : false);
        transacao.setUsuario(usuario);

        return transacaoRepository.save(transacao);
    }

    public List<Transacao> listarMinhasTransacoes() {
        Usuario usuario = getUsuarioAutenticado();
        return transacaoRepository.findByUsuario(usuario);
    }

    public Transacao atualizar(Long id, TransacaoRequest request) {
        Usuario usuario = getUsuarioAutenticado();

        Transacao transacao = transacaoRepository.findByIdAndUsuario(id, usuario)
                .orElseThrow(() -> new RuntimeException("Transação não encontrada ou acesso negado"));

        transacao.setDescricao(request.descricao());
        transacao.setValor(request.valor());
        transacao.setTipo(request.tipo());
        transacao.setCategoria(request.categoria());
        transacao.setData(request.data());
        if (request.paga() != null) {
            transacao.setPaga(request.paga());
        }

        return transacaoRepository.save(transacao);
    }

    // ALTERAR STATUS PAGA/PENDENTE
    public Transacao alternarStatusPaga(Long id, boolean paga) {
        Usuario usuario = getUsuarioAutenticado();

        Transacao transacao = transacaoRepository.findByIdAndUsuario(id, usuario)
                .orElseThrow(() -> new RuntimeException("Transação não encontrada ou acesso negado"));

        transacao.setPaga(paga);
        return transacaoRepository.save(transacao);
    }

    // EXCLUIR
    public void deletar(Long id) {
        Usuario usuario = getUsuarioAutenticado();

        Transacao transacao = transacaoRepository.findByIdAndUsuario(id, usuario)
                .orElseThrow(() -> new RuntimeException("Transação não encontrada ou acesso negado"));

        transacaoRepository.delete(transacao);
    }


    public List<GraficoMensalDTO> obterGraficoMensal() {

        Usuario usuario = getUsuarioAutenticado();

        List<Transacao> transacoes =
                transacaoRepository.findByUsuario(usuario);

        Map<YearMonth, List<Transacao>> agrupadas =
                transacoes.stream()
                        .collect(Collectors.groupingBy(
                                t -> YearMonth.from(t.getData())
                        ));

        return agrupadas.entrySet()
                .stream()
                .sorted(Map.Entry.comparingByKey())
                .map(entry -> {

                    YearMonth mes = entry.getKey();
                    List<Transacao> transacoesDoMes = entry.getValue();

                    BigDecimal entradas = transacoesDoMes.stream()
                            .filter(t -> t.getTipo() == TipoTransacao.ENTRADA)
                            .map(Transacao::getValor)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);

                    BigDecimal saidas = transacoesDoMes.stream()
                            .filter(t -> t.getTipo() == TipoTransacao.SAIDA)
                            .map(Transacao::getValor)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);

                    // SALDO SOMENTE DO MÊS
                    BigDecimal saldo = entradas.subtract(saidas);

                    return new GraficoMensalDTO(
                            mes.toString(),
                            entradas,
                            saidas,
                            saldo
                    );
                })
                .toList();
    }
}