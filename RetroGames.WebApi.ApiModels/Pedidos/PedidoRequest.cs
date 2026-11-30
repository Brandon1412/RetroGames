namespace RetroGames.WebApi.ApiModels.Pedidos;

/// <summary>Pedido enviado pelo carrinho. O preco nao faz parte: ele vem do banco.</summary>
public class PedidoRequest
{
    public List<ItemPedidoRequest> Itens { get; set; } = new();
}

public class ItemPedidoRequest
{
    public int IdJogo { get; set; }

    public int Quantidade { get; set; }
}
