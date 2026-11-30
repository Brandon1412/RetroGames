// Mensagem única para mostrar ao usuário. Quando a API devolve erros por
// campo (400, código 3), eles são juntados numa frase só.
export function obterMensagemErro(erro, mensagemPadrao) {
  if (!erro?.response) {
    return 'Não foi possível conectar ao servidor. Verifique se a API está funcionando.'
  }

  const dados = erro.response.data

  const porCampo = Object.values(obterErrosDosCampos(erro))

  if (porCampo.length > 0) {
    return porCampo.join(' ')
  }

  return (
    dados?.message ||
    dados?.mensagem ||
    mensagemPadrao ||
    'Ocorreu um erro inesperado. Tente novamente.'
  )
}

// 400 com código 3: devolve { campo: mensagem } para mostrar ao lado de cada
// campo. A API envia o nome do campo em PascalCase ("Email"); aqui vira
// camelCase ("email"), igual ao nome usado nos formulários.
// Nos demais casos devolve {}.
export function obterErrosDosCampos(erro) {
  const dados = erro?.response?.data

  if (dados?.responseCode !== 3 || !dados.errors) {
    return {}
  }

  const campos = {}

  for (const [nome, mensagens] of Object.entries(dados.errors)) {
    const chave = nome.charAt(0).toLowerCase() + nome.slice(1)
    campos[chave] = Array.isArray(mensagens) ? mensagens[0] : String(mensagens)
  }

  return campos
}

// Código de negócio da resposta (106, 110, 111...), quando houver.
export function obterCodigoErro(erro) {
  return erro?.response?.data?.responseCode ?? null
}
