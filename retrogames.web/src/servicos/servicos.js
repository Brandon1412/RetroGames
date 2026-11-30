import api from './api'

function extrairDados(resposta) {
  return resposta.data.data
}

export const jogoApi = {
  listar: (filtros = {}) =>
    api.get('/Jogo', { params: filtros }).then(extrairDados),

  buscarPorId: (id) =>
    api.get(`/Jogo/${id}`).then(extrairDados),

  cadastrar: (dados) =>
    api.post('/Jogo', dados).then(extrairDados),

  atualizar: (id, dados) =>
    api.put(`/Jogo/${id}`, dados).then(extrairDados),

  excluir: (id) =>
    api.delete(`/Jogo/${id}`).then(extrairDados),
}

export const plataformaApi = {
  listar: () =>
    api.get('/Plataforma').then(extrairDados),

  buscarPorId: (id) =>
    api.get(`/Plataforma/${id}`).then(extrairDados),

  cadastrar: (dados) =>
    api.post('/Plataforma', dados).then(extrairDados),

  atualizar: (id, dados) =>
    api.put(`/Plataforma/${id}`, dados).then(extrairDados),

  excluir: (id) =>
    api.delete(`/Plataforma/${id}`).then(extrairDados),
}

export const generoApi = {
  listar: () =>
    api.get('/Genero').then(extrairDados),
}

export const condicaoJogoApi = {
  listar: () =>
    api.get('/CondicaoJogo').then(extrairDados),
}

export const administradorApi = {
  cadastrar: (dados) =>
    api.post('/Administradores', dados),
}

export const autenticacaoApi = {
  entrar: (dados) =>
    api.post('/Autenticacao/login', dados).then((resposta) => resposta.data.usuario),

  sair: () =>
    api.post('/Autenticacao/logout'),

  usuarioAtual: () =>
    api.get('/Autenticacao/eu').then((resposta) => resposta.data.usuario),

  alterarMinhaSenha: (dados) =>
    api.post('/Autenticacao/minha-senha', dados),

  // C01: cria o cliente e jÃ¡ inicia a sessÃ£o dele.
  cadastrar: (dados) =>
    api.post('/Autenticacao/cadastrar', dados).then(extrairDados),
}

export const pedidoApi = {
  // C04: o preÃ§o nÃ£o Ã© enviado; a API usa o preÃ§o do banco.
  finalizar: (itens) =>
    api.post('/Pedido', { itens }).then(extrairDados),

  // C05
  meus: () =>
    api.get('/Pedido/meus').then(extrairDados),
}


export const atendimentoApi = {
  meus: () =>
    api.get('/Atendimento/meus').then(extrairDados),

  listarTodos: () =>
    api.get('/Atendimento/admin').then(extrairDados),

  buscarPorId: (id) =>
    api.get(`/Atendimento/${id}`).then(extrairDados),

  criar: (dados) =>
    api.post('/Atendimento', dados).then(extrairDados),

  enviar: (id, mensagem) =>
    api.post(`/Atendimento/${id}/mensagens`, { mensagem }).then(extrairDados),

  encerrar: (id) =>
    api.patch(`/Atendimento/admin/${id}/encerrar`).then(extrairDados),
}
