using RetroGames.Model.Model;

namespace RetroGames.Repository.Interfaces;

/// <summary>Acesso a tabela tb_situacao_pedido.</summary>
public interface ISituacaoPedidoRepository
{
    Task<List<SituacaoPedido>> ListarAsync();
}
