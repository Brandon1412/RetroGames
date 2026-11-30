using System.Data;

namespace RetroGames.Repository.Interfaces;

/// <summary>
/// Controla uma transacao do banco. Quem decide onde a transacao comeca e termina
/// e o Service; os Repositories apenas participam dela, quando ela esta aberta.
/// </summary>
public interface IUnidadeDeTrabalho
{
    Task IniciarAsync();

    Task ConfirmarAsync();

    Task DesfazerAsync();

    /// <summary>
    /// Devolve a conexao (e a transacao, se houver uma aberta) para um Repository usar.
    /// Sem transacao, a conexao e nova e e fechada no Dispose do escopo.
    /// </summary>
    ConexaoEscopo AbrirConexao();
}

public sealed class ConexaoEscopo : IDisposable
{
    private readonly bool _descartarConexao;

    public ConexaoEscopo(
        IDbConnection conexao,
        IDbTransaction? transacao,
        bool descartarConexao)
    {
        Conexao = conexao;
        Transacao = transacao;
        _descartarConexao = descartarConexao;
    }

    public IDbConnection Conexao { get; }

    public IDbTransaction? Transacao { get; }

    public void Dispose()
    {
        if (_descartarConexao)
            Conexao.Dispose();
    }
}
