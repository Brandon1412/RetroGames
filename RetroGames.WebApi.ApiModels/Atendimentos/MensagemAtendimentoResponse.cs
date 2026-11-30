namespace RetroGames.WebApi.ApiModels.Atendimentos;

public class MensagemAtendimentoResponse
{
    public int Id { get; set; }
    public string NomeRemetente { get; set; } = string.Empty;
    public string TipoRemetente { get; set; } = string.Empty;
    public string Mensagem { get; set; } = string.Empty;
    public DateTime DataEnvio { get; set; }
}
