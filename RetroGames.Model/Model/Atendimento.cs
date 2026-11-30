namespace RetroGames.Model.Model;

public class Atendimento
{
    public int Id { get; set; }
    public int IdUsuario { get; set; }
    public string Assunto { get; set; } = string.Empty;
    public string Situacao { get; set; } = "Aberto";
    public DateTime DataCriacao { get; set; }
    public DateTime DataAtualizacao { get; set; }
    public string NomeUsuario { get; set; } = string.Empty;
    public string EmailUsuario { get; set; } = string.Empty;
    public List<MensagemAtendimento> Mensagens { get; set; } = new();
}
