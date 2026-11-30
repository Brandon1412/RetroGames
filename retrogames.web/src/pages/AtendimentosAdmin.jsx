import { useEffect, useState } from 'react'
import { atendimentoApi } from '../servicos/servicos'

function dataHora(valor) {
  if (!valor) return ''
  return new Date(valor).toLocaleString('pt-BR')
}

export default function AtendimentosAdmin() {
  const [lista, setLista] = useState([])
  const [selecionado, setSelecionado] = useState(null)
  const [mensagem, setMensagem] = useState('')
  const [filtro, setFiltro] = useState('Todos')
  const [carregando, setCarregando] = useState(true)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')

  async function carregarLista() {
    setErro('')
    try {
      const dados = await atendimentoApi.listarTodos()
      setLista(dados || [])
    } catch {
      setErro('Não foi possível carregar a lista de atendimentos.')
    } finally {
      setCarregando(false)
    }
  }

  async function abrir(id) {
    setErro('')
    try {
      setSelecionado(await atendimentoApi.buscarPorId(id))
    } catch {
      setErro('Não foi possível abrir este atendimento.')
    }
  }

  useEffect(() => {
    carregarLista()
  }, [])

  async function enviar(evento) {
    evento.preventDefault()
    if (!mensagem.trim() || !selecionado) return
    setEnviando(true)
    setErro('')
    try {
      const dados = await atendimentoApi.enviar(selecionado.id, mensagem.trim())
      setSelecionado(dados)
      setMensagem('')
      await carregarLista()
    } catch (e) {
      setErro(e.response?.data?.message || 'Não foi possível enviar a resposta.')
    } finally {
      setEnviando(false)
    }
  }

  async function encerrar() {
    if (!selecionado || !window.confirm('Deseja encerrar este atendimento?')) return
    setEnviando(true)
    setErro('')
    try {
      await atendimentoApi.encerrar(selecionado.id)
      await abrir(selecionado.id)
      await carregarLista()
    } catch (e) {
      setErro(e.response?.data?.message || 'Não foi possível encerrar o atendimento.')
    } finally {
      setEnviando(false)
    }
  }

  const filtrados = lista.filter((item) =>
    filtro === 'Todos' || item.situacao === filtro
  )

  return (
    <main className="container py-4">
      <div className="mb-4">
        <h1 className="h2 mb-1">Atendimentos</h1>
        <p className="text-secondary mb-0">Caixa de entrada de conversas dos clientes.</p>
      </div>

      {erro && <div className="alert alert-danger">{erro}</div>}

      <div className="row g-4">
        <section className="col-12 col-lg-4">
          <div className="card">
            <div className="card-header">
              <div className="d-flex justify-content-between align-items-center gap-2">
                <strong>Conversas ({filtrados.length})</strong>
                <select className="form-select form-select-sm" style={{ maxWidth: 135 }}
                  value={filtro} onChange={(e) => setFiltro(e.target.value)}>
                  <option>Todos</option>
                  <option>Aberto</option>
                  <option>Encerrado</option>
                </select>
              </div>
            </div>
            <div className="list-group list-group-flush">
              {carregando && <div className="p-3 text-secondary">Carregando...</div>}
              {!carregando && filtrados.length === 0 && (
                <div className="p-3 text-secondary">Nenhum atendimento encontrado.</div>
              )}
              {filtrados.map((item) => (
                <button key={item.id} type="button"
                  onClick={() => abrir(item.id)}
                  className={`list-group-item list-group-item-action ${selecionado?.id === item.id ? 'active' : ''}`}>
                  <div className="d-flex justify-content-between gap-2">
                    <strong>{item.nomeCliente || 'Cliente'}</strong>
                    <span className="badge text-bg-secondary">{item.situacao}</span>
                  </div>
                  <div>{item.assunto}</div>
                  <small className={selecionado?.id === item.id ? '' : 'text-secondary'}>
                    {dataHora(item.dataAtualizacao)}
                  </small>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="col-12 col-lg-8">
          {!selecionado && (
            <div className="card card-body text-center py-5">
              <h2 className="h5">Selecione um atendimento</h2>
              <p className="text-secondary mb-0">As mensagens da conversa aparecerão aqui.</p>
            </div>
          )}

          {selecionado && (
            <div className="card">
              <div className="card-header d-flex justify-content-between align-items-center gap-2">
                <div>
                  <h2 className="h5 mb-1">{selecionado.nomeCliente} — {selecionado.assunto}</h2>
                  <small className="text-secondary">{selecionado.emailCliente}</small>
                  <div><span className="badge text-bg-secondary mt-1">{selecionado.situacao}</span></div>
                </div>
                {selecionado.situacao !== 'Encerrado' && (
                  <button className="btn btn-outline-danger btn-sm"
                    onClick={encerrar} disabled={enviando}>Encerrar</button>
                )}
              </div>
              <div className="card-body" style={{ minHeight: 280, maxHeight: 480, overflowY: 'auto' }}>
                {(selecionado.mensagens || []).map((item) => (
                  <div key={item.id} className={`mb-3 d-flex ${item.tipoRemetente === 'Administrador' ? 'justify-content-end' : 'justify-content-start'}`}>
                    <div className={`rounded p-3 ${item.tipoRemetente === 'Administrador' ? 'bg-primary text-white' : 'bg-light'}`} style={{ maxWidth: '85%' }}>
                      <div className="small fw-bold mb-1">
                        {item.tipoRemetente === 'Administrador' ? 'Administrador' : selecionado.nomeCliente}
                      </div>
                      <div style={{ whiteSpace: 'pre-wrap' }}>{item.mensagem}</div>
                      <div className="small mt-2 opacity-75">{dataHora(item.dataEnvio)}</div>
                    </div>
                  </div>
                ))}
              </div>
              <form className="card-footer" onSubmit={enviar}>
                {selecionado.situacao === 'Encerrado' ? (
                  <div className="text-secondary">Este atendimento está encerrado. O cliente poderá reabri-lo ao enviar uma nova mensagem.</div>
                ) : (
                  <div className="d-flex gap-2">
                    <textarea className="form-control" rows={2}
                      placeholder="Digite sua resposta..."
                      value={mensagem} onChange={(e) => setMensagem(e.target.value)} required />
                    <button className="btn btn-primary align-self-end"
                      disabled={enviando || !mensagem.trim()}>Responder</button>
                  </div>
                )}
              </form>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
