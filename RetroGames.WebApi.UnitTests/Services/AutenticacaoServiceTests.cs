using Microsoft.AspNetCore.Identity;
using Moq;
using RetroGames.Model.Constantes;
using RetroGames.Model.Model;
using RetroGames.Repository.Interfaces;
using RetroGames.Services.Excecoes;
using RetroGames.Services.Servicos;

namespace RetroGames.WebApi.UnitTests.Services;

public class AutenticacaoServiceTests
{
    private readonly Mock<IUsuarioRepository> _repositoryMock = new();
    private readonly Mock<IPasswordHasher<Usuario>> _hasherMock = new();
    private readonly AutenticacaoService _service;

    public AutenticacaoServiceTests()
    {
        _hasherMock
            .Setup(h => h.HashPassword(It.IsAny<Usuario>(), It.IsAny<string>()))
            .Returns("HASH-GERADO");

        _service = new AutenticacaoService(
            _repositoryMock.Object,
            _hasherMock.Object);
    }

    [Fact]
    public async Task CadastrarClienteAsync_EmailJaCadastrado_LancaEmailJaCadastradoENaoInsere()
    {
        // Arrange
        _repositoryMock
            .Setup(r => r.ObterPorEmailAsync("ana@exemplo.com"))
            .ReturnsAsync(new Usuario { Id = 3, Email = "ana@exemplo.com" });

        // Act
        var acao = () => _service.CadastrarClienteAsync(
            "Ana", "ana@exemplo.com", "senha1234");

        // Assert
        var erro = await Assert.ThrowsAsync<BusinessRuleException>(acao);

        Assert.Equal(BusinessErrors.EMAIL_JA_CADASTRADO, erro.Erro);
        Assert.Equal(106, erro.Erro.Codigo);
        Assert.Equal(409, erro.Erro.StatusHttp);

        _repositoryMock.Verify(
            r => r.InserirAsync(It.IsAny<Usuario>()), Times.Never);
    }

    [Fact]
    public async Task CadastrarClienteAsync_DadosValidos_CriaClienteAtivoComSenhaEmHash()
    {
        // Arrange
        Usuario? gravado = null;

        _repositoryMock
            .Setup(r => r.ObterPorEmailAsync(It.IsAny<string>()))
            .ReturnsAsync((Usuario?)null);

        _repositoryMock
            .Setup(r => r.InserirAsync(It.IsAny<Usuario>()))
            .Callback<Usuario>(u => gravado = u)
            .ReturnsAsync(25);

        // Act
        var usuario = await _service.CadastrarClienteAsync(
            "  Ana Souza ", " ana@exemplo.com ", "senha1234");

        // Assert
        Assert.Equal(25, usuario.Id);
        Assert.NotNull(gravado);
        Assert.Equal("Ana Souza", gravado!.Nome);
        Assert.Equal("ana@exemplo.com", gravado.Email);
        Assert.True(gravado.Ativo);
        Assert.Equal(PerfilIds.Cliente, gravado.IdPerfil);

        // A senha nunca e guardada em texto puro
        Assert.Equal("HASH-GERADO", gravado.SenhaHash);
        Assert.NotEqual("senha1234", gravado.SenhaHash);
    }

    [Theory]
    [InlineData("", "ana@exemplo.com", "senha1234")]
    [InlineData("Ana", "", "senha1234")]
    [InlineData("Ana", "ana@exemplo.com", "curta")]
    public async Task CadastrarClienteAsync_DadosInvalidos_LancaArgumentException(
        string nome, string email, string senha)
    {
        // Act
        var acao = () => _service.CadastrarClienteAsync(nome, email, senha);

        // Assert
        await Assert.ThrowsAsync<ArgumentException>(acao);

        _repositoryMock.Verify(
            r => r.InserirAsync(It.IsAny<Usuario>()), Times.Never);
    }
}
