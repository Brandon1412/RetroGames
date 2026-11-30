using RetroGames.Services.Excecoes;

namespace RetroGames.WebApi.UnitTests.Services;

public class BusinessErrorsTests
{
    [Theory]
    [InlineData(106, 409)]
    [InlineData(107, 409)]
    [InlineData(108, 409)]
    [InlineData(109, 404)]
    [InlineData(110, 400)]
    [InlineData(111, 409)]
    [InlineData(112, 404)]
    [InlineData(113, 403)]
    public void CatalogoDeErros_TemCodigoEStatusDaEspecificacao(int codigo, int status)
    {
        var erros = new[]
        {
            BusinessErrors.EMAIL_JA_CADASTRADO,
            BusinessErrors.GENERO_NOME_DUPLICADO,
            BusinessErrors.GENERO_POSSUI_JOGOS,
            BusinessErrors.PEDIDO_NAO_ENCONTRADO,
            BusinessErrors.JOGO_INDISPONIVEL,
            BusinessErrors.ESTOQUE_INSUFICIENTE,
            BusinessErrors.SITUACAO_NAO_ENCONTRADA,
            BusinessErrors.PEDIDO_DE_OUTRO_USUARIO
        };

        var erro = Assert.Single(erros, e => e.Codigo == codigo);

        Assert.Equal(status, erro.StatusHttp);
    }

    [Fact]
    public void BusinessRuleException_SemMensagem_UsaAMensagemPadrao()
    {
        var excecao = new BusinessRuleException(BusinessErrors.ESTOQUE_INSUFICIENTE);

        Assert.Equal("Estoque insuficiente.", excecao.Message);
    }
}
