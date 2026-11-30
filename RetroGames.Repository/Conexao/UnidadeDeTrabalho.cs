using MySqlConnector;
using RetroGames.Repository.Interfaces;

namespace RetroGames.Repository.Conexao;

/// <summary>
/// Implementacao de IUnidadeDeTrabalho para MySQL. Registrada como Scoped:
/// uma instancia por requisicao, compartilhada pelos Repositories.
/// </summary>
public sealed class UnidadeDeTrabalho : IUnidadeDeTrabalho, IDisposable
{
    private readonly MySqlConnectionFactory _factory;
    private MySqlConnection? _conexao;
    private MySqlTransaction? _transacao;

    public UnidadeDeTrabalho(MySqlConnectionFactory factory)
    {
        _factory = factory;
    }

    public async Task IniciarAsync()
    {
        if (_transacao != null)
            throw new InvalidOperationException(
                "Ja existe uma transacao aberta.");

        _conexao = _factory.CreateConnection();
        await _conexao.OpenAsync();
        _transacao = await _conexao.BeginTransactionAsync();
    }

    public async Task ConfirmarAsync()
    {
        if (_transacao == null)
            throw new InvalidOperationException(
                "Nao existe transacao aberta para confirmar.");

        try
        {
            await _transacao.CommitAsync();
        }
        finally
        {
            Liberar();
        }
    }

    public async Task DesfazerAsync()
    {
        if (_transacao == null)
            return;

        try
        {
            await _transacao.RollbackAsync();
        }
        finally
        {
            Liberar();
        }
    }

    public ConexaoEscopo AbrirConexao()
    {
        if (_transacao != null && _conexao != null)
            return new ConexaoEscopo(_conexao, _transacao, false);

        return new ConexaoEscopo(_factory.CreateConnection(), null, true);
    }

    public void Dispose()
    {
        // Transacao nao confirmada e descartada: o MySQL desfaz tudo.
        Liberar();
    }

    private void Liberar()
    {
        _transacao?.Dispose();
        _conexao?.Dispose();
        _transacao = null;
        _conexao = null;
    }
}
