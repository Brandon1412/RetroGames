import { useCallback, useEffect, useMemo, useState } from 'react'
import CarrinhoContext from './carrinhoContext'

// C03: o carrinho fica só no navegador. Ele não é token de sessão: guarda
// apenas jogo, quantidade e o preço mostrado na tela. O preço que vale é
// sempre o do banco, lido pela API na hora de finalizar.
const CHAVE = 'retrogames.carrinho'

export const QUANTIDADE_MINIMA = 1
export const QUANTIDADE_MAXIMA = 10

function limiteDoItem(item) {
  return Math.max(0, Math.min(QUANTIDADE_MAXIMA, item.estoque))
}

function itemValido(item) {
  return (
    item &&
    Number.isInteger(item.idJogo) &&
    Number.isInteger(item.quantidade) &&
    item.quantidade >= QUANTIDADE_MINIMA &&
    item.quantidade <= QUANTIDADE_MAXIMA &&
    typeof item.nome === 'string' &&
    Number.isFinite(item.preco) &&
    Number.isFinite(item.estoque)
  )
}

function lerCarrinho() {
  try {
    const texto = window.localStorage.getItem(CHAVE)
    const lista = texto ? JSON.parse(texto) : []

    return Array.isArray(lista) ? lista.filter(itemValido) : []
  } catch {
    // Armazenamento bloqueado ou conteúdo corrompido: começa vazio.
    return []
  }
}

function gravarCarrinho(itens) {
  try {
    window.localStorage.setItem(CHAVE, JSON.stringify(itens))
  } catch {
    // Sem armazenamento, o carrinho vale só enquanto a página estiver aberta.
  }
}

function CarrinhoProvider({ children }) {
  const [itens, setItens] = useState(lerCarrinho)

  // Mantém várias abas do navegador com o mesmo carrinho.
  useEffect(() => {
    function aoMudarOArmazenamento(evento) {
      if (evento.key === CHAVE) setItens(lerCarrinho())
    }

    window.addEventListener('storage', aoMudarOArmazenamento)

    return () => window.removeEventListener('storage', aoMudarOArmazenamento)
  }, [])

  const atualizar = useCallback((funcao) => {
    setItens((anteriores) => {
      const proximos = funcao(anteriores)
      gravarCarrinho(proximos)
      return proximos
    })
  }, [])

  // Devolve { ok, quantidade, limitado }: limitado = true quando o pedido
  // passou do máximo permitido (10 ou o estoque) e foi reduzido.
  const adicionar = useCallback(
    (jogo, quantidade = 1) => {
      const novo = {
        idJogo: jogo.id,
        nome: jogo.nome,
        preco: Number(jogo.preco),
        estoque: Number(jogo.estoque),
      }

      const limite = limiteDoItem(novo)

      if (limite < QUANTIDADE_MINIMA) {
        return { ok: false, quantidade: 0, limitado: false }
      }

      let resultado = { ok: true, quantidade: 0, limitado: false }

      atualizar((anteriores) => {
        const existente = anteriores.find((i) => i.idJogo === novo.idJogo)
        const desejada = (existente?.quantidade || 0) + quantidade
        const final = Math.min(limite, desejada)

        resultado = { ok: true, quantidade: final, limitado: final < desejada }

        if (existente) {
          return anteriores.map((i) =>
            i.idJogo === novo.idJogo ? { ...i, ...novo, quantidade: final } : i,
          )
        }

        return [...anteriores, { ...novo, quantidade: final }]
      })

      return resultado
    },
    [atualizar],
  )

  const alterarQuantidade = useCallback(
    (idJogo, quantidade) => {
      atualizar((anteriores) =>
        anteriores.map((item) => {
          if (item.idJogo !== idJogo) return item

          const maximo = Math.max(QUANTIDADE_MINIMA, limiteDoItem(item))
          const valida = Math.min(
            maximo,
            Math.max(QUANTIDADE_MINIMA, Number(quantidade) || QUANTIDADE_MINIMA),
          )

          return { ...item, quantidade: valida }
        }),
      )
    },
    [atualizar],
  )

  const remover = useCallback(
    (idJogo) => {
      atualizar((anteriores) => anteriores.filter((i) => i.idJogo !== idJogo))
    },
    [atualizar],
  )

  const limpar = useCallback(() => atualizar(() => []), [atualizar])

  // Atualiza preço, estoque e nome com o que a API informou agora.
  const atualizarDados = useCallback(
    (idJogo, dados) => {
      atualizar((anteriores) =>
        anteriores.map((item) => {
          if (item.idJogo !== idJogo) return item

          const atualizado = { ...item, ...dados }
          const maximo = limiteDoItem(atualizado)

          return {
            ...atualizado,
            quantidade: Math.max(
              QUANTIDADE_MINIMA,
              Math.min(atualizado.quantidade, Math.max(maximo, QUANTIDADE_MINIMA)),
            ),
          }
        }),
      )
    },
    [atualizar],
  )

  const valor = useMemo(
    () => ({
      itens,
      quantidadeTotal: itens.reduce((soma, i) => soma + i.quantidade, 0),
      total: itens.reduce((soma, i) => soma + i.quantidade * i.preco, 0),
      adicionar,
      alterarQuantidade,
      remover,
      limpar,
      atualizarDados,
    }),
    [itens, adicionar, alterarQuantidade, remover, limpar, atualizarDados],
  )

  return (
    <CarrinhoContext.Provider value={valor}>
      {children}
    </CarrinhoContext.Provider>
  )
}

export default CarrinhoProvider
