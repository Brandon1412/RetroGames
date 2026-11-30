namespace RetroGames.WebApi.ApiModels.Atendimentos;

public class CriarAtendimentoRequest
{
    public string Assunto { get; set; } = string.Empty;
    public string Mensagem { get; set; } = string.Empty;
}
