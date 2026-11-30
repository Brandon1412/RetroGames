using RetroGames.Model.Model;
using RetroGames.Repository.Interfaces;
using RetroGames.Services.Interfaces;

namespace RetroGames.Services.Servicos;

public class AtendimentoService
{
    private readonly IAtendimentoRepository _repository;
    private readonly IUnidadeDeTrabalho _unidadeDeTrabalho;
    private readonly IUsuarioAtualService _usuarioAtualService;

    public AtendimentoService(
        IAtendimentoRepository repository,
        IUnidadeDeTrabalho unidadeDeTrabalho,
        IUsuarioAtualService usuarioAtualService)
    {
        _repository = repository;
        _unidadeDeTrabalho = unidadeDeTrabalho;
        _usuarioAtualService = usuarioAtualService;
    }

    private UsuarioAtual ObterUsuarioAtual()
    {
        var usuario = _usuarioAtualService.Obter();

        if (usuario == null || usuario.Id <= 0)
            throw new UnauthorizedAccessException("Usuário não autenticado.");

        return usuario;
    }

    private static bool EhAdministrador(UsuarioAtual usuario)
    {
        return string.Equals(
            usuario.Perfil,
            "Administrador",
            StringComparison.OrdinalIgnoreCase);
    }

    public async Task<Atendimento> CriarAsync(
        string assunto,
        string mensagem)
    {
        var usuario = ObterUsuarioAtual();

        if (string.IsNullOrWhiteSpace(assunto) ||
            assunto.Trim().Length > 150)
            throw new ArgumentException("Informe um assunto válido.");

        if (string.IsNullOrWhiteSpace(mensagem))
            throw new ArgumentException("A mensagem inicial é obrigatória.");

        await _unidadeDeTrabalho.IniciarAsync();

        try
        {
            var atendimento = new Atendimento
            {
                IdUsuario = usuario.Id,
                Assunto = assunto.Trim(),
                Situacao = "Aberto"
            };

            atendimento.Id = await _repository.CriarAsync(atendimento);

            var primeiraMensagem = new MensagemAtendimento
            {
                IdAtendimento = atendimento.Id,
                IdUsuarioRemetente = usuario.Id,
                TipoRemetente = EhAdministrador(usuario)
                    ? "Administrador"
                    : "Cliente",
                Mensagem = mensagem.Trim()
            };

            await _repository.InserirMensagemAsync(primeiraMensagem);

            await _unidadeDeTrabalho.ConfirmarAsync();

            return await ObterDetalheInternoAsync(atendimento.Id);
        }
        catch
        {
            await _unidadeDeTrabalho.DesfazerAsync();
            throw;
        }
    }

    public async Task<List<Atendimento>> ListarAsync()
    {
        var usuario = ObterUsuarioAtual();

        if (EhAdministrador(usuario))
            return await _repository.ListarTodosAsync();

        return await _repository.ListarPorUsuarioAsync(usuario.Id);
    }

    public async Task<Atendimento> ObterAsync(int idAtendimento)
    {
        var usuario = ObterUsuarioAtual();

        var atendimento = await _repository.ObterPorIdAsync(idAtendimento);

        if (atendimento == null)
            throw new KeyNotFoundException("Atendimento não encontrado.");

        if (!EhAdministrador(usuario) &&
            atendimento.IdUsuario != usuario.Id)
            throw new UnauthorizedAccessException(
                "Você não tem acesso a este atendimento.");

        atendimento.Mensagens =
            await _repository.ListarMensagensAsync(idAtendimento);

        return atendimento;
    }

    public async Task<Atendimento> EnviarMensagemAsync(
        int idAtendimento,
        string mensagem)
    {
        var usuario = ObterUsuarioAtual();

        if (string.IsNullOrWhiteSpace(mensagem))
            throw new ArgumentException("A mensagem não pode estar vazia.");

        var atendimento = await _repository.ObterPorIdAsync(idAtendimento);

        if (atendimento == null)
            throw new KeyNotFoundException("Atendimento não encontrado.");

        var administrador = EhAdministrador(usuario);

        if (!administrador && atendimento.IdUsuario != usuario.Id)
            throw new UnauthorizedAccessException(
                "Você não tem acesso a este atendimento.");

        await _unidadeDeTrabalho.IniciarAsync();

        try
        {
            // Mensagem enviada pelo cliente reabre o atendimento.
            // Respostas administrativas preservam a situação atual.
            var situacao = administrador
                ? atendimento.Situacao
                : "Aberto";

            await _repository.AtualizarSituacaoAsync(
                idAtendimento,
                situacao);

            var novaMensagem = new MensagemAtendimento
            {
                IdAtendimento = idAtendimento,
                IdUsuarioRemetente = usuario.Id,
                TipoRemetente = administrador
                    ? "Administrador"
                    : "Cliente",
                Mensagem = mensagem.Trim()
            };

            await _repository.InserirMensagemAsync(novaMensagem);

            await _unidadeDeTrabalho.ConfirmarAsync();

            return await ObterDetalheInternoAsync(idAtendimento);
        }
        catch
        {
            await _unidadeDeTrabalho.DesfazerAsync();
            throw;
        }
    }

    public async Task EncerrarAsync(int idAtendimento)
    {
        var usuario = ObterUsuarioAtual();

        if (!EhAdministrador(usuario))
            throw new UnauthorizedAccessException(
                "Somente administradores podem encerrar atendimentos.");

        var atendimento = await _repository.ObterPorIdAsync(idAtendimento);

        if (atendimento == null)
            throw new KeyNotFoundException("Atendimento não encontrado.");

        await _repository.AtualizarSituacaoAsync(
            idAtendimento,
            "Encerrado");
    }
    private async Task<Atendimento> ObterDetalheInternoAsync(
        int idAtendimento)
    {
        var atendimento = await _repository.ObterPorIdAsync(idAtendimento);

        if (atendimento == null)
            throw new KeyNotFoundException("Atendimento não encontrado.");

        atendimento.Mensagens =
            await _repository.ListarMensagensAsync(idAtendimento);

        return atendimento;
    }
}

