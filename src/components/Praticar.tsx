import { useState } from 'react'
import { modulos, OBJETIVO, type Exercicio, type Modulo } from '../data'
import { baralhar, baralharEvitando } from '../lib/aleatorio'
import { obterProgresso, registarResposta, registarTreino, useProgresso } from '../lib/progresso'
import FiltroModulo from './FiltroModulo'

const LETRAS = ['A', 'B', 'C', 'D']
const PERGUNTAS_AVALIACAO = 5

type Modo = 'exercicios' | 'revisao' | 'avaliacao'
type Filtro = number | 'todos'

interface Item {
  id: string
  modulo: Modulo
  ex: Exercicio
  /** Ordem em que as opções aparecem: ordem[posição] = índice original. */
  ordem: number[]
}

const todos = (): Omit<Item, 'ordem'>[] =>
  modulos.flatMap((m) => m.exercicios.map((ex, i) => ({ id: `${m.id}-${i}`, modulo: m, ex })))

/** Cada pergunta sai com as opções também baralhadas. */
const comOrdem = (xs: Omit<Item, 'ordem'>[]): Item[] => xs.map((x) => ({ ...x, ordem: baralhar([0, 1, 2, 3]) }))

const doFiltro = (f: Filtro) => todos().filter((x) => f === 'todos' || x.modulo.id === f)

function paraRevisao(f: Filtro) {
  const p = obterProgresso().exercicios
  return doFiltro(f).filter((x) => p[x.id] && !p[x.id].ultimaCerta)
}

/**
 * 5 perguntas sorteadas. Com um módulo escolhido, entram primeiro as desse
 * módulo e completa-se com as dos módulos mais próximos (anteriores primeiro).
 */
function sortearAvaliacao(f: Filtro): Item[] {
  if (f === 'todos') return comOrdem(baralhar(todos()).slice(0, PERGUNTAS_AVALIACAO))
  const porDistancia = [...modulos].sort(
    (a, b) => Math.abs(a.id - f) - Math.abs(b.id - f) || a.id - b.id,
  )
  const escolhidas: Omit<Item, 'ordem'>[] = []
  for (const m of porDistancia) {
    const doModulo = baralhar(doFiltro(m.id))
    escolhidas.push(...doModulo.slice(0, PERGUNTAS_AVALIACAO - escolhidas.length))
    if (escolhidas.length === PERGUNTAS_AVALIACAO) break
  }
  return comOrdem(baralhar(escolhidas))
}

// ---------------------------------------------------------------------

export default function Praticar() {
  const [modo, setModo] = useState<Modo>('exercicios')
  const [filtro, setFiltro] = useState<Filtro>(1)
  const [sessao, setSessao] = useState(0) // muda para recomeçar (novo sorteio)

  const chave = `${modo}-${filtro}-${sessao}`
  const novo = () => setSessao((s) => s + 1)

  return (
    <div className="pilha">
      <div className="segmentos" role="tablist" aria-label="Tipo de prática">
        {(
          [
            ['exercicios', '✍️ Exercícios'],
            ['revisao', '🔁 Revisão'],
            ['avaliacao', '📝 Avaliação'],
          ] as const
        ).map(([id, rotulo]) => (
          <button
            key={id}
            role="tab"
            aria-selected={modo === id}
            className={modo === id ? 'ativo' : ''}
            onClick={() => setModo(id)}
          >
            {rotulo}
          </button>
        ))}
      </div>
      <FiltroModulo valor={filtro} onChange={setFiltro} permitirTodos />

      {modo === 'exercicios' && <Sessao key={chave} itens={comOrdem(baralhar(doFiltro(filtro)))} onNova={novo} />}
      {modo === 'revisao' && <Revisao key={chave} filtro={filtro} onNova={novo} />}
      {modo === 'avaliacao' && <AvaliacaoTreino key={chave} filtro={filtro} onNova={novo} />}

      <p className="suave centro">
        As perguntas e as opções são sorteadas de cada vez. Esta é uma avaliação de treino; as avaliações oficiais das
        aulas estão no separador <a href="#avaliacoes">Avaliações</a>.
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------
// Exercícios e Revisão: uma pergunta de cada vez, com dicas e correção.
// ---------------------------------------------------------------------

function Sessao({ itens: iniciais, onNova, vazio }: { itens: Item[]; onNova: () => void; vazio?: string }) {
  const [itens, setItens] = useState(iniciais)
  const [indice, setIndice] = useState(0)
  const [escolha, setEscolha] = useState<number | null>(null)
  const [dicas, setDicas] = useState(0)
  const [verificado, setVerificado] = useState(false)
  const [certas, setCertas] = useState(0)

  if (itens.length === 0) {
    return (
      <section className="cartao centro">
        <p>{vazio ?? 'Não há exercícios para este filtro.'}</p>
      </section>
    )
  }

  if (indice >= itens.length) {
    const pct = Math.round((certas / itens.length) * 100)
    return (
      <section className="cartao centro">
        <p className="grande">
          {certas}/{itens.length} — {pct}%
        </p>
        <p>Ronda concluída. A próxima ronda volta a sortear a ordem das perguntas e das opções.</p>
        <div className="controlos">
          <button
            className="primario"
            onClick={() => {
              setItens(comOrdem(baralharEvitando(itens, itens.at(-1))))
              setIndice(0)
              setCertas(0)
            }}
          >
            🔀 Nova ronda
          </button>
          <button onClick={onNova}>Recomeçar</button>
        </div>
      </section>
    )
  }

  const { ex, modulo, ordem, id } = itens[indice]
  const certaPos = ordem.indexOf(ex.correta)

  function verificar() {
    const ok = escolha === certaPos
    registarResposta(id, ok)
    if (ok) setCertas((c) => c + 1)
    setVerificado(true)
  }
  function seguinte() {
    setIndice((i) => i + 1)
    setEscolha(null)
    setDicas(0)
    setVerificado(false)
  }

  return (
    <section className="cartao">
      <p className="etiqueta">
        {modulo.icone} Módulo {modulo.id} · Pergunta {indice + 1} de {itens.length}
      </p>
      <h2 className="pergunta">{ex.pergunta}</h2>
      <div className="opcoes">
        {ordem.map((orig, pos) => {
          let cls = 'opcao'
          if (escolha === pos) cls += ' escolhida'
          if (verificado && pos === certaPos) cls += ' certa'
          if (verificado && escolha === pos && pos !== certaPos) cls += ' errada'
          return (
            <button key={orig} className={cls} disabled={verificado} onClick={() => setEscolha(pos)}>
              <span className="letra">{LETRAS[pos]}</span> {ex.opcoes[orig]}
            </button>
          )
        })}
      </div>

      {dicas > 0 && (
        <ul className="dicas">
          {ex.dicas.slice(0, dicas).map((d, i) => (
            <li key={i}>
              💡 Dica {i + 1}: {d}
            </li>
          ))}
        </ul>
      )}

      {verificado && (
        <p className={escolha === certaPos ? 'feedback ok' : 'feedback mau'}>
          {escolha === certaPos ? '✅ Certo! ' : `❌ A correta é ${LETRAS[certaPos]}. `}
          {ex.explicacao}
        </p>
      )}

      <div className="controlos">
        {!verificado && dicas < ex.dicas.length && (
          <button onClick={() => setDicas((d) => d + 1)}>💡 Pedir dica</button>
        )}
        {!verificado ? (
          <button className="primario" disabled={escolha === null} onClick={verificar}>
            Verificar
          </button>
        ) : (
          <button className="primario" onClick={seguinte}>
            Seguinte ▶
          </button>
        )}
      </div>
    </section>
  )
}

function Revisao({ filtro, onNova }: { filtro: Filtro; onNova: () => void }) {
  // Lista fixada no início da sessão: acertar uma pergunta não a faz desaparecer a meio.
  const [itens] = useState(() => comOrdem(baralhar(paraRevisao(filtro))))
  return (
    <>
      <p className="suave centro">
        {itens.length > 0
          ? `${itens.length} pergunta${itens.length > 1 ? 's' : ''} que erraste da última vez, por ordem aleatória.`
          : ''}
      </p>
      <Sessao
        itens={itens}
        onNova={onNova}
        vazio="🎉 Nada para rever neste filtro. As perguntas que errares nos exercícios ou nas avaliações aparecem aqui."
      />
    </>
  )
}

// ---------------------------------------------------------------------
// Avaliação de treino: 5 perguntas sorteadas, sem dicas, correção no fim.
// ---------------------------------------------------------------------

function AvaliacaoTreino({ filtro, onNova }: { filtro: Filtro; onNova: () => void }) {
  const [itens] = useState(() => sortearAvaliacao(filtro))
  const [respostas, setRespostas] = useState<(number | null)[]>(() => itens.map(() => null))
  const [indice, setIndice] = useState(0)
  const [entregue, setEntregue] = useState(false)
  const progresso = useProgresso()

  const historico = Object.values(progresso.treinos)
    .filter((t) => t.modulo === filtro)
    .sort((a, b) => b.t - a.t)
    .slice(0, 5)

  const certaPos = (it: Item) => it.ordem.indexOf(it.ex.correta)
  const certas = itens.filter((it, i) => respostas[i] === certaPos(it)).length
  const pct = Math.round((certas / itens.length) * 100)

  function entregar() {
    itens.forEach((it, i) => registarResposta(it.id, respostas[i] === certaPos(it)))
    registarTreino({ modulo: filtro, certas, total: itens.length })
    setEntregue(true)
    window.scrollTo({ top: 0 })
  }

  if (entregue) {
    return (
      <>
        <section className="cartao centro">
          <p className="etiqueta">Classificação</p>
          <p className="grande">
            {certas}/{itens.length} — {pct}%
          </p>
          <p className={pct >= OBJETIVO ? 'feedback ok' : 'feedback mau'}>
            {pct >= OBJETIVO
              ? `✅ Atingiste o objetivo de ${OBJETIVO}%. Revê na mesma os erros abaixo.`
              : `Abaixo do objetivo de ${OBJETIVO}%. As perguntas erradas foram para a Revisão.`}
          </p>
          <div className="controlos">
            <button className="primario" onClick={onNova}>
              🔀 Nova avaliação sorteada
            </button>
          </div>
        </section>
        {itens.map((it, i) => {
          const c = certaPos(it)
          const r = respostas[i]
          return (
            <section key={it.id} className="cartao">
              <p className="etiqueta">
                {r === c ? '✅' : '❌'} Pergunta {i + 1} · {it.modulo.icone} M{it.modulo.id}
              </p>
              <h2 className="pergunta">{it.ex.pergunta}</h2>
              <p>
                A tua resposta: <strong>{r === null ? '—' : `${LETRAS[r]}) ${it.ex.opcoes[it.ordem[r]]}`}</strong>
              </p>
              {r !== c && (
                <p>
                  Correta:{' '}
                  <strong>
                    {LETRAS[c]}) {it.ex.opcoes[it.ex.correta]}
                  </strong>
                </p>
              )}
              <p className="suave">{it.ex.explicacao}</p>
            </section>
          )
        })}
      </>
    )
  }

  const it = itens[indice]
  const respondidas = respostas.filter((r) => r !== null).length
  const ultima = indice === itens.length - 1

  return (
    <>
      <section className="cartao">
        <p className="etiqueta">
          📝 Avaliação de treino · Pergunta {indice + 1} de {itens.length} · {it.modulo.icone} M{it.modulo.id}
        </p>
        <h2 className="pergunta">{it.ex.pergunta}</h2>
        <div className="opcoes">
          {it.ordem.map((orig, pos) => (
            <button
              key={orig}
              className={respostas[indice] === pos ? 'opcao escolhida' : 'opcao'}
              onClick={() => setRespostas((rs) => rs.map((r, i) => (i === indice ? pos : r)))}
            >
              <span className="letra">{LETRAS[pos]}</span> {it.ex.opcoes[orig]}
            </button>
          ))}
        </div>
        <div className="controlos">
          <button disabled={indice === 0} onClick={() => setIndice((i) => i - 1)}>
            ◀ Anterior
          </button>
          {ultima ? (
            <button className="primario" disabled={respondidas < itens.length} onClick={entregar}>
              Entregar ({respondidas}/{itens.length})
            </button>
          ) : (
            <button className="primario" onClick={() => setIndice((i) => i + 1)}>
              Seguinte ▶
            </button>
          )}
        </div>
      </section>

      {historico.length > 0 && (
        <section className="cartao">
          <h2>Últimas tentativas ({filtro === 'todos' ? 'todos os módulos' : `M${filtro}`})</h2>
          <ul className="historico">
            {historico.map((t) => {
              const p = Math.round((t.certas / t.total) * 100)
              return (
                <li key={t.id}>
                  <span>{new Date(t.t).toLocaleString('pt-PT', { dateStyle: 'short', timeStyle: 'short' })}</span>
                  <strong className={p >= OBJETIVO ? 'ok' : 'baixo'}>
                    {t.certas}/{t.total} · {p}%
                  </strong>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </>
  )
}
