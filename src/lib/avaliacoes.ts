import { rpc, syncDisponivel } from './sync'
import { guardarCorrecao, marcarProvaEntregue, obterProgresso, type Correcao } from './progresso'

/**
 * Avaliações oficiais: as perguntas estão em data.ts, mas as soluções ficam só no
 * Supabase (supabase/migrations/002_fullstack_avaliacoes.sql). O site entrega as
 * respostas e o servidor corrige e devolve a correção. Só conta a primeira entrega
 * de cada avaliação: entregar outra vez devolve a mesma correção.
 */

export const correcaoDisponivel = syncDisponivel

export type ResultadoEntrega =
  | { ok: true; correcao: Correcao }
  | { ok: false; motivo: string }

function valida(x: unknown): x is Correcao {
  const c = x as Correcao | null
  return Boolean(c && Array.isArray(c.respostas) && Array.isArray(c.corretas) && typeof c.certas === 'number')
}

/** Marca como entregue neste dispositivo e pede a correção ao servidor. */
export async function entregar(id: string): Promise<ResultadoEntrega> {
  const p = obterProgresso().provas[id]
  if (!p || p.respostas.some((r) => r === null)) return { ok: false, motivo: 'Faltam respostas.' }
  marcarProvaEntregue(id)
  if (!correcaoDisponivel) {
    return { ok: false, motivo: 'A correção automática não está ativa neste site.' }
  }
  try {
    const c = await rpc<unknown>('fullstack_entregar_avaliacao', { p_prova: id, p_respostas: p.respostas })
    if (!valida(c)) return { ok: false, motivo: 'Resposta inesperada do servidor.' }
    guardarCorrecao(id, c)
    return { ok: true, correcao: c }
  } catch (e) {
    const msg = String((e as Error).message ?? e)
    if (!navigator.onLine) return { ok: false, motivo: 'Sem ligação à internet. As respostas ficaram guardadas.' }
    if (msg.includes('ainda não tem correção')) {
      return { ok: false, motivo: 'O professor ainda não registou a correção desta avaliação.' }
    }
    return { ok: false, motivo: msg }
  }
}

/** Texto para enviar ao professor na conversa do curso. */
export function textoParaProfessor(aula: string, tentativa: number, respostas: (number | null)[], c?: Correcao | null) {
  const letras = respostas.map((r, i) => `${i + 1}-${r === null ? '?' : 'ABCD'[r]}`).join(', ')
  const nota = c ? ` · ${c.certas}/${c.total} (${c.nota}%)` : ''
  return `Avaliação da Aula ${aula} (tentativa ${tentativa}): ${letras}${nota}`
}
