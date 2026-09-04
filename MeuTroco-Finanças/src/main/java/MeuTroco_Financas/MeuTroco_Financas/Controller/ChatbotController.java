package MeuTroco_Financas.MeuTroco_Financas.Controller;

import MeuTroco_Financas.MeuTroco_Financas.Dto.ChatbotRequest;
import MeuTroco_Financas.MeuTroco_Financas.Dto.ChatbotResponse;
import MeuTroco_Financas.MeuTroco_Financas.Entity.TipoTransacao;
import MeuTroco_Financas.MeuTroco_Financas.Entity.Transacao;
import MeuTroco_Financas.MeuTroco_Financas.Entity.Usuario;
import MeuTroco_Financas.MeuTroco_Financas.Repository.TransacaoRepository;
import MeuTroco_Financas.MeuTroco_Financas.Repository.UsuarioRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/chatbot")
public class ChatbotController {

    private final RestTemplate restTemplate;
    private final UsuarioRepository usuarioRepository;
    private final TransacaoRepository transacaoRepository;

    public ChatbotController(
            RestTemplate restTemplate,
            UsuarioRepository usuarioRepository,
            TransacaoRepository transacaoRepository
    ) {
        this.restTemplate = restTemplate;
        this.usuarioRepository = usuarioRepository;
        this.transacaoRepository = transacaoRepository;
    }

    @PostMapping
    public ResponseEntity<?> conversar(
            @RequestBody ChatbotRequest request
    ) {

        String url = "http://localhost:8000/chatbot";
        Authentication authentication = SecurityContextHolder
            .getContext()
            .getAuthentication();

        Usuario usuario = usuarioRepository.findByEmail(authentication.getName())
            .orElseThrow(() -> new RuntimeException("Usuário autenticado não encontrado"));

        List<Transacao> transacoes = transacaoRepository.findByUsuario(usuario);
        BigDecimal entradas = somarPorTipo(transacoes, TipoTransacao.ENTRADA);
        BigDecimal saidas = somarPorTipo(transacoes, TipoTransacao.SAIDA);

        String contexto = "Você é o assistente financeiro do usuário. "
            + "Use somente os dados financeiros abaixo para responder; "
            + "se a pergunta não puder ser respondida com eles, diga isso claramente.\n"
            + "Total de entradas: R$ " + entradas + "\n"
            + "Total de saídas: R$ " + saidas + "\n"
            + "Saldo: R$ " + entradas.subtract(saidas) + "\n"
            + "Transações do usuário:\n"
            + transacoes.stream()
            .map(this::formatarTransacao)
            .collect(Collectors.joining("\n"))
            + "\n\nPergunta do usuário: " + request.getMensagem();

        ChatbotRequest requestComContexto = new ChatbotRequest();
        requestComContexto.setMensagem(contexto);

        return ResponseEntity.ok(
                restTemplate.postForObject(
                        url,
                requestComContexto,
                        ChatbotResponse.class
                )
        );
    }

        private BigDecimal somarPorTipo(
            List<Transacao> transacoes,
            TipoTransacao tipo
        ) {
        return transacoes.stream()
            .filter(transacao -> transacao.getTipo() == tipo)
            .map(Transacao::getValor)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        }

        private String formatarTransacao(Transacao transacao) {
        return String.format(
            Locale.ROOT,
            "- %s | R$ %s | %s | categoria: %s | data: %s | paga: %s",
            transacao.getDescricao(),
            transacao.getValor(),
            transacao.getTipo(),
            transacao.getCategoria(),
            transacao.getData(),
            transacao.isPaga()
        );
        }
}