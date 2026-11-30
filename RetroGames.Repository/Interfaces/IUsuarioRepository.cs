using RetroGames.Model.Model;

namespace RetroGames.Repository.Interfaces;

public interface IUsuarioRepository
{
    Task<Usuario?> ObterPorEmailAsync(string email);

    Task<Usuario?> ObterPorIdAsync(int id);

    Task<int> InserirAsync(Usuario usuario);

    Task<int> AtualizarSenhaAsync(int idUsuario, string senhaHash);
}
