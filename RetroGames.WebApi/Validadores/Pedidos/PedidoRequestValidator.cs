using FluentValidation;
using RetroGames.WebApi.ApiModels.Pedidos;

namespace RetroGames.WebApi.Validadores.Pedidos;

public class PedidoRequestValidator : AbstractValidator<PedidoRequest>
{
    public PedidoRequestValidator()
    {
        RuleFor(p => p.Itens)
            .NotEmpty()
            .WithMessage("O pedido deve ter pelo menos um item.");

        RuleForEach(p => p.Itens).ChildRules(item =>
        {
            item.RuleFor(i => i.IdJogo)
                .GreaterThan(0)
                .WithMessage("Jogo inválido.");

            item.RuleFor(i => i.Quantidade)
                .InclusiveBetween(1, 10)
                .WithMessage("A quantidade de cada item deve ficar entre 1 e 10.");
        });
    }
}
