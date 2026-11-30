using RetroGames.Model.Model;

namespace RetroGames.Repository.Interfaces;

/// <summary>Acesso a tabela tb_item_pedido.</summary>
public interface IItemPedidoRepository
{
    Task<int> InserirAsync(ItemPedido item);

    Task<List<ItemPedido>> ListarPorPedidosAsync(List<int> idsPedidos);
}
