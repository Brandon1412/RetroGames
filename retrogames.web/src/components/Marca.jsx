import { Link } from 'react-router-dom'

// Ícone: um cartucho em pixel art.
export function IconeMarca() {
  return (
    <svg
      className="marca-icone"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path fill="#cfd0d6" d="M2 3h2V2h8v1h2v11H2z" />
      <path fill="#8f92a1" d="M2 13h12v1H2z" />
      <path fill="#12131c" d="M4 5h8v6H4z" />
      <path fill="#f0432f" d="M5 6h6v4H5z" />
      <path fill="#ffc933" d="M7 7h2v2H7z" />
      <path fill="#12131c" d="M5 12h6v2H5z" />
    </svg>
  )
}

function Marca() {
  return (
    <Link className="marca" to="/" aria-label="RetroGames - Início">
      <IconeMarca />
      <span className="marca-nome">
        Retro<span>Games</span>
      </span>
    </Link>
  )
}

export default Marca
