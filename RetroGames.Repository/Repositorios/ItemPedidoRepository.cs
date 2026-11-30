using Dapper;
using RetroGames.Model.Model;
using RetroGames.Repository.Interfaces;

namespace RetroGames.Repository.Repositorios;

public class ItemPedidoRepository : IItemPedidoRepository
{
    private readonly IUnidadeDeTrabalho _unidadeDeTrabalho;

    public ItemPedidoRepository(IUnidadeDeTrabalho unidadeDeTrabalho)
    {
        _unidadeDeTrabalho = unidadeDeTrabalho;
    }

    public async Task<int> InserirAsync(ItemPedido item)
    {
        const string sql = """
            INSERT INTO tb_item_pedido
                (qt_item, vl_unitario, co_pedido, co_jogo)
            VALUES
                (@Quantidade, @ValorUnitario, @IdPedido, @IdJogo);

            SELECT LAST_INSERT_ID();
            """;

        using var escopo = _unidadeDeTrabalho.AbrirConexao();

        return await escopo.Conexao.ExecuteScalarAsync<int>(
            sql,
            new
            {
                item.Quantidade,
                item.ValorUnitario,
                item.IdPedido,
                item.IdJogo
            },
            escopo.Transacao);
    }

    public async Task<List<ItemPedido>> ListarPorPedidosAsync(
        List<int> idsPedidos)
    {
        if (idsPedidos.Count == 0)
            return new List<ItemPedido>();

        const string sql = """
            SELECT
                co_seq_item_pedido AS Id,
                qt_item AS Quantidade,
                vl_unitario AS ValorUnitario,
                co_pedido AS IdPedido,
                co_jogo AS IdJogo
            FROM tb_item_pedido
            WHERE co_pedido IN @Ids
            ORDER BY co_seq_item_pedido;
            """;

        using var escopo = _unidadeDeTrabalho.AbrirConexao();

        var itens = await escopo.Conexao.QueryAsync<ItemPedido>(
            sql,
            new { Ids = idsPedidos },
            escopo.Transacao);

        return itens.ToList();
    }
}
