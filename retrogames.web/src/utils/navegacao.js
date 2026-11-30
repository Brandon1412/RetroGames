// O destino vem da URL (?voltarPara=...). Só caminhos internos são aceitos,
// para o login não virar um redirecionamento para outro site.
export function destinoSeguro(destino) {
  if (
    typeof destino === 'string' &&
    destino.startsWith('/') &&
    !destino.startsWith('//') &&
    !destino.startsWith('/\\')
  ) {
    return destino
  }

  return '/'
}
