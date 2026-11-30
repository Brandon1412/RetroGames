using RetroGames.Model.Model;

namespace RetroGames.Repository.Interfaces;

/// <summary>Acesso a tabela tb_pedido.</summary>
public interface IPedidoRepository
{
    Task<int> InserirAsync(Pedido pedido);

    Task<List<Pedido>> ListarPorUsuarioAsync(int idUsuario);
}
