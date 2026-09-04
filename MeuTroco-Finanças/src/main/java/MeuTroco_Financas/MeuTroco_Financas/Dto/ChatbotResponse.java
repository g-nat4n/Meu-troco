package MeuTroco_Financas.MeuTroco_Financas.Dto;

public class ChatbotResponse {

    private String resposta;

    public ChatbotResponse() {
    }

    public ChatbotResponse(String resposta) {
        this.resposta = resposta;
    }

    public String getResposta() {
        return resposta;
    }

    public void setResposta(String resposta) {
        this.resposta = resposta;
    }
}