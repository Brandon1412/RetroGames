// Lê uma imagem escolhida pelo usuário e devolve um data URL (JPEG) reduzido,
// pequeno o bastante para ser guardado junto com os dados do jogo.

const TIPOS_ACEITOS = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
const TAMANHO_MAXIMO_ARQUIVO = 8 * 1024 * 1024 // 8 MB
const LIMITE_DATA_URL = 600_000 // caracteres (a API aceita até 900 mil)

function carregarImagem(arquivo) {
  return new Promise((resolve, reject) => {
    const endereco = URL.createObjectURL(arquivo)
    const imagem = new Image()

    imagem.onload = () => {
      URL.revokeObjectURL(endereco)
      resolve(imagem)
    }

    imagem.onerror = () => {
      URL.revokeObjectURL(endereco)
      reject(new Error('Não foi possível ler essa imagem. Tente outro arquivo.'))
    }

    imagem.src = endereco
  })
}

export async function prepararCapa(
  arquivo,
  { larguraMaxima = 480, alturaMaxima = 640 } = {},
) {
  if (!TIPOS_ACEITOS.includes(arquivo.type)) {
    throw new Error('Escolha uma imagem PNG, JPEG, WEBP ou GIF.')
  }

  if (arquivo.size > TAMANHO_MAXIMO_ARQUIVO) {
    throw new Error('A imagem é muito grande. Escolha um arquivo de até 8 MB.')
  }

  const imagem = await carregarImagem(arquivo)

  const escala = Math.min(
    1,
    larguraMaxima / imagem.naturalWidth,
    alturaMaxima / imagem.naturalHeight,
  )

  const largura = Math.max(1, Math.round(imagem.naturalWidth * escala))
  const altura = Math.max(1, Math.round(imagem.naturalHeight * escala))

  const canvas = document.createElement('canvas')
  canvas.width = largura
  canvas.height = altura

  const contexto = canvas.getContext('2d')
  // Fundo branco: PNG transparente não vira preto ao converter para JPEG.
  contexto.fillStyle = '#ffffff'
  contexto.fillRect(0, 0, largura, altura)
  contexto.drawImage(imagem, 0, 0, largura, altura)

  let qualidade = 0.85
  let resultado = canvas.toDataURL('image/jpeg', qualidade)

  while (resultado.length > LIMITE_DATA_URL && qualidade > 0.4) {
    qualidade -= 0.1
    resultado = canvas.toDataURL('image/jpeg', qualidade)
  }

  if (resultado.length > LIMITE_DATA_URL) {
    throw new Error('Não foi possível reduzir essa imagem. Escolha uma menor.')
  }

  return resultado
}
