using RetroGames.WebApi.ApiModels.Autenticacao;
using RetroGames.WebApi.Validadores.Autenticacao;

namespace RetroGames.WebApi.UnitTests;

public class CadastrarClienteRequestValidatorTests
{
    private readonly CadastrarClienteRequestValidator _validator = new();

    [Fact]
    public void DadosCorretos_SaoValidos()
    {
        var resultado = _validator.Validate(new CadastrarClienteRequest
        {
            Nome = "Ana",
            Email = "ana@exemplo.com",
            Senha = "senha1234"
        });

        Assert.True(resultado.IsValid);
    }

    [Theory]
    [InlineData("", "ana@exemplo.com", "senha1234", "Nome")]
    [InlineData("Ana", "", "senha1234", "Email")]
    [InlineData("Ana", "isto-nao-e-email", "senha1234", "Email")]
    [InlineData("Ana", "ana@exemplo.com", "curta", "Senha")]
    public void CampoInvalido_ApontaOCampoCerto(
        string nome, string email, string senha, string campo)
    {
        var resultado = _validator.Validate(new CadastrarClienteRequest
        {
            Nome = nome,
            Email = email,
            Senha = senha
        });

        Assert.Contains(resultado.Errors, e => e.PropertyName == campo);
    }
}
