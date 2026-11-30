using RetroGames.Model.Model;

namespace RetroGames.Repository.Interfaces;

public interface IJogoRepository
{
    Task<List<Jogo>> ListarAsync();

    Task<Jogo?> ObterPorIdAsync(int id);

    /// <summary>Busca varios jogos de uma vez (ativos ou nao), sem os generos.</summary>
    Task<List<Jogo>> ObterPorIdsAsync(List<int> ids);

    /// <summary>
    /// Baixa o estoque so se o jogo estiver ativo e tiver quantidade suficiente.
    /// Devolve false quando a baixa nao foi possivel. Participa da transacao aberta.
    /// </summary>
    Task<bool> BaixarEstoqueAsync(int idJogo, int quantidade);

    Task<bool> ExistePlataformaAtivaAsync(int id);

    Task<bool> ExisteCondicaoAsync(int id);

    Task<bool> GenerosExistemAsync(List<int> ids);

    Task<int> InserirAsync(Jogo jogo);

    Task AlterarAsync(Jogo jogo);

    Task ExcluirLogicamenteAsync(int id);
}
