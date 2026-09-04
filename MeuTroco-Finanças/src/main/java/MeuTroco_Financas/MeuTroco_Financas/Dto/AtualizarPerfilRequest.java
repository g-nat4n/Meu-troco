package MeuTroco_Financas.MeuTroco_Financas.Dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record AtualizarPerfilRequest(
        @NotBlank(message = "Informe o nome")
        String nome,

        @NotBlank(message = "Informe o e-mail")
        @Email(message = "E-mail inválido")
        String email,

        String senhaAtual,

        String novaSenha
) {
}
