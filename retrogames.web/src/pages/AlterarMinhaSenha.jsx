import { useState } from 'react'
import { Link } from 'react-router-dom'
import { autenticacaoApi } from '../servicos/servicos'
import useAutenticacao from '../hooks/useAutenticacao'
import { IconeMarca } from '../components/Marca'

// Serve para clientes (/minha-senha) e administradores (/admin/minha-senha).
function AlterarMinhaSenha() {
  const { ehAdministrador } = useAutenticacao()

  const [formulario, setFormulario] = useState({
    senhaAtual: '',
    novaSenha: '',
    confirmarSenha: '',
  })

  const [salvando, setSalvando] = useState(false)
  const [mensagemErro, setMensagemErro] = useState('')
  const [mensagemSucesso, setMensagemSucesso] = useState('')

  const destinoVoltar = ehAdministrador ? '/admin' : '/'
  const textoVoltar = ehAdministrador
    ? '← Voltar ao painel administrativo'
    : '← Voltar para a loja'

  function atualizarCampo(evento) {
    const { name, value } = evento.target

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value,
    }))
  }

  async function alterarSenha(evento) {
    evento.preventDefault()

    setMensagemErro('')
    setMensagemSucesso('')

    if (!formulario.senhaAtual) {
      setMensagemErro('Informe sua senha atual.')
      return
    }

    if (formulario.novaSenha.length < 8) {
      setMensagemErro('A nova senha deve possuir pelo menos 8 caracteres.')
      return
    }

    if (formulario.novaSenha !== formulario.confirmarSenha) {
      setMensagemErro('A confirmação da nova senha não corresponde.')
      return
    }

    if (formulario.senhaAtual === formulario.novaSenha) {
      setMensagemErro('A nova senha deve ser diferente da senha atual.')
      return
    }

    try {
      setSalvando(true)

      await autenticacaoApi.alterarMinhaSenha({
        senhaAtual: formulario.senhaAtual,
        novaSenha: formulario.novaSenha,
      })

      setFormulario({
        senhaAtual: '',
        novaSenha: '',
        confirmarSenha: '',
      })

      setMensagemSucesso('Sua senha foi alterada com sucesso.')
    } catch (erro) {
      setMensagemErro(
        erro.response?.data?.mensagem ||
        erro.response?.data?.message ||
        'Não foi possível alterar sua senha.'
      )
    } finally {
      setSalvando(false)
    }
  }

  return (
    <main className="login-pagina">
      <section className="login-container">
        <Link to={destinoVoltar} className="login-voltar">
          {textoVoltar}
        </Link>

        <div className="login-card">
          <div className="login-icone" aria-hidden="true">
            <IconeMarca />
          </div>

          <h1>Alterar minha senha</h1>

          <p className="login-descricao">
            Por segurança, informe sua senha atual antes de cadastrar uma nova.
          </p>

          {mensagemErro && (
            <div className="login-erro" role="alert">
              {mensagemErro}
            </div>
          )}

          {mensagemSucesso && (
            <div className="aviso aviso-sucesso" role="status">
              {mensagemSucesso}
            </div>
          )}

          <form onSubmit={alterarSenha}>
            <div className="login-campo">
              <label htmlFor="senhaAtual">Senha atual</label>
              <input
                id="senhaAtual"
                name="senhaAtual"
                type="password"
                value={formulario.senhaAtual}
                onChange={atualizarCampo}
                autoComplete="current-password"
                required
              />
            </div>

            <div className="login-campo">
              <label htmlFor="novaSenha">Nova senha</label>
              <input
                id="novaSenha"
                name="novaSenha"
                type="password"
                value={formulario.novaSenha}
                onChange={atualizarCampo}
                minLength={8}
                autoComplete="new-password"
                required
              />
              <p className="campo-ajuda">Use pelo menos 8 caracteres.</p>
            </div>

            <div className="login-campo">
              <label htmlFor="confirmarSenha">Confirmar nova senha</label>
              <input
                id="confirmarSenha"
                name="confirmarSenha"
                type="password"
                value={formulario.confirmarSenha}
                onChange={atualizarCampo}
                minLength={8}
                autoComplete="new-password"
                required
              />
            </div>

            <button className="login-botao" type="submit" disabled={salvando}>
              {salvando ? 'Salvando...' : 'Salvar nova senha'}
            </button>
          </form>
        </div>
      </section>
    </main>
  )
}

export default AlterarMinhaSenha
