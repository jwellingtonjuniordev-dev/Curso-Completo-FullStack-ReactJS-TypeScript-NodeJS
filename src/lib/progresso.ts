import { useSyncExternalStore } from 'react'

/**
 * Progresso do aluno guardado no dispositivo (localStorage) e preparado
 * para ser sincronizado entre dispositivos (ver sync.ts).
 *
 * Cada entrada tem o instante `t` (ms) em que foi alterada. Ao juntar o
 * progresso de dois dispositivos, ganha a alteração mais recente de cada
 * entrada ("last write wins" por entrada), por isso nada se perde quando
 * estudas em dois sítios diferentes.
 */

export type Marca = 'sei' | 'rever'

export interface EstadoCartao {
  /** null = marca removida (ao repor o progresso). */
  v: Marca | null
  t: number
}

export interface EstadoExercicio {
  certas: number
  erradas: number
  /** Se a última resposta foi certa. As erradas entram na Revisão. */
  ultimaCerta: boolean
  t: number
}

export interface TentativaTreino {
  id: string
  /** Módulo escolhido, ou 'todos'. */
  modulo: number | 'todos'
  certas: number
  total: number
  t: number
}

/** Correção de uma avaliação oficial, devolvida pelo Supabase depois da entrega. */
export interface Correcao {
  /** Respostas registadas no servidor (as da primeira entrega). */
  respostas: number[]
  corretas: number[]
  explicacoes: { porque: string; outras: string; rever: string }[]
  certas: number
  total: number
  nota: number
  entregue_em: string
}

/** Respostas a uma avaliação oficial (rascunho, entregue e, depois, corrigida). */
export interface EstadoProva {
  respostas: (number | null)[]
  entregue: boolean
  correcao: Correcao | null
  t: number
}

export interface Progresso {
  versao: 1
  cartoes: Record<string, EstadoCartao>
  exercicios: Record<string, EstadoExercicio>
  treinos: Record<string, TentativaTreino>
  provas: Record<string, EstadoProva>
}

const CHAVE = 'progresso-v1'
const CHAVE_ANTIGA_CARTOES = 'cartoes-progresso'

export { normalizar }

export const vazio = (): Progresso => ({ versao: 1, cartoes: {}, exercicios: {}, treinos: {}, provas: {} })

function normalizar(x: unknown): Progresso {
  const p = vazio()
  if (!x || typeof x !== 'object') return p
  const o = x as Partial<Progresso>
  if (o.cartoes && typeof o.cartoes === 'object') p.cartoes = o.cartoes
  if (o.exercicios && typeof o.exercicios === 'object') p.exercicios = o.exercicios
  if (o.treinos && typeof o.treinos === 'object') p.treinos = o.treinos
  if (o.provas && typeof o.provas === 'object') p.provas = o.provas
  return p
}

function carregar(): Progresso {
  try {
    const guardado = localStorage.getItem(CHAVE)
    if (guardado) return normalizar(JSON.parse(guardado))

    // Migra as marcas dos cartões da versão anterior do site.
    const p = vazio()
    const antigo = JSON.parse(localStorage.getItem(CHAVE_ANTIGA_CARTOES) ?? '{}') as Record<string, Marca>
    for (const [id, v] of Object.entries(antigo)) p.cartoes[id] = { v, t: 1 }
    return p
  } catch {
    return vazio()
  }
}

/** Junta dois progressos: em cada entrada fica a versão mais recente. */
export function juntar(a: Progresso, b: Progresso): Progresso {
  const porEntrada = <T extends { t: number }>(x: Record<string, T>, y: Record<string, T>) => {
    const r: Record<string, T> = { ...x }
    for (const [k, v] of Object.entries(y)) if (!r[k] || v.t > r[k].t) r[k] = v
    return r
  }
  return {
    versao: 1,
    cartoes: porEntrada(a.cartoes, b.cartoes),
    exercicios: porEntrada(a.exercicios, b.exercicios),
    treinos: porEntrada(a.treinos, b.treinos),
    provas: juntarProvas(a.provas, b.provas),
  }
}

/**
 * Nas avaliações oficiais, uma entrega (e a correção) ganha sempre a um rascunho,
 * mesmo que o rascunho seja mais recente: depois de entregar, as respostas não mudam.
 */
function juntarProvas(x: Record<string, EstadoProva>, y: Record<string, EstadoProva>) {
  const peso = (p: EstadoProva) => (p.correcao ? 2 : p.entregue ? 1 : 0)
  const r: Record<string, EstadoProva> = { ...x }
  for (const [k, v] of Object.entries(y)) {
    const a = r[k]
    if (!a || peso(v) > peso(a) || (peso(v) === peso(a) && v.t > a.t)) r[k] = v
  }
  return r
}

/** JSON com as chaves ordenadas (a base de dados pode mudar a ordem das chaves). */
function estavel(x: unknown): string {
  if (Array.isArray(x)) return `[${x.map(estavel).join(',')}]`
  if (x && typeof x === 'object') {
    const o = x as Record<string, unknown>
    return `{${Object.keys(o)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${estavel(o[k])}`)
      .join(',')}}`
  }
  return JSON.stringify(x)
}

export const iguais = (a: Progresso, b: Progresso) => estavel(a) === estavel(b)

// ---------------------------------------------------------------------
// Loja simples com subscrição (useSyncExternalStore)
// ---------------------------------------------------------------------

let atual: Progresso = carregar()
const ouvintes = new Set<() => void>()
const ouvintesAlteracao = new Set<() => void>()

function definir(novo: Progresso, { local }: { local: boolean }) {
  atual = novo
  localStorage.setItem(CHAVE, JSON.stringify(atual))
  ouvintes.forEach((f) => f())
  if (local) ouvintesAlteracao.forEach((f) => f())
}

export const obterProgresso = () => atual

/** Substitui o progresso pelo resultado da sincronização (não volta a disparar envio). */
export function aplicarRemoto(p: Progresso) {
  if (!iguais(p, atual)) definir(p, { local: false })
}

/** Avisa quando o aluno muda alguma coisa neste dispositivo. */
export function aoAlterarLocalmente(f: () => void) {
  ouvintesAlteracao.add(f)
  return () => ouvintesAlteracao.delete(f)
}

function subscrever(f: () => void) {
  ouvintes.add(f)
  return () => ouvintes.delete(f)
}

export function useProgresso(): Progresso {
  return useSyncExternalStore(subscrever, obterProgresso)
}

// Outro separador do mesmo navegador alterou o progresso.
window.addEventListener('storage', (e) => {
  if (e.key === CHAVE && e.newValue) {
    try {
      atual = normalizar(JSON.parse(e.newValue))
      ouvintes.forEach((f) => f())
    } catch {
      /* ignora */
    }
  }
})

// ---------------------------------------------------------------------
// Ações
// ---------------------------------------------------------------------

export function marcarCartao(id: string, v: Marca) {
  definir({ ...atual, cartoes: { ...atual.cartoes, [id]: { v, t: Date.now() } } }, { local: true })
}

export function reporCartoes() {
  const t = Date.now()
  const cartoes: Record<string, EstadoCartao> = {}
  for (const id of Object.keys(atual.cartoes)) cartoes[id] = { v: null, t }
  definir({ ...atual, cartoes }, { local: true })
}

export function registarResposta(id: string, certa: boolean) {
  const ant = atual.exercicios[id] ?? { certas: 0, erradas: 0, ultimaCerta: false, t: 0 }
  const novo: EstadoExercicio = {
    certas: ant.certas + (certa ? 1 : 0),
    erradas: ant.erradas + (certa ? 0 : 1),
    ultimaCerta: certa,
    t: Date.now(),
  }
  definir({ ...atual, exercicios: { ...atual.exercicios, [id]: novo } }, { local: true })
}

export function registarTreino(tentativa: Omit<TentativaTreino, 'id' | 't'>) {
  const t = Date.now()
  const id = `${t}-${Math.random().toString(36).slice(2, 8)}`
  definir({ ...atual, treinos: { ...atual.treinos, [id]: { ...tentativa, id, t } } }, { local: true })
}

export function guardarRespostaProva(id: string, total: number, pergunta: number, opcao: number) {
  const ant = atual.provas[id]
  if (ant?.entregue) return
  const respostas = ant?.respostas.length === total ? [...ant.respostas] : Array<number | null>(total).fill(null)
  respostas[pergunta] = opcao
  definir(
    { ...atual, provas: { ...atual.provas, [id]: { respostas, entregue: false, correcao: null, t: Date.now() } } },
    { local: true },
  )
}

export function marcarProvaEntregue(id: string) {
  const ant = atual.provas[id]
  if (!ant || ant.entregue) return
  definir({ ...atual, provas: { ...atual.provas, [id]: { ...ant, entregue: true, t: Date.now() } } }, { local: true })
}

export function guardarCorrecao(id: string, correcao: Correcao) {
  const p: EstadoProva = { respostas: correcao.respostas, entregue: true, correcao, t: Date.now() }
  definir(
    { ...atual, provas: { ...atual.provas, [id]: p } },
    { local: true },
  )
}
