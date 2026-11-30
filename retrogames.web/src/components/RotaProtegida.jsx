import { Navigate, useLocation } from 'react-router-dom'
import useAutenticacao from '../hooks/useAutenticacao'

function RotaProtegida({ children, apenasAdministrador = false }) {
  const {
    carregando,
    estaAutenticado,
    ehAdministrador,
  } = useAutenticacao()

  const location = useLocation()

  if (carregando) {
    return (
      <div className="estado" role="status">
        <div className="carregamento"></div>
        <p>Verificando sessão...</p>
      </div>
    )
  }

  if (!estaAutenticado) {
    // Depois do login, o usuário volta para onde estava (?voltarPara=).
    const voltarPara = encodeURIComponent(location.pathname + location.search)

    return <Navigate to={`/login?voltarPara=${voltarPara}`} replace />
  }

  if (apenasAdministrador && !ehAdministrador) {
    return <Navigate to="/" replace />
  }

  return children
}

export default RotaProtegida