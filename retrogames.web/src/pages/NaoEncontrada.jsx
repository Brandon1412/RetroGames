
import { Link } from 'react-router-dom'

function NaoEncontrada() {
  return (
    <main className="catalogo estado">
      <h1>404</h1>
      <h2>Página não encontrada</h2>
      <p>Esse endereço não existe ou foi movido.</p>

      <Link to="/" className="botao-principal">
        Voltar ao catálogo
      </Link>
    </main>
  )
}

export default NaoEncontrada
