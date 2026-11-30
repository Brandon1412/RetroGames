using Dapper;
using RetroGames.Model.Model;
using RetroGames.Repository.Conexao;
using RetroGames.Repository.Interfaces;

namespace RetroGames.Repository.Repositorios;

public class SituacaoPedidoRepository : ISituacaoPedidoRepository
{
    private readonly MySqlConnectionFactory _connectionFactory;

    public SituacaoPedidoRepository(MySqlConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    public async Task<List<SituacaoPedido>> ListarAsync()
    {
        const string sql = """
            SELECT
                co_situacao_pedido AS Id,
                ds_situacao_pedido AS Descricao
            FROM tb_situacao_pedido
            ORDER BY co_situacao_pedido;
            """;

        using var conexao = _connectionFactory.CreateConnection();

        var situacoes = await conexao.QueryAsync<SituacaoPedido>(sql);

        return situacoes.ToList();
    }
}
