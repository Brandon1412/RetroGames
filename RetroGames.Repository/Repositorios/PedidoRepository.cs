using Dapper;
using RetroGames.Model.Model;
using RetroGames.Repository.Interfaces;

namespace RetroGames.Repository.Repositorios;

public class PedidoRepository : IPedidoRepository
{
    private readonly IUnidadeDeTrabalho _unidadeDeTrabalho;

    public PedidoRepository(IUnidadeDeTrabalho unidadeDeTrabalho)
    {
        _unidadeDeTrabalho = unidadeDeTrabalho;
    }

    public async Task<int> InserirAsync(Pedido pedido)
    {
        const string sql = """
            INSERT INTO tb_pedido
                (dt_pedido, vl_total, co_usuario, co_situacao_pedido)
            VALUES
                (@DataPedido, @ValorTotal, @IdUsuario, @IdSituacaoPedido);

            SELECT LAST_INSERT_ID();
            """;

        using var escopo = _unidadeDeTrabalho.AbrirConexao();

        return await escopo.Conexao.ExecuteScalarAsync<int>(
            sql,
            new
            {
                pedido.DataPedido,
                pedido.ValorTotal,
                pedido.IdUsuario,
                pedido.IdSituacaoPedido
            },
            escopo.Transacao);
    }

    public async Task<List<Pedido>> ListarPorUsuarioAsync(int idUsuario)
    {
        const string sql = """
            SELECT
                co_seq_pedido AS Id,
                dt_pedido AS DataPedido,
                vl_total AS ValorTotal,
                co_usuario AS IdUsuario,
                co_situacao_pedido AS IdSituacaoPedido
            FROM tb_pedido
            WHERE co_usuario = @IdUsuario
            ORDER BY dt_pedido DESC, co_seq_pedido DESC;
            """;

        using var escopo = _unidadeDeTrabalho.AbrirConexao();

        var pedidos = await escopo.Conexao.QueryAsync<Pedido>(
            sql,
            new { IdUsuario = idUsuario },
            escopo.Transacao);

        return pedidos.ToList();
    }
}
