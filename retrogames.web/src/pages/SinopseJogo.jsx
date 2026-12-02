import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  condicaoJogoApi,
  generoApi,
  jogoApi,
  plataformaApi,
} from '../servicos/servicos'
import { obterMensagemErro } from '../servicos/erros'
import { formatarPreco } from '../utils/formatadores'
import Cartucho from '../components/Cartucho'

function SinopseJogo() {
  const { id } = useParams()

  const [jogo, setJogo] = useState(null)
  const [plataforma, setPlataforma] = useState(null)
  const [generos, setGeneros] = useState([])
  const [condicao, setCondicao] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [mensagemErro, setMensagemErro] = useState('')

  useEffect(() => {
    async function carregar() {
      try {
        setCarregando(true)
        setMensagemErro('')
        setJogo(null)

        const dados = await jogoApi.buscarPorId(id)
        setJogo(dados)

        // Informações extras: se alguma falhar, a sinopse continua aparecendo.
        const [plataformaResp, generosResp, condicoesResp] =
          await Promise.allSettled([
            plataformaApi.buscarPorId(dados.idPlataforma),
            generoApi.listar(),
            condicaoJogoApi.listar(),
          ])

        if (plataformaResp.status === 'fulfilled') {
          setPlataforma(plataformaResp.value)
        }

        if (generosResp.status === 'fulfilled') {
          const ids = (dados.idsGeneros || []).map(Number)
          setGeneros(
            (generosResp.value || []).filter((g) => ids.includes(Number(g.id))),
          )
        }

        if (condicoesResp.status === 'fulfilled') {
          setCondicao(
            (condicoesResp.value || []).find(
              (c) => Number(c.id) === Number(dados.idCondicaoJogo),
            ) || null,
          )
        }
      } catch (erro) {
        setMensagemErro(obterMensagemErro(erro))
      } finally {
        setCarregando(false)
      }
    }

    carregar()
  }, [id])

  if (carregando) {
    return (
      <main className="catalogo estado" role="status">
        <div className="carregamento"></div>
        <p>Carregando sinopse...</p>
      </main>
    )
  }

  if (mensagemErro || !jogo) {
    return (
      <main className="catalogo estado estado-erro" role="alert">
        <h2>Não foi possível encontrar o jogo</h2>
        <p>{mensagemErro || 'Jogo não encontrado.'}</p>
        <Link to="/" className="botao-principal">
          Voltar ao catálogo
        </Link>
      </main>
    )
  }

  const textoSinopse = (jogo.sinopse || '').trim() || (jogo.descricao || '').trim()
  const paragrafos = textoSinopse
    .split(/\n{1,}/)
    .map((p) => p.trim())
    .filter(Boolean)

  const nomePlataforma = plataforma?.nome || `Plataforma #${jogo.idPlataforma}`
  const estiloCor = { '--rotulo': `var(--rotulo-${jogo.idPlataforma % 6})` }

  return (
    <main className="sinopse-pagina" style={estiloCor}>
      <div className="sinopse-container">
        <Link to="/" className="detalhe-voltar">
          ← Voltar ao catálogo
        </Link>

        <div className="sinopse-grade">
          <div className="sinopse-arte">
            {jogo.capa ? (
              <img
                className="sinopse-capa"
                src={jogo.capa}
                alt={`Capa de ${jogo.nome}`}
              />
            ) : (
              <div className="sinopse-cartucho">
                <Cartucho
                  titulo={jogo.nome}
                  plataforma={nomePlataforma}
                  ano={jogo.anoLancamento}
                  cor={jogo.idPlataforma}
                  semente={jogo.id}
                />
              </div>
            )}
          </div>

          <article className="sinopse-texto">
            <span className="detalhe-plataforma">{nomePlataforma}</span>

            <h1 className="detalhe-titulo">{jogo.nome}</h1>

            {generos.length > 0 && (
              <ul className="sinopse-generos" aria-label="Gêneros">
                {generos.map((genero) => (
                  <li key={genero.id}>{genero.nome}</li>
                ))}
              </ul>
            )}

            <h2 className="sinopse-subtitulo">Sinopse</h2>

            {paragrafos.length > 0 ? (
              paragrafos.map((paragrafo, indice) => (
                <p className="sinopse-paragrafo" key={indice}>
                  {paragrafo}
                </p>
              ))
            ) : (
              <p className="sinopse-paragrafo">
                Este jogo ainda não tem sinopse cadastrada.
              </p>
            )}

            <dl className="sinopse-ficha">
              <div>
                <dt>Lançamento</dt>
                <dd>{jogo.anoLancamento || 'Não informado'}</dd>
              </div>
              <div>
                <dt>Condição</dt>
                <dd>{condicao?.descricao || 'Não informada'}</dd>
              </div>
              <div>
                <dt>Preço</dt>
                <dd>{formatarPreco(jogo.preco)}</dd>
              </div>
            </dl>

            <div className="sinopse-acoes">
              <Link to={`/jogos/${jogo.id}`} className="botao-principal">
                {jogo.estoque > 0 ? 'Ir para a compra' : 'Ver página do jogo'}
              </Link>

              <Link to="/" className="botao-secundario">
                Explorar mais jogos
              </Link>
            </div>
          </article>
        </div>
      </div>
    </main>
  )
}

export default SinopseJogo
