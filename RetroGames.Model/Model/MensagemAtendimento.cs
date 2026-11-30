namespace RetroGames.Model.Model;

public class MensagemAtendimento
{
    public int Id { get; set; }
    public int IdAtendimento { get; set; }
    public int IdUsuarioRemetente { get; set; }
    public string TipoRemetente { get; set; } = string.Empty;
    public string Mensagem { get; set; } = string.Empty;
    public DateTime DataEnvio { get; set; }
    public string NomeRemetente { get; set; } = string.Empty;
}
