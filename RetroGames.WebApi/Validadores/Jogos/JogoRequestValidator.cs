using FluentValidation;
using RetroGames.WebApi.ApiModels.Jogos;

namespace RetroGames.WebApi.Validadores.Jogos;

public class JogoRequestValidator : AbstractValidator<JogoRequest>
{
    public JogoRequestValidator()
    {
        RuleFor(j => j.Nome)
            .NotEmpty().WithMessage("O nome do jogo e obrigatorio.")
            .MaximumLength(150);

        RuleFor(j => j.Descricao)
            .NotEmpty().WithMessage("A descricao do jogo e obrigatoria.")
            .MaximumLength(1000);

        RuleFor(j => j.Sinopse)
            .MaximumLength(5000)
            .WithMessage("A sinopse deve ter no maximo 5000 caracteres.");

        // A capa e opcional: aceita uma imagem enviada pelo painel
        // (data URL) ou o endereco http(s) de uma imagem.
        RuleFor(j => j.Capa)
            .MaximumLength(900_000)
            .WithMessage("A imagem da capa e grande demais.")
            .Must(CapaValida)
            .WithMessage("A capa deve ser uma imagem (PNG, JPEG, WEBP ou GIF) ou um endereco http(s).")
            .When(j => !string.IsNullOrWhiteSpace(j.Capa));

        RuleFor(j => j.AnoLancamento)
            .InclusiveBetween(1970, 2100)
            .WithMessage("Informe um ano de lancamento valido.");

        RuleFor(j => j.Preco)
            .GreaterThan(0)
            .WithMessage("O preco deve ser maior que zero.");

        RuleFor(j => j.Estoque)
            .GreaterThanOrEqualTo(0)
            .WithMessage("O estoque nao pode ser negativo.");

        RuleFor(j => j.IdPlataforma)
            .GreaterThan(0);

        RuleFor(j => j.IdCondicaoJogo)
            .GreaterThan(0);

        RuleFor(j => j.IdsGeneros)
            .NotEmpty()
            .WithMessage("Informe pelo menos um genero.");

        RuleForEach(j => j.IdsGeneros)
            .GreaterThan(0);
    }

    private static bool CapaValida(string? capa)
    {
        if (string.IsNullOrWhiteSpace(capa))
            return true;

        var valor = capa.Trim();

        return valor.StartsWith("data:image/png;base64,", StringComparison.OrdinalIgnoreCase)
            || valor.StartsWith("data:image/jpeg;base64,", StringComparison.OrdinalIgnoreCase)
            || valor.StartsWith("data:image/webp;base64,", StringComparison.OrdinalIgnoreCase)
            || valor.StartsWith("data:image/gif;base64,", StringComparison.OrdinalIgnoreCase)
            || valor.StartsWith("https://", StringComparison.OrdinalIgnoreCase)
            || valor.StartsWith("http://", StringComparison.OrdinalIgnoreCase);
    }
}
