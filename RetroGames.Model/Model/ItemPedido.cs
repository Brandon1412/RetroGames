namespace RetroGames.Model.Model;

/// <summary>Tabela tb_item_pedido.</summary>
public class ItemPedido
{
    /// <summary>Coluna co_seq_item_pedido.</summary>
    public int Id { get; set; }

    /// <summary>Coluna qt_item.</summary>
    public int Quantidade { get; set; }

    /// <summary>Coluna vl_unitario: preco do jogo no momento da compra.</summary>
    public decimal ValorUnitario { get; set; }

    /// <summary>Coluna co_pedido.</summary>
    public int IdPedido { get; set; }

    /// <summary>Coluna co_jogo.</summary>
    public int IdJogo { get; set; }

    // Campo montado no Service (nao e coluna de tb_item_pedido).
    public string NomeJogo { get; set; } = string.Empty;

    public decimal Subtotal => Quantidade * ValorUnitario;
}
