package MeuTroco_Financas.MeuTroco_Financas.Dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RedefinirSenhaRequest(
        @NotBlank(message = "Link de recuperação inválido.")
        String token,

        @NotBlank(message = "Informe a senha")
        @Size(min = 6, message = "A senha deve ter no mínimo 6 caracteres")
        String senha
) {
}
