using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RetroGames.Model.Constantes;
using RetroGames.Model.Model;
using RetroGames.Services.Servicos;
using RetroGames.WebApi.ApiModels.Autenticacao;
using RetroGames.WebApi.ApiModels.Respostas;

namespace RetroGames.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AutenticacaoController : ControllerBase
{
    private readonly AutenticacaoService _autenticacaoService;

    public AutenticacaoController(AutenticacaoService autenticacaoService)
    {
        _autenticacaoService = autenticacaoService;
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Email) ||
            string.IsNullOrWhiteSpace(request.Senha))
        {
            return BadRequest(new
            {
                codigo = 3,
                mensagem = "E-mail e senha são obrigatórios."
            });
        }

        var usuario = await _autenticacaoService.LoginAsync(
            request.Email,
            request.Senha
        );

        if (usuario == null)
        {
            return Unauthorized(new
            {
                codigo = 6,
                mensagem = "E-mail ou senha inválidos."
            });
        }

        var perfil = await IniciarSessaoAsync(usuario);

        return Ok(new
        {
            codigo = 4,
            mensagem = "Login realizado com sucesso.",
            usuario = new UsuarioResponse
            {
                Id = usuario.Id,
                Nome = usuario.Nome,
                Email = usuario.Email,
                Perfil = perfil
            }
        });
    }

    // POST: api/Autenticacao/cadastrar
    // C01: cria o cliente e ja inicia a sessao dele.
    [HttpPost("cadastrar")]
    [AllowAnonymous]
    public async Task<IActionResult> Cadastrar(
        [FromBody] CadastrarClienteRequest request)
    {
        var usuario = await _autenticacaoService.CadastrarClienteAsync(
            request.Nome,
            request.Email,
            request.Senha);

        var perfil = await IniciarSessaoAsync(usuario);

        return StatusCode(
            StatusCodes.Status201Created,
            ApiResponse<UsuarioResponse>.Sucesso(
                new UsuarioResponse
                {
                    Id = usuario.Id,
                    Nome = usuario.Nome,
                    Email = usuario.Email,
                    Perfil = perfil
                },
                "Cadastro realizado com sucesso."));
    }

    [HttpPost("logout")]
    [Authorize]
    public async Task<IActionResult> Logout()
    {
        await HttpContext.SignOutAsync(
            CookieAuthenticationDefaults.AuthenticationScheme
        );

        return Ok(new
        {
            codigo = 5,
            mensagem = "Logout realizado com sucesso."
        });
    }

    [HttpGet("eu")]
    [Authorize]
    public IActionResult Eu()
    {
        var usuario = new
        {
            id = User.FindFirst(ClaimTypes.NameIdentifier)?.Value,
            nome = User.FindFirst(ClaimTypes.Name)?.Value,
            email = User.FindFirst(ClaimTypes.Email)?.Value,
            perfil = User.FindFirst(ClaimTypes.Role)?.Value
        };

        return Ok(new
        {
            codigo = 0,
            mensagem = "Usuário autenticado.",
            usuario
        });
    }

    // Grava o cookie de sessao (HttpOnly) e devolve o nome do perfil.
    private async Task<string> IniciarSessaoAsync(Usuario usuario)
    {
        var perfil = usuario.IdPerfil == PerfilIds.Administrador
            ? "Administrador"
            : "Cliente";

        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, usuario.Id.ToString()),
            new(ClaimTypes.Name, usuario.Nome),
            new(ClaimTypes.Email, usuario.Email),
            new(ClaimTypes.Role, perfil)
        };

        var identidade = new ClaimsIdentity(
            claims,
            CookieAuthenticationDefaults.AuthenticationScheme
        );

        await HttpContext.SignInAsync(
            CookieAuthenticationDefaults.AuthenticationScheme,
            new ClaimsPrincipal(identidade)
        );

        return perfil;
    }

    // Vale para qualquer usuario autenticado (cliente ou administrador).
    [HttpPost("minha-senha")]
    [Authorize]
    public async Task<IActionResult> AlterarMinhaSenha(
        [FromBody] AlterarMinhaSenhaRequest request)
    {
        var idUsuarioTexto = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (!int.TryParse(idUsuarioTexto, out var idUsuario))
        {
            return Unauthorized(new
            {
                codigo = 6,
                mensagem = "Não foi possível identificar o usuário autenticado."
            });
        }

        await _autenticacaoService.AlterarMinhaSenhaAsync(
            idUsuario,
            request.SenhaAtual,
            request.NovaSenha);

        return Ok(new
        {
            codigo = 0,
            mensagem = "Senha alterada com sucesso."
        });
    }
}
