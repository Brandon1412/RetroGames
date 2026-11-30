import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { pedidoApi } from '../servicos/servicos'
import { obterMensagemErro } from '../servicos/erros'
import { formatarDataHora, formatarPreco } from '../utils/formatadores'

function classeDaSituacao(situacao) {
  return `situacao situacao-${(situacao || '').toLowerCase()}`
}

function MeusPedidos() {
  const location = useLocation()
  const pedidoCriado = location.state?.pedidoCriado

  const [pedidos, setPedidos] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [mensagemErro, setMensagemErro] = useState('')

  const carregar = useCallback(async () => {
    try {
      setCarregando(true)
      setMensagemErro('')

      const dados = await pedidoApi.meus()
      setPedidos(dados || [])
    } catch (erro) {
      setMensagemErro(
        obterMensagemErro(erro, 'Não foi possível carregar os seus pedidos.'),
      )
    } finally {
      setCarregando(false)
    }
  }, [])

  useEffect(() => {
    carregar()
  }, [carregar])

  return (
    <main className="pagina-loja">
      <div className="pagina-loja-conteudo">
        <span className="secao-etiqueta">HISTÓRICO</span>
        <h1 className="pagina-titulo">Meus pedidos</h1>

        {pedidoCriado && (
          <div className="aviso aviso-sucesso" role="status">
            Compra realizada! O pedido #{pedidoCriado} foi registrado e está
            aguardando o pagamento.
          </div>
        )}

        {carregando && (
          <div className="estado" role="status">
            <div className="carregamento"></div>
            <p>CARREGANDO PEDIDOS...</p>
          </div>
        )}

        {!carregando && mensagemErro && (
          <div className="estado estado-erro" role="alert">
            <span aria-hidden="true">!</span>
            <h3>Não foi possível carregar os pedidos</h3>
            <p>{mensagemErro}</p>
            <button type="button" className="botao-tentar" onClick={carregar}>
              TENTAR NOVAMENTE
            </button>
          </div>
        )}

        {!carregando && !mensagemErro && pedidos.length === 0 && (
          <div className="estado estado-vazio">
            <span className="vazio-icone" aria-hidden="true">▣</span>
            <h3>Você ainda não fez nenhum pedido</h3>
            <p>Quando você comprar, os pedidos aparecem aqui.</p>
            <Link to="/" className="botao-principal">
              VER O CATÁLOGO
            </Link>
          </div>
        )}

        {!carregando && !mensagemErro && pedidos.length > 0 && (
          <ul className="pedidos-lista">
            {pedidos.map((pedido) => (
              <li key={pedido.id} className="pedido-card">
                <header className="pedido-topo">
                  <div>
                    <h2>Pedido #{pedido.id}</h2>
                    <time dateTime={pedido.dataPedido}>
                      {formatarDataHora(pedido.dataPedido)}
                    </time>
                  </div>

                  <span className={classeDaSituacao(pedido.situacao)}>
                    {pedido.situacao}
                  </span>
                </header>

                <div className="tabela-rolavel">
                  <table className="pedido-itens">
                    <caption className="somente-leitor">
                      Itens do pedido {pedido.id}
                    </caption>
                    <thead>
                      <tr>
                        <th scope="col">Jogo</th>
                        <th scope="col" className="numero">Qtd.</th>
                        <th scope="col" className="numero">Preço pago</th>
                        <th scope="col" className="numero">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pedido.itens.map((item) => (
                        <tr key={item.idJogo}>
                          <td>
                            <Link to={`/jogos/${item.idJogo}`}>{item.nomeJogo}</Link>
                          </td>
                          <td className="numero">{item.quantidade}</td>
                          <td className="numero">{formatarPreco(item.valorUnitario)}</td>
                          <td className="numero">{formatarPreco(item.subtotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <footer className="pedido-total">
                  <span>TOTAL</span>
                  <strong>{formatarPreco(pedido.valorTotal)}</strong>
                </footer>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}

export default MeusPedidos
