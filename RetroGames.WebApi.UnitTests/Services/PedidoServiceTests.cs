using Moq;
using RetroGames.Model.Constantes;
using RetroGames.Model.Model;
using RetroGames.Repository.Interfaces;
using RetroGames.Services.Excecoes;
using RetroGames.Services.Servicos;

namespace RetroGames.WebApi.UnitTests.Services;

public class PedidoServiceTests
{
    private readonly Mock<IPedidoRepository> _pedidoRepositoryMock = new();
    private readonly Mock<IItemPedidoRepository> _itemPedidoRepositoryMock = new();
    private readonly Mock<IJogoRepository> _jogoRepositoryMock = new();
    private readonly Mock<ISituacaoPedidoRepository> _situacaoRepositoryMock = new();
    private readonly Mock<IUnidadeDeTrabalho> _unidadeDeTrabalhoMock = new();
    private readonly PedidoService _service;

    public PedidoServiceTests()
    {
        _service = new PedidoService(
            _pedidoRepositoryMock.Object,
            _itemPedidoRepositoryMock.Object,
            _jogoRepositoryMock.Object,
            _situacaoRepositoryMock.Object,
            _unidadeDeTrabalhoMock.Object);
    }

    private static Jogo CriarJogo(
        int id,
        decimal preco = 100m,
        int estoque = 5,
        bool ativo = true,
        string nome = "Jogo")
    {
        return new Jogo
        {
            Id = id,
            Nome = $"{nome} {id}",
            Preco = preco,
            Estoque = estoque,
            Ativo = ativo
        };
    }

    private static List<ItemPedido> Itens(params (int idJogo, int quantidade)[] itens)
    {
        return itens
            .Select(i => new ItemPedido { IdJogo = i.idJogo, Quantidade = i.quantidade })
            .ToList();
    }

    private void ConfigurarJogos(params Jogo[] jogos)
    {
        _jogoRepositoryMock
            .Setup(r => r.ObterPorIdsAsync(It.IsAny<List<int>>()))
            .ReturnsAsync(jogos.ToList());

        _jogoRepositoryMock
            .Setup(r => r.BaixarEstoqueAsync(It.IsAny<int>(), It.IsAny<int>()))
            .ReturnsAsync(true);
    }

    private void NadaFoiGravado()
    {
        _pedidoRepositoryMock.Verify(
            r => r.InserirAsync(It.IsAny<Pedido>()), Times.Never);

        _itemPedidoRepositoryMock.Verify(
            r => r.InserirAsync(It.IsAny<ItemPedido>()), Times.Never);

        _jogoRepositoryMock.Verify(
            r => r.BaixarEstoqueAsync(It.IsAny<int>(), It.IsAny<int>()), Times.Never);

        _unidadeDeTrabalhoMock.Verify(u => u.ConfirmarAsync(), Times.Never);
    }

    // ---------------------------------------------------------------- C04

    [Fact]
    public async Task FinalizarAsync_SemItens_LancaDadosInvalidosENaoAbreTransacao()
    {
        // Arrange
        var itens = new List<ItemPedido>();

        // Act
        var acao = () => _service.FinalizarAsync(1, itens);

        // Assert
        await Assert.ThrowsAsync<ArgumentException>(acao);

        _unidadeDeTrabalhoMock.Verify(u => u.IniciarAsync(), Times.Never);
        NadaFoiGravado();
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    [InlineData(11)]
    public async Task FinalizarAsync_QuantidadeForaDe1a10_LancaDadosInvalidos(int quantidade)
    {
        // Arrange
        var itens = Itens((1, quantidade));

        // Act
        var acao = () => _service.FinalizarAsync(1, itens);

        // Assert
        await Assert.ThrowsAsync<ArgumentException>(acao);

        _unidadeDeTrabalhoMock.Verify(u => u.IniciarAsync(), Times.Never);
        NadaFoiGravado();
    }

    [Fact]
    public async Task FinalizarAsync_MesmoJogoRepetidoPassandoDe10_LancaDadosInvalidos()
    {
        // Arrange: 6 + 5 = 11 unidades do mesmo jogo
        var itens = Itens((1, 6), (1, 5));

        // Act
        var acao = () => _service.FinalizarAsync(1, itens);

        // Assert
        await Assert.ThrowsAsync<ArgumentException>(acao);
        NadaFoiGravado();
    }

    [Fact]
    public async Task FinalizarAsync_JogoInexistente_LancaJogoIndisponivelEDesfaz()
    {
        // Arrange: o banco devolve so o jogo 1; o jogo 2 nao existe
        ConfigurarJogos(CriarJogo(1));

        // Act
        var acao = () => _service.FinalizarAsync(7, Itens((1, 1), (2, 1)));

        // Assert
        var erro = await Assert.ThrowsAsync<BusinessRuleException>(acao);

        Assert.Equal(BusinessErrors.JOGO_INDISPONIVEL, erro.Erro);
        Assert.Equal(110, erro.Erro.Codigo);
        Assert.Equal(400, erro.Erro.StatusHttp);

        _unidadeDeTrabalhoMock.Verify(u => u.DesfazerAsync(), Times.Once);
        NadaFoiGravado();
    }

    [Fact]
    public async Task FinalizarAsync_JogoInativo_LancaJogoIndisponivelEDesfaz()
    {
        // Arrange
        ConfigurarJogos(CriarJogo(1, ativo: false));

        // Act
        var acao = () => _service.FinalizarAsync(7, Itens((1, 1)));

        // Assert
        var erro = await Assert.ThrowsAsync<BusinessRuleException>(acao);

        Assert.Equal(BusinessErrors.JOGO_INDISPONIVEL, erro.Erro);

        _unidadeDeTrabalhoMock.Verify(u => u.DesfazerAsync(), Times.Once);
        NadaFoiGravado();
    }

    [Fact]
    public async Task FinalizarAsync_EstoqueInsuficiente_LancaEstoqueInsuficienteENaoGravaNada()
    {
        // Arrange: o primeiro item tem estoque, o segundo nao
        ConfigurarJogos(
            CriarJogo(1, estoque: 5),
            CriarJogo(2, estoque: 1, nome: "Zelda"));

        // Act
        var acao = () => _service.FinalizarAsync(7, Itens((1, 2), (2, 3)));

        // Assert
        var erro = await Assert.ThrowsAsync<BusinessRuleException>(acao);

        Assert.Equal(BusinessErrors.ESTOQUE_INSUFICIENTE, erro.Erro);
        Assert.Equal(111, erro.Erro.Codigo);
        Assert.Equal(409, erro.Erro.StatusHttp);
        Assert.Contains("Zelda 2", erro.Message);

        _unidadeDeTrabalhoMock.Verify(u => u.DesfazerAsync(), Times.Once);
        NadaFoiGravado();
    }

    [Fact]
    public async Task FinalizarAsync_BaixaNegadaPeloBanco_LancaEstoqueInsuficienteEDesfaz()
    {
        // Arrange: o estoque lido era suficiente, mas outro pedido levou
        // o ultimo exemplar antes da baixa (a baixa condicional devolve false)
        ConfigurarJogos(CriarJogo(1, estoque: 1));

        _jogoRepositoryMock
            .Setup(r => r.BaixarEstoqueAsync(1, 1))
            .ReturnsAsync(false);

        _pedidoRepositoryMock
            .Setup(r => r.InserirAsync(It.IsAny<Pedido>()))
            .ReturnsAsync(50);

        // Act
        var acao = () => _service.FinalizarAsync(7, Itens((1, 1)));

        // Assert
        var erro = await Assert.ThrowsAsync<BusinessRuleException>(acao);

        Assert.Equal(BusinessErrors.ESTOQUE_INSUFICIENTE, erro.Erro);

        _unidadeDeTrabalhoMock.Verify(u => u.DesfazerAsync(), Times.Once);
        _unidadeDeTrabalhoMock.Verify(u => u.ConfirmarAsync(), Times.Never);
        _itemPedidoRepositoryMock.Verify(
            r => r.InserirAsync(It.IsAny<ItemPedido>()), Times.Never);
    }

    [Fact]
    public async Task FinalizarAsync_ErroInesperadoNoMeio_DesfazATransacaoEPropaga()
    {
        // Arrange
        ConfigurarJogos(CriarJogo(1));

        _pedidoRepositoryMock
            .Setup(r => r.InserirAsync(It.IsAny<Pedido>()))
            .ThrowsAsync(new InvalidOperationException("falha no banco"));

        // Act
        var acao = () => _service.FinalizarAsync(7, Itens((1, 1)));

        // Assert
        await Assert.ThrowsAsync<InvalidOperationException>(acao);

        _unidadeDeTrabalhoMock.Verify(u => u.DesfazerAsync(), Times.Once);
        _unidadeDeTrabalhoMock.Verify(u => u.ConfirmarAsync(), Times.Never);
    }

    [Fact]
    public async Task FinalizarAsync_PedidoValido_CriaPedidoPendenteComPrecoDoBancoETotalCalculado()
    {
        // Arrange
        ConfigurarJogos(
            CriarJogo(1, preco: 159.90m, estoque: 5),
            CriarJogo(2, preco: 200m, estoque: 3));

        Pedido? gravado = null;
        var itensGravados = new List<ItemPedido>();
        var antes = DateTime.UtcNow;

        _pedidoRepositoryMock
            .Setup(r => r.InserirAsync(It.IsAny<Pedido>()))
            .Callback<Pedido>(p => gravado = p)
            .ReturnsAsync(42);

        _itemPedidoRepositoryMock
            .Setup(r => r.InserirAsync(It.IsAny<ItemPedido>()))
            .Callback<ItemPedido>(i => itensGravados.Add(i))
            .ReturnsAsync(1);

        // Act
        var pedido = await _service.FinalizarAsync(7, Itens((1, 2), (2, 1)));

        // Assert
        Assert.Equal(42, pedido.Id);
        Assert.Equal(7, pedido.IdUsuario);
        Assert.Equal(SituacaoPedidoIds.Pendente, pedido.IdSituacaoPedido);
        Assert.Equal(2 * 159.90m + 200m, pedido.ValorTotal);
        Assert.True(pedido.DataPedido >= antes);
        Assert.Equal(DateTimeKind.Utc, pedido.DataPedido.Kind);

        Assert.NotNull(gravado);
        Assert.Equal(pedido.ValorTotal, gravado!.ValorTotal);

        Assert.Equal(2, itensGravados.Count);
        Assert.All(itensGravados, i => Assert.Equal(42, i.IdPedido));
        Assert.Equal(159.90m, itensGravados.Single(i => i.IdJogo == 1).ValorUnitario);
        Assert.Equal(200m, itensGravados.Single(i => i.IdJogo == 2).ValorUnitario);
    }

    [Fact]
    public async Task FinalizarAsync_PedidoValido_BaixaOEstoqueEConfirmaATransacao()
    {
        // Arrange
        ConfigurarJogos(CriarJogo(1), CriarJogo(2));

        var chamadas = new List<string>();

        _unidadeDeTrabalhoMock
            .Setup(u => u.IniciarAsync())
            .Callback(() => chamadas.Add("iniciar"))
            .Returns(Task.CompletedTask);

        _pedidoRepositoryMock
            .Setup(r => r.InserirAsync(It.IsAny<Pedido>()))
            .Callback<Pedido>(_ => chamadas.Add("pedido"))
            .ReturnsAsync(10);

        _unidadeDeTrabalhoMock
            .Setup(u => u.ConfirmarAsync())
            .Callback(() => chamadas.Add("confirmar"))
            .Returns(Task.CompletedTask);

        // Act
        await _service.FinalizarAsync(7, Itens((1, 2), (2, 4)));

        // Assert
        _jogoRepositoryMock.Verify(r => r.BaixarEstoqueAsync(1, 2), Times.Once);
        _jogoRepositoryMock.Verify(r => r.BaixarEstoqueAsync(2, 4), Times.Once);
        _unidadeDeTrabalhoMock.Verify(u => u.DesfazerAsync(), Times.Never);

        // A transacao abre antes de gravar e fecha por ultimo
        Assert.Equal(new[] { "iniciar", "pedido", "confirmar" }, chamadas);
    }

    [Fact]
    public async Task FinalizarAsync_MesmoJogoEmDuasLinhas_JuntaEmUmItemSo()
    {
        // Arrange
        ConfigurarJogos(CriarJogo(1, preco: 50m, estoque: 10));

        _pedidoRepositoryMock
            .Setup(r => r.InserirAsync(It.IsAny<Pedido>()))
            .ReturnsAsync(3);

        // Act
        var pedido = await _service.FinalizarAsync(7, Itens((1, 2), (1, 3)));

        // Assert: um jogo aparece uma so vez no pedido
        var item = Assert.Single(pedido.Itens);
        Assert.Equal(5, item.Quantidade);
        Assert.Equal(250m, pedido.ValorTotal);

        _itemPedidoRepositoryMock.Verify(
            r => r.InserirAsync(It.IsAny<ItemPedido>()), Times.Once);
    }

    // ---------------------------------------------------------------- C05

    [Fact]
    public async Task ListarMeusPedidosAsync_SemPedidos_DevolveListaVaziaESemConsultarItens()
    {
        // Arrange
        _pedidoRepositoryMock
            .Setup(r => r.ListarPorUsuarioAsync(7))
            .ReturnsAsync(new List<Pedido>());

        // Act
        var pedidos = await _service.ListarMeusPedidosAsync(7);

        // Assert
        Assert.Empty(pedidos);

        _itemPedidoRepositoryMock.Verify(
            r => r.ListarPorPedidosAsync(It.IsAny<List<int>>()), Times.Never);
    }

    [Fact]
    public async Task ListarMeusPedidosAsync_ConsultaSoOUsuarioInformado()
    {
        // Arrange
        _pedidoRepositoryMock
            .Setup(r => r.ListarPorUsuarioAsync(It.IsAny<int>()))
            .ReturnsAsync(new List<Pedido>());

        // Act
        await _service.ListarMeusPedidosAsync(7);

        // Assert
        _pedidoRepositoryMock.Verify(r => r.ListarPorUsuarioAsync(7), Times.Once);
        _pedidoRepositoryMock.Verify(r => r.ListarPorUsuarioAsync(8), Times.Never);
    }

    [Fact]
    public async Task ListarMeusPedidosAsync_ComPedidos_MontaSituacaoItensENomesDosJogos()
    {
        // Arrange
        _pedidoRepositoryMock
            .Setup(r => r.ListarPorUsuarioAsync(7))
            .ReturnsAsync(new List<Pedido>
            {
                new() { Id = 1, IdUsuario = 7, IdSituacaoPedido = 1, ValorTotal = 100m,
                        DataPedido = new DateTime(2026, 11, 1, 10, 0, 0) },
                new() { Id = 2, IdUsuario = 7, IdSituacaoPedido = 3, ValorTotal = 90m,
                        DataPedido = new DateTime(2026, 11, 20, 10, 0, 0) },
                new() { Id = 3, IdUsuario = 7, IdSituacaoPedido = 2, ValorTotal = 50m,
                        DataPedido = new DateTime(2026, 11, 10, 10, 0, 0) }
            });

        _itemPedidoRepositoryMock
            .Setup(r => r.ListarPorPedidosAsync(It.IsAny<List<int>>()))
            .ReturnsAsync(new List<ItemPedido>
            {
                new() { Id = 1, IdPedido = 1, IdJogo = 10, Quantidade = 2, ValorUnitario = 50m },
                new() { Id = 2, IdPedido = 2, IdJogo = 11, Quantidade = 1, ValorUnitario = 90m },
                new() { Id = 3, IdPedido = 3, IdJogo = 10, Quantidade = 1, ValorUnitario = 50m }
            });

        _jogoRepositoryMock
            .Setup(r => r.ObterPorIdsAsync(It.IsAny<List<int>>()))
            .ReturnsAsync(new List<Jogo>
            {
                new() { Id = 10, Nome = "Super Mario Bros." },
                new() { Id = 11, Nome = "Sonic" }
            });

        _situacaoRepositoryMock
            .Setup(r => r.ListarAsync())
            .ReturnsAsync(new List<SituacaoPedido>
            {
                new() { Id = 1, Descricao = "Pendente" },
                new() { Id = 2, Descricao = "Pago" },
                new() { Id = 3, Descricao = "Enviado" }
            });

        // Act
        var pedidos = await _service.ListarMeusPedidosAsync(7);

        // Assert: do mais recente para o mais antigo
        Assert.Equal(new[] { 2, 3, 1 }, pedidos.Select(p => p.Id));

        var enviado = pedidos[0];
        Assert.Equal("Enviado", enviado.DescricaoSituacao);

        var item = Assert.Single(enviado.Itens);
        Assert.Equal("Sonic", item.NomeJogo);
        Assert.Equal(90m, item.ValorUnitario);

        var pendente = pedidos[2];
        Assert.Equal("Pendente", pendente.DescricaoSituacao);
        Assert.Equal("Super Mario Bros.", Assert.Single(pendente.Itens).NomeJogo);
        Assert.Equal(2, pendente.Itens[0].Quantidade);
    }
}
