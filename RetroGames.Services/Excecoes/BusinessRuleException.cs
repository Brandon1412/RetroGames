namespace RetroGames.Services.Excecoes;

/// <summary>Um erro de negocio do catalogo: codigo da resposta, status HTTP e mensagem padrao.</summary>
public sealed record ErroNegocio(int Codigo, int StatusHttp, string MensagemPadrao);

/// <summary>Catalogo de erros de negocio do Modulo de Compras (codigos 106 a 113).</summary>
public static class BusinessErrors
{
    public static readonly ErroNegocio EMAIL_JA_CADASTRADO =
        new(106, 409, "Já existe uma conta com este e-mail.");

    public static readonly ErroNegocio GENERO_NOME_DUPLICADO =
        new(107, 409, "Já existe um gênero com este nome.");

    public static readonly ErroNegocio GENERO_POSSUI_JOGOS =
        new(108, 409, "Não é possível excluir: existem jogos com este gênero.");

    public static readonly ErroNegocio PEDIDO_NAO_ENCONTRADO =
        new(109, 404, "Pedido não encontrado.");

    public static readonly ErroNegocio JOGO_INDISPONIVEL =
        new(110, 400, "Um ou mais jogos não estão disponíveis para venda.");

    public static readonly ErroNegocio ESTOQUE_INSUFICIENTE =
        new(111, 409, "Estoque insuficiente.");

    public static readonly ErroNegocio SITUACAO_NAO_ENCONTRADA =
        new(112, 404, "Situação de pedido não encontrada.");

    public static readonly ErroNegocio PEDIDO_DE_OUTRO_USUARIO =
        new(113, 403, "Você não tem acesso a este pedido.");
}

/// <summary>
/// Regra de negocio violada. O GlobalExceptionHandler transforma em resposta
/// com o status e o codigo do erro; os testes conferem o erro, nao o texto.
/// </summary>
public class BusinessRuleException : Exception
{
    public BusinessRuleException(ErroNegocio erro, string? mensagem = null)
        : base(mensagem ?? erro.MensagemPadrao)
    {
        Erro = erro;
    }

    public ErroNegocio Erro { get; }
}
