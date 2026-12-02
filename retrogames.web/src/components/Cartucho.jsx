import { useMemo } from 'react'

// Gera um número pseudo-aleatório estável a partir de um texto,
// para que cada jogo tenha sempre o mesmo desenho no rótulo.
function criarGerador(texto) {
  let h = 2166136261
  for (let i = 0; i < texto.length; i += 1) {
    h ^= texto.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return () => {
    h += 0x6d2b79f5
    let t = h
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Sprite 8x8 simétrico (desenhado só a metade esquerda e espelhado).
function gerarSprite(semente) {
  const aleatorio = criarGerador(semente)
  const linhas = []

  for (let y = 0; y < 8; y += 1) {
    const metade = []
    for (let x = 0; x < 4; x += 1) {
      // O miolo é mais cheio que as bordas, para formar uma silhueta.
      const peso = x === 3 ? 0.72 : x === 2 ? 0.6 : 0.42
      metade.push(aleatorio() < peso)
    }
    linhas.push([...metade, ...[...metade].reverse()])
  }

  return linhas
}

function Sprite({ semente }) {
  const linhas = useMemo(() => gerarSprite(semente), [semente])

  return (
    <svg
      className="cartucho-sprite"
      viewBox="0 0 8 8"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {linhas.map((linha, y) =>
        linha.map((ligado, x) =>
          ligado ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" /> : null,
        ),
      )}
    </svg>
  )
}

/**
 * Cartucho de videogame desenhado em CSS.
 * - titulo / plataforma / ano: texto do rótulo
 * - cor: número de 0 a 5, escolhe a cor do rótulo (use o id da plataforma)
 * - semente: texto que define o desenho do rótulo (use o id do jogo)
 * - capa: imagem da capa; quando existe, aparece no rótulo no lugar do desenho
 */
function Cartucho({ titulo, plataforma, ano, cor = 0, semente, capa, className = '' }) {
  const indiceCor = Math.abs(Number(cor) || 0) % 6

  return (
    <div
      className={`cartucho ${className}`}
      style={{ '--rotulo': `var(--rotulo-${indiceCor})` }}
      aria-hidden="true"
    >
      <div className="cartucho-corpo">
        <span className="cartucho-sulcos" />

        <div className="cartucho-rotulo">
          <span className="cartucho-plataforma">{plataforma}</span>

          <div className="cartucho-arte">
            {capa ? (
              <img className="cartucho-capa" src={capa} alt="" loading="lazy" />
            ) : (
              <Sprite semente={String(semente ?? titulo)} />
            )}
          </div>

          <span className="cartucho-titulo">{titulo}</span>
        </div>

        {ano ? <span className="cartucho-ano">{ano}</span> : null}
      </div>
    </div>
  )
}

export default Cartucho
