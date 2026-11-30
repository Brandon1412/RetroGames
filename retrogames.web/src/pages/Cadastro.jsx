import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import useAutenticacao from '../hooks/useAutenticacao'
import {
  obterCodigoErro,
  obterErrosDosCampos,
  obterMensagemErro,
} from '../servicos/erros'
import { destinoSeguro } from '../utils/navegacao'

const EMAIL_JA_CADASTRADO = 106
const TAMANHO_MINIMO_SENHA = 8

// Confere no navegador o que a API também confere (a API é quem vale).
function validar({ nome, email, senha }) {
  const erros = {}

  if (!nome.trim()) erros.nome = 'Informe o seu nome.'

  if (!email.trim()) {
    erros.email = 'Informe o seu e-mail.'
  } else if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
    erros.email = 'Informe um e-mail válido.'
  }

  if (senha.length < TAMANHO_MINIMO_SENHA) {
    erros.senha = `A senha deve ter pelo menos ${TAMANHO_MINIMO_SENHA} caracteres.`
  }

  return erros
}

function Cadastro() {
  const { cadastrar } = useAutenticacao()
  const navigate = useNavigate()
  const [parametros] = useSearchParams()

  const voltarPara = destinoSeguro(parametros.get('voltarPara'))

  const [formulario, setFormulario] = useState({
    nome: '',
    email: '',
    senha: '',
  })
  const [errosCampos, setErrosCampos] = useState({})
  const [erroGeral, setErroGeral] = useState('')
  const [emailEmUso, setEmailEmUso] = useState(false)
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [enviando, setEnviando] = useState(false)

  function alterarCampo(campo, valor) {
    setFormulario((atual) => ({ ...atual, [campo]: valor }))
    setErrosCampos((atuais) => ({ ...atuais, [campo]: undefined }))
  }

  async function handleSubmit(evento) {
    evento.preventDefault()

    setErroGeral('')
    setEmailEmUso(false)

    const erros = validar(formulario)
    setErrosCampos(erros)

    if (Object.keys(erros).length > 0) return

    setEnviando(true)

    try {
      await cadastrar(
        formulario.nome.trim(),
        formulario.email.trim(),
        formulario.senha,
      )

      // A sessão já começou: segue para onde o cliente queria ir.
      navigate(voltarPara, { replace: true })
    } catch (erro) {
      const porCampo = obterErrosDosCampos(erro)

      if (obterCodigoErro(erro) === EMAIL_JA_CADASTRADO) {
        // O erro aparece embaixo do campo certo, com uma saída: entrar.
        setErrosCampos({ email: obterMensagemErro(erro) })
        setEmailEmUso(true)
      } else if (Object.keys(porCampo).length > 0) {
        setErrosCampos(porCampo)
      } else {
        setErroGeral(
          obterMensagemErro(erro, 'Não foi possível concluir o cadastro.'),
        )
      }
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="login-pagina">
      <section className="login-container">
        <Link to="/" className="login-voltar">
          ← VOLTAR PARA A LOJA
        </Link>

        <div className="login-card">
          <div className="login-icone" aria-hidden="true">✦</div>

          <span className="login-etiqueta">NOVO JOGADOR</span>

          <h1>Crie a sua conta</h1>

          <p className="login-descricao">
            Cadastre-se para montar o carrinho, comprar e acompanhar os seus
            pedidos.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="login-campo">
              <label htmlFor="nome">NOME</label>
              <input
                id="nome"
                type="text"
                value={formulario.nome}
                onChange={(e) => alterarCampo('nome', e.target.value)}
                placeholder="Como você se chama?"
                autoComplete="name"
                maxLength={120}
                aria-invalid={Boolean(errosCampos.nome)}
                aria-describedby={errosCampos.nome ? 'erro-nome' : undefined}
                className={errosCampos.nome ? 'campo-invalido' : ''}
              />
              {errosCampos.nome && (
                <p className="campo-erro" id="erro-nome" role="alert">
                  {errosCampos.nome}
                </p>
              )}
            </div>

            <div className="login-campo">
              <label htmlFor="email">E-MAIL</label>
              <input
                id="email"
                type="email"
                value={formulario.email}
                onChange={(e) => alterarCampo('email', e.target.value)}
                placeholder="seuemail@exemplo.com"
                autoComplete="email"
                maxLength={256}
                aria-invalid={Boolean(errosCampos.email)}
                aria-describedby={errosCampos.email ? 'erro-email' : undefined}
                className={errosCampos.email ? 'campo-invalido' : ''}
              />
              {errosCampos.email && (
                <p className="campo-erro" id="erro-email" role="alert">
                  {errosCampos.email}{' '}
                  {emailEmUso && (
                    <Link
                      to={`/login?voltarPara=${encodeURIComponent(voltarPara)}`}
                    >
                      Entrar com esta conta
                    </Link>
                  )}
                </p>
              )}
            </div>

            <div className="login-campo">
              <label htmlFor="senha">SENHA</label>
              <div className="campo-senha">
                <input
                  id="senha"
                  type={mostrarSenha ? 'text' : 'password'}
                  value={formulario.senha}
                  onChange={(e) => alterarCampo('senha', e.target.value)}
                  placeholder="Mínimo de 8 caracteres"
                  autoComplete="new-password"
                  aria-invalid={Boolean(errosCampos.senha)}
                  aria-describedby="ajuda-senha erro-senha"
                  className={errosCampos.senha ? 'campo-invalido' : ''}
                />
                <button
                  type="button"
                  className="botao-mostrar-senha"
                  onClick={() => setMostrarSenha((atual) => !atual)}
                  aria-pressed={mostrarSenha}
                >
                  {mostrarSenha ? 'OCULTAR' : 'MOSTRAR'}
                </button>
              </div>
              <p className="campo-ajuda" id="ajuda-senha">
                Use pelo menos {TAMANHO_MINIMO_SENHA} caracteres. Misture
                letras e números para uma senha mais forte.
              </p>
              {errosCampos.senha && (
                <p className="campo-erro" id="erro-senha" role="alert">
                  {errosCampos.senha}
                </p>
              )}
            </div>

            {erroGeral && (
              <div className="login-erro" role="alert">
                {erroGeral}
              </div>
            )}

            <button
              className="login-botao"
              type="submit"
              disabled={enviando}
            >
              {enviando ? 'CRIANDO CONTA...' : 'CRIAR CONTA'}
            </button>
          </form>

          <p className="login-aviso">
            Já tem conta?{' '}
            <Link
              to={`/login?voltarPara=${encodeURIComponent(voltarPara)}`}
            >
              Entrar
            </Link>
          </p>
        </div>
      </section>
    </main>
  )
}

export default Cadastro
