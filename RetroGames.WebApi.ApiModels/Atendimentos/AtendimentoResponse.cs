namespace RetroGames.WebApi.ApiModels.Atendimentos;

public class AtendimentoResponse
{
    public int Id { get; set; }
    public int IdUsuario { get; set; }
    public string NomeCliente { get; set; } = string.Empty;
    public string EmailCliente { get; set; } = string.Empty;
    public string Assunto { get; set; } = string.Empty;
    public string Situacao { get; set; } = string.Empty;
    public DateTime DataCriacao { get; set; }
    public DateTime DataAtualizacao { get; set; }
    public List<MensagemAtendimentoResponse> Mensagens { get; set; } = new();
}
