package MeuTroco_Financas.MeuTroco_Financas.Dto;

import java.math.BigDecimal;

public record GraficoMensalDTO(
        String mes,
        BigDecimal entradas,
        BigDecimal saidas,
        BigDecimal saldo
) {}