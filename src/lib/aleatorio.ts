/**
 * Sorteio aleatório (Fisher–Yates).
 * Usa crypto.getRandomValues quando existe, para não haver padrões repetidos.
 */
function aleatorioAte(n: number): number {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const buf = new Uint32Array(1)
    // Rejeita valores no fim do intervalo para não enviesar o resultado.
    const limite = Math.floor(0x100000000 / n) * n
    do crypto.getRandomValues(buf)
    while (buf[0] >= limite)
    return buf[0] % n
  }
  return Math.floor(Math.random() * n)
}

/** Devolve uma cópia baralhada da lista (não altera a original). */
export function baralhar<T>(lista: readonly T[]): T[] {
  const r = [...lista]
  for (let i = r.length - 1; i > 0; i--) {
    const j = aleatorioAte(i + 1)
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}

/**
 * Baralha mas evita que a primeira posição seja `evitar`
 * (para a nova ronda não começar pela pergunta que acabou de sair).
 */
export function baralharEvitando<T>(lista: readonly T[], evitar?: T): T[] {
  const r = baralhar(lista)
  if (r.length > 1 && evitar !== undefined && r[0] === evitar) {
    const j = 1 + aleatorioAte(r.length - 1)
    ;[r[0], r[j]] = [r[j], r[0]]
  }
  return r
}

/** Gera um código legível (sem 0/O, 1/I/L) com `grupos` blocos de 5 caracteres. */
export function gerarCodigo(grupos = 4): string {
  const alfabeto = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  const blocos: string[] = []
  for (let g = 0; g < grupos; g++) {
    let s = ''
    for (let i = 0; i < 5; i++) s += alfabeto[aleatorioAte(alfabeto.length)]
    blocos.push(s)
  }
  return blocos.join('-')
}
