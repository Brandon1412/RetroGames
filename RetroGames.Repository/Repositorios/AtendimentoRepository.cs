using Dapper;
using RetroGames.Model.Model;
using RetroGames.Repository.Interfaces;

namespace RetroGames.Repository.Repositorios;

public class AtendimentoRepository : IAtendimentoRepository
{
    private readonly IUnidadeDeTrabalho _unidadeDeTrabalho;

    public AtendimentoRepository(IUnidadeDeTrabalho unidadeDeTrabalho)
    {
        _unidadeDeTrabalho = unidadeDeTrabalho;
    }

    public async Task<int> CriarAsync(Atendimento atendimento)
    {
        const string sql = """
            INSERT INTO tb_atendimento
                (co_usuario, ds_assunto, ds_situacao)
            VALUES
                (@IdUsuario, @Assunto, 'Aberto');

            SELECT LAST_INSERT_ID();
            """;

        using var escopo = _unidadeDeTrabalho.AbrirConexao();

        return await escopo.Conexao.ExecuteScalarAsync<int>(
            sql,
            atendimento,
            escopo.Transacao);
    }

    public async Task<int> InserirMensagemAsync(MensagemAtendimento mensagem)
    {
        const string sql = """
            INSERT INTO tb_mensagem_atendimento
                (co_atendimento, co_usuario_remetente,
                 ds_tipo_remetente, ds_mensagem)
            VALUES
                (@IdAtendimento, @IdUsuarioRemetente,
                 @TipoRemetente, @Mensagem);

            SELECT LAST_INSERT_ID();
            """;

        using var escopo = _unidadeDeTrabalho.AbrirConexao();

        return await escopo.Conexao.ExecuteScalarAsync<int>(
            sql,
            mensagem,
            escopo.Transacao);
    }

    public async Task<Atendimento?> ObterPorIdAsync(int idAtendimento)
    {
        const string sql = """
            SELECT
                a.co_seq_atendimento AS Id,
                a.co_usuario AS IdUsuario,
                a.ds_assunto AS Assunto,
                a.ds_situacao AS Situacao,
                a.dt_criacao AS DataCriacao,
                a.dt_atualizacao AS DataAtualizacao,
                u.no_usuario AS NomeUsuario,
                u.ds_email AS EmailUsuario
            FROM tb_atendimento a
            INNER JOIN tb_usuario u
                ON u.co_seq_usuario = a.co_usuario
            WHERE a.co_seq_atendimento = @IdAtendimento;
            """;

        using var escopo = _unidadeDeTrabalho.AbrirConexao();

        return await escopo.Conexao.QuerySingleOrDefaultAsync<Atendimento>(
            sql,
            new { IdAtendimento = idAtendimento },
            escopo.Transacao);
    }

    public async Task<List<Atendimento>> ListarPorUsuarioAsync(int idUsuario)
    {
        const string sql = """
            SELECT
                a.co_seq_atendimento AS Id,
                a.co_usuario AS IdUsuario,
                a.ds_assunto AS Assunto,
                a.ds_situacao AS Situacao,
                a.dt_criacao AS DataCriacao,
                a.dt_atualizacao AS DataAtualizacao,
                u.no_usuario AS NomeUsuario,
                u.ds_email AS EmailUsuario
            FROM tb_atendimento a
            INNER JOIN tb_usuario u
                ON u.co_seq_usuario = a.co_usuario
            WHERE a.co_usuario = @IdUsuario
            ORDER BY a.dt_atualizacao DESC;
            """;

        using var escopo = _unidadeDeTrabalho.AbrirConexao();

        var resultado = await escopo.Conexao.QueryAsync<Atendimento>(
            sql,
            new { IdUsuario = idUsuario },
            escopo.Transacao);

        return resultado.ToList();
    }

    public async Task<List<Atendimento>> ListarTodosAsync()
    {
        const string sql = """
            SELECT
                a.co_seq_atendimento AS Id,
                a.co_usuario AS IdUsuario,
                a.ds_assunto AS Assunto,
                a.ds_situacao AS Situacao,
                a.dt_criacao AS DataCriacao,
                a.dt_atualizacao AS DataAtualizacao,
                u.no_usuario AS NomeUsuario,
                u.ds_email AS EmailUsuario
            FROM tb_atendimento a
            INNER JOIN tb_usuario u
                ON u.co_seq_usuario = a.co_usuario
            ORDER BY a.dt_atualizacao DESC;
            """;

        using var escopo = _unidadeDeTrabalho.AbrirConexao();

        var resultado = await escopo.Conexao.QueryAsync<Atendimento>(
            sql,
            transaction: escopo.Transacao);

        return resultado.ToList();
    }

    public async Task<List<MensagemAtendimento>> ListarMensagensAsync(
        int idAtendimento)
    {
        const string sql = """
            SELECT
                m.co_seq_mensagem AS Id,
                m.co_atendimento AS IdAtendimento,
                m.co_usuario_remetente AS IdUsuarioRemetente,
                m.ds_tipo_remetente AS TipoRemetente,
                m.ds_mensagem AS Mensagem,
                m.dt_envio AS DataEnvio,
                u.no_usuario AS NomeRemetente
            FROM tb_mensagem_atendimento m
            INNER JOIN tb_usuario u
                ON u.co_seq_usuario = m.co_usuario_remetente
            WHERE m.co_atendimento = @IdAtendimento
            ORDER BY m.dt_envio ASC, m.co_seq_mensagem ASC;
            """;

        using var escopo = _unidadeDeTrabalho.AbrirConexao();

        var resultado = await escopo.Conexao.QueryAsync<MensagemAtendimento>(
            sql,
            new { IdAtendimento = idAtendimento },
            escopo.Transacao);

        return resultado.ToList();
    }

    public async Task<bool> AtualizarSituacaoAsync(
        int idAtendimento,
        string situacao)
    {
        const string sql = """
            UPDATE tb_atendimento
            SET ds_situacao = @Situacao
            WHERE co_seq_atendimento = @IdAtendimento;
            """;

        using var escopo = _unidadeDeTrabalho.AbrirConexao();

        var linhas = await escopo.Conexao.ExecuteAsync(
            sql,
            new
            {
                IdAtendimento = idAtendimento,
                Situacao = situacao
            },
            escopo.Transacao);

        return linhas > 0;
    }
}
