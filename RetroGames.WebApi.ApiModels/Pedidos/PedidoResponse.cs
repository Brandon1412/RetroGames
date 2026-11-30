namespace RetroGames.WebApi.ApiModels.Pedidos;

public class PedidoResponse
{
    public int Id { get; set; }

    /// <summary>Data do pedido em UTC.</summary>
    public DateTime DataPedido { get; set; }

    public decimal ValorTotal { get; set; }

    public int IdSituacaoPedido { get; set; }

    public string Situacao { get; set; } = string.Empty;

    public List<ItemPedidoResponse> Itens { get; set; } = new();
}

public class ItemPedidoResponse
{
    public int IdJogo { get; set; }

    public string NomeJogo { get; set; } = string.Empty;

    public int Quantidade { get; set; }

    /// <summary>Preco pago por unidade, no momento da compra.</summary>
    public decimal ValorUnitario { get; set; }

    public decimal Subtotal { get; set; }
}
