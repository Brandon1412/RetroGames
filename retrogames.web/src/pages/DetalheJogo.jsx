
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { condicaoJogoApi, jogoApi, plataformaApi } from '../servicos/servicos'
import { obterMensagemErro } from '../servicos/erros'
import useAutenticacao from '../hooks/useAutenticacao'
import useCarrinho from '../hooks/useCarrinho'
import { QUANTIDADE_MAXIMA } from '../contexts/CarrinhoProvider'
import Cartucho from '../components/Cartucho'

function formatarPreco(preco) {
  return Number(preco).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

function DetalheJogo() {
  const { id } = useParams()
  const { ehAdministrador } = useAutenticacao()
  const { adicionar } = useCarrinho()

  const [jogo, setJogo] = useState(null)
  const [plataforma, setPlataforma] = useState(null)
  const [condicao, setCondicao] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [mensagemErro, setMensagemErro] = useState('')
  const [quantidade, setQuantidade] = useState(1)
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    async function carregarJogo() {
      try {
        setCarregando(true)
        setMensagemErro('')
        setJogo(null)
        setPlataforma(null)
        setCondicao(null)
        setQuantidade(1)
        setAviso('')

        const dados = await jogoApi.buscarPorId(id)
        setJogo(dados)

        condicaoJogoApi
          .listar()
          .then((lista) =>
            setCondicao(
              (lista || []).find(
                (c) => Number(c.id) === Number(dados?.idCondicaoJogo),
              ) || null,
            ),
          )
          .catch(() => {
            // Sem o nome da condição, a página mostra o texto padrão.
          })

        if (dados?.idPlataforma) {
          try {
            const dadosPlataforma = await plataformaApi.buscarPorId(
              dados.idPlataforma,
            )
            setPlataforma(dadosPlataforma)
          } catch {
            // A página continua funcionando mesmo se a plataforma falhar.
          }
        }
      } catch (erro) {
        setMensagemErro(obterMensagemErro(erro))
      } finally {
        setCarregando(false)
      }
    }

    carregarJogo()
  }, [id])

  function adicionarAoCarrinho() {
    const resultado = adicionar(jogo, quantidade)

    if (!resultado.ok) {
      setAviso('Este jogo está esgotado.')
      return
    }

    setAviso(
      resultado.limitado
        ? `Adicionado. O máximo para este jogo no carrinho é ${resultado.quantidade} unidade(s).`
        : 'Adicionado ao carrinho!',
    )
  }

  if (carregando) {
    return (
      <main className="catalogo estado" role="status">
        <div className="carregamento"></div>
        <p>Carregando jogo...</p>
      </main>
    )
  }

  if (mensagemErro || !jogo) {
    return (
      <main className="catalogo estado estado-erro" role="alert">
        <h2>Não foi possível encontrar o jogo</h2>
        <p>{mensagemErro || 'Jogo não encontrado.'}</p>
        <Link to="/" className="ver-detalhes">
          Voltar ao catálogo
        </Link>
      </main>
    )
  }

  return (
    <main className="detalhe-pagina">
      <div className="detalhe-container">
        <Link to="/" className="detalhe-voltar">
          ← Voltar ao catálogo
        </Link>

        <div className="detalhe-grade">
          <div className="detalhe-palco">
            <Cartucho
              titulo={jogo.nome}
              plataforma={plataforma?.nome || 'Retro'}
              ano={jogo.anoLancamento}
              cor={jogo.idPlataforma}
              semente={jogo.id}
              capa={jogo.capa}
            />
          </div>

          <section
            className="detalhe-informacoes"
            style={{ '--rotulo': `var(--rotulo-${jogo.idPlataforma % 6})` }}
          >
            <span className="detalhe-plataforma">
              {plataforma?.nome || `Plataforma #${jogo.idPlataforma}`}
            </span>

            <h1 className="detalhe-titulo">{jogo.nome}</h1>

            <p className="detalhe-descricao">
              {jogo.descricao || 'Clássico dos videogames.'}
            </p>

            <dl className="detalhe-dados">
              <div>
                <dt>Ano de lançamento</dt>
                <dd>{jogo.anoLancamento || 'Não informado'}</dd>
              </div>

              <div>
                <dt>Código do jogo</dt>
                <dd>#{jogo.id}</dd>
              </div>

              <div>
                <dt>Condição</dt>
                <dd>
                  {condicao?.descricao ||
                    (jogo.idCondicaoJogo
                      ? `Condição #${jogo.idCondicaoJogo}`
                      : 'Não informada')}
                </dd>
              </div>

              <div>
                <dt>Estoque</dt>
                <dd>
                  {jogo.estoque > 0
                    ? `${jogo.estoque} ${jogo.estoque === 1 ? 'unidade' : 'unidades'}`
                    : 'Esgotado'}
                </dd>
              </div>
            </dl>

            <div className="detalhe-compra">
              <strong className="detalhe-preco">
                {formatarPreco(jogo.preco)}
              </strong>

              <span
                className={
                  jogo.estoque > 0
                    ? 'disponivel'
                    : 'indisponivel'
                }
              >
                {jogo.estoque > 0 ? 'Disponível' : 'Indisponível'}
              </span>
            </div>

            {!ehAdministrador && (
              <div className="detalhe-carrinho">
                {jogo.estoque > 0 ? (
                  <>
                    <label htmlFor="quantidade-jogo">Quantidade</label>
                    <select
                      id="quantidade-jogo"
                      value={quantidade}
                      onChange={(e) => {
                        setQuantidade(Number(e.target.value))
                        setAviso('')
                      }}
                    >
                      {Array.from(
                        { length: Math.min(QUANTIDADE_MAXIMA, jogo.estoque) },
                        (_, i) => i + 1,
                      ).map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>

                    <button
                      type="button"
                      className="botao-principal"
                      onClick={adicionarAoCarrinho}
                    >
                      Adicionar ao carrinho
                    </button>
                  </>
                ) : (
                  <button type="button" className="botao-principal" disabled>
                    Esgotado
                  </button>
                )}
              </div>
            )}

            {aviso && (
              <p className="detalhe-aviso" role="status">
                {aviso}{' '}
                <Link to="/carrinho">Ver carrinho</Link>
              </p>
            )}

            <Link
              to={`/jogos/${jogo.id}/sinopse`}
              className="botao-detalhes botao-detalhes-largo"
            >
              <span className="botao-detalhes-icone" aria-hidden="true">i</span>
              <span className="botao-detalhes-texto">Ler a sinopse</span>
              <span className="botao-detalhes-seta" aria-hidden="true">→</span>
            </Link>
          </section>
        </div>
      </div>
    </main>
  )
}

export default DetalheJogo
