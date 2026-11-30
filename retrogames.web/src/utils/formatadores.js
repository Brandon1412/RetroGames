export function formatarPreco(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

// O servidor devolve a data em UTC; o navegador mostra no horário local.
export function formatarDataHora(dataIso) {
  const data = new Date(dataIso)

  if (Number.isNaN(data.getTime())) return ''

  return data.toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
}
