using RetroGames.Model.Model;

namespace RetroGames.Repository.Interfaces;

public interface IAtendimentoRepository
{
    Task<int> CriarAsync(Atendimento atendimento);

    Task<int> InserirMensagemAsync(MensagemAtendimento mensagem);

    Task<Atendimento?> ObterPorIdAsync(int idAtendimento);

    Task<List<Atendimento>> ListarPorUsuarioAsync(int idUsuario);

    Task<List<Atendimento>> ListarTodosAsync();

    Task<List<MensagemAtendimento>> ListarMensagensAsync(int idAtendimento);

    Task<bool> AtualizarSituacaoAsync(int idAtendimento, string situacao);
}
