
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { jogoApi, plataformaApi } from '../servicos/servicos'
import { obterMensagemErro } from '../servicos/erros'
import Cartucho from '../components/Cartucho'

const JOGOS_POR_PAGINA = 6

function formatarPreco(preco) {
  return Number(preco).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

function JogoCard({ jogo, nomePlataforma }) {
  return (
    <article className="jogo-card">
      <div className="jogo-capa">
        <Cartucho
          titulo={jogo.nome}
          plataforma={nomePlataforma || 'Retro'}
          ano={jogo.anoLancamento}
          cor={jogo.idPlataforma}
          semente={jogo.id}
          capa={jogo.capa}
        />
      </div>

      <div
        className="jogo-conteudo"
        style={{ '--rotulo': `var(--rotulo-${jogo.idPlataforma % 6})` }}
      >
        <div className="jogo-identificacao">
          <span className="jogo-plataforma">
            {nomePlataforma || `Plataforma #${jogo.idPlataforma}`}
          </span>
          <span className="jogo-id">#{jogo.id}</span>
        </div>

        {/* Este link se estende por todo o card: clicar no card leva à compra. */}
        <h3>
          <Link
            to={`/jogos/${jogo.id}`}
            className="jogo-link-compra"
            aria-label={`Comprar ${jogo.nome}`}
          >
            {jogo.nome}
          </Link>
        </h3>

        <p className="jogo-descricao">
          {jogo.descricao || 'Clássico dos videogames.'}
        </p>

        <div className="jogo-rodape">
          <strong>{formatarPreco(jogo.preco)}</strong>
          <span className={jogo.estoque > 0 ? 'disponivel' : 'indisponivel'}>
            {jogo.estoque > 0
              ? `${jogo.estoque} em estoque`
              : 'Esgotado'}
          </span>
        </div>

        <Link to={`/jogos/${jogo.id}/sinopse`} className="botao-detalhes">
          <span className="botao-detalhes-icone" aria-hidden="true">i</span>
          <span className="botao-detalhes-texto">Mais detalhes</span>
          <span className="botao-detalhes-seta" aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  )
}

function Catalogo() {
  const [jogos, setJogos] = useState([])
  const [plataformas, setPlataformas] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [mensagemErro, setMensagemErro] = useState('')
  const [parametros, setParametros] = useSearchParams()

  const busca = parametros.get('busca') || ''
  const idPlataforma = parametros.get('idPlataforma') || ''
  const paginaSolicitada = Math.max(
    1,
    Number.parseInt(parametros.get('pagina') || '1', 10) || 1,
  )

  async function carregarJogos() {
    try {
      setCarregando(true)
      setMensagemErro('')

      const dados = await jogoApi.listar()
      setJogos(dados || [])
    } catch (erro) {
      setMensagemErro(obterMensagemErro(erro))
    } finally {
      setCarregando(false)
    }
  }

  async function carregarPlataformas() {
    try {
      const dados = await plataformaApi.listar()
      setPlataformas((dados || []).filter((plataforma) => plataforma.ativo))
    } catch (erro) {
      console.error('Não foi possível carregar as plataformas:', erro)
    }
  }

  useEffect(() => {
    carregarJogos()
    carregarPlataformas()
  }, [])

  function atualizarParametro(nome, valor) {
    const novosParametros = new URLSearchParams(parametros)

    if (valor) {
      novosParametros.set(nome, valor)
    } else {
      novosParametros.delete(nome)
    }

    if (nome !== 'pagina') {
      novosParametros.set('pagina', '1')
    }

    setParametros(novosParametros)
  }

  function limparFiltros() {
    setParametros({})
  }

  const nomesPlataformas = useMemo(() => {
    return Object.fromEntries(
      plataformas.map((plataforma) => [
        String(plataforma.id),
        plataforma.nome,
      ]),
    )
  }, [plataformas])

  const jogosFiltrados = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase('pt-BR')

    return jogos.filter((jogo) => {
      const correspondeNome =
        !termo ||
        jogo.nome?.toLocaleLowerCase('pt-BR').includes(termo)

      const correspondePlataforma =
        !idPlataforma ||
        String(jogo.idPlataforma) === idPlataforma

      return correspondeNome && correspondePlataforma
    })
  }, [jogos, busca, idPlataforma])

  const totalPaginas = Math.max(
    1,
    Math.ceil(jogosFiltrados.length / JOGOS_POR_PAGINA),
  )

  const paginaAtual = Math.min(paginaSolicitada, totalPaginas)

  useEffect(() => {
    if (!carregando && paginaSolicitada > totalPaginas) {
      atualizarParametro('pagina', String(totalPaginas))
    }
  }, [carregando, paginaSolicitada, totalPaginas])

  const jogosDaPagina = useMemo(() => {
    const inicio = (paginaAtual - 1) * JOGOS_POR_PAGINA
    return jogosFiltrados.slice(inicio, inicio + JOGOS_POR_PAGINA)
  }, [jogosFiltrados, paginaAtual])

  return (
    <main>
      <section className="banner" id="inicio">
        <div className="banner-conteudo">
          <h1>Cartuchos clássicos, prontos para jogar de novo.</h1>

          <p>
            Reviva os jogos que marcaram gerações. Filtre por plataforma,
            confira o preço e veja o que ainda tem em estoque.
          </p>

          <a href="#catalogo" className="botao-banner">
            Ver catálogo
          </a>
        </div>

        <div className="banner-palco" aria-hidden="true">
          <Cartucho
            titulo="RetroGames"
            plataforma="Edição clássica"
            ano="1991"
            cor={0}
            semente="retrogames-hero"
          />
        </div>
      </section>

      <section className="catalogo" id="catalogo">
        <div className="catalogo-topo">
          <div>
            <h2>Catálogo</h2>
            <p>Clássicos que continuam fazendo história.</p>
          </div>

          <div className="contador-jogos">
            <strong>{jogosFiltrados.length}</strong>
            <span>{jogosFiltrados.length === 1 ? 'jogo encontrado' : 'jogos encontrados'}</span>
          </div>
        </div>

        <div className="filtros-catalogo">
          <div className="barra-pesquisa">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              placeholder="Pesquisar jogo pelo nome"
              value={busca}
              onChange={(evento) =>
                atualizarParametro('busca', evento.target.value)
              }
              aria-label="Pesquisar jogos pelo nome"
            />

            {busca && (
              <button
                type="button"
                onClick={() => atualizarParametro('busca', '')}
                aria-label="Limpar pesquisa"
              >
                ×
              </button>
            )}
          </div>

          <div className="filtro-plataforma">
            <label htmlFor="filtro-plataforma">Plataforma</label>
            <select
              id="filtro-plataforma"
              value={idPlataforma}
              onChange={(evento) =>
                atualizarParametro('idPlataforma', evento.target.value)
              }
            >
              <option value="">Todas as plataformas</option>
              {plataformas.map((plataforma) => (
                <option key={plataforma.id} value={plataforma.id}>
                  {plataforma.nome}
                </option>
              ))}
            </select>
          </div>

          {(busca || idPlataforma) && (
            <button
              type="button"
              className="botao-limpar-filtros"
              onClick={limparFiltros}
            >
              Limpar filtros
            </button>
          )}
        </div>

        {carregando && (
          <div className="estado" role="status">
            <div className="carregamento"></div>
            <p>Carregando catálogo...</p>
          </div>
        )}

        {!carregando && mensagemErro && (
          <div className="estado estado-erro" role="alert">
            <span>!</span>
            <h3>Não foi possível carregar os jogos</h3>
            <p>{mensagemErro}</p>
            <button
              type="button"
              className="botao-tentar"
              onClick={carregarJogos}
            >
              Tentar novamente
            </button>
          </div>
        )}

        {!carregando && !mensagemErro && jogosFiltrados.length === 0 && (
          <div className="estado estado-vazio">
            <span className="vazio-icone">⌕</span>
            <h3>Nenhum jogo encontrado</h3>
            <p>
              {busca || idPlataforma
                ? 'Tente alterar os filtros da pesquisa.'
                : 'Ainda não existem jogos disponíveis no catálogo.'}
            </p>
            {(busca || idPlataforma) && (
              <button
                type="button"
                className="botao-tentar"
                onClick={limparFiltros}
              >
                Limpar filtros
              </button>
            )}
          </div>
        )}

        {!carregando && !mensagemErro && jogosFiltrados.length > 0 && (
          <>
            <div className="grade-jogos">
              {jogosDaPagina.map((jogo) => (
                <JogoCard
                  key={jogo.id}
                  jogo={jogo}
                  nomePlataforma={nomesPlataformas[String(jogo.idPlataforma)]}
                />
              ))}
            </div>

            {totalPaginas > 1 && (
              <nav className="paginacao" aria-label="Paginação do catálogo">
                <button
                  type="button"
                  disabled={paginaAtual === 1}
                  onClick={() =>
                    atualizarParametro('pagina', String(paginaAtual - 1))
                  }
                >
                  ← Anterior
                </button>

                <span>
                  Página <strong>{paginaAtual}</strong> de {totalPaginas}
                </span>

                <button
                  type="button"
                  disabled={paginaAtual === totalPaginas}
                  onClick={() =>
                    atualizarParametro('pagina', String(paginaAtual + 1))
                  }
                >
                  Próxima →
                </button>
              </nav>
            )}
          </>
        )}
      </section>
    </main>
  )
}

export default Catalogo
