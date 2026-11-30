using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RetroGames.Model.Model;
using RetroGames.Services.Servicos;
using RetroGames.WebApi.ApiModels.Atendimentos;
using RetroGames.WebApi.ApiModels.Respostas;

namespace RetroGames.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AtendimentoController : ControllerBase
{
    private readonly AtendimentoService _service;

    public AtendimentoController(AtendimentoService service)
    {
        _service = service;
    }

    [HttpPost]
    public async Task<IActionResult> Criar(
        [FromBody] CriarAtendimentoRequest request)
    {
        try
        {
            if (request.Assunto?.Trim().Length > 150 ||
                string.IsNullOrWhiteSpace(request.Assunto) ||
                string.IsNullOrWhiteSpace(request.Mensagem))
            {
                return BadRequest(ApiResponse<object>.Erro(
                    ResponseCodes.DADOS_INVALIDOS,
                    "Informe um assunto e uma mensagem válidos."));
            }

            var atendimento = await _service.CriarAsync(
                request.Assunto,
                request.Mensagem);

            return StatusCode(StatusCodes.Status201Created,
                ApiResponse<AtendimentoResponse>.Sucesso(
                    Converter(atendimento),
                    "Atendimento criado com sucesso."));
        }
        catch (Exception ex)
        {
            return TratarErro(ex);
        }
    }

    [HttpGet("meus")]
    public async Task<IActionResult> ListarMeus()
    {
        try
        {
            var atendimentos = await _service.ListarAsync();

            return Ok(ApiResponse<List<AtendimentoResponse>>.Sucesso(
                atendimentos.Select(Converter).ToList()));
        }
        catch (Exception ex)
        {
            return TratarErro(ex);
        }
    }

    [HttpGet("admin")]
    [Authorize(Policy = "SomenteAdministrador")]
    public async Task<IActionResult> ListarTodos()
    {
        try
        {
            var atendimentos = await _service.ListarAsync();

            return Ok(ApiResponse<List<AtendimentoResponse>>.Sucesso(
                atendimentos.Select(Converter).ToList()));
        }
        catch (Exception ex)
        {
            return TratarErro(ex);
        }
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> Obter(int id)
    {
        try
        {
            var atendimento = await _service.ObterAsync(id);

            return Ok(ApiResponse<AtendimentoResponse>.Sucesso(
                Converter(atendimento)));
        }
        catch (Exception ex)
        {
            return TratarErro(ex);
        }
    }

    [HttpPost("{id:int}/mensagens")]
    public async Task<IActionResult> EnviarMensagem(
        int id,
        [FromBody] EnviarMensagemAtendimentoRequest request)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(request.Mensagem))
            {
                return BadRequest(ApiResponse<object>.Erro(
                    ResponseCodes.DADOS_INVALIDOS,
                    "A mensagem não pode estar vazia."));
            }

            var atendimento = await _service.EnviarMensagemAsync(
                id,
                request.Mensagem);

            return Ok(ApiResponse<AtendimentoResponse>.Sucesso(
                Converter(atendimento),
                "Mensagem enviada com sucesso."));
        }
        catch (Exception ex)
        {
            return TratarErro(ex);
        }
    }

    [HttpPatch("admin/{id:int}/encerrar")]
    [Authorize(Policy = "SomenteAdministrador")]
    public async Task<IActionResult> Encerrar(int id)
    {
        try
        {
            await _service.EncerrarAsync(id);

            return Ok(ApiResponse<object>.Sucesso(
                null,
                "Atendimento encerrado com sucesso."));
        }
        catch (Exception ex)
        {
            return TratarErro(ex);
        }
    }

    private IActionResult TratarErro(Exception ex)
    {
        if (ex is UnauthorizedAccessException)
        {
            return StatusCode(StatusCodes.Status403Forbidden,
                ApiResponse<object>.Erro(
                    ResponseCodes.ACESSO_NEGADO,
                    ex.Message));
        }

        if (ex is KeyNotFoundException)
        {
            return NotFound(ApiResponse<object>.Erro(
                ResponseCodes.NAO_ENCONTRADO,
                ex.Message));
        }

        if (ex is ArgumentException)
        {
            return BadRequest(ApiResponse<object>.Erro(
                ResponseCodes.DADOS_INVALIDOS,
                ex.Message));
        }

        return StatusCode(StatusCodes.Status500InternalServerError,
            ApiResponse<object>.Erro(
                ResponseCodes.ERRO_INTERNO,
                "Não foi possível processar o atendimento."));
    }

    private static AtendimentoResponse Converter(Atendimento atendimento)
    {
        return new AtendimentoResponse
        {
            Id = atendimento.Id,
            IdUsuario = atendimento.IdUsuario,
            NomeCliente = atendimento.NomeUsuario,
            EmailCliente = atendimento.EmailUsuario,
            Assunto = atendimento.Assunto,
            Situacao = atendimento.Situacao,
            DataCriacao = atendimento.DataCriacao,
            DataAtualizacao = atendimento.DataAtualizacao,
            Mensagens = atendimento.Mensagens.Select(m =>
                new MensagemAtendimentoResponse
                {
                    Id = m.Id,
                    NomeRemetente = m.NomeRemetente,
                    TipoRemetente = m.TipoRemetente,
                    Mensagem = m.Mensagem,
                    DataEnvio = m.DataEnvio
                }).ToList()
        };
    }
}
