package MeuTroco_Financas.MeuTroco_Financas.Service;

import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;
    private final String remetente;

    public EmailService(
            ObjectProvider<JavaMailSender> mailSender,
            @Value("${spring.mail.username:}") String remetente
    ) {
        this.mailSender = mailSender.getIfAvailable();
        this.remetente = remetente;
    }

    public void enviarRecuperacaoSenha(String destinatario, String link) {
        if (mailSender == null || remetente == null || remetente.isBlank()) {
            throw new RuntimeException(
                    "Serviço de e-mail não configurado. Defina MAIL_USERNAME e MAIL_PASSWORD."
            );
        }

        try {
            MimeMessage mensagem = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mensagem, "UTF-8");

            helper.setFrom(remetente);
            helper.setTo(destinatario);
            helper.setSubject("Recuperação de senha - MeuTroco");
            helper.setText(montarCorpo(link), true);

            mailSender.send(mensagem);
        } catch (Exception exception) {
            throw new RuntimeException("Não foi possível enviar o e-mail de recuperação.");
        }
    }

    private String montarCorpo(String link) {
        return """
                <div style="font-family: Arial, sans-serif; color: #111827;">
                    <h2>Recuperação de senha</h2>
                    <p>Recebemos um pedido para redefinir a senha da sua conta no MeuTroco.</p>
                    <p>
                        <a href="%s" style="display:inline-block;padding:12px 18px;background:#70c7ff;color:#07121b;text-decoration:none;border-radius:8px;font-weight:700;">
                            Redefinir senha
                        </a>
                    </p>
                    <p>Se o botão não funcionar, copie e cole este link no navegador:</p>
                    <p>%s</p>
                    <p>Este link expira em 1 hora. Se você não pediu essa alteração, ignore este e-mail.</p>
                </div>
                """.formatted(link, link);
    }
}
