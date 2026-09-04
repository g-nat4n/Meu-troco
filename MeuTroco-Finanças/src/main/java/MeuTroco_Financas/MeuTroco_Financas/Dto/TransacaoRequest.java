package MeuTroco_Financas.MeuTroco_Financas.Dto;

import MeuTroco_Financas.MeuTroco_Financas.Entity.TipoTransacao;

import java.math.BigDecimal;
import java.time.LocalDate;

public record TransacaoRequest(
        String descricao,
        BigDecimal valor,
        TipoTransacao tipo,
        String categoria,
        LocalDate data,
        Boolean paga
) {
}
