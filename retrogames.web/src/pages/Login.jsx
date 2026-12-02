import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import useAutenticacao from '../hooks/useAutenticacao'
import { obterMensagemErro } from '../servicos/erros'
import { destinoSeguro } from '../utils/navegacao'
import { IconeMarca } from '../components/Marca'

function Login() {
  const { entrar } = useAutenticacao()
  const navigate = useNavigate()
  const [parametros] = useSearchParams()

  const voltarPara = destinoSeguro(parametros.get('voltarPara'))

  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    setErro('')
    setEnviando(true)

    try {
      await entrar(email, senha)
      navigate(voltarPara, { replace: true })
    } catch (error) {
      setErro(
        obterMensagemErro(
          error,
          'Não foi possível entrar. Confira seu e-mail e sua senha.',
        ),
      )
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="login-pagina">
      <section className="login-container">
        <Link to="/" className="login-voltar">
          ← Voltar para a loja
        </Link>

        <div className="login-card">
          <div className="login-icone" aria-hidden="true">
            <IconeMarca />
          </div>

          <h1>Entrar na sua conta</h1>

          <p className="login-descricao">
            Use seu e-mail e sua senha para comprar e acompanhar seus pedidos.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="login-campo">
              <label htmlFor="email">E-mail</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="seuemail@exemplo.com"
                autoComplete="username"
                required
              />
            </div>

            <div className="login-campo">
              <label htmlFor="senha">Senha</label>
              <input
                id="senha"
                type="password"
                value={senha}
                onChange={(event) => setSenha(event.target.value)}
                placeholder="Digite sua senha"
                autoComplete="current-password"
                required
              />
            </div>

            {erro && (
              <div className="login-erro" role="alert">
                {erro}
              </div>
            )}

            <button
              className="login-botao"
              type="submit"
              disabled={enviando}
            >
              {enviando ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <p className="login-aviso">
            Ainda não tem conta?{' '}
            <Link
              to={`/cadastro?voltarPara=${encodeURIComponent(voltarPara)}`}
            >
              Cadastre-se
            </Link>
          </p>
        </div>
      </section>
    </main>
  )
}

export default Login
