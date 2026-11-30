using RetroGames.Model.Constantes;
using RetroGames.Model.Model;
using RetroGames.Repository.Interfaces;
using RetroGames.Services.Excecoes;

namespace RetroGames.Services.Servicos;

public class PedidoService
{
    public const int QuantidadeMinimaPorItem = 1;
    public const int QuantidadeMaximaPorItem = 10;

    private readonly IPedidoRepository _pedidoRepository;
    private readonly IItemPedidoRepository _itemPedidoRepository;
    private readonly IJogoRepository _jogoRepository;
    private readonly ISituacaoPedidoRepository _situacaoPedidoRepository;
    private readonly IUnidadeDeTrabalho _unidadeDeTrabalho;

    public PedidoService(
        IPedidoRepository pedidoRepository,
        IItemPedidoRepository itemPedidoRepository,
        IJogoRepository jogoRepository,
        ISituacaoPedidoRepository situacaoPedidoRepository,
        IUnidadeDeTrabalho unidadeDeTrabalho)
    {
        _pedidoRepository = pedidoRepository;
        _itemPedidoRepository = itemPedidoRepository;
        _jogoRepository = jogoRepository;
        _situacaoPedidoRepository = situacaoPedidoRepository;
        _unidadeDeTrabalho = unidadeDeTrabalho;
    }

    /// <summary>
    /// C04: cria o pedido do usuario. O preco vem do banco, o total e calculado aqui
    /// e pedido, itens e baixa de estoque ficam em uma unica transacao.
    /// </summary>
    public async Task<Pedido> FinalizarAsync(
        int idUsuario,
        List<ItemPedido> itensSolicitados)
    {
        var itens = AgruparItens(itensSolicitados);

        await _unidadeDeTrabalho.IniciarAsync();

        try
        {
            var idsJogos = itens.Select(i => i.IdJogo).ToList();
            var jogos = await _jogoRepository.ObterPorIdsAsync(idsJogos);

            var jogosPorId = jogos.ToDictionary(j => j.Id);

            // Jogo inexistente ou inativo: nada e vendido.
            if (idsJogos.Any(id =>
                    !jogosPorId.TryGetValue(id, out var jogo) || !jogo.Ativo))
            {
                throw new BusinessRuleException(
                    BusinessErrors.JOGO_INDISPONIVEL);
            }

            var pedido = new Pedido
            {
                DataPedido = DateTime.UtcNow,
                IdUsuario = idUsuario,
                IdSituacaoPedido = SituacaoPedidoIds.Pendente,
                Itens = itens.Select(item => new ItemPedido
                {
                    IdJogo = item.IdJogo,
                    Quantidade = item.Quantidade,
                    // O preco nunca vem do front: vem do banco.
                    ValorUnitario = jogosPorId[item.IdJogo].Preco,
                    NomeJogo = jogosPorId[item.IdJogo].Nome
                }).ToList()
            };

            pedido.ValorTotal = pedido.Itens.Sum(i => i.Subtotal);

            // Confere o estoque de todos os itens antes de gravar qualquer coisa.
            var semEstoque = pedido.Itens.FirstOrDefault(item =>
                jogosPorId[item.IdJogo].Estoque < item.Quantidade);

            if (semEstoque != null)
                throw EstoqueInsuficiente(semEstoque.NomeJogo);

            pedido.Id = await _pedidoRepository.InserirAsync(pedido);

            foreach (var item in pedido.Itens)
            {
                item.IdPedido = pedido.Id;

                // A baixa e condicional no banco: se outro pedido levou o estoque
                // no meio do caminho, a baixa falha e tudo e desfeito.
                var baixou = await _jogoRepository.BaixarEstoqueAsync(
                    item.IdJogo,
                    item.Quantidade);

                if (!baixou)
                    throw EstoqueInsuficiente(item.NomeJogo);

                item.Id = await _itemPedidoRepository.InserirAsync(item);
            }

            await _unidadeDeTrabalho.ConfirmarAsync();

            pedido.DescricaoSituacao = "Pendente";

            return pedido;
        }
        catch
        {
            await _unidadeDeTrabalho.DesfazerAsync();
            throw;
        }
    }

    /// <summary>
    /// C05: pedidos do usuario logado, do mais recente para o mais antigo,
    /// com a situacao e os itens (jogo, quantidade e preco pago).
    /// </summary>
    public async Task<List<Pedido>> ListarMeusPedidosAsync(int idUsuario)
    {
        var pedidos = await _pedidoRepository.ListarPorUsuarioAsync(idUsuario);

        if (pedidos.Count == 0)
            return new List<Pedido>();

        var itens = await _itemPedidoRepository.ListarPorPedidosAsync(
            pedidos.Select(p => p.Id).ToList());

        var jogos = await _jogoRepository.ObterPorIdsAsync(
            itens.Select(i => i.IdJogo).Distinct().ToList());

        var situacoes = await _situacaoPedidoRepository.ListarAsync();

        var nomesJogos = jogos.ToDictionary(j => j.Id, j => j.Nome);
        var descricoes = situacoes.ToDictionary(s => s.Id, s => s.Descricao);

        foreach (var item in itens)
        {
            item.NomeJogo = nomesJogos.GetValueOrDefault(item.IdJogo, string.Empty);
        }

        foreach (var pedido in pedidos)
        {
            pedido.Itens = itens.Where(i => i.IdPedido == pedido.Id).ToList();
            pedido.DescricaoSituacao = descricoes.GetValueOrDefault(
                pedido.IdSituacaoPedido,
                string.Empty);
        }

        return pedidos
            .OrderByDescending(p => p.DataPedido)
            .ThenByDescending(p => p.Id)
            .ToList();
    }

    // Valida o pedido e junta repeticoes do mesmo jogo (um jogo aparece uma
    // so vez em cada pedido: UNIQUE em tb_item_pedido).
    private static List<ItemPedido> AgruparItens(List<ItemPedido>? itens)
    {
        if (itens == null || itens.Count == 0)
            throw new ArgumentException(
                "O pedido deve ter pelo menos um item.");

        var agrupados = itens
            .GroupBy(i => i.IdJogo)
            .Select(grupo => new ItemPedido
            {
                IdJogo = grupo.Key,
                Quantidade = grupo.Sum(i => i.Quantidade)
            })
            .ToList();

        if (agrupados.Any(i =>
                i.IdJogo <= 0 ||
                i.Quantidade < QuantidadeMinimaPorItem ||
                i.Quantidade > QuantidadeMaximaPorItem))
        {
            throw new ArgumentException(
                $"A quantidade de cada item deve ficar entre {QuantidadeMinimaPorItem} e {QuantidadeMaximaPorItem}.");
        }

        return agrupados;
    }

    private static BusinessRuleException EstoqueInsuficiente(string nomeJogo)
    {
        return new BusinessRuleException(
            BusinessErrors.ESTOQUE_INSUFICIENTE,
            $"Estoque insuficiente para {nomeJogo}.");
    }
}
