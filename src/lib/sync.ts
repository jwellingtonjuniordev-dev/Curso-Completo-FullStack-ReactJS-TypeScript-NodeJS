import { useSyncExternalStore } from 'react'
import { gerarCodigo } from './aleatorio'
import { aoAlterarLocalmente, aplicarRemoto, iguais, juntar, normalizar, obterProgresso, type Progresso } from './progresso'

/**
 * Sincronização do progresso entre dispositivos através do Supabase.
 *
 * - Cada aluno tem um "código de sincronização" secreto (ex.: K7QF2-9MZPA-…).
 *   Quem tiver o código lê e grava aquele progresso, por isso funciona como
 *   uma palavra-passe: não o partilhes.
 * - O site fala com duas funções SQL (supabase/migrations/001_fullstack_progresso_sync.sql)
 *   através da API REST do Supabase. A tabela em si não é acessível diretamente.
 * - Sincroniza ao abrir o site, ao voltar ao separador, a cada alteração
 *   (com 2 s de espera) e quando carregas em "Sincronizar agora".
 *
 * Configuração (Vercel → Settings → Environment Variables):
 *   VITE_SUPABASE_URL              https://<projeto>.supabase.co
 *   VITE_SUPABASE_PUBLISHABLE_KEY  sb_publishable_… (ou a chave "anon" antiga)
 * A chave publicável foi feita para estar no navegador; nunca usar a "secret"/"service_role".
 */

const URL_SUPABASE = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, '')
const CHAVE_API = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY) as
  | string
  | undefined

export const syncDisponivel = Boolean(URL_SUPABASE && CHAVE_API)

const CHAVE_CODIGO = 'sync-codigo'
const CHAVE_ULTIMA = 'sync-ultima'
const FORMATO_CODIGO = /^[A-Z0-9]{5}(-[A-Z0-9]{5}){3}$/

export type EstadoSync =
  | { fase: 'desligado' }
  | { fase: 'parado'; ultima: number | null }
  | { fase: 'a-sincronizar'; ultima: number | null }
  | { fase: 'erro'; mensagem: string; ultima: number | null }

let codigo: string | null = localStorage.getItem(CHAVE_CODIGO)
let estado: EstadoSync = inicial()
const ouvintes = new Set<() => void>()

function inicial(): EstadoSync {
  if (!syncDisponivel || !codigo) return { fase: 'desligado' }
  const u = Number(localStorage.getItem(CHAVE_ULTIMA)) || null
  return { fase: 'parado', ultima: u }
}

function mudar(e: EstadoSync) {
  estado = e
  ouvintes.forEach((f) => f())
}

export function useSync() {
  const e = useSyncExternalStore(
    (f) => {
      ouvintes.add(f)
      return () => ouvintes.delete(f)
    },
    () => estado,
  )
  return { estado: e, codigo }
}

export const normalizarCodigo = (s: string) =>
  s
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .replace(/(.{5})(?=.)/g, '$1-')

export const codigoValido = (s: string) => FORMATO_CODIGO.test(s)

// ---------------------------------------------------------------------
// Chamadas à API REST do Supabase (PostgREST /rpc)
// ---------------------------------------------------------------------

export async function rpc<T>(funcao: string, corpo: Record<string, unknown>): Promise<T> {
  const cabecalhos: Record<string, string> = {
    apikey: CHAVE_API!,
    'Content-Type': 'application/json',
  }
  // As chaves antigas (JWT "anon") também vão no Authorization; as novas sb_publishable_ não.
  if (CHAVE_API!.startsWith('eyJ')) cabecalhos.Authorization = `Bearer ${CHAVE_API}`

  const r = await fetch(`${URL_SUPABASE}/rest/v1/rpc/${funcao}`, {
    method: 'POST',
    headers: cabecalhos,
    body: JSON.stringify(corpo),
  })
  if (!r.ok) {
    const detalhe = await r.text().catch(() => '')
    throw new Error(`Servidor respondeu ${r.status}${detalhe ? `: ${detalhe.slice(0, 120)}` : ''}`)
  }
  const texto = await r.text()
  return (texto ? JSON.parse(texto) : null) as T
}

// ---------------------------------------------------------------------
// Sincronizar: lê o remoto, junta com o local e grava o resultado nos dois.
// ---------------------------------------------------------------------

let emCurso: Promise<void> | null = null
let repetir = false

export function sincronizar(): Promise<void> {
  if (!syncDisponivel || !codigo) return Promise.resolve()
  if (emCurso) {
    repetir = true
    return emCurso
  }
  emCurso = (async () => {
    const ultima = 'ultima' in estado ? estado.ultima : null
    mudar({ fase: 'a-sincronizar', ultima })
    try {
      do {
        repetir = false
        const remotoBruto = await rpc<unknown>('fullstack_obter_progresso', { p_codigo: codigo })
        const remoto: Progresso | null = remotoBruto ? normalizar(remotoBruto) : null
        const junto = remoto ? juntar(obterProgresso(), remoto) : obterProgresso()
        aplicarRemoto(junto)
        if (!remoto || !iguais(junto, remoto)) {
          await rpc('fullstack_guardar_progresso', { p_codigo: codigo, p_dados: junto })
        }
      } while (repetir)
      const agora = Date.now()
      localStorage.setItem(CHAVE_ULTIMA, String(agora))
      mudar({ fase: 'parado', ultima: agora })
    } catch (e) {
      const offline = typeof navigator !== 'undefined' && !navigator.onLine
      mudar({
        fase: 'erro',
        mensagem: offline ? 'Sem ligação à internet. Tento outra vez quando voltares a ter rede.' : String((e as Error).message ?? e),
        ultima,
      })
    } finally {
      emCurso = null
    }
  })()
  return emCurso
}

/** Cria um código novo para este dispositivo e envia o progresso atual. */
export function criarCodigo() {
  ligar(gerarCodigo())
}

/** Liga este dispositivo a um código já existente (o progresso dos dois é juntado). */
export function ligar(novo: string) {
  codigo = novo
  localStorage.setItem(CHAVE_CODIGO, novo)
  localStorage.removeItem(CHAVE_ULTIMA)
  mudar({ fase: 'parado', ultima: null })
  void sincronizar()
}

/** Deixa de sincronizar neste dispositivo (o progresso local fica). */
export function desligar() {
  codigo = null
  localStorage.removeItem(CHAVE_CODIGO)
  localStorage.removeItem(CHAVE_ULTIMA)
  mudar({ fase: 'desligado' })
}

// ---------------------------------------------------------------------
// Sincronização automática
// ---------------------------------------------------------------------

if (syncDisponivel) {
  // Abrir o site com …/#sync=CODIGO liga logo este dispositivo.
  const m = window.location.hash.match(/sync=([A-Za-z0-9-]+)/)
  if (m) {
    const c = normalizarCodigo(m[1])
    history.replaceState(null, '', window.location.pathname + window.location.search)
    if (codigoValido(c) && c !== codigo) ligar(c)
  }

  let espera: ReturnType<typeof setTimeout> | undefined
  aoAlterarLocalmente(() => {
    clearTimeout(espera)
    espera = setTimeout(() => void sincronizar(), 2000)
  })
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void sincronizar()
  })
  window.addEventListener('online', () => void sincronizar())
  void sincronizar()
}
