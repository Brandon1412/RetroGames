using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RetroGames.Model.Model;
using RetroGames.Services.Interfaces;
using RetroGames.Services.Servicos;
using RetroGames.WebApi.ApiModels.Pedidos;
using RetroGames.WebApi.ApiModels.Respostas;

namespace RetroGames.WebApi.Controllers;

/// <summary>Pedidos do cliente logado (C04 e C05). Exige sessao: vale a politica padrao.</summary>
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PedidoController : ControllerBase
{
    private readonly PedidoService _service;
    private readonly IUsuarioAtualService _usuarioAtual;

    public PedidoController(
        PedidoService service,
        IUsuarioAtualService usuarioAtual)
    {
        _service = service;
        _usuarioAtual = usuarioAtual;
    }

    // POST: api/Pedido
    [HttpPost]
    public async Task<IActionResult> Finalizar([FromBody] PedidoRequest request)
    {
        var usuario = _usuarioAtual.Obter();

        if (usuario == null || usuario.Id <= 0)
            return NaoAutenticado();

        var itens = request.Itens
            .Select(i => new ItemPedido
            {
                IdJogo = i.IdJogo,
                Quantidade = i.Quantidade
            })
            .ToList();

        var pedido = await _service.FinalizarAsync(usuario.Id, itens);

        return StatusCode(
            StatusCodes.Status201Created,
            ApiResponse<PedidoResponse>.Sucesso(
                Converter(pedido),
                "Pedido realizado com sucesso."));
    }

    // GET: api/Pedido/meus
    [HttpGet("meus")]
    public async Task<IActionResult> ListarMeus()
    {
        var usuario = _usuarioAtual.Obter();

        if (usuario == null || usuario.Id <= 0)
            return NaoAutenticado();

        var pedidos = await _service.ListarMeusPedidosAsync(usuario.Id);

        return Ok(ApiResponse<List<PedidoResponse>>.Sucesso(
            pedidos.Select(Converter).ToList(),
            "Pedidos consultados com sucesso."));
    }

    private IActionResult NaoAutenticado()
    {
        return Unauthorized(ApiResponse<object>.Erro(
            ResponseCodes.NAO_AUTENTICADO,
            "Autenticacao necessaria."));
    }

    private static PedidoResponse Converter(Pedido pedido)
    {
        return new PedidoResponse
        {
            Id = pedido.Id,
            // O banco guarda UTC; marca o tipo para o JSON sair com "Z".
            DataPedido = DateTime.SpecifyKind(pedido.DataPedido, DateTimeKind.Utc),
            ValorTotal = pedido.ValorTotal,
            IdSituacaoPedido = pedido.IdSituacaoPedido,
            Situacao = pedido.DescricaoSituacao,
            Itens = pedido.Itens.Select(i => new ItemPedidoResponse
            {
                IdJogo = i.IdJogo,
                NomeJogo = i.NomeJogo,
                Quantidade = i.Quantidade,
                ValorUnitario = i.ValorUnitario,
                Subtotal = i.Subtotal
            }).ToList()
        };
    }
}
