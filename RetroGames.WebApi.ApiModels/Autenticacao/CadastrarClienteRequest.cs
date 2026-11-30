namespace RetroGames.WebApi.ApiModels.Autenticacao;

public class CadastrarClienteRequest
{
    public string Nome { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;

    public string Senha { get; set; } = string.Empty;
}
