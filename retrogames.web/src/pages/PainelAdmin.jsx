import { Link } from 'react-router-dom'

const ATALHOS = [
  {
    para: '/admin/jogos',
    titulo: 'Jogos',
    texto: 'Cadastre jogos, ajuste preços e controle o estoque.',
    cor: 0,
  },
  {
    para: '/admin/plataformas',
    titulo: 'Plataformas',
    texto: 'Mantenha os consoles e sistemas disponíveis no catálogo.',
    cor: 1,
  },
  {
    para: '/admin/atendimentos',
    titulo: 'Atendimentos',
    texto: 'Responda às conversas abertas pelos clientes.',
    cor: 2,
  },
  {
    para: '/admin/administradores',
    titulo: 'Administradores',
    texto: 'Cadastre quem pode gerenciar a loja.',
    cor: 3,
  },
  {
    para: '/admin/minha-senha',
    titulo: 'Minha senha',
    texto: 'Troque a senha da sua conta de administrador.',
    cor: 4,
  },
]

function PainelAdmin() {
  return (
    <main className="painel-pagina">
      <h1>Painel administrativo</h1>
      <p>Escolha o que você quer gerenciar.</p>

      <div className="painel-grade">
        {ATALHOS.map((atalho) => (
          <Link
            key={atalho.para}
            to={atalho.para}
            className="painel-item"
            style={{ '--rotulo': `var(--rotulo-${atalho.cor})` }}
          >
            <strong>{atalho.titulo}</strong>
            <span>{atalho.texto}</span>
          </Link>
        ))}
      </div>
    </main>
  )
}

export default PainelAdmin
