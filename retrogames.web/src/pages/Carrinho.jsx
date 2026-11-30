import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useCarrinho from '../hooks/useCarrinho'
import { QUANTIDADE_MAXIMA, QUANTIDADE_MINIMA } from '../contexts/CarrinhoProvider'
import { jogoApi, pedidoApi } from '../servicos/servicos'
import { obterCodigoErro, obterMensagemErro } from '../servicos/erros'
import { formatarPreco } from '../utils/formatadores'

const JOGO_INDISPONIVEL = 110
const ESTOQUE_INSUFICIENTE = 111

function Carrinho() {
  const {
    itens,
    total,
    quantidadeTotal,
    alterarQuantidade,
    remover,
    limpar,
    atualizarDados,
  } = useCarrinho()

  const navigate = useNavigate()

  // idJogo -> 'indisponivel' | 'esgotado'. Itens sem marca estão normais.
  const [problemas, setProblemas] = useState({})
  const [verificando, setVerificando] = useState(itens.length > 0)
  const [finalizando, setFinalizando] = useState(false)
  const [erro, setErro] = useState('')

  const idsNoCarrinho = useRef(itens.map((item) => item.idJogo))

  // Atualiza preço e estoque com o que a loja informa agora, para o cliente
  // não descobrir só no fim que um jogo acabou ou mudou de preço.
  const verificarItens = useCallback(async () => {
    const respostas = await Promise.allSettled(
      idsNoCarrinho.current.map((id) => jogoApi.buscarPorId(id)),
    )

    const novosProblemas = {}

    respostas.forEach((resposta, indice) => {
      const idJogo = idsNoCarrinho.current[indice]

      if (resposta.status === 'fulfilled') {
        const jogo = resposta.value

        atualizarDados(idJogo, {
          nome: jogo.nome,
          preco: Number(jogo.preco),
          estoque: Number(jogo.estoque),
        })

        if (!jogo.ativo) novosProblemas[idJogo] = 'indisponivel'
        else if (jogo.estoque < QUANTIDADE_MINIMA) novosProblemas[idJogo] = 'esgotado'
      } else if (resposta.reason?.response?.status === 404) {
        novosProblemas[idJogo] = 'indisponivel'
      }
    })

    setProblemas(novosProblemas)
    setVerificando(false)
  }, [atualizarDados])

  useEffect(() => {
    if (idsNoCarrinho.current.length > 0) {
      verificarItens()
    }
  }, [verificarItens])

  function removerItem(item) {
    remover(item.idJogo)
    idsNoCarrinho.current = idsNoCarrinho.current.filter((id) => id !== item.idJogo)
    setProblemas((atuais) => {
      const { [item.idJogo]: _removido, ...restantes } = atuais
      return restantes
    })
  }

  async function finalizarCompra() {
    setErro('')
    setFinalizando(true)

    try {
      const pedido = await pedidoApi.finalizar(
        itens.map(({ idJogo, quantidade }) => ({ idJogo, quantidade })),
      )

      limpar()
      navigate('/meus-pedidos', { state: { pedidoCriado: pedido.id } })
    } catch (e) {
      setErro(
        obterMensagemErro(e, 'Não foi possível finalizar a compra.'),
      )

      // Estoque ou disponibilidade mudaram: mostra a situação atual dos itens.
      const codigo = obterCodigoErro(e)

      if (codigo === ESTOQUE_INSUFICIENTE || codigo === JOGO_INDISPONIVEL) {
        setVerificando(true)
        verificarItens()
      }
    } finally {
      setFinalizando(false)
    }
  }

  if (itens.length === 0) {
    return (
      <main className="pagina-loja">
        <div className="pagina-loja-conteudo">
          <span className="secao-etiqueta">SEU CARRINHO</span>
          <h1 className="pagina-titulo">Carrinho</h1>

          <div className="estado estado-vazio" role="status">
            <span className="vazio-icone" aria-hidden="true">▣</span>
            <h3>Seu carrinho está vazio</h3>
            <p>Escolha um jogo no catálogo e clique em “Adicionar ao carrinho”.</p>
            <Link to="/" className="botao-principal">
              VER O CATÁLOGO
            </Link>
          </div>
        </div>
      </main>
    )
  }

  const temProblema = itens.some((item) => problemas[item.idJogo])

  return (
    <main className="pagina-loja">
      <div className="pagina-loja-conteudo">
        <span className="secao-etiqueta">SEU CARRINHO</span>
        <h1 className="pagina-titulo">Carrinho</h1>

        {erro && (
          <div className="aviso aviso-erro" role="alert">
            {erro}
          </div>
        )}

        {temProblema && (
          <div className="aviso aviso-atencao" role="alert">
            Alguns jogos não estão disponíveis. Remova-os para continuar.
          </div>
        )}

        <div className="carrinho-grade">
          <ul className="carrinho-lista" aria-label="Itens do carrinho">
            {itens.map((item) => {
              const problema = problemas[item.idJogo]
              const maximo = Math.min(QUANTIDADE_MAXIMA, Math.max(item.estoque, QUANTIDADE_MINIMA))

              return (
                <li
                  key={item.idJogo}
                  className={`carrinho-item ${problema ? 'carrinho-item-problema' : ''}`}
                >
                  <div className="carrinho-item-info">
                    <Link to={`/jogos/${item.idJogo}`} className="carrinho-item-nome">
                      {item.nome}
                    </Link>

                    <span className="carrinho-item-preco">
                      {formatarPreco(item.preco)} cada
                    </span>

                    {problema && (
                      <span className="carrinho-item-alerta">
                        {problema === 'esgotado' ? 'Esgotado' : 'Indisponível'}
                      </span>
                    )}
                  </div>

                  <div className="carrinho-item-acoes">
                    <div className="quantidade" role="group" aria-label={`Quantidade de ${item.nome}`}>
                      <button
                        type="button"
                        onClick={() => alterarQuantidade(item.idJogo, item.quantidade - 1)}
                        disabled={item.quantidade <= QUANTIDADE_MINIMA || Boolean(problema)}
                        aria-label={`Diminuir a quantidade de ${item.nome}`}
                      >
                        −
                      </button>

                      <output aria-live="polite">{item.quantidade}</output>

                      <button
                        type="button"
                        onClick={() => alterarQuantidade(item.idJogo, item.quantidade + 1)}
                        disabled={item.quantidade >= maximo || Boolean(problema)}
                        aria-label={`Aumentar a quantidade de ${item.nome}`}
                      >
                        +
                      </button>
                    </div>

                    <strong className="carrinho-item-subtotal">
                      {formatarPreco(item.quantidade * item.preco)}
                    </strong>

                    <button
                      type="button"
                      className="botao-remover"
                      onClick={() => removerItem(item)}
                    >
                      Remover
                    </button>
                  </div>

                  {!problema && item.quantidade >= maximo && (
                    <p className="carrinho-item-ajuda">
                      {item.estoque < QUANTIDADE_MAXIMA
                        ? `Só temos ${item.estoque} em estoque.`
                        : `Máximo de ${QUANTIDADE_MAXIMA} unidades por jogo.`}
                    </p>
                  )}
                </li>
              )
            })}
          </ul>

          <aside className="resumo-pedido" aria-label="Resumo do pedido">
            <h2>Resumo do pedido</h2>

            <dl>
              <div>
                <dt>Itens</dt>
                <dd>{quantidadeTotal}</dd>
              </div>
              <div className="resumo-total">
                <dt>Total</dt>
                <dd>{formatarPreco(total)}</dd>
              </div>
            </dl>

            <button
              type="button"
              className="botao-principal botao-bloco"
              onClick={finalizarCompra}
              disabled={finalizando || verificando || temProblema}
            >
              {finalizando
                ? 'FINALIZANDO...'
                : verificando
                  ? 'CONFERINDO ESTOQUE...'
                  : 'FINALIZAR COMPRA'}
            </button>

            <Link to="/" className="botao-secundario botao-bloco">
              CONTINUAR COMPRANDO
            </Link>

            <p className="resumo-nota">
              O preço final é confirmado pela loja no momento da compra.
            </p>
          </aside>
        </div>
      </div>
    </main>
  )
}

export default Carrinho
