namespace RetroGames.Model.Model;

/// <summary>Tabela tb_pedido.</summary>
public class Pedido
{
    /// <summary>Coluna co_seq_pedido.</summary>
    public int Id { get; set; }

    /// <summary>Coluna dt_pedido (sempre em UTC).</summary>
    public DateTime DataPedido { get; set; }

    /// <summary>Coluna vl_total.</summary>
    public decimal ValorTotal { get; set; }

    /// <summary>Coluna co_usuario.</summary>
    public int IdUsuario { get; set; }

    /// <summary>Coluna co_situacao_pedido.</summary>
    public int IdSituacaoPedido { get; set; }

    // Campos montados no Service (nao sao colunas de tb_pedido).
    public string DescricaoSituacao { get; set; } = string.Empty;

    public List<ItemPedido> Itens { get; set; } = new();
}
