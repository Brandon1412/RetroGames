using FluentValidation;
using RetroGames.WebApi.ApiModels.Autenticacao;

namespace RetroGames.WebApi.Validadores.Autenticacao;

public class CadastrarClienteRequestValidator
    : AbstractValidator<CadastrarClienteRequest>
{
    public CadastrarClienteRequestValidator()
    {
        RuleFor(c => c.Nome)
            .NotEmpty().WithMessage("Informe o seu nome.")
            .MaximumLength(120)
            .WithMessage("O nome deve ter no máximo 120 caracteres.");

        RuleFor(c => c.Email)
            .NotEmpty().WithMessage("Informe o seu e-mail.")
            .EmailAddress().WithMessage("Informe um e-mail válido.")
            .MaximumLength(256)
            .WithMessage("O e-mail deve ter no máximo 256 caracteres.");

        RuleFor(c => c.Senha)
            .NotEmpty().WithMessage("Informe uma senha.")
            .MinimumLength(8)
            .WithMessage("A senha deve ter pelo menos 8 caracteres.");
    }
}
