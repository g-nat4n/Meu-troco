package MeuTroco_Financas.MeuTroco_Financas.Controller;

import MeuTroco_Financas.MeuTroco_Financas.Dto.GraficoMensalDTO;
import MeuTroco_Financas.MeuTroco_Financas.Dto.TransacaoRequest;
import MeuTroco_Financas.MeuTroco_Financas.Entity.Transacao;
import MeuTroco_Financas.MeuTroco_Financas.Service.TransacaoService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transacoes")
public class TransacaoController {

    private final TransacaoService transacaoService;

    public TransacaoController(
            TransacaoService transacaoService
    ) {
        this.transacaoService = transacaoService;
    }


    @PostMapping
    public ResponseEntity<Transacao> criar(
            @RequestBody TransacaoRequest request
    ) {

        return ResponseEntity.ok(
                transacaoService.criar(request)
        );
    }


    @GetMapping
    public ResponseEntity<List<Transacao>> listar() {

        return ResponseEntity.ok(
                transacaoService.listarMinhasTransacoes()
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<Transacao> atualizar(
            @PathVariable Long id,
            @RequestBody TransacaoRequest request
    ) {
        return ResponseEntity.ok(transacaoService.atualizar(id, request));
    }


    @PatchMapping("/{id}/paga")
    public ResponseEntity<Transacao> alternarPaga(
            @PathVariable Long id,
            @RequestParam boolean status
    ) {
        return ResponseEntity.ok(transacaoService.alternarStatusPaga(id, status));
    }


    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        transacaoService.deletar(id);
        return ResponseEntity.noContent().build();
    }


    @GetMapping("/grafico-mensal")
    public List<GraficoMensalDTO> graficoMensal() {
        return transacaoService.obterGraficoMensal();
    }
}