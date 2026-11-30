using RetroGames.WebApi.ApiModels.Pedidos;
using RetroGames.WebApi.Validadores.Pedidos;

namespace RetroGames.WebApi.UnitTests;

public class PedidoRequestValidatorTests
{
    private readonly PedidoRequestValidator _validator = new();

    private static PedidoRequest Pedido(params (int idJogo, int quantidade)[] itens)
    {
        return new PedidoRequest
        {
            Itens = itens
                .Select(i => new ItemPedidoRequest { IdJogo = i.idJogo, Quantidade = i.quantidade })
                .ToList()
        };
    }

    [Fact]
    public void PedidoSemItens_EhInvalido()
    {
        var resultado = _validator.Validate(new PedidoRequest());

        Assert.False(resultado.IsValid);
    }

    [Theory]
    [InlineData(1, true)]
    [InlineData(10, true)]
    [InlineData(0, false)]
    [InlineData(11, false)]
    public void QuantidadeDoItem_AceitaDe1a10(int quantidade, bool esperado)
    {
        var resultado = _validator.Validate(Pedido((5, quantidade)));

        Assert.Equal(esperado, resultado.IsValid);
    }

    [Fact]
    public void JogoInvalido_EhRejeitado()
    {
        var resultado = _validator.Validate(Pedido((0, 1)));

        Assert.False(resultado.IsValid);
    }
}
