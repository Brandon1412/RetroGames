import { useEffect, useState } from 'react'
import { atendimentoApi } from '../servicos/servicos'

function dataHora(valor) {
  if (!valor) return ''
  return new Date(valor).toLocaleString('pt-BR')
}

export default function MeusAtendimentos() {
  const [lista, setLista] = useState([])
  const [selecionado, setSelecionado] = useState(null)
  const [assunto, setAssunto] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [novaMensagem, setNovaMensagem] = useState('')
  const [criando, setCriando] = useState(false)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function carregarLista() {
    setErro('')
    try {
      const dados = await atendimentoApi.meus()
      setLista(dados || [])
    } catch {
      setErro('Não foi possível carregar seus atendimentos.')
    } finally {
      setCarregando(false)
    }
  }

  async function abrirAtendimento(id) {
    setErro('')
    setCriando(false)
    try {
      const dados = await atendimentoApi.buscarPorId(id)
      setSelecionado(dados)
    } catch {
      setErro('Não foi possível abrir esta conversa.')
    }
  }

  useEffect(() => {
    carregarLista()
  }, [])

  async function criarAtendimento(evento) {
    evento.preventDefault()
    if (!assunto.trim() || !mensagem.trim()) {
      setErro('Informe o assunto e a primeira mensagem.')
      return
    }

    setEnviando(true)
    setErro('')
    try {
      const dados = await atendimentoApi.criar({
        assunto: assunto.trim(),
        mensagem: mensagem.trim(),
      })
      setAssunto('')
      setMensagem('')
      setCriando(false)
      await carregarLista()
      setSelecionado(dados)
    } catch (e) {
      setErro(e.response?.data?.message || 'Não foi possível criar o atendimento.')
    } finally {
      setEnviando(false)
    }
  }

  async function enviarMensagem(evento) {
    evento.preventDefault()
    if (!novaMensagem.trim() || !selecionado) return

    setEnviando(true)
    setErro('')
    try {
      const dados = await atendimentoApi.enviar(
        selecionado.id,
        novaMensagem.trim(),
      )
      setSelecionado(dados)
      setNovaMensagem('')
      await carregarLista()
    } catch (e) {
      setErro(e.response?.data?.message || 'Não foi possível enviar a mensagem.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="h2 mb-1">Meus atendimentos</h1>
          <p className="text-secondary mb-0">Converse com nossa equipe de atendimento.</p>
        </div>
        <button className="btn btn-primary" onClick={() => {
          setSelecionado(null)
          setCriando(true)
          setErro('')
        }}>
          Novo atendimento
        </button>
      </div>

      {erro && <div className="alert alert-danger" role="alert">{erro}</div>}

      {criando && (
        <form className="card card-body mb-4" onSubmit={criarAtendimento}>
          <h2 className="h5">Abrir atendimento</h2>
          <label className="form-label" htmlFor="assunto-atendimento">Assunto</label>
          <input
            id="assunto-atendimento"
            className="form-control mb-3"
            maxLength={150}
            value={assunto}
            onChange={(e) => setAssunto(e.target.value)}
            required
          />
          <label className="form-label" htmlFor="mensagem-inicial">Mensagem</label>
          <textarea
            id="mensagem-inicial"
            className="form-control mb-3"
            rows={4}
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
            required
          />
          <div className="d-flex gap-2">
            <button className="btn btn-primary" disabled={enviando}>
              {enviando ? 'Enviando...' : 'Criar atendimento'}
            </button>
            <button type="button" className="btn btn-outline-secondary"
              onClick={() => setCriando(false)}>Cancelar</button>
          </div>
        </form>
      )}

      <div className="row g-4">
        <section className="col-12 col-lg-4">
          <div className="card">
            <div className="card-header fw-semibold">Suas conversas</div>
            <div className="list-group list-group-flush">
              {carregando && <div className="p-3 text-secondary">Carregando...</div>}
              {!carregando && lista.length === 0 && (
                <div className="p-3 text-secondary">Você ainda não possui atendimentos.</div>
              )}
              {lista.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => abrirAtendimento(item.id)}
                  className={`list-group-item list-group-item-action ${selecionado?.id === item.id ? 'active' : ''}`}
                >
                  <div className="d-flex justify-content-between gap-2">
                    <strong>{item.assunto}</strong>
                    <span className="badge text-bg-secondary">{item.situacao}</span>
                  </div>
                  <small className={selecionado?.id === item.id ? '' : 'text-secondary'}>
                    {dataHora(item.dataAtualizacao)}
                  </small>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="col-12 col-lg-8">
          {!selecionado && !criando && (
            <div className="card card-body text-center py-5">
              <h2 className="h5">Selecione uma conversa</h2>
              <p className="text-secondary mb-0">Escolha um atendimento antigo ou abra um novo.</p>
            </div>
          )}

          {selecionado && (
            <div className="card">
              <div className="card-header d-flex justify-content-between align-items-center gap-2">
                <div>
                  <h2 className="h5 mb-1">{selecionado.assunto}</h2>
                  <span className="badge text-bg-secondary">{selecionado.situacao}</span>
                </div>
                <small className="text-secondary">Atendimento #{selecionado.id}</small>
              </div>
              <div className="card-body" style={{ minHeight: 280, maxHeight: 480, overflowY: 'auto' }}>
                {(selecionado.mensagens || []).map((item) => (
                  <div key={item.id} className={`mb-3 d-flex ${item.tipoRemetente === 'Cliente' ? 'justify-content-end' : 'justify-content-start'}`}>
                    <div className={`rounded p-3 ${item.tipoRemetente === 'Cliente' ? 'bg-primary text-white' : 'bg-light'}`} style={{ maxWidth: '85%' }}>
                      <div className="small fw-bold mb-1">
                        {item.tipoRemetente === 'Administrador' ? 'Administrador' : 'Você'}
                      </div>
                      <div style={{ whiteSpace: 'pre-wrap' }}>{item.mensagem}</div>
                      <div className="small mt-2 opacity-75">{dataHora(item.dataEnvio)}</div>
                    </div>
                  </div>
                ))}
              </div>
              <form className="card-footer" onSubmit={enviarMensagem}>
                {selecionado.situacao === 'Encerrado' && (
                  <div className="alert alert-info py-2">
                    Este atendimento está encerrado. Ao enviar uma mensagem, ele será reaberto.
                  </div>
                )}
                <div className="d-flex gap-2">
                  <textarea
                    className="form-control"
                    rows={2}
                    placeholder="Digite sua mensagem..."
                    value={novaMensagem}
                    onChange={(e) => setNovaMensagem(e.target.value)}
                    required
                  />
                  <button className="btn btn-primary align-self-end" disabled={enviando || !novaMensagem.trim()}>
                    Enviar
                  </button>
                </div>
              </form>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
