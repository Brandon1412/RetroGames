import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import useAutenticacao from '../hooks/useAutenticacao'
import useCarrinho from '../hooks/useCarrinho'

function Layout() {
  const {
    usuario,
    carregando,
    estaAutenticado,
    ehAdministrador,
    sair,
  } = useAutenticacao()

  const { quantidadeTotal } = useCarrinho()

  const navigate = useNavigate()
  const location = useLocation()

  const [menuAberto, setMenuAberto] = useState(false)
  const [adminAberto, setAdminAberto] = useState(false)

  // Ao trocar de tela, os menus se fecham.
  useEffect(() => {
    setMenuAberto(false)
    setAdminAberto(false)
  }, [location.pathname])

  async function handleSair() {
    try {
      await sair()
      navigate('/')
    } catch (erro) {
      console.error('Erro ao encerrar sessão:', erro)
    }
  }

  // C02: o administrador não compra, então não vê o carrinho nem os pedidos.
  const mostrarCarrinho = !ehAdministrador
  const mostrarMeusPedidos = estaAutenticado && !ehAdministrador

  return (
    <div className="site">
      <a className="pular-conteudo" href="#conteudo">
        Pular para o conteúdo
      </a>

      <header className="cabecalho">
        <Link className="marca" to="/" aria-label="RetroGames - Início">
          <span className="marca-icone" aria-hidden="true">◆</span>
          <span>RETRO<span>GAMES</span></span>
        </Link>

        <button
          type="button"
          className="menu-botao"
          aria-expanded={menuAberto}
          aria-controls="menu-principal"
          onClick={() => setMenuAberto((aberto) => !aberto)}
        >
          <span aria-hidden="true">{menuAberto ? '×' : '☰'}</span>
          <span className="somente-leitor">
            {menuAberto ? 'Fechar menu' : 'Abrir menu'}
          </span>
          {!menuAberto && mostrarCarrinho && quantidadeTotal > 0 && (
            <span className="contador-carrinho" aria-hidden="true">
              {quantidadeTotal}
            </span>
          )}
        </button>

        <div
          id="menu-principal"
          className={`cabecalho-menu ${menuAberto ? 'aberto' : ''}`}
        >
          <nav className="navegacao" aria-label="Principal">
            <Link to="/#inicio">Início</Link>
            <Link to="/#catalogo">Catálogo</Link>

            {mostrarCarrinho && (
              <NavLink to="/carrinho" className="link-carrinho">
                Carrinho
                {quantidadeTotal > 0 && (
                  <span
                    className="contador-carrinho"
                    aria-label={`${quantidadeTotal} itens no carrinho`}
                  >
                    {quantidadeTotal}
                  </span>
                )}
              </NavLink>
            )}

            {mostrarMeusPedidos && (
              <NavLink to="/meus-pedidos">Meus pedidos</NavLink>
            )}

            {mostrarMeusPedidos && (
              <NavLink to="/atendimentos">Atendimento</NavLink>
            )}
            {estaAutenticado && ehAdministrador && (
              <div className="menu-admin">
                <button
                  type="button"
                  className="menu-admin-botao"
                  aria-expanded={adminAberto}
                  aria-controls="menu-admin-lista"
                  onClick={() => setAdminAberto((aberto) => !aberto)}
                >
                  Administração <span aria-hidden="true">▾</span>
                </button>

                <ul
                  id="menu-admin-lista"
                  className={`menu-admin-lista ${adminAberto ? 'aberto' : ''}`}
                >
                  <li><Link to="/admin/atendimentos">Atendimentos</Link></li>
                  <li><Link to="/admin/jogos">Jogos</Link></li>
                  <li><Link to="/admin/plataformas">Plataformas</Link></li>
                  <li><Link to="/admin/administradores">Administradores</Link></li>
                  <li><Link to="/admin/minha-senha">Minha senha</Link></li>
                </ul>
              </div>
            )}
          </nav>

          <div className="cabecalho-conta">
            {carregando && (
              <span className="conta-saudacao" role="status">
                Verificando sessão...
              </span>
            )}

            {!carregando && !estaAutenticado && (
              <>
                <Link to="/login" className="botao-secundario botao-pequeno">
                  Entrar
                </Link>
                <Link to="/cadastro" className="botao-principal botao-pequeno">
                  Cadastre-se
                </Link>
              </>
            )}

            {!carregando && estaAutenticado && (
              <>
                <span className="conta-saudacao">Olá, {usuario.nome}</span>
                <button
                  type="button"
                  className="botao-secundario botao-pequeno"
                  onClick={handleSair}
                >
                  Sair
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <div id="conteudo">
        <Outlet />
      </div>

      <footer className="rodape">
        <Link className="marca" to="/">
          <span className="marca-icone" aria-hidden="true">◆</span>
          <span>RETRO<span>GAMES</span></span>
        </Link>

        <p>© 2026 RetroGames. Todos os direitos reservados.</p>

        <span>FEITO PARA QUEM AMA VIDEOGAMES</span>
      </footer>
    </div>
  )
}

export default Layout

